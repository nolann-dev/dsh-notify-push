/**
 * The editable surface: which config keys the panel may show, and what a
 * settings write is allowed to contain.
 *
 * Two jobs live here, and they belong together because they must agree.
 *
 * 1. **Describe** the fields the panel renders. The host sends descriptors
 *    rather than the client hard-coding a form, so adding a provider is one
 *    entry here. Labels are *not* sent — the panel looks each `key` up in its own
 *    dictionary, because a translated string baked into a host payload would
 *    ignore the language setting.
 * 2. **Validate** a patch before anything is written. This is a trust boundary:
 *    the settings document outlives the process, so a bad write persists across
 *    restarts. Only known keys, only primitives, only in-range numbers, and only
 *    a listed value for a select.
 *
 * Secrets are described but never valued. A `secret` field reports only whether
 * something is stored, and an empty string from the panel means "leave it alone"
 * rather than "clear it" — clearing is expressed by an explicit empty write is
 * deliberately *not* offered, so a form the user submits without touching the
 * token field can never silently wipe a working credential.
 *
 * @module dsh-notify-push/fields
 */
import type { ConfigField } from './protocol.ts';
import type { Settings } from './settings.ts';
/** One editable config key, and the rules for writing it. */
interface FieldSpec {
    /** Config key; also the panel's dictionary key for the label. */
    key: string;
    /** How the panel renders it. */
    kind: ConfigField['kind'];
    /** Which provider it belongs to, or `common`. */
    group: string;
    /** Allowed values, for a select. */
    options?: readonly string[];
    /** Inclusive bounds, for a number. */
    min?: number;
    max?: number;
}
/**
 * Every field the panel may write, in render order.
 *
 * `common` fields are always shown; a provider's fields are shown when that
 * provider is selected. Nothing here is a secret value — see the module note.
 */
export declare const FIELD_SPECS: readonly FieldSpec[];
/**
 * Build the descriptors the panel renders, with current values filled in.
 * @param settings - the resolved config.
 * @returns one descriptor per editable field.
 */
export declare function describeFields(settings: Settings): ConfigField[];
/** A patch that passed validation. */
export type ValidPatch = Record<string, string | number | boolean>;
/** Either a clean patch or the reason it was refused. */
export type PatchVerdict = {
    ok: true;
    patch: ValidPatch;
} | {
    ok: false;
    problem: string;
};
/**
 * Validate a patch against {@link FIELD_SPECS}.
 *
 * Rejects anything it does not recognise rather than passing it through: an
 * unknown key written into the settings document would survive every restart
 * and be reapplied to a row whose schema never declared it.
 *
 * @param input - the parsed JSON body's `patch`.
 * @returns a clean patch, or the first problem found.
 */
export declare function validatePatch(input: unknown): PatchVerdict;
export {};
//# sourceMappingURL=fields.d.ts.map