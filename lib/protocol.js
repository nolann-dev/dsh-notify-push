/**
 * Wire contract shared by both halves.
 *
 * Both halves import this module, so a route path or payload field can never
 * drift between the host that serves it and the browser that reads it. Keep it
 * dependency-free — the client bundle inlines it, and it must not drag the
 * host's `node:` imports into the page.
 *
 * @module dsh-notify-push/protocol
 */
/** Route paths served by the host half under the web server's route table. */
export const API = {
    /** Delivery state, resolved target and counters. */
    status: '/api/dsh-notify-push/status',
    /** Recent deliveries, newest first. */
    history: '/api/dsh-notify-push/history',
    /** Send one synthetic notification through the configured provider. */
    test: '/api/dsh-notify-push/test',
    /** Merge validated settings into this row's config. */
    config: '/api/dsh-notify-push/config',
};
/**
 * Re-express a host route as the browser half must request it.
 *
 * A route beginning with `/` is origin-absolute, which is correct only while
 * the client is served at the origin root. The client can also be mounted under
 * a path prefix — `dsh-remote-control` serves it at `/s/<sessionId>/` — and an
 * absolute request then escapes that mount. The prefix's own host answers for
 * `/api/...` instead: for the relay that is its pairing page, a `200 text/html`
 * body, which `response.json()` reports as `Unexpected token '<'`.
 *
 * Dropping the leading slash makes the request resolve against
 * `document.baseURI`, which is how the harness's own channels address the host.
 *
 * @param route - a host route path from {@link API}.
 * @returns the same route, relative to the document.
 */
export function clientPath(route) {
    return route.replace(/^\//, '');
}
/**
 * The {@link API} routes as the browser half requests them.
 *
 * Derived rather than re-typed, so the two halves cannot drift: change a route
 * in {@link API} and this follows.
 */
export const CLIENT_API = {
    status: clientPath(API.status),
    history: clientPath(API.history),
    test: clientPath(API.test),
    config: clientPath(API.config),
};
//# sourceMappingURL=protocol.js.map