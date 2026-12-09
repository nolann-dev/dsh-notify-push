/**
 * The Loader row's `Config` schema, plus the readers that make a volatile
 * field safe to read.
 *
 * Every field is `.volatile()`: a volatile value arrives at `apply()` as a live
 * holder rather than a plain value, and the Loader swaps its contents in place
 * when the row's config changes, so a listener registered once in `apply()`
 * always reads the current value without a re-`apply()` and without a restart.
 *
 * The cost of that is that every read has to go through a holder:
 * {@link readString} / {@link readNumber} / {@link readBoolean} unwrap both
 * shapes, because a schema-less or older mount can still hand over a plain
 * value.
 *
 * The fields are flat on purpose. schemastery validates this document against
 * the row's `config` in the profile's `cordis.patch.yml`, and a flat document
 * keeps the YAML a user edits readable.
 *
 * @module dsh-notify-push/config
 */
import z from '@deepseek-ai/schemastery';
/** Provider identifiers this plugin knows how to deliver through. */
export declare const PROVIDER_IDS: readonly ["ntfy", "bark", "gotify", "telegram", "webhook"];
/** One delivery backend. */
export type ProviderId = (typeof PROVIDER_IDS)[number];
/** Whether `value` names a provider this build supports. */
export declare function isProviderId(value: string): value is ProviderId;
/**
 * The row config: triggers, delivery backend, and that backend's credentials.
 *
 * Defaults reproduce "installed but inert": `enabled` is true and every trigger
 * is on, but no provider is configured, so nothing is ever sent until a topic,
 * key or token is supplied. Installing the plugin therefore cannot surprise a
 * user with traffic.
 */
export declare const Config: z<Schemastery.ObjectS<NoInfer<{
    enabled: z<boolean, boolean, "volatile-defined">;
    provider: z<string, string, "volatile-defined">;
    notifyOnIdle: z<boolean, boolean, "volatile-defined">;
    notifyOnError: z<boolean, boolean, "volatile-defined">;
    notifyOnApproval: z<boolean, boolean, "volatile-defined">;
    notifyOnQuestion: z<boolean, boolean, "volatile-defined">;
    minTurnDurationMs: z<number, number, "volatile-defined">;
    includeHostName: z<boolean, boolean, "volatile-defined">;
    includeSessionName: z<boolean, boolean, "volatile-defined">;
    titlePrefix: z<string, string, "volatile-defined">;
    minIntervalMs: z<number, number, "volatile-defined">;
    dedupeWindowMs: z<number, number, "volatile-defined">;
    timeoutMs: z<number, number, "volatile-defined">;
    historyLimit: z<number, number, "volatile-defined">;
    ntfyServer: z<string, string, "volatile-defined">;
    ntfyTopic: z<string, string, "volatile-defined">;
    ntfyToken: z<string, string, "volatile-defined">;
    ntfyClick: z<string, string, "volatile-defined">;
    barkServer: z<string, string, "volatile-defined">;
    barkKey: z<string, string, "volatile-defined">;
    barkGroup: z<string, string, "volatile-defined">;
    barkSound: z<string, string, "volatile-defined">;
    barkLevel: z<string, string, "volatile-defined">;
    gotifyServer: z<string, string, "volatile-defined">;
    gotifyToken: z<string, string, "volatile-defined">;
    telegramBotToken: z<string, string, "volatile-defined">;
    telegramChatId: z<string, string, "volatile-defined">;
    webhookUrl: z<string, string, "volatile-defined">;
}>>, Schemastery.ObjectT<NoInfer<{
    enabled: z<boolean, boolean, "volatile-defined">;
    provider: z<string, string, "volatile-defined">;
    notifyOnIdle: z<boolean, boolean, "volatile-defined">;
    notifyOnError: z<boolean, boolean, "volatile-defined">;
    notifyOnApproval: z<boolean, boolean, "volatile-defined">;
    notifyOnQuestion: z<boolean, boolean, "volatile-defined">;
    minTurnDurationMs: z<number, number, "volatile-defined">;
    includeHostName: z<boolean, boolean, "volatile-defined">;
    includeSessionName: z<boolean, boolean, "volatile-defined">;
    titlePrefix: z<string, string, "volatile-defined">;
    minIntervalMs: z<number, number, "volatile-defined">;
    dedupeWindowMs: z<number, number, "volatile-defined">;
    timeoutMs: z<number, number, "volatile-defined">;
    historyLimit: z<number, number, "volatile-defined">;
    ntfyServer: z<string, string, "volatile-defined">;
    ntfyTopic: z<string, string, "volatile-defined">;
    ntfyToken: z<string, string, "volatile-defined">;
    ntfyClick: z<string, string, "volatile-defined">;
    barkServer: z<string, string, "volatile-defined">;
    barkKey: z<string, string, "volatile-defined">;
    barkGroup: z<string, string, "volatile-defined">;
    barkSound: z<string, string, "volatile-defined">;
    barkLevel: z<string, string, "volatile-defined">;
    gotifyServer: z<string, string, "volatile-defined">;
    gotifyToken: z<string, string, "volatile-defined">;
    telegramBotToken: z<string, string, "volatile-defined">;
    telegramChatId: z<string, string, "volatile-defined">;
    webhookUrl: z<string, string, "volatile-defined">;
}>>, "plain">;
/** A volatile holder, as the Loader materializes a `.volatile()` field. */
interface Holder<T> {
    get(): T | undefined;
}
/** Either shape a config field can arrive in. */
type FieldValue<T> = Holder<T> | T | undefined;
/**
 * Every field of the row config, as it reaches `apply()`.
 *
 * Deliberately structural rather than `z.infer`: a volatile field's static type
 * is a holder, and reading it needs a runtime branch either way.
 */
