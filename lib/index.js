/**
 * dsh-notify-push — host half.
 *
 * Watches the harness's own lifecycle events and pushes a short, phone-shaped
 * notification out through one configured backend. The browser half
 * (`./client`) is the sidebar panel that reads this half's state and can fire a
 * test delivery.
 *
 * ## What a notification says
 *
 * Every notification carries the same three facts, in a fixed shape, because
 * that is what the user asked to see on a lock screen:
 *
 * | Part | Field | Example |
 * |---|---|---|
 * | event type | title segment 1 | `Agent finished` |
 * | host | title segment 2 | `workstation.local` |
 * | session | body line 1 | `Fix the login redirect` |
 * | detail | body line 2 | `done in 42s` |
 *
 * ## Why the event types are declared locally
 *
 * The event names and payload shapes below are verified against dsh
 * `0.2.0-rc.2` (`@deepseek-ai/dsh-agent`, `@deepseek-ai/dsh-user-approval`).
 * They are re-declared as structural types rather than imported, so this
 * package does not pin three more `@deepseek-ai/*` runtime versions for the
 * sake of a type-only augmentation — but the names are a closed union, so a
 * typo is still a compile error.
 *
 * ## The one non-obvious hook
 *
 * `agent/error` carries `{ turn, step, error }` — **no agent and no session**,
 * so a root-level listener cannot name the session that failed. To get the
 * session name onto the notification, this plugin listens for `agent/created`
 * and installs a second `agent/error` listener on the *agent's own* context,
 * which has the agent in scope. The root listener stays as a fallback for an
 * agent whose context was not reachable, with a `WeakSet` of already-handled
 * payloads so one error never produces two notifications.
 *
 * @module dsh-notify-push
 */
import { hostname } from 'node:os';
import { Config as configSchema } from "./config.js";
import { createEngine } from "./engine.js";
import { describeFields } from "./fields.js";
import { bodyOf, formatDuration, makeEvent, titleOf } from "./format.js";
import { inspect } from "./providers.js";
import { API } from "./protocol.js";
import { makeRoutes } from "./routes.js";
import { resolveSettings } from "./settings.js";
import { packageVersion } from "./version.js";
/** Loader row id; mirrors `cordis.patch.yml`. */
export const name = 'dsh-notify-push';
/** Services required before this plugin may mount. */
export const inject = ['webServer'];
/** The row's config schema, re-exported under the name the Loader looks for. */
export const Config = configSchema;
/** The real `fetch`, narrowed to the shape the engine needs. */
const httpFetch = (url, init) => fetch(url, init);
/**
 * The machine name that goes into every notification title.
 * @returns the hostname, or a placeholder when the platform will not say.
 */
function machineName() {
    try {
        const value = hostname().trim();
        return value.length > 0 ? value : 'unknown-host';
    }
    catch {
        return 'unknown-host';
    }
}
/** Shorten an unknown thrown value into one line. */
function describeError(error) {
    const text = error instanceof Error ? error.message : String(error ?? 'unknown error');
    return text.replace(/\s+/g, ' ').trim().slice(0, 200);
}
/**
 * Flatten and shorten a string to one notification-sized line.
 *
 * A lock screen shows one or two lines before it truncates on its own terms, so
 * the cutting is done here — on a word boundary's worth of sense rather than
 * mid-word by the OS, and with the ellipsis visible so a truncated question is
 * never mistaken for the whole one.
 *
 * @param text - the source text.
 * @param limit - maximum length, ellipsis included.
 * @returns the flattened text, cut to `limit` when it had to be.
 */
function clip(text, limit) {
    const flat = text.replace(/\s+/g, ' ').trim();
    return flat.length > limit ? `${flat.slice(0, limit - 1)}…` : flat;
}
/**
 * Mount the event listeners and the route family.
 *
 * Every registration goes through `ctx.effect`, whose callback returns the
 * disposer. Cordis runs that cleanup when the plugin unloads, when a profile
 * patch disables the row, and at shutdown; a bare `register()` would leak past
 * unload and break hot reload.
 *
 * @param ctx - host plugin context.
 * @param config - the row's config, as volatile holders.
 */
