window.__ModuleLoader__.load({
	id: "dsh-notify-push",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let react_jsx_runtime = require("react/jsx-runtime");
		//#region src/protocol.ts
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
		const API = {
			/** Delivery state, resolved target and counters. */
			status: "/api/dsh-notify-push/status",
			/** Recent deliveries, newest first. */
			history: "/api/dsh-notify-push/history",
			/** Send one synthetic notification through the configured provider. */
			test: "/api/dsh-notify-push/test",
			/** Merge validated settings into this row's config. */
			config: "/api/dsh-notify-push/config"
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
		function clientPath(route) {
			return route.replace(/^\//, "");
		}
		/**
		* The {@link API} routes as the browser half requests them.
		*
		* Derived rather than re-typed, so the two halves cannot drift: change a route
		* in {@link API} and this follows.
		*/
		const CLIENT_API = {
			status: clientPath(API.status),
			history: clientPath(API.history),
			test: clientPath(API.test),
			config: clientPath(API.config)
		};
		//#endregion
		//#region src/client/locales.ts
		/**
		* The panel's copy, in the two languages the shipped web client ships.
		*
		* `dshNotifyPush` is this plugin's locale namespace: `ctx.locale.register`
		* publishes the dictionaries and `ctx.locale.bind` hands out a translate seat
		* bound to them. A locale revision re-renders every registered slot, so the
		* panel never caches a translated string.
		*
		* @module dsh-notify-push/client/locales
		*/
		/** English copy. */
		const en = {
			panel: "Notify Push",
			title: "Notify Push",
			intro: "Pushes every finished turn, error and approval request to your phone through the configured backend.",
			refresh: "Refresh",
			sendTest: "Send test notification",
			sending: "Sending…",
			loading: "Contacting the host…",
			requestFailed: "The host refused the request",
			testSent: "Test notification accepted by the provider — it should reach your phone now.",
			testBlocked: "The test notification was not delivered.",
			statusHeading: "Delivery",
			provider: "Provider",
			target: "Destination",
			host: "Host",
			state: "State",
			stateOn: "Armed",
			stateOff: "Disabled",
			notConfigured: "Not configured",
			triggersHeading: "Triggers",
			triggerIdle: "Turn finished",
			triggerError: "Agent error",
			triggerApproval: "Approval needed",
			triggerQuestion: "Question asked",
			armed: "on",
			disarmed: "off",
			sampleHeading: "What your phone will show",
			sampleNote: "Event type and host go in the title; session and detail go in the body.",
			subscribeHeading: "Subscribe on your phone",
			subscribeServer: "Server",
			subscribeTopic: "Topic",
			subscribeNote: "Add this topic in the ntfy app. Click a value to select all of it. On a public server the topic name is the password, so keep it to yourself.",
			configHeading: "Configuration",
			configIntro: "Saved values apply immediately — no restart — and are reapplied on the next boot.",
			configSave: "Save",
			configSaving: "Saving…",
			configSaved: "Saved. It is in effect now.",
			configFailed: "Could not save",
			configNoChange: "Nothing changed.",
			secretReveal: "Show this value",
			secretHide: "Hide this value",
			configReadOnly: "This deployment has no settings service, so values cannot be saved here. Set them in the profile’s cordis.patch.yml instead.",
			configSecretStored: "stored — leave blank to keep",
			configSecretEmpty: "not set",
			field_enabled: "Enabled",
			field_provider: "Provider",
			field_notifyOnIdle: "Notify on turn finished",
			field_notifyOnError: "Notify on agent error",
			field_notifyOnApproval: "Notify when approval is needed",
			field_notifyOnQuestion: "Notify when the agent asks a question",
			field_minTurnDurationMs: "Minimum turn length (ms)",
			field_ntfyServer: "ntfy server",
			field_ntfyTopic: "ntfy topic",
			field_ntfyToken: "ntfy access token",
			field_ntfyClick: "Tap-through URL",
			field_barkServer: "Bark server",
			field_barkKey: "Bark device key",
			field_barkGroup: "Bark group",
			field_barkSound: "Bark sound",
			field_gotifyServer: "Gotify server",
			field_gotifyToken: "Gotify app token",
			field_telegramBotToken: "Telegram bot token",
			field_telegramChatId: "Telegram chat id",
			field_webhookUrl: "Webhook URL",
			recentHeading: "Recent deliveries",
			recentEmpty: "Nothing delivered yet. Use “Send test notification” to check the path.",
			colTime: "Time",
			colEvent: "Event",
			colOutcome: "Outcome",
			colDetail: "Detail",
			outcomeSent: "sent",
			outcomeFailed: "failed",
			outcomeSuppressed: "suppressed",
			sent: "Delivered",
			failed: "Failed",
			suppressed: "Suppressed"
		};
		/** Simplified Chinese copy. Typed against `en`, so a missing key fails the build. */
		const zh = {
			panel: "推送通知",
			title: "推送通知",
			intro: "把每一次完成的回合、错误与审批请求，通过配置的后端推送到你的手机。",
			refresh: "刷新",
			sendTest: "发送测试通知",
			sending: "发送中…",
			loading: "正在请求主机…",
			requestFailed: "主机拒绝了该请求",
			testSent: "服务商已接受测试通知，稍后应到达手机。",
			testBlocked: "测试通知未能送达。",
			statusHeading: "投递",
			provider: "服务商",
			target: "目标",
			host: "主机",
			state: "状态",
			stateOn: "已启用",
			stateOff: "已停用",
			notConfigured: "未配置",
			triggersHeading: "触发条件",
			triggerIdle: "回合完成",
			triggerError: "Agent 错误",
			triggerApproval: "需要审批",
			triggerQuestion: "提问",
			armed: "开",
			disarmed: "关",
			sampleHeading: "手机上会显示的内容",
			sampleNote: "事件类型与主机会出现在标题，会话与详情出现在正文。",
			subscribeHeading: "在手机上订阅",
			subscribeServer: "服务器",
			subscribeTopic: "主题",
			subscribeNote: "在 ntfy 应用中添加此主题。点击数值即可全选。在公共服务器上主题名即密码，请勿外泄。",
			configHeading: "配置",
			configIntro: "保存后立即生效，无需重启；下次启动时也会重新应用。",
			configSave: "保存",
			configSaving: "保存中…",
			configSaved: "已保存，现已生效。",
			configFailed: "保存失败",
			configNoChange: "没有改动。",
			secretReveal: "显示此值",
			secretHide: "隐藏此值",
			configReadOnly: "当前部署没有 settings 服务，无法在此保存。请在配置档的 cordis.patch.yml 中设置。",
			configSecretStored: "已存储 — 留空表示保持不变",
			configSecretEmpty: "未设置",
			field_enabled: "启用",
			field_provider: "服务商",
			field_notifyOnIdle: "回合完成时通知",
			field_notifyOnError: "Agent 出错时通知",
			field_notifyOnApproval: "需要审批时通知",
			field_notifyOnQuestion: "Agent 提问时通知",
			field_minTurnDurationMs: "最短回合时长（毫秒）",
			field_ntfyServer: "ntfy 服务器",
			field_ntfyTopic: "ntfy 主题",
			field_ntfyToken: "ntfy 访问令牌",
			field_ntfyClick: "点击跳转地址",
			field_barkServer: "Bark 服务器",
			field_barkKey: "Bark 设备密钥",
			field_barkGroup: "Bark 分组",
			field_barkSound: "Bark 提示音",
			field_gotifyServer: "Gotify 服务器",
			field_gotifyToken: "Gotify 应用令牌",
			field_telegramBotToken: "Telegram 机器人令牌",
			field_telegramChatId: "Telegram 会话 ID",
			field_webhookUrl: "Webhook 地址",
			recentHeading: "最近投递",
			recentEmpty: "尚无投递记录。可用“发送测试通知”验证链路。",
			colTime: "时间",
			colEvent: "事件",
			colOutcome: "结果",
			colDetail: "详情",
			outcomeSent: "已送达",
			outcomeFailed: "失败",
			outcomeSuppressed: "已抑制",
			sent: "已送达",
			failed: "失败",
			suppressed: "已抑制"
		};
		/**
		* The dictionary key for one config field's label.
		*
		* The host sends a config `key` with each field rather than a rendered label, so
		* the wording stays in the dictionary and follows the language setting. A field
		* with no entry falls back to the raw key at the call site.
		*
		* @param key - config key, e.g. `ntfyTopic`.
		* @returns the dictionary key for its label.
		*/
		function fieldLabelKey(key) {
			return `field_${key}`;
		}
		//#endregion
		//#region src/client/plugin.ts
		/**
		* Identifiers and the injection list shared by the browser half and its tests.
		*
		* These live in a plain `.ts` module on purpose: the host `tsconfig` excludes
		* `src/client`, so a test that imports a `.tsx` cannot be typechecked without a
		* JSX setting it does not have. Anything a test needs from the browser half
		* belongs here rather than in the component entry.
		*
		* @module dsh-notify-push/client/plugin
		*/
		/** Dictionary namespace owned by this plugin. */
		const NS = "dshNotifyPush";
		/** The id shared by the sidebar row and the main panel it opens. */
		const PANEL_ID = "dshNotifyPush";
		/** Services required by the two registrations. */
		const inject = ["slots", "locale"];
		//#endregion
		//#region src/client/ConfigForm.tsx
		/**
		* The editable configuration form.
		*
		* Rendered generically from the descriptors the host sends, so a new provider
		* is one entry in `src/fields.ts` rather than a new branch here. Labels are
		* looked up in the panel's dictionary by config key, which is why the host sends
		* keys and not English.
		*
		* Two behaviours are deliberate:
		*
		*  - **A secret field is write-only.** The stored value never leaves the host, so
		*    the input starts blank and an untouched field is simply omitted from the
		*    patch. There is no "clear" action, because that would make a save able to
		*    wipe a working credential by accident.
		*  - **Only changed values are sent.** The form compares against what the host
		*    reported, so saving re-states nothing the user did not touch.
		*
		* @module dsh-notify-push/client/ConfigForm
		*/
		/**
		* The reveal glyph: an eye, crossed out while the value is hidden.
		*
		* Drawn inline in `currentColor` so it inherits the button's own colour in both
		* themes, and `aria-hidden` because the button already carries the label.
		*
		* @param props - whether the value is masked.
		* @returns the inline SVG glyph.
		*/
		function EyeIcon({ off }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				width: "14",
				height: "14",
				viewBox: "0 0 16 16",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "1.3",
				strokeLinecap: "round",
				strokeLinejoin: "round",
				"aria-hidden": "true",
				focusable: "false",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M1.4 8S3.8 4.1 8 4.1 14.6 8 14.6 8 12.2 11.9 8 11.9 1.4 8 1.4 8Z" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
						cx: "8",
						cy: "8",
						r: "1.85"
					}),
					off ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M2.6 13.4 13.4 2.6" }) : null
				]
			});
		}
		/**
		* Render the configuration form.
		* @param props - descriptors, editability, the translate seat and the save hook.
		* @returns the form section.
		*/
		function ConfigForm({ fields, canEdit, provider, t, onSaved }) {
			const [draft, setDraft] = (0, react.useState)({});
			const [revealedFields, setRevealedFields] = (0, react.useState)({});
			const [saving, setSaving] = (0, react.useState)(false);
			const [note, setNote] = (0, react.useState)(void 0);
			const activeProvider = typeof draft.provider === "string" ? draft.provider : provider;
			const visible = fields.filter((field) => field.group === "common" || field.group === activeProvider);
			/** Record one edit and clear any stale save message. */
			const update = (0, react.useCallback)((key, value) => {
				setDraft((previous) => ({
					...previous,
					[key]: value
				}));
				setNote(void 0);
			}, []);
			/** Flip one field between masked and plaintext. */
			const toggleReveal = (0, react.useCallback)((key) => {
				setRevealedFields((previous) => ({
					...previous,
					[key]: previous[key] !== true
				}));
			}, []);
			const save = (0, react.useCallback)(async () => {
				const patch = {};
				for (const [key, value] of Object.entries(draft)) {
					const field = fields.find((candidate) => candidate.key === key);
					if (field === void 0) continue;
					if (field.kind === "secret") {
						if (typeof value === "string" && value.length > 0) patch[key] = value;
						continue;
					}
					if (field.kind === "number") {
						const parsed = typeof value === "number" ? value : Number(value);
						if (Number.isFinite(parsed)) patch[key] = parsed;
						continue;
					}
					if (value !== field.value) patch[key] = value;
				}
				if (Object.keys(patch).length === 0) {
					setNote({
						ok: false,
						text: t("configNoChange")
					});
					return;
				}
				setSaving(true);
				try {
					const response = await fetch(CLIENT_API.config, {
						method: "POST",
						headers: {
							accept: "application/json",
							"content-type": "application/json"
						},
						body: JSON.stringify({ patch })
					});
					const payload = await response.json();
					if (!response.ok) throw new Error(payload.error ?? `HTTP ${response.status}`);
					setDraft({});
					onSaved(payload);
					setNote({
						ok: true,
						text: t("configSaved")
					});
				} catch (error) {
					const detail = error instanceof Error ? error.message : String(error);
					setNote({
						ok: false,
						text: `${t("configFailed")} — ${detail}`
					});
				} finally {
					setSaving(false);
				}
			}, [
				draft,
				fields,
				onSaved,
				t
			]);
			/** Render the control for one descriptor. */
			function control(field) {
				const label = t(fieldLabelKey(field.key)) || field.key;
				const pending = draft[field.key];
				const disabled = !canEdit || saving;
				const inputId = `${PANEL_ID}-field-${field.key}`;
				if (field.kind === "switch") {
					const checked = typeof pending === "boolean" ? pending : field.value === true;
					return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "row",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
							className: "fieldLabel",
							htmlFor: inputId,
							children: label
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							id: inputId,
							type: "checkbox",
							checked,
							disabled,
							onChange: (event) => update(field.key, event.target.checked)
						})]
					}, field.key);
				}
				if (field.kind === "select") {
					const value = typeof pending === "string" ? pending : String(field.value ?? "");
					return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "row",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
							className: "fieldLabel",
							htmlFor: inputId,
							children: label
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("select", {
							id: inputId,
							value,
							disabled,
							onChange: (event) => update(field.key, event.target.value),
							children: (field.options ?? []).map((option) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
								value: option,
								children: option
							}, option))
						})]
					}, field.key);
				}
				const isSecret = field.kind === "secret";
				const revealed = revealedFields[field.key] === true;
				const value = pending !== void 0 ? String(pending) : isSecret ? "" : String(field.value ?? "");
				const placeholder = isSecret ? field.set === true ? t("configSecretStored") : t("configSecretEmpty") : "";
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "row",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
						className: "fieldLabel",
						htmlFor: inputId,
						children: label
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: "inputWrap",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
							id: inputId,
							type: isSecret && !revealed ? "password" : field.kind === "number" ? "number" : "text",
							value,
							placeholder,
							disabled,
							autoComplete: "off",
							spellCheck: false,
							onChange: (event) => update(field.key, event.target.value)
						}), isSecret ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "eye",
							"aria-label": revealed ? t("secretHide") : t("secretReveal"),
							"aria-pressed": revealed,
							title: revealed ? t("secretHide") : t("secretReveal"),
							disabled,
							onClick: () => toggleReveal(field.key),
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(EyeIcon, { off: revealed })
						}) : null]
					})]
				}, field.key);
			}
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", { children: t("configHeading") }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "panel",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "hint",
						children: canEdit ? t("configIntro") : t("configReadOnly")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "form",
						children: visible.map(control)
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "actions",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "primary",
							disabled: !canEdit || saving,
							onClick: () => void save(),
							children: saving ? t("configSaving") : t("configSave")
						})
					}),
					note === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: note.ok ? "notice" : "error",
						children: note.text
					})
				]
			})] });
		}
		//#endregion
		//#region src/client/styles.ts
		/**
		* The panel stylesheet.
		*
		* Two rules make plugin UI look like the Harness rather than beside it:
		*
		*  - every color is a `--dsw-alias-*` theme token, never a literal, so light
		*    and dark both work and a renamed token degrades instead of breaking;
		*  - the tag is created from the bundle's own factory body, so the client
		*    module system claims it and removes it when the plugin is disabled.
		*
		* Selectors hang off one plugin-unique root class rather than repeating a
		* prefix on every rule, which keeps the sheet readable and is exactly as
		* collision-proof: nothing outside this subtree can match.
		*
		* Geometry and type follow the repo's `STYLES.md`: a centred 960px column that
		* owns its own scrolling, a 20px page title, 13px body, 12px table, 8–12px
		* radii, and `color-mix` tints held to 10%.
		*
		* @module dsh-notify-push/client/styles
		*/
		/** Id of the stylesheet tag, so injection stays idempotent. */
		const STYLE_ID = "dsh-notify-push-style";
		/** Class on the panel's outermost element; every rule below hangs off it. */
		const ROOT_CLASS = "dsh-notify-push-page";
		/** Theme-token-only stylesheet for the settings section. */
		const PANEL_CSS = `
/* The section body, not a page. The Settings shell renders this into its own
   scrolling container (flex:1; min-height:0; padding:0 24px 24px; overflow-y:auto),
   so this rule deliberately sets no height, no scroll, no max-width and no
   horizontal padding — any of those would double what the shell already does.
   The page geometry in the repo style contract applies to a centre-column view,
   which this is not. */
.${ROOT_CLASS}{
  color-scheme:light dark;
  display:flex;flex-direction:column;gap:24px;
  box-sizing:border-box;
  color:var(--dsw-alias-label-primary);
  font-size:13px;line-height:20px;
  -webkit-font-smoothing:antialiased;
}
/* The panel supplies the top padding; a small nudge keeps the heading off the
   nav's edge without the main window's frame-clearance rule, which belongs to a
   view pinned under the title bar rather than to a modal. */
.${ROOT_CLASS} > header{padding-top:4px;display:flex;flex-direction:column;gap:8px}
.${ROOT_CLASS} h1{margin:0;font-size:20px;font-weight:500;line-height:28px}
/* Version chip beside the title, per the repo style contract: 12px/500 in
   label-caption, nudged 6px off the title, tabular figures so "0.1.10" does not
   jitter the title's width when it rolls over. The mandatory author credit is a
   second text run in this same span, so it takes all of the above and adds no
   styling of its own. */
.${ROOT_CLASS} h1 .version{
  margin-left:6px;font-size:12px;font-weight:500;line-height:1;
  color:var(--dsw-alias-label-caption);
  font-variant-numeric:tabular-nums;
}
.${ROOT_CLASS} h2{margin:0;font-size:13px;font-weight:600;line-height:20px}
.${ROOT_CLASS} .intro{margin:0;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:20px;max-width:64ch}
.${ROOT_CLASS} .actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:4px}

.${ROOT_CLASS} button{
  font:inherit;font-size:12.5px;line-height:18px;
  border:1px solid transparent;border-radius:8px;padding:6px 12px;cursor:pointer;
  background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary);
}
.${ROOT_CLASS} button:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-active)}
.${ROOT_CLASS} button:disabled{opacity:.45;cursor:default}
.${ROOT_CLASS} button.primary{background:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary-foreground)}
.${ROOT_CLASS} button.primary:hover:not(:disabled){background:var(--dsw-alias-button-primary-hover)}
.${ROOT_CLASS} :focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}

.${ROOT_CLASS} section{display:flex;flex-direction:column;gap:12px}
.${ROOT_CLASS} .panel{
  border:1px solid var(--dsw-alias-border-l2);border-radius:12px;
  background:var(--dsw-alias-bg-layer-1);padding:16px;
  display:flex;flex-direction:column;gap:12px;
}
.${ROOT_CLASS} .grid{display:grid;grid-template-columns:max-content 1fr;gap:8px 20px}
.${ROOT_CLASS} .key{color:var(--dsw-alias-label-secondary)}
.${ROOT_CLASS} .value{word-break:break-word}
.${ROOT_CLASS} .mono{font-family:var(--dsw-font-family-mono,ui-monospace,SFMono-Regular,Menlo,monospace);font-size:12px}

.${ROOT_CLASS} .chip{
  display:inline-flex;align-items:center;gap:6px;
  border:0.5px solid var(--dsw-alias-border-l3);border-radius:999px;
  padding:3px 10px;font-size:11px;line-height:16px;font-weight:500;
  color:var(--dsw-alias-label-tertiary);
}
.${ROOT_CLASS} .chip[data-on=true]{
  color:var(--dsw-alias-state-success-primary);
  border-color:color-mix(in srgb, var(--dsw-alias-state-success-primary) 30%, transparent);
}
.${ROOT_CLASS} .chips{display:flex;flex-wrap:wrap;gap:8px}

.${ROOT_CLASS} .preview{
  border:1px solid var(--dsw-alias-border-l2);border-radius:12px;
  background:var(--dsw-alias-bg-module-platform);padding:12px 14px;
  display:flex;flex-direction:column;gap:4px;max-width:52ch;
}
.${ROOT_CLASS} .preview .ptitle{font-size:13px;font-weight:600;line-height:18px}
.${ROOT_CLASS} .preview .pbody{font-size:13px;line-height:18px;color:var(--dsw-alias-label-secondary);white-space:pre-line}

/* The subscribe fields carry a value the user has to retype on a phone.
   \`user-select:all\` makes one click take the whole string, which is the
   difference between a copyable topic and a 36-character transcription. */
.${ROOT_CLASS} .stack{display:flex;flex-direction:column;gap:10px}
.${ROOT_CLASS} .field{
  display:block;width:100%;box-sizing:border-box;
  border:1px solid var(--dsw-alias-border-l2);border-radius:8px;
  background:var(--dsw-alias-bg-module-platform);padding:6px 10px;
  font-size:12px;line-height:18px;
  font-family:var(--dsw-font-family-mono,ui-monospace,SFMono-Regular,Menlo,monospace);
  user-select:all;cursor:text;word-break:break-all;
}
.${ROOT_CLASS} .fieldLabel{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);margin-bottom:2px}

/* The configuration form. A two-column grid keeps every label aligned with its
   control, and min-width:0 stops a long server URL from blowing out the column. */
.${ROOT_CLASS} .form{display:flex;flex-direction:column;gap:10px}
.${ROOT_CLASS} .row{display:grid;grid-template-columns:minmax(140px,220px) 1fr;align-items:center;gap:12px}
.${ROOT_CLASS} .row .fieldLabel{margin:0}
.${ROOT_CLASS} input[type=text],
.${ROOT_CLASS} input[type=password],
.${ROOT_CLASS} input[type=number],
.${ROOT_CLASS} select{
  font:inherit;font-size:12px;line-height:18px;box-sizing:border-box;
  width:100%;min-width:0;padding:5px 9px;
  border:1px solid var(--dsw-alias-border-l2);border-radius:8px;
  background:var(--dsw-alias-bg-module-platform);color:var(--dsw-alias-label-primary);
}
.${ROOT_CLASS} input::placeholder{color:var(--dsw-alias-label-tertiary)}
.${ROOT_CLASS} input:disabled,
.${ROOT_CLASS} select:disabled{opacity:.5}
/* brand-primary is the sanctioned accent for switches, per the style contract. */
.${ROOT_CLASS} input[type=checkbox]{width:14px;height:14px;accent-color:var(--dsw-alias-brand-primary)}

/* A secret input with its reveal button sitting inside the field, so the
   affordance is attached to the value it affects rather than a global switch. */
.${ROOT_CLASS} .inputWrap{position:relative;display:block;min-width:0}
.${ROOT_CLASS} .inputWrap input{padding-right:34px}
.${ROOT_CLASS} .eye{
  position:absolute;top:50%;right:5px;transform:translateY(-50%);
  display:inline-flex;align-items:center;justify-content:center;
  width:24px;height:24px;padding:0;border:0;border-radius:6px;
  background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer;
}
.${ROOT_CLASS} .eye:hover:not(:disabled){
  background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary);
}
.${ROOT_CLASS} .eye:disabled{opacity:.45;cursor:default}

.${ROOT_CLASS} table{width:100%;border-collapse:collapse;font-size:12px}
.${ROOT_CLASS} th{
  text-align:left;font-weight:500;color:var(--dsw-alias-label-secondary);
  padding:6px 8px;border-bottom:1px solid var(--dsw-alias-border-l2);
}
.${ROOT_CLASS} td{padding:6px 8px;border-bottom:1px solid var(--dsw-alias-border-l2);vertical-align:top}
.${ROOT_CLASS} tbody tr:last-child td{border-bottom:none}
.${ROOT_CLASS} td.detail{color:var(--dsw-alias-label-secondary);word-break:break-word;max-width:44ch}

.${ROOT_CLASS} .badge{display:inline-block;border-radius:999px;padding:2px 8px;font-size:11px;line-height:16px;font-weight:500}
.${ROOT_CLASS} .badge[data-outcome=sent]{
  color:var(--dsw-alias-state-success-primary);
  background:color-mix(in srgb, var(--dsw-alias-state-success-primary) 10%, transparent);
}
.${ROOT_CLASS} .badge[data-outcome=failed]{
  color:var(--dsw-alias-state-error-primary);
  background:color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent);
}
.${ROOT_CLASS} .badge[data-outcome=suppressed]{
  color:var(--dsw-alias-label-tertiary);
  background:var(--dsw-alias-bg-module-platform);
}

.${ROOT_CLASS} .counters{display:flex;gap:24px;font-size:12px;color:var(--dsw-alias-label-secondary)}
.${ROOT_CLASS} .counters b{display:block;font-size:16px;font-weight:500;color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums}
.${ROOT_CLASS} .error{color:var(--dsw-alias-state-error-primary)}
.${ROOT_CLASS} .notice{color:var(--dsw-alias-state-success-primary)}
.${ROOT_CLASS} .hint{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:18px}
`;
		/** Append the stylesheet once per document. */
		function injectStyles() {
			if (typeof document === "undefined") return;
			if (document.getElementById("dsh-notify-push-style") !== null) return;
			const style = document.createElement("style");
			style.id = STYLE_ID;
			style.textContent = PANEL_CSS;
			document.head.append(style);
		}
		//#endregion
		//#region src/client/SettingsSection.tsx
		/**
		* The Notify Push section of the Settings panel.
		*
		* It answers three questions and nothing else: where are notifications going,
		* which events are armed, and did the last few deliveries actually land. The
		* "send test" button is the one action, because the only honest way to confirm
		* a phone-push path is to make the phone buzz.
		*
		* The Settings shell supplies the chrome — the nav entry, the panel, and the
		* scrolling container this is rendered into — so the component deliberately owns
		* no page geometry: no `height`, no second scroll, no horizontal padding. It is
		* a plain column that grows downwards inside the shell's `.options` area.
		*
		* The component receives its translate seat through props; it never imports the
		* locale service. Everything else arrives from the host half over the plugin's
		* own routes.
		*
		* @module dsh-notify-push/client/SettingsSection
		*/
		/**
		* The author credit the style contract prints inside the version chip, to the
		* right of the version itself (`STYLES.md`: `"v" + version + " Author: …"`).
		*/
		const AUTHOR_CREDIT = "Author: icrefin [icrefinai@gmail.com]";
		/** Human-readable form of an unknown thrown value. */
		function messageOf(error) {
			return error instanceof Error ? error.message : String(error);
		}
		/**
		* Read one JSON route.
		* @param path - route path.
		* @returns the parsed payload.
		* @throws when the response is not ok.
		*/
		async function getJson(path) {
			const response = await fetch(path, { headers: { accept: "application/json" } });
			if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
			return await response.json();
		}
		/**
		* POST one bodyless JSON route.
		* @param path - route path.
		* @returns the parsed payload.
		* @throws when the response is not ok.
		*/
		async function postJson(path) {
			const response = await fetch(path, {
				method: "POST",
				headers: { accept: "application/json" }
			});
			if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
			return await response.json();
		}
		/**
		* Render an ISO timestamp as a local wall-clock time.
		* @param iso - ISO 8601 string.
		* @returns `HH:MM:SS`, or the raw value when it will not parse.
		*/
		function timeOf(iso) {
			const date = new Date(iso);
			return Number.isNaN(date.getTime()) ? iso : date.toLocaleTimeString();
		}
		/**
		* The one-line explanation of how a delivery ended.
		* @param entry - the history row.
		* @returns the detail column text.
		*/
		function detailOf(entry) {
			if (entry.outcome === "sent") return `${entry.ms} ms`;
			if (entry.outcome === "failed") return entry.error ?? "failed";
			return entry.reason ?? "suppressed";
		}
		/**
		* Render the triggers as chips, so the section shows at a glance which events
		* are armed rather than making the reader compare config values.
		* @param props - the trigger states and the translate seat.
		* @returns the chip row.
		*/
		function Triggers({ triggers, t }) {
			const rows = [
				{
					key: "idle",
					label: t("triggerIdle")
				},
				{
					key: "error",
					label: t("triggerError")
				},
				{
					key: "approval",
					label: t("triggerApproval")
				},
				{
					key: "question",
					label: t("triggerQuestion")
				}
			];
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "chips",
				children: rows.map(({ key, label }) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
					className: "chip",
					"data-on": triggers[key],
					children: [
						label,
						" · ",
						triggers[key] ? t("armed") : t("disarmed")
					]
				}, key))
			});
		}
		/**
		* Render the settings section.
		* @param props - the framework-injected translate seat.
		* @returns the section element tree.
		*/
		function SettingsSection({ t }) {
			const [status, setStatus] = (0, react.useState)(void 0);
			const [entries, setEntries] = (0, react.useState)([]);
			const [error, setError] = (0, react.useState)(void 0);
			const [loading, setLoading] = (0, react.useState)(true);
			const [sending, setSending] = (0, react.useState)(false);
			const [note, setNote] = (0, react.useState)(void 0);
			const load = (0, react.useCallback)(async () => {
				setLoading(true);
				setError(void 0);
				try {
					const [nextStatus, history] = await Promise.all([getJson(CLIENT_API.status), getJson(CLIENT_API.history)]);
					setStatus(nextStatus);
					setEntries(history.entries);
				} catch (caught) {
					setError(messageOf(caught));
				} finally {
					setLoading(false);
				}
			}, []);
			(0, react.useEffect)(() => {
				load();
			}, [load]);
			const sendTest = (0, react.useCallback)(async () => {
				setSending(true);
				setNote(void 0);
				try {
					const result = await postJson(CLIENT_API.test);
					const outcome = result.entry.outcome;
					setNote(outcome === "sent" ? {
						ok: true,
						text: t("testSent")
					} : {
						ok: false,
						text: `${t("testBlocked")} ${result.entry.error ?? result.entry.reason ?? ""}`.trim()
					});
					await load();
				} catch (caught) {
					setNote({
						ok: false,
						text: `${t("testBlocked")} ${messageOf(caught)}`
					});
				} finally {
					setSending(false);
				}
			}, [load, t]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: ROOT_CLASS,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", { children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("h1", { children: [t("title"), status === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "version",
							children: `v${status.version} ${AUTHOR_CREDIT}`
						})] }),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "intro",
							children: t("intro")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "actions",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "primary",
								onClick: () => void sendTest(),
								disabled: sending || loading,
								children: sending ? t("sending") : t("sendTest")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => void load(),
								disabled: loading,
								children: loading ? t("loading") : t("refresh")
							})]
						})
					] }),
					error === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "error",
						children: [
							t("requestFailed"),
							": ",
							error
						]
					}),
					note === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: note.ok ? "notice" : "error",
						children: note.text
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", { children: t("statusHeading") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "panel",
						children: status === void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "hint",
							children: t("loading")
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "grid",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "key",
										children: t("provider")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "value mono",
										children: status.provider
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "key",
										children: t("target")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "value mono",
										children: status.configured ? status.target : t("notConfigured")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "key",
										children: t("host")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "value mono",
										children: status.host
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "key",
										children: t("state")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "value",
										children: status.enabled ? t("stateOn") : t("stateOff")
									})
								]
							}),
							status.problem === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "hint",
								children: status.problem
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "counters",
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("b", { children: status.counters.sent }), t("sent")] }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("b", { children: status.counters.failed }), t("failed")] }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("b", { children: status.counters.suppressed }), t("suppressed")] })
								]
							})
						] })
					})] }),
					status === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConfigForm, {
							fields: status.fields,
							canEdit: status.canEdit,
							provider: status.provider,
							t,
							onSaved: setStatus
						}),
						status.subscribe === void 0 ? null : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", { children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", { children: t("subscribeHeading") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "panel",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "stack",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "fieldLabel",
										children: t("subscribeServer")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", {
										className: "field",
										children: status.subscribe.server
									})] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "fieldLabel",
										children: t("subscribeTopic")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", {
										className: "field",
										children: status.subscribe.topic
									})] })]
								})
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "hint",
								children: t("subscribeNote")
							})
						] }),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", { children: t("triggersHeading") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Triggers, {
							triggers: status.triggers,
							t
						})] }),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", { children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", { children: t("sampleHeading") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "preview",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "ptitle",
									children: status.sample.title
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "pbody",
									children: status.sample.body
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "hint",
								children: t("sampleNote")
							})
						] })
					] }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", { children: t("recentHeading") }), entries.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "hint",
						children: t("recentEmpty")
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("table", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", { children: t("colTime") }),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", { children: t("colEvent") }),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", { children: t("colOutcome") }),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", { children: t("colDetail") })
					] }) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("tbody", { children: entries.map((entry, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", {
							className: "mono",
							children: timeOf(entry.ts)
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: entry.title }),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "badge",
							"data-outcome": entry.outcome,
							children: entry.outcome === "sent" ? t("outcomeSent") : entry.outcome === "failed" ? t("outcomeFailed") : t("outcomeSuppressed")
						}) }),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", {
							className: "detail",
							children: detailOf(entry)
						})
					] }, `${entry.ts}-${index}`)) })] })] })
				]
			});
		}
		//#endregion
		//#region src/client/index.tsx
		/**
		* Where the section sits in the settings navigation.
		*
		* The shell's own sections use `-10` (Account) and `0` (General); a positive
		* order puts a plugin's section after the built-ins rather than between them.
		*/
		const SECTION_ORDER = 40;
		/**
		* Register the settings section.
		*
		* An external plugin must never take the web shell down with it, so mounting
		* failures are logged rather than thrown: the shell fails the whole boot when a
		* plugin's `apply` throws.
		*
		* @param ctx - client root context carrying the slot and locale services.
		*/
		function apply(ctx) {
			try {
				ctx.effect(() => ctx.locale.register(NS, {
					en,
					zh
				}), "dsh-notify-push: dictionaries");
				const t = ctx.locale.bind(NS);
				ctx.effect(() => ctx.slots.inject("settings.section", () => ctx.slots.register({
					name: "settings.section",
					id: PANEL_ID,
					order: SECTION_ORDER,
					label: () => t("panel"),
					locale: NS
				}, SettingsSection)), "dsh-notify-push: settings section");
			} catch (error) {
				console.warn("[dsh-notify-push] the settings section could not mount", error);
			}
		}
		injectStyles();
		//#endregion
		exports.NS = NS;
		exports.PANEL_ID = PANEL_ID;
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map