export interface NotifyPushConfig {
    enabled?: FieldValue<boolean>;
    provider?: FieldValue<string>;
    notifyOnIdle?: FieldValue<boolean>;
    notifyOnError?: FieldValue<boolean>;
    notifyOnApproval?: FieldValue<boolean>;
    notifyOnQuestion?: FieldValue<boolean>;
    minTurnDurationMs?: FieldValue<number>;
    includeHostName?: FieldValue<boolean>;
    includeSessionName?: FieldValue<boolean>;
    titlePrefix?: FieldValue<string>;
    minIntervalMs?: FieldValue<number>;
    dedupeWindowMs?: FieldValue<number>;
    timeoutMs?: FieldValue<number>;
    historyLimit?: FieldValue<number>;
    ntfyServer?: FieldValue<string>;
    ntfyTopic?: FieldValue<string>;
    ntfyToken?: FieldValue<string>;
    ntfyClick?: FieldValue<string>;
    barkServer?: FieldValue<string>;
    barkKey?: FieldValue<string>;
    barkGroup?: FieldValue<string>;
    barkSound?: FieldValue<string>;
    barkLevel?: FieldValue<string>;
    gotifyServer?: FieldValue<string>;
    gotifyToken?: FieldValue<string>;
    telegramBotToken?: FieldValue<string>;
    telegramChatId?: FieldValue<string>;
    webhookUrl?: FieldValue<string>;
}
/** Config keys whose value is a string. */
export type StringKey = {
    [K in keyof NotifyPushConfig]-?: NotifyPushConfig[K] extends FieldValue<string> ? K : never;
}[keyof NotifyPushConfig];
/** Config keys whose value is a number. */
export type NumberKey = {
    [K in keyof NotifyPushConfig]-?: NotifyPushConfig[K] extends FieldValue<number> ? K : never;
}[keyof NotifyPushConfig];
/** Config keys whose value is a boolean. */
export type BooleanKey = {
    [K in keyof NotifyPushConfig]-?: NotifyPushConfig[K] extends FieldValue<boolean> ? K : never;
}[keyof NotifyPushConfig];
/**
 * Unwrap one config field, accepting both a live volatile holder and a plain
 * value. Exported for tests, which exercise both shapes.
 *
 * @param holder - the field as it arrived.
 * @returns the current value, or `undefined` when unset.
 */
export declare function unwrap<T>(holder: FieldValue<T>): T | undefined;
/**
 * Read one string field.
 * @param config - the row config.
 * @param key - field name.
 * @param fallback - value used when the field is unset or the wrong type.
 * @returns the current string value.
 */
export declare function readString(config: NotifyPushConfig, key: StringKey, fallback?: string): string;
/**
 * Read one number field, rejecting `NaN`.
 * @param config - the row config.
 * @param key - field name.
 * @param fallback - value used when the field is unset, wrong-typed or `NaN`.
 * @returns the current number value.
 */
export declare function readNumber(config: NotifyPushConfig, key: NumberKey, fallback: number): number;
/**
 * Read one boolean field.
 * @param config - the row config.
 * @param key - field name.
 * @param fallback - value used when the field is unset or wrong-typed.
 * @returns the current boolean value.
 */
export declare function readBoolean(config: NotifyPushConfig, key: BooleanKey, fallback: boolean): boolean;
export {};
//# sourceMappingURL=config.d.ts.map