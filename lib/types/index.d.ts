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
import type { Context } from '@deepseek-ai/cordis';
import { type NotifyPushConfig } from './config.ts';
/** Loader row id; mirrors `cordis.patch.yml`. */
export declare const name = "dsh-notify-push";
/** Services required before this plugin may mount. */
export declare const inject: string[];
/** The row's config schema, re-exported under the name the Loader looks for. */
export declare const Config: import("@deepseek-ai/schemastery").default<Schemastery.ObjectS<NoInfer<{
    enabled: import("@deepseek-ai/schemastery").default<boolean, boolean, "volatile-defined">;
    provider: import("@deepseek-ai/schemastery").default<string, string, "volatile-defined">;
    notifyOnIdle: import("@deepseek-ai/schemastery").default<boolean, boolean, "volatile-defined">;
    notifyOnError: import("@deepseek-ai/schemastery").default<boolean, boolean, "volatile-defined">;
    notifyOnApproval: import("@deepseek-ai/schemastery").default<boolean, boolean, "volatile-defined">;
    notifyOnQuestion: import("@deepseek-ai/schemastery").default<boolean, boolean, "volatile-defined">;
    minTurnDurationMs: import("@deepseek-ai/schemastery").default<number, number, "volatile-defined">;
    includeHostName: import("@deepseek-ai/schemastery").default<boolean, boolean, "volatile-defined">;
    includeSessionName: import("@deepseek-ai/schemastery").default<boolean, boolean, "volatile-defined">;
    titlePrefix: import("@deepseek-ai/schemastery").default<string, string, "volatile-defined">;
    minIntervalMs: import("@deepseek-ai/schemastery").default<number, number, "volatile-defined">;
    dedupeWindowMs: import("@deepseek-ai/schemastery").default<number, number, "volatile-defined">;
    timeoutMs: import("@deepseek-ai/schemastery").default<number, number, "volatile-defined">;
    historyLimit: import("@deepseek-ai/schemastery").default<number, number, "volatile-defined">;
    ntfyServer: import("@deepseek-ai/schemastery").default<string, string, "volatile-defined">;
    ntfyTopic: import("@deepseek-ai/schemastery").default<string, string, "volatile-defined">;
    ntfyToken: import("@deepseek-ai/schemastery").default<string, string, "volatile-defined">;
    ntfyClick: import("@deepseek-ai/schemastery").default<string, string, "volatile-defined">;
    barkServer: import("@deepseek-ai/schemastery").default<string, string, "volatile-defined">;
    barkKey: import("@deepseek-ai/schemastery").default<string, string, "volatile-defined">;
    barkGroup: import("@deepseek-ai/schemastery").default<string, string, "volatile-defined">;
    barkSound: import("@deepseek-ai/schemastery").default<string, string, "volatile-defined">;
    barkLevel: import("@deepseek-ai/schemastery").default<string, string, "volatile-defined">;
    gotifyServer: import("@deepseek-ai/schemastery").default<string, string, "volatile-defined">;
    gotifyToken: import("@deepseek-ai/schemastery").default<string, string, "volatile-defined">;
    telegramBotToken: import("@deepseek-ai/schemastery").default<string, string, "volatile-defined">;
    telegramChatId: import("@deepseek-ai/schemastery").default<string, string, "volatile-defined">;
    webhookUrl: import("@deepseek-ai/schemastery").default<string, string, "volatile-defined">;
}>>, Schemastery.ObjectT<NoInfer<{
    enabled: import("@deepseek-ai/schemastery").default<boolean, boolean, "volatile-defined">;
    provider: import("@deepseek-ai/schemastery").default<string, string, "volatile-defined">;
    notifyOnIdle: import("@deepseek-ai/schemastery").default<boolean, boolean, "volatile-defined">;
    notifyOnError: import("@deepseek-ai/schemastery").default<boolean, boolean, "volatile-defined">;
    notifyOnApproval: import("@deepseek-ai/schemastery").default<boolean, boolean, "volatile-defined">;
    notifyOnQuestion: import("@deepseek-ai/schemastery").default<boolean, boolean, "volatile-defined">;
    minTurnDurationMs: import("@deepseek-ai/schemastery").default<number, number, "volatile-defined">;
    includeHostName: import("@deepseek-ai/schemastery").default<boolean, boolean, "volatile-defined">;
    includeSessionName: import("@deepseek-ai/schemastery").default<boolean, boolean, "volatile-defined">;
    titlePrefix: import("@deepseek-ai/schemastery").default<string, string, "volatile-defined">;
    minIntervalMs: import("@deepseek-ai/schemastery").default<number, number, "volatile-defined">;
    dedupeWindowMs: import("@deepseek-ai/schemastery").default<number, number, "volatile-defined">;
    timeoutMs: import("@deepseek-ai/schemastery").default<number, number, "volatile-defined">;
    historyLimit: import("@deepseek-ai/schemastery").default<number, number, "volatile-defined">;
    ntfyServer: import("@deepseek-ai/schemastery").default<string, string, "volatile-defined">;
    ntfyTopic: import("@deepseek-ai/schemastery").default<string, string, "volatile-defined">;
    ntfyToken: import("@deepseek-ai/schemastery").default<string, string, "volatile-defined">;
    ntfyClick: import("@deepseek-ai/schemastery").default<string, string, "volatile-defined">;
    barkServer: import("@deepseek-ai/schemastery").default<string, string, "volatile-defined">;
    barkKey: import("@deepseek-ai/schemastery").default<string, string, "volatile-defined">;
    barkGroup: import("@deepseek-ai/schemastery").default<string, string, "volatile-defined">;
    barkSound: import("@deepseek-ai/schemastery").default<string, string, "volatile-defined">;
    barkLevel: import("@deepseek-ai/schemastery").default<string, string, "volatile-defined">;
    gotifyServer: import("@deepseek-ai/schemastery").default<string, string, "volatile-defined">;
    gotifyToken: import("@deepseek-ai/schemastery").default<string, string, "volatile-defined">;
    telegramBotToken: import("@deepseek-ai/schemastery").default<string, string, "volatile-defined">;
    telegramChatId: import("@deepseek-ai/schemastery").default<string, string, "volatile-defined">;
    webhookUrl: import("@deepseek-ai/schemastery").default<string, string, "volatile-defined">;
}>>, "plain">;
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
export declare function apply(ctx: Context, config?: NotifyPushConfig): void;
//# sourceMappingURL=index.d.ts.map