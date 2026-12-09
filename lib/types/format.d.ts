/**
 * Turning a resolved {@link NotifyEvent} into the two strings a phone lock
 * screen actually shows.
 *
 * The split is deliberate and is the whole point of the plugin's content
 * rules: **title** carries the event type and the machine, **body** carries the
 * session and the detail. A watch shows the title in bold and the body beneath
 * it, so the two lines together answer "what happened, where, and to which
 * session" without opening anything.
 *
 * Both functions are pure, which is what lets the tests assert the exact
 * strings rather than a shape.
 *
 * @module dsh-notify-push/format
 */
import type { EventKind, Level, NotifyEvent } from './protocol.ts';
/** Human label for each event kind, used as the title's first segment. */
export declare const EVENT_LABEL: Record<EventKind, string>;
/** Urgency each event kind carries by default. */
export declare const EVENT_LEVEL: Record<EventKind, Level>;
/**
 * Render a duration the way a person reads it.
 * @param ms - elapsed milliseconds.
 * @returns e.g. `420ms`, `42s`, `3m 07s`.
 */
export declare function formatDuration(ms: number): string;
/**
 * Compose the notification title: optional prefix, event type, machine.
 * @param event - the resolved event.
 * @param prefix - optional literal prefix such as `DSH`.
 * @returns the title line.
 */
export declare function titleOf(event: NotifyEvent, prefix?: string): string;
/**
 * Compose the notification body: the session name, then the detail.
 *
 * The session is on its own line so a long title cannot push it out of view,
 * and a missing session degrades to the detail alone rather than to a blank
 * line.
 *
 * @param event - the resolved event.
 * @returns the body text.
 */
export declare function bodyOf(event: NotifyEvent): string;
/**
 * Build an event from its parts, applying the kind's default label and level.
 * @param kind - what raised it.
 * @param parts - host, session and detail text, plus an optional override.
 * @returns the resolved event.
 */
export declare function makeEvent(kind: EventKind, parts: {
    host: string;
    session?: string;
    detail: string;
    sessionId?: string;
    level?: Level;
    now?: number;
}): NotifyEvent;
//# sourceMappingURL=format.d.ts.map