/**
 * The `/api/dsh-notify-push` route family.
 *
 * Every route carries a loopback-only fence. That fence is not decoration: the
 * browser half reads the notification *target* here, and while the target is
 * secret-free by construction (`providers.ts` masks tokens and keys before they
 * reach a summary), a plugin API that answers a stranger is still a plugin API
 * that answers a stranger. `dsh web` bound to a LAN address must not serve it.
 *
 * The routes hold no engine knowledge — everything they need arrives as
 * {@link RouteApi}, so a test can drive the real handlers over a real socket
 * with a fake engine.
 *
 * @module dsh-notify-push/routes
 */
import type { Context } from '@deepseek-ai/cordis';
import type { WebRoute } from '@deepseek-ai/dsh-host-webserver';
import { type HistoryEntry, type StatusPayload, type TestPayload } from './protocol.ts';
import { type ValidPatch } from './fields.ts';
/** What the routes answer with, supplied by the host half. */
export interface RouteApi {
    /**
     * Describe the current delivery state.
     * @returns the status payload.
     */
    status(): StatusPayload;
    /**
     * The recent delivery log.
     * @returns the entries, newest first.
     */
    history(): HistoryEntry[];
    /**
     * Send one synthetic notification through the configured provider.
     * @returns the event that was sent and its delivery result.
     */
    test(): Promise<TestPayload>;
    /**
     * Merge a validated patch into this row's config.
     * @param patch - already validated against the field specs.
     * @returns the status payload after the write.
     * @throws when the composition has no settings service to persist into.
     */
    saveConfig(patch: ValidPatch): Promise<StatusPayload>;
}
/**
 * Build every route of the `/api/dsh-notify-push` family.
 * @param ctx - host plugin context, used for logging.
 * @param api - the state accessors the handlers answer with.
 * @returns the exact-path routes to register on `ctx.webServer`.
 */
export declare function makeRoutes(ctx: Context, api: RouteApi): WebRoute[];
//# sourceMappingURL=routes.d.ts.map