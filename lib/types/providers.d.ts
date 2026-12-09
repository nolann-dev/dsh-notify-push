/**
 * The delivery backends.
 *
 * Each provider is a {@link plan} function that either refuses with a
 * human-readable reason or returns a {@link ProviderPlan}: a secret-free
 * description of the destination plus a way to build the HTTP request for one
 * event. Both `inspect()` (the status route) and `buildRequest()` (the delivery
 * path) go through the same plan, so a provider can never report itself
 * "configured" and then fail for a reason it already knew about.
 *
 * ## The ntfy detail worth knowing
 *
 * ntfy parses a JSON body **only at the server root**. `POST {server}/{topic}`
 * with a JSON body is accepted with HTTP 200 and the whole blob is used as the
 * message text — verified against ntfy.sh — so a topic-URL publish shows the
 * raw JSON on the lock screen. Every JSON publish here therefore targets
 * `{server}/` and carries `topic` in the body.
 *
 * ## What never leaves this module
 *
 * `summary` is what the status route and the log are allowed to see. Tokens and
 * device keys are masked before they get anywhere near it, and the request
 * headers/body that do carry a secret are never logged.
 *
 * @module dsh-notify-push/providers
 */
import type { NotifyEvent } from './protocol.ts';
import type { ProviderId } from './config.ts';
import type { Settings } from './settings.ts';
/** The subset of `RequestInit` this plugin actually uses. */
export interface HttpInit {
    /** HTTP method. */
    method: string;
    /** Request headers. */
    headers: Record<string, string>;
    /** Request body. */
    body: string;
    /** Cancellation, so a delivery can be bounded by a timeout. */
    signal?: AbortSignal;
}
/** One prepared HTTP request. */
export interface ProviderRequest {
    /** Absolute URL. */
    url: string;
    /** Method, headers and body. */
    init: HttpInit;
}
/** A backend that is ready to send. */
export interface ProviderPlan {
    /** Secret-free description of the destination, safe for a log or the panel. */
    summary: string;
    /**
     * Build the request for one event.
     * @param event - the resolved event.
     * @returns the request to send.
     */
    make(event: NotifyEvent): ProviderRequest;
}
/** Result of planning a delivery. */
export type PlanOutcome = {
    ok: true;
    plan: ProviderPlan;
} | {
    ok: false;
    problem: string;
};
/**
 * Mask a secret so it can be named in a log or on screen without being usable.
 * @param secret - the value to mask.
 * @returns a short recognisable fragment, or `(unset)`.
 */
export declare function maskSecret(secret: string): string;
/**
 * Plan a delivery through the configured backend.
 * @param settings - the resolved config.
 * @returns either a ready plan or the reason there is not one.
 */
export declare function plan(settings: Settings): PlanOutcome;
/**
 * Build the request for one event.
 * @param settings - the resolved config.
 * @param event - the resolved event.
 * @returns the request, or the reason none could be built.
 */
export declare function buildRequest(settings: Settings, event: NotifyEvent): {
    ok: true;
    request: ProviderRequest;
    summary: string;
} | {
    ok: false;
    problem: string;
};
/**
 * Describe where notifications would go, without building a request.
 * @param settings - the resolved config.
 * @returns whether the backend is ready, why not, and a secret-free target.
 */
export declare function inspect(settings: Settings): {
    configured: boolean;
    problem?: string;
    target: string;
};
/** Re-exported so callers can name the backend set without importing config. */
export type { ProviderId };
//# sourceMappingURL=providers.d.ts.map