export function apply(ctx, config = {}) {
    const host = ctx;
    /** Read the config afresh; a volatile field may have changed since `apply()`. */
    const settings = () => resolveSettings(config);
    /**
     * The harness settings service, looked up on demand.
     *
     * On demand rather than in `inject`, because the plugin is fully useful
     * without it: a composition that has no settings service can still deliver
     * notifications from YAML-supplied values, and holding the fiber for a service
     * that only the *editor* needs would be the wrong trade. Its absence disables
     * the form instead.
     *
     * @returns the service, or `undefined` when this deployment has none.
     */
    const settingsService = () => host.get('settings');
    const log = (message) => host.logger.info('%s', message);
    const engine = createEngine({
        settings,
        fetch: httpFetch,
        now: () => Date.now(),
        log,
    });
    const machine = machineName();
    /**
     * Resolve the session behind an agent, for the notification's first body line.
     * @param agent - the agent, when the event carried one.
     * @returns the session title and id, when either is known.
     */
    function sessionOf(agent) {
        const session = agent?.session;
        const id = typeof session?.id === 'string' ? session.id : '';
        let title = '';
        try {
            const service = host.get('sessionTitle');
            const snapshot = service?.get(session);
            if (typeof snapshot?.title === 'string')
                title = snapshot.title.trim();
        }
        catch {
            // A missing title is a cosmetic loss; it must never stop the delivery.
        }
        if (title.length === 0 && id.length === 0)
            return undefined;
        return { title, id };
    }
    /**
     * Build the event for one occurrence, applying the content switches.
     * @param kind - what raised it.
     * @param agent - the agent it belongs to, when known.
     * @param detail - the second body line.
     * @returns the resolved event.
     */
    function compose(kind, agent, detail) {
        const current = settings();
        const session = sessionOf(agent);
        return makeEvent(kind, {
            host: current.includeHostName ? machine : '',
            session: current.includeSessionName ? (session?.title ?? '') : '',
            detail,
            ...(session === undefined || session.id.length === 0 ? {} : { sessionId: session.id }),
        });
    }
    /** Fire and forget: the engine never throws, and the loop must not wait. */
    function emit(event) {
        void engine.dispatch(event).catch((error) => {
            host.logger.warn('[%s] dispatch failed: %s', name, describeError(error));
        });
    }
    // ---- triggers --------------------------------------------------------
    /** Turn timing, keyed by the live agent; cleaned when the agent goes away. */
    const startedAt = new Map();
    host.effect(() => host.on('agent/status', (payload) => {
        const { agent, status } = payload;
        if (status === 'running') {
            startedAt.set(agent, Date.now());
            return;
        }
        const started = startedAt.get(agent);
        startedAt.delete(agent);
        if (started === undefined)
            return;
        const current = settings();
        if (!current.notifyOnIdle)
            return;
        const elapsed = Date.now() - started;
        if (elapsed < current.minTurnDurationMs)
            return;
        emit(compose('turn-finished', agent, `done in ${formatDuration(elapsed)}`));
    }), 'dsh-notify-push: turn-finished trigger');
    host.effect(() => host.on('agent/disposed', (payload) => {
        startedAt.delete(payload.agent);
    }), 'dsh-notify-push: turn timing cleanup');
    /**
     * One error, once.
     *
     * The scoped listener registered per agent marks the payload before handling
     * it, so the root fallback below can recognise an error that was already
     * reported with a session name attached.
     */
    const handledErrors = new WeakSet();
    function reportError(agent, payload) {
        if (!settings().notifyOnError)
            return;
        const turn = payload.turn ?? 0;
        const step = payload.step ?? 0;
        const where = turn > 0 ? `turn ${turn}, step ${step}: ` : '';
        emit(compose('agent-error', agent, `${where}${describeError(payload.error)}`));
    }
    /** Disposers for the per-agent listeners, so an agent's cleanup is exact. */
    const scopedDisposers = new Map();
    host.effect(() => {
        const offCreated = host.on('agent/created', (payload) => {
            const agent = payload.agent;
            const scoped = agent?.ctx;
            if (scoped === undefined || typeof scoped.on !== 'function')
                return;
            try {
                const dispose = scoped.on('agent/error', (errorPayload) => {
                    handledErrors.add(errorPayload);
                    reportError(agent, errorPayload);
                });
                if (typeof dispose === 'function')
                    scopedDisposers.set(agent, dispose);
            }
            catch (error) {
                host.logger.warn('[%s] could not scope an error listener: %s', name, describeError(error));
            }
        });
        const offDisposed = host.on('agent/disposed', (payload) => {
            const agent = payload.agent;
            const dispose = scopedDisposers.get(agent);
            if (dispose !== undefined) {
                scopedDisposers.delete(agent);
                try {
                    dispose();
                }
                catch {
                    // A failing disposer on teardown is not worth a notification.
                }
            }
            handledErrors.delete(agent);
        });
        // Fallback for an error from an agent whose context never reached us.
        const offRootError = host.on('agent/error', (payload) => {
            const typed = payload;
            if (handledErrors.has(typed))
                return;
            reportError(undefined, typed);
        });
        return () => {
            offCreated();
            offDisposed();
            offRootError();
            for (const dispose of scopedDisposers.values()) {
                try {
                    dispose();
                }
                catch {
                    // As above: teardown failures are swallowed.
                }
            }
            scopedDisposers.clear();
        };
    }, 'dsh-notify-push: scoped error listeners');
    host.effect(() => host.on('approval/request', (payload, next) => {
        // `approval/request` is a WATERFALL. This listener only observes, so it
        // must delegate with `next()`; returning without it would claim the
        // decision and swallow the real answerers.
        if (settings().notifyOnApproval) {
            const request = payload;
            const tool = request.toolName ?? 'a tool';
            const detail = request.reason ? `${tool} — ${request.reason}` : tool;
            emit(compose('approval-needed', request.agent, detail));
        }
        return next();
    }, 
    // Outermost, so the notification is raised BEFORE any answerer claims
    // the request — see the note on the question trigger below.
    { prepend: true }), 'dsh-notify-push: approval trigger');
    /**
     * Render one question batch into the notification's second body line.
     *
     * The question text is the point — a notification that only said "the agent
     * has a question" would make you open the app to find out whether it matters.
     * The offered choices ride along on their own line when there are few, since
     * they are what decides whether it is worth answering now.
     *
     * @param questions - the batch the agent is blocked on.
     * @returns the detail text.
     */
    function questionDetail(questions) {
        const first = questions[0];
        if (first === undefined)
            return 'the agent is waiting on an answer';
        const text = typeof first.question === 'string' ? first.question.trim() : '';
        const header = typeof first.header === 'string' ? first.header.trim() : '';
        const lead = header.length > 0 ? `${header} — ${text}` : text;
        // A batch is answered together, so a count is more useful than a list.
        const more = questions.length > 1 ? ` (+${questions.length - 1} more)` : '';
        const labels = (first.options ?? [])
            .map((option) => (typeof option.label === 'string' ? option.label.trim() : ''))
            .filter((label) => label.length > 0);
        const choices = labels.length > 0 ? labels.slice(0, 4).join(' · ') : '';
        return [clip(lead, 240) + more, clip(choices, 120)]
            .filter((line) => line.length > 0)
            .join('\n');
    }
    host.effect(() => host.on('user-questions/request', (payload, next) => {
        // `user-questions/request` is a WATERFALL, and a narrower one than
        // approval: the answerer that claims it is the only thing that can let
        // the agent continue. This listener observes and delegates, never
        // returns early — doing so would block the turn forever behind a
        // notification nobody can answer from.
        if (settings().notifyOnQuestion) {
            const request = payload;
            emit(compose('question-asked', request.agent, questionDetail(request.questions ?? [])));
        }
        return next();
    }, 
    // **Prepend, or this listener never runs at all.**
    //
    // A waterfall composes outermost-first and `next()` walks inwards, but
    // the answerer that claims the request does not walk at all — it just
    // resolves with the user's answer. `dsh-api-remotes` is exactly that
    // answerer, so a listener registered after it sits behind a claim and is
    // never invoked. Prepend puts this one outermost, where it can observe
    // and then hand the request on; the claimer still owns the outcome.
    { prepend: true }), 'dsh-notify-push: question trigger');
    // ---- routes ----------------------------------------------------------
    /** The layout a real idle notification would have, for the panel to display. */
    function sampleEvent() {
        const current = settings();
        return makeEvent('turn-finished', {
            host: current.includeHostName ? machine : '',
            session: current.includeSessionName ? 'Fix the login redirect' : '',
            detail: 'done in 42s',
        });
    }
    function statusPayload() {
        const current = settings();
        const info = inspect(current);
        const sample = sampleEvent();
        const payload = {
            id: name,
            version: packageVersion(),
            enabled: current.enabled,
            provider: current.providerRaw,
            configured: info.configured,
            target: info.target,
            host: machine,
            triggers: {
                idle: current.notifyOnIdle,
                error: current.notifyOnError,
                approval: current.notifyOnApproval,
                question: current.notifyOnQuestion,
            },
            sample: { title: titleOf(sample, current.titlePrefix), body: bodyOf(sample) },
            counters: engine.counters(),
            fields: describeFields(current),
            canEdit: settingsService() !== undefined,
            time: new Date().toISOString(),
        };
        // The ntfy topic is the subscription identifier, not just a publish
        // credential, so it is handed over verbatim: `target` masks it for the log,
        // and without an unmasked copy there is nothing to type into the phone app.
        const topic = current.ntfyTopic.trim();
        if (current.provider === 'ntfy' && topic.length > 0) {
            payload.subscribe = { server: current.ntfyServer.trim().replace(/\/+$/, ''), topic };
        }
        return info.problem === undefined ? payload : { ...payload, problem: info.problem };
    }
    const api = {
        status: statusPayload,
        history: () => engine.history(),
        test: async () => {
            const event = compose('test', undefined, 'if you can read this, delivery works');
            const entry = await engine.dispatch(event);
            return { event, entry };
        },
        saveConfig: async (patch) => {
            const service = settingsService();
            if (service === undefined) {
                throw new Error('this composition has no settings service, so the value cannot be saved');
            }
            await service.update(name, patch);
            // The loader swaps volatile fields into the running fiber, so the payload
            // built right here already reflects the write — no restart, no re-apply.
            host.logger.info('[%s] saved %s', name, Object.keys(patch).join(', '));
            return statusPayload();
        },
    };
    host.effect(() => {
        // `makeRoutes` is typed against the real `Context`; `host` is the same
        // object seen through a narrower interface.
        const disposers = makeRoutes(ctx, api).map((route) => ctx.webServer.register(route));
        host.logger.info('[%s] mounted %s, %s, %s and %s', name, API.status, API.history, API.test, API.config);
        return () => {
            for (const dispose of disposers)
                dispose();
        };
    }, 'dsh-notify-push: routes');
}
//# sourceMappingURL=index.js.map