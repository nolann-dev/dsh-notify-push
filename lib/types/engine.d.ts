/**
 * The delivery engine: pacing, de-duplication, timeouts and the delivery log.
 *
 * Two rules shape everything here.
 *
 * 1. **A notifier must never break the agent loop.** The payloads arrive from
 *    listeners on the harness's own lifecycle events, so `dispatch()` swallows
 *    every failure into a history row — a bad URL, a DNS failure, a timeout and
 *    a thrown provider all end the same way, as a `failed` entry. Nothing
 *    propagates.
 * 2. **A phone must not be spammed.** An agent error can repeat per step, and a
 *    burst of short turns can each cross the duration gate. So a send is paced
 *    (`minIntervalMs`), an identical event inside `dedupeWindowMs` is dropped,
 *    and both drops are recorded as `suppressed` with the reason, which is what
 *    makes the panel's counters honest rather than just quiet.
 *
 * The clock and the `fetch` are injected so the tests can drive real pacing and
 * real HTTP semantics without sleeping or touching the network.
 *
 * @module dsh-notify-push/engine
 */
import type { DeliveryOutcome, HistoryEntry, NotifyEvent } from './protocol.ts';
import { type HttpInit } from './providers.ts';
import type { Settings } from './settings.ts';
/** The subset of a `fetch` response this plugin reads. */
export interface FetchResponse {
    /** HTTP status code. */
    status: number;
    /** Whether the status is in the 2xx range. */
    ok: boolean;
    /**
     * Read the response body as text.
     * @returns the body, used only for the failure reason.
     */
    text(): Promise<string>;
}
/** An injectable `fetch`. */
export type FetchLike = (url: string, init: HttpInit) => Promise<FetchResponse>;
/** Engine collaborators. */
export interface EngineDeps {
    /**
     * Read the current settings.
     * @returns a fresh snapshot; volatile fields may have changed since the last call.
     */
    settings(): Settings;
    /** HTTP client. */
    fetch: FetchLike;
    /** Wall clock, in epoch milliseconds. */
    now(): number;
    /**
     * Log one line.
     * @param message - text to log.
     */
    log(message: string): void;
}
/** Counters since the host started. */
export interface Counters {
    /** Deliveries the backend accepted. */
    sent: number;
    /** Deliveries that were attempted and failed. */
    failed: number;
    /** Events dropped by the master switch, the pacing gate or the dedupe window. */
    suppressed: number;
}
/** The delivery engine. */
export interface Engine {
    /**
     * Deliver one event, subject to the master switch, pacing and de-duplication.
     * @param event - the resolved event.
     * @returns the history row describing what happened; never throws.
     */
    dispatch(event: NotifyEvent): Promise<HistoryEntry>;
    /**
     * The delivery log, newest first.
     * @returns a copy, so a caller cannot mutate the ring buffer.
     */
    history(): HistoryEntry[];
    /**
     * Delivery counters.
     * @returns a copy of the running totals.
     */
    counters(): Counters;
    /** Drop the log and reset the pacing state. */
    clear(): void;
}
/**
 * Build a delivery engine.
 * @param deps - settings reader, HTTP client, clock and logger.
 * @returns the engine.
 */
export declare function createEngine(deps: EngineDeps): Engine;
/** Re-exported so callers do not need to name the outcome union's module. */
export type { DeliveryOutcome };
//# sourceMappingURL=engine.d.ts.map