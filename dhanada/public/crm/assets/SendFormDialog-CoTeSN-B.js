import {
	W as ye,
	o as l,
	c as r,
	a as t,
	n as O,
	b as u,
	a3 as _e,
	u as a,
	_ as x,
	g as y,
	ap as Ve,
	aq as je,
	ar as we,
	as as $e,
	at as Me,
	au as Ce,
	k as _,
	av as Re,
	w as q,
	a2 as ne,
	m as de,
	t as W,
	e as p,
	aw as Le,
	ax as Ne,
	ay as Fe,
	az as Be,
	E as Pe,
	aA as We,
	aB as Oe,
	aC as De,
	aD as Ie,
	aE as Ue,
	p as qe,
	aF as He,
	x as d,
	aG as Ke,
	I as ce,
	f as K,
	q as oe,
	aH as ze,
	K as ee,
	j as fe,
	F as H,
	r as Y,
	z as te,
	A as X,
	ac as Se,
	l as be,
	aI as Ge,
	v as xe,
	S as Qe,
	aJ as Je,
	O as ke,
	M as ge,
	L as Ae,
	C as Ye,
	V as Xe,
} from "./index-CCWvChXv.js";
import { c as Ze } from "./crmContactUtils-BvJvsaDs.js";
const et = ["aria-orientation"],
	tt = ["aria-orientation"],
	at = ye({
		__name: "Divider",
		props: {
			orientation: { default: "horizontal" },
			align: { default: "center" },
			flexItem: { type: Boolean },
			action: {},
		},
		setup(V) {
			const h = V,
				s = y(() =>
					h.action ? Ve({ size: "sm", variant: "outline" }, h.action) : void 0
				),
				D = y(() => h.action?.onClick),
				f = y(() => {
					let j = { horizontal: "border-t-[1px] w-full", vertical: "border-s-[1px]" }[
							h.orientation
						],
						g = h.flexItem ? "self-stretch h-auto" : "h-full";
					return [j, g];
				}),
				N = y(() => {
					let j = ["relative whitespace-nowrap border-0 border-outline-gray-2"];
					if (h.orientation === "horizontal") {
						let R = {
							center: "justify-center",
							start: "justify-start ps-4",
							end: "justify-end pe-4",
						}[h.align];
						return [...j, "flex w-full min-h-7 items-center", R];
					}
					let g = h.flexItem ? "self-stretch" : "h-full",
						M = {
							center: "items-center",
							start: "items-start pt-4",
							end: "items-end pb-4",
						}[h.align];
					return [...j, "flex justify-center", g, M];
				}),
				A = y(
					() =>
						({
							horizontal: "inset-x-0 top-1/2 -translate-y-1/2 border-t-[1px]",
							vertical: "inset-y-0 left-1/2 -translate-x-1/2 border-s-[1px]",
						}[h.orientation])
				);
			return (j, g) =>
				h.action
					? (l(),
					  r(
							"div",
							{ key: 0, class: O(N.value) },
							[
								t(
									"div",
									{
										role: "separator",
										"aria-orientation": h.orientation,
										class: O([
											"absolute border-0 border-outline-gray-2",
											A.value,
										]),
									},
									null,
									10,
									et
								),
								u(
									a(x),
									_e(s.value, { class: "relative z-10", onClick: D.value }),
									null,
									16,
									["onClick"]
								),
							],
							2
					  ))
					: (l(),
					  r(
							"hr",
							{
								key: 1,
								class: O(["border-0 border-outline-gray-2", f.value]),
								"aria-orientation":
									h.orientation === "vertical" ? "vertical" : void 0,
							},
							null,
							10,
							tt
					  ));
		},
	}),
	lt = {},
	st = { class: "fui-skeleton animate-pulse bg-surface-gray-3", "aria-hidden": "true" };
function nt(V, h) {
	return l(), r("div", st);
}
const ue = je(lt, [["render", nt]]),
	Te = Symbol("RadioGroupContext"),
	ot = { class: "flex flex-col items-start gap-0.5 text-start" },
	it = ["id"],
	rt = ["id"],
	ut = ye({
		__name: "Radio",
		props: {
			value: { type: [String, Number, Boolean] },
			disabled: { type: Boolean, default: !1 },
			label: {},
			description: {},
			id: {},
		},
		setup(V) {
			const h = V,
				s = we();
			$e();
			const D = Me(Te, null);
			if (!D) throw new Error("[frappe-ui] <Radio> must be used inside a <RadioGroup>.");
			const f = y(() => D.size.value),
				N = y(() => D.padded.value),
				A = y(() => D.disabled.value || h.disabled),
				j = Ce(),
				g = y(() => h.id ?? j),
				M = y(() => `${g.value}-label`),
				R = y(() => `${g.value}-description`),
				w = y(() => !!(h.description || s.description)),
				v = y(() => {
					const c = [
						"group flex items-start gap-2 rounded-4 text-start transition-colors",
						"focus:outline-none focus-visible:focus-ring",
						A.value ? "cursor-not-allowed" : "cursor-pointer",
					];
					return (
						N.value &&
							(c.push(
								w.value
									? f.value === "md"
										? "px-3 py-2"
										: "px-1.5 py-1.5"
									: f.value === "md"
									? "h-8 items-center px-3"
									: f.value === "sm"
									? "h-7 items-center px-1.5"
									: "h-6 items-center px-1.5"
							),
							A.value || c.push("hover:bg-surface-gray-3 active:bg-surface-gray-4")),
						c
					);
				}),
				L = y(() => {
					const { control: c, offset: B } =
							f.value === "md"
								? {
										control:
											"size-4 group-data-[state=checked]:border-[4.5px]",
										offset: "mt-[2.5px]",
								  }
								: f.value === "sm"
								? {
										control: "size-3.5 group-data-[state=checked]:border-4",
										offset: "mt-[3.5px]",
								  }
								: {
										control:
											"size-[13px] group-data-[state=checked]:border-[3.7px]",
										offset: "mt-1",
								  },
						T = [
							"box-border shrink-0 rounded-full border bg-surface-base transition-colors",
							w.value || !N.value ? B : "",
							c,
						];
					return A.value
						? (T.push(
								"border-outline-gray-3 bg-surface-base",
								"group-data-[state=checked]:border-[color:var(--surface-gray-5)]"
						  ),
						  T)
						: (T.push(
								"border-outline-gray-4 group-hover:border-outline-gray-5 group-active:border-outline-gray-6",
								"group-data-[state=checked]:border-[color:var(--surface-gray-10)]",
								"group-[[data-state=checked]:hover]:border-[color:var(--surface-gray-9)]",
								"group-[[data-state=checked]:active]:border-[color:var(--surface-gray-8)]"
						  ),
						  T);
				}),
				C = y(() => [
					"block text-base leading-normal select-none",
					A.value ? "text-ink-gray-4" : "text-ink-gray-7",
				]),
				I = y(() => [
					"block text-sm leading-normal select-none",
					A.value ? "text-ink-gray-3" : "text-ink-gray-5",
				]);
			return (c, B) => (
				l(),
				_(
					a(Re),
					{
						id: g.value,
						value: h.value,
						disabled: h.disabled,
						"aria-labelledby": h.label || c.$slots.label ? M.value : void 0,
						"aria-describedby": w.value ? R.value : void 0,
						class: O(v.value),
						"data-slot": "control",
						"data-size": f.value,
					},
					{
						default: q(() => [
							t("span", { class: O(L.value), "aria-hidden": "true" }, null, 2),
							t("span", ot, [
								h.label || c.$slots.label
									? (l(),
									  r(
											"span",
											{
												key: 0,
												id: M.value,
												"data-slot": "label",
												class: O(C.value),
											},
											[ne(c.$slots, "label", {}, () => [de(W(h.label), 1)])],
											10,
											it
									  ))
									: p("", !0),
								w.value
									? (l(),
									  r(
											"span",
											{
												key: 1,
												id: R.value,
												"data-slot": "description",
												class: O(I.value),
											},
											[
												ne(c.$slots, "description", {}, () => [
													de(W(h.description), 1),
												]),
											],
											10,
											rt
									  ))
									: p("", !0),
							]),
						]),
						_: 3,
					},
					8,
					[
						"id",
						"value",
						"disabled",
						"aria-labelledby",
						"aria-describedby",
						"class",
						"data-size",
					]
				)
			);
		},
	}),
	dt = { key: 1, class: "mt-1" },
	ct = ye({
		inheritAttrs: !1,
		__name: "RadioGroup",
		props: He(
			{
				modelValue: { type: [String, Number, Boolean] },
				size: { default: "sm" },
				padded: { type: Boolean, default: !1 },
				disabled: { type: Boolean, default: !1 },
				orientation: { default: "vertical" },
				loop: { type: Boolean, default: !0 },
				name: {},
				label: {},
				description: {},
				error: {},
				required: { type: Boolean },
				id: {},
			},
			{ modelValue: { type: [String, Number, Boolean] }, modelModifiers: {} }
		),
		emits: ["update:modelValue"],
		setup(V, { expose: h }) {
			const s = V,
				D = Le(V, "modelValue"),
				f = we(),
				N = Ne(),
				A = d(null),
				j = y(() =>
					Object.fromEntries(
						Object.entries(N).filter(([k]) => k !== "class" && k !== "style")
					)
				);
			h({
				focus: (k) => {
					const S = A.value?.$el;
					if (!S) return;
					(
						S.querySelector('[role="radio"][data-state="checked"]') ??
						S.querySelector('[role="radio"]:not([disabled])') ??
						S.querySelector('[role="radio"]')
					)?.focus(k);
				},
			}),
				$e();
			const g = Ce(),
				M = y(() => s.name ?? `radio-group-${g}`),
				{
					labelId: R,
					descriptionId: w,
					errorMessageId: v,
					labelledBy: L,
					describedBy: C,
					hasError: I,
					errorLines: c,
					showDescription: B,
					dataAttrs: T,
				} = Fe(s, {
					size: () => s.size,
					disabled: () => s.disabled,
					hasLabelSlot: () => !!f.label,
					hasDescriptionSlot: () => !!f.description,
				}),
				F = y(() => {
					const k = s.orientation === "vertical",
						S = s.padded ? "" : k ? "gap-y-1.5" : "gap-x-4";
					return [
						"flex",
						k ? "flex-col" : "flex-row flex-wrap items-center",
						S,
						s.label || f.label ? "mt-1.5" : "",
					];
				});
			return (
				Ke(Te, {
					size: y(() => s.size),
					padded: y(() => s.padded),
					disabled: y(() => s.disabled),
				}),
				(k, S) => (
					l(),
					r(
						"div",
						{ class: O(a(N).class), style: qe(a(N).style) },
						[
							s.label || k.$slots.label
								? (l(),
								  _(
										Be,
										{
											key: 0,
											id: a(R),
											label: s.label,
											required: s.required,
											color: "gray-7",
											disabled: s.disabled,
											class: "select-none",
										},
										Pe({ _: 2 }, [
											k.$slots.label
												? {
														name: "default",
														fn: q((E) => [
															ne(k.$slots, "label", We(Oe(E))),
														]),
														key: "0",
												  }
												: void 0,
										]),
										1032,
										["id", "label", "required", "disabled"]
								  ))
								: p("", !0),
							u(
								a(De),
								_e(
									{
										ref_key: "rootRef",
										ref: A,
										"model-value": D.value,
										"onUpdate:modelValue":
											S[0] || (S[0] = (E) => (D.value = E)),
										name: M.value,
										disabled: s.disabled,
										required: s.required,
										orientation: s.orientation,
										loop: s.loop,
										"aria-labelledby": a(L),
										"aria-describedby": a(C),
										"aria-invalid": a(I) || void 0,
										"aria-errormessage": a(I) ? a(v) : void 0,
										class: F.value,
									},
									{ ...a(T), ...j.value }
								),
								{ default: q(() => [ne(k.$slots, "default")]), _: 3 },
								16,
								[
									"model-value",
									"name",
									"disabled",
									"required",
									"orientation",
									"loop",
									"aria-labelledby",
									"aria-describedby",
									"aria-invalid",
									"aria-errormessage",
									"class",
								]
							),
							a(B) || a(I) || k.$slots.description
								? (l(),
								  r("div", dt, [
										a(B) || k.$slots.description
											? (l(),
											  _(
													Ie,
													{
														key: 0,
														id: a(w),
														description: s.description,
														disabled: s.disabled,
													},
													{
														default: q(() => [
															k.$slots.description
																? ne(
																		k.$slots,
																		"description",
																		{},
																		void 0,
																		void 0,
																		0
																  )
																: p("", !0),
														]),
														_: 3,
													},
													8,
													["id", "description", "disabled"]
											  ))
											: p("", !0),
										a(I)
											? (l(),
											  _(Ue, { key: 1, id: a(v), lines: a(c) }, null, 8, [
													"id",
													"lines",
											  ]))
											: p("", !0),
								  ]))
								: p("", !0),
						],
						6
					)
				)
			);
		},
	}),
	pt = { class: "space-y-4" },
	mt = {
		class: "flex items-center justify-between gap-3 pb-2.5 border-b border-outline-gray-1 flex-wrap",
	},
	vt = { class: "flex items-center gap-2" },
	ft = { class: "flex items-center gap-2" },
	bt = { class: "flex items-center justify-between pb-3 border-b border-outline-blue-1" },
	gt = { class: "flex items-center gap-2.5" },
	yt = {
		class: "w-8 h-8 rounded-4 bg-surface-blue-2 text-[#032e92] flex items-center justify-center",
	},
	ht = { class: "text-xs font-bold text-ink-gray-9" },
	xt = { class: "text-xs text-ink-gray-6" },
	kt = { class: "flex items-center gap-2" },
	_t = {
		class: "flex-1 bg-surface-base border border-outline-gray-1 rounded-4 px-3 py-1.5 text-xs flex items-center justify-between",
	},
	wt = { key: 0, class: "text-ink-gray-9" },
	$t = { key: 1, class: "text-ink-red-6 italic" },
	Ct = { key: 0, class: "flex items-center gap-2" },
	zt = { class: "flex items-center gap-2" },
	St = { class: "flex items-center justify-between pt-1" },
	At = { key: 2, class: "space-y-3 py-2" },
	Tt = { class: "flex items-center justify-between" },
	Et = {
		key: 3,
		class: "py-12 px-4 text-center rounded-6 border border-dashed border-outline-gray-2 bg-surface-gray-1 flex flex-col items-center gap-2",
	},
	Vt = { class: "text-xs text-ink-gray-6 max-w-sm mx-auto mb-2" },
	jt = { key: 0, class: "text-ink-gray-9" },
	Mt = { key: 1 },
	Rt = { key: 4, class: "flex items-center gap-1.5 flex-wrap pt-1" },
	Lt = { key: 5, class: "space-y-3.5" },
	Nt = {
		class: "p-4 border-b border-outline-gray-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
	},
	Ft = { class: "flex items-start gap-3 min-w-0" },
	Bt = { class: "min-w-0" },
	Pt = { class: "flex items-center gap-1.5 flex-wrap" },
	Wt = { class: "text-xs sm:text-sm font-bold text-ink-gray-9 mt-1 truncate" },
	Ot = { class: "flex items-center gap-1.5 text-xs text-ink-gray-5 shrink-0" },
	Dt = {
		class: "px-4 py-2 bg-surface-gray-1 text-xs text-ink-gray-6 border-b border-outline-gray-1 flex flex-wrap items-center justify-between gap-2",
	},
	It = { class: "flex flex-wrap items-center gap-x-4 gap-y-1 min-w-0" },
	Ut = { class: "truncate max-w-full" },
	qt = { class: "text-ink-gray-9" },
	Ht = { class: "truncate max-w-full" },
	Kt = { class: "text-ink-gray-9" },
	Gt = { class: "p-4" },
	Qt = {
		key: 0,
		class: "text-xs text-ink-gray-9 whitespace-pre-wrap break-words leading-relaxed",
	},
	Jt = ["innerHTML"],
	Yt = { key: 2, class: "text-xs italic text-ink-gray-5" },
	Xt = {
		key: 3,
		class: "absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-white to-transparent pointer-events-none",
	},
	Zt = {
		class: "mt-3 pt-3 border-t border-outline-gray-1 flex flex-wrap items-center justify-between gap-2",
	},
	ea = { class: "flex items-center gap-2" },
	ta = { key: 0, class: "flex items-center gap-1.5 flex-wrap" },
	aa = { key: 6, class: "pt-2 text-center" },
	la = 20,
	Qa = {
		__name: "EmailConversations",
		props: {
			doctype: { type: String, required: !0 },
			docName: { type: String, required: !0 },
			contactEmail: { type: String, default: "" },
			initialConversations: { type: Array, default: null },
			initialTotal: { type: Number, default: 0 },
			initialHasMore: { type: Boolean, default: !1 },
			autoFocusComposer: { type: Boolean, default: !1 },
		},
		emits: ["countChange"],
		setup(V, { emit: h }) {
			const s = V,
				D = h,
				f = d(s.initialConversations || []),
				N = d(s.initialTotal),
				A = d(s.initialHasMore),
				j = d(1),
				g = d(s.initialConversations === null),
				M = d(!1),
				R = d(""),
				w = d(s.autoFocusComposer),
				v = d(""),
				L = d(""),
				C = d(""),
				I = d(!1),
				c = d(null),
				B = d(!1),
				T = d({ type: "", message: "" }),
				F = d("all"),
				k = be({}),
				S = be({}),
				E = d(null),
				z = y(() =>
					Array.from(new Set(f.value.map((e) => e.origin_label).filter(Boolean)))
				),
				$ = y(() =>
					F.value === "all" ? f.value : f.value.filter((e) => e.origin_label === F.value)
				);
			function b(e) {
				return e.name || `${e.communication_date}-${e.subject}`;
			}
			function Z(e) {
				return (e.sent_or_received || "").toLowerCase() === "sent";
			}
			function U(e) {
				const n = (e.content || "").trim();
				return (
					(e.text_content || "").trim() ||
					n
						.replace(/<[^>]+>/g, " ")
						.replace(/\s+/g, " ")
						.trim()
				);
			}
			function ae(e) {
				return U(e).length > 280 || (e.content && e.content.length > 400);
			}
			function Q(e) {
				return !!(
					e.has_attachment ||
					(Array.isArray(e.attachments) && e.attachments.length > 0)
				);
			}
			function pe(e) {
				const n = Array.isArray(e.attachments) ? e.attachments.length : 0;
				return n > 0 ? `${n} attachment${n > 1 ? "s" : ""}` : "Attachment";
			}
			function me(e) {
				return !e || typeof e != "string"
					? ""
					: Ge.sanitize(e, { USE_PROFILES: { html: !0 }, ADD_ATTR: ["target", "rel"] });
			}
			function J(e) {
				const n = b(e);
				k[n] = !k[n];
			}
			function ie(e) {
				const n = b(e);
				S[n] = S[n] === "plain" ? "auto" : "plain";
			}
			async function G(e = 1, n = !1, i = !1) {
				n ? (M.value = !0) : (g.value = !0), (R.value = "");
				try {
					const P = await te.getConversations(s.doctype, s.docName, e, la, i),
						se = Array.isArray(P.conversations) ? P.conversations : [],
						he = typeof P.total_count == "number" ? P.total_count : se.length,
						Ee = !!P.has_more;
					(f.value = n ? [...f.value, ...se] : se),
						(N.value = he),
						(A.value = Ee),
						(j.value = e),
						D("countChange", he);
				} catch (P) {
					R.value = P.message || "Failed to load email conversations.";
				} finally {
					(g.value = !1), (M.value = !1);
				}
			}
			ce(
				() => [s.docName, s.doctype],
				() => {
					s.docName &&
						(s.initialConversations &&
						s.initialConversations.length > 0 &&
						j.value === 1
							? ((f.value = s.initialConversations),
							  (N.value = s.initialTotal),
							  (A.value = s.initialHasMore),
							  (g.value = !1))
							: G(1, !1));
				},
				{ immediate: !0 }
			),
				ce(
					() => s.autoFocusComposer,
					(e) => {
						e && (w.value = !0);
					}
				);
			function re() {
				(w.value = !0), (c.value = null), (T.value = { type: "", message: "" });
			}
			function le() {
				(w.value = !1), (c.value = null), (T.value = { type: "", message: "" });
			}
			function ve(e) {
				w.value = !0;
				const n = e.subject || "";
				(v.value = n.toLowerCase().startsWith("re:") ? n : `Re: ${n}`),
					(c.value = e.name),
					(T.value = { type: "", message: "" }),
					Se(() => {
						E.value?.scrollIntoView({ behavior: "smooth", block: "center" });
					});
			}
			async function m() {
				if (!v.value.trim() || !L.value.trim()) {
					T.value = { type: "error", message: "Subject and message body are required." };
					return;
				}
				if (!s.contactEmail) {
					T.value = {
						type: "error",
						message: `This ${s.doctype} does not have a registered email address.`,
					};
					return;
				}
				(B.value = !0), (T.value = { type: "", message: "" });
				try {
					await te.sendEmail({
						doctype: s.doctype,
						name: s.docName,
						subject: v.value.trim(),
						content: L.value.trim(),
						cc: C.value.trim() || void 0,
						in_reply_to: c.value || void 0,
					}),
						X.success("Email sent and recorded successfully"),
						(v.value = ""),
						(L.value = ""),
						(C.value = ""),
						(c.value = null),
						(w.value = !1),
						await G(1, !1);
				} catch (e) {
					T.value = {
						type: "error",
						message: e.message || "Failed to send email. Check SMTP configuration.",
					};
				} finally {
					B.value = !1;
				}
			}
			function o() {
				G(1, !1, !0);
			}
			return (e, n) => (
				l(),
				r("div", pt, [
					t("div", mt, [
						t("div", vt, [
							n[6] ||
								(n[6] = t(
									"span",
									{ class: "w-2 h-2 rounded-full bg-[#032e92]" },
									null,
									-1
								)),
							n[7] ||
								(n[7] = t(
									"h3",
									{ class: "text-xs font-bold text-ink-gray-9 uppercase" },
									"Email Communications",
									-1
								)),
							u(
								a(K),
								{
									label: `${N.value} ${N.value === 1 ? "email" : "emails"}`,
									theme: "gray",
									variant: "subtle",
									size: "sm",
								},
								null,
								8,
								["label"]
							),
						]),
						t("div", ft, [
							u(
								a(x),
								{
									variant: "outline",
									theme: "gray",
									size: "sm",
									"icon-left": "lucide-refresh-cw",
									label: g.value ? "Checking..." : "Refresh",
									loading: g.value,
									tooltip:
										"Check mailbox for new replies and refresh conversation",
									onClick: o,
								},
								null,
								8,
								["label", "loading"]
							),
							w.value
								? p("", !0)
								: (l(),
								  _(a(x), {
										key: 0,
										variant: "solid",
										theme: "blue",
										size: "sm",
										"icon-left": "lucide-plus",
										label: "Compose Email",
										onClick: re,
								  })),
						]),
					]),
					w.value
						? (l(),
						  r(
								"div",
								{
									key: 0,
									ref_key: "composerEl",
									ref: E,
									class: "rounded-6 border border-outline-blue-2 bg-surface-blue-1/30 p-4 sm:p-5 space-y-4",
								},
								[
									t("div", bt, [
										t("div", gt, [
											t("div", yt, [
												t(
													"span",
													{
														class: O([
															c.value
																? "lucide-reply"
																: "lucide-mail",
															"size-4",
														]),
														"aria-hidden": "true",
													},
													null,
													2
												),
											]),
											t("div", null, [
												t(
													"h4",
													ht,
													W(
														c.value
															? "Reply to Email Thread"
															: "Compose New Email"
													),
													1
												),
												t(
													"p",
													xt,
													" Dispatches via official company mailbox and automatically links to this " +
														W(V.doctype) +
														". ",
													1
												),
											]),
										]),
										u(a(x), {
											variant: "ghost",
											theme: "gray",
											size: "xs",
											icon: "lucide-x",
											"aria-label": "Close Composer",
											onClick: le,
										}),
									]),
									t(
										"form",
										{
											class: "space-y-3 text-xs",
											onSubmit: fe(m, ["prevent"]),
										},
										[
											t("div", kt, [
												n[8] ||
													(n[8] = t(
														"span",
														{
															class: "w-14 text-ink-gray-6 font-semibold text-right shrink-0",
														},
														"To:",
														-1
													)),
												t("div", _t, [
													V.contactEmail
														? (l(),
														  r("span", wt, W(V.contactEmail), 1))
														: (l(),
														  r(
																"span",
																$t,
																"No email address on record"
														  )),
													I.value
														? p("", !0)
														: (l(),
														  _(a(x), {
																key: 2,
																variant: "ghost",
																theme: "blue",
																size: "xs",
																label: "+ Cc",
																onClick:
																	n[0] ||
																	(n[0] = (i) => (I.value = !0)),
														  })),
												]),
											]),
											I.value
												? (l(),
												  r("div", Ct, [
														n[9] ||
															(n[9] = t(
																"span",
																{
																	class: "w-14 text-ink-gray-6 font-semibold text-right shrink-0",
																},
																"Cc:",
																-1
															)),
														u(
															a(oe),
															{
																modelValue: C.value,
																"onUpdate:modelValue":
																	n[1] ||
																	(n[1] = (i) => (C.value = i)),
																variant: "outline",
																size: "sm",
																class: "flex-1",
																placeholder:
																	"Optional comma-separated email addresses...",
															},
															null,
															8,
															["modelValue"]
														),
												  ]))
												: p("", !0),
											t("div", zt, [
												n[10] ||
													(n[10] = t(
														"span",
														{
															class: "w-14 text-ink-gray-6 font-semibold text-right shrink-0",
														},
														"Subject:",
														-1
													)),
												u(
													a(oe),
													{
														modelValue: v.value,
														"onUpdate:modelValue":
															n[2] || (n[2] = (i) => (v.value = i)),
														variant: "outline",
														size: "sm",
														class: "flex-1",
														placeholder: "Subject of the email...",
													},
													null,
													8,
													["modelValue"]
												),
											]),
											u(
												a(ze),
												{
													modelValue: L.value,
													"onUpdate:modelValue":
														n[3] || (n[3] = (i) => (L.value = i)),
													rows: 6,
													variant: "outline",
													placeholder:
														"Type your email message here... HTML and line breaks will be formatted cleanly.",
												},
												null,
												8,
												["modelValue"]
											),
											T.value.message
												? (l(),
												  _(
														a(ee),
														{
															key: 1,
															theme:
																T.value.type === "success"
																	? "green"
																	: "red",
															title: T.value.message,
														},
														null,
														8,
														["theme", "title"]
												  ))
												: p("", !0),
											t("div", St, [
												u(
													a(x),
													{
														variant: "outline",
														theme: "gray",
														size: "sm",
														label: "Cancel",
														disabled: B.value,
														onClick: le,
													},
													null,
													8,
													["disabled"]
												),
												u(
													a(x),
													{
														variant: "solid",
														theme: "blue",
														size: "sm",
														type: "submit",
														"icon-left": "lucide-send",
														label: "Send Email",
														loading: B.value,
														disabled:
															!v.value.trim() ||
															!L.value.trim() ||
															!V.contactEmail,
													},
													null,
													8,
													["loading", "disabled"]
												),
											]),
										],
										32
									),
								],
								512
						  ))
						: p("", !0),
					R.value
						? (l(),
						  _(
								a(ee),
								{
									key: 1,
									theme: "red",
									title: "Error loading email conversations",
									description: R.value,
									"primary-action": {
										label: "Retry",
										onClick: () => G(j.value, !1),
									},
								},
								null,
								8,
								["description", "primary-action"]
						  ))
						: p("", !0),
					g.value
						? (l(),
						  r("div", At, [
								(l(),
								r(
									H,
									null,
									Y(3, (i) =>
										t(
											"div",
											{
												key: i,
												class: "p-4 rounded-6 border border-outline-gray-1 bg-surface-base space-y-3",
											},
											[
												t("div", Tt, [
													u(a(ue), { class: "h-4 w-44" }),
													u(a(ue), { class: "h-3 w-24" }),
												]),
												u(a(ue), { class: "h-3 w-56" }),
												u(a(ue), { class: "h-3 w-full" }),
											]
										)
									),
									64
								)),
						  ]))
						: !R.value && f.value.length === 0
						? (l(),
						  r("div", Et, [
								n[13] ||
									(n[13] = t(
										"div",
										{
											class: "w-12 h-12 rounded-full bg-surface-blue-1 text-[#032e92] flex items-center justify-center",
										},
										[
											t("span", {
												class: "lucide-mail size-5",
												"aria-hidden": "true",
											}),
										],
										-1
									)),
								n[14] ||
									(n[14] = t(
										"h4",
										{ class: "text-xs font-bold text-ink-gray-9" },
										"No email conversations yet",
										-1
									)),
								t("p", Vt, [
									n[11] || (n[11] = de(" Incoming emails from ", -1)),
									V.contactEmail
										? (l(), r("strong", jt, W(V.contactEmail), 1))
										: (l(), r("span", Mt, "this contact")),
									n[12] ||
										(n[12] = de(
											" and outgoing emails sent via KNAPS CRM will appear here. ",
											-1
										)),
								]),
								w.value
									? p("", !0)
									: (l(),
									  _(a(x), {
											key: 0,
											variant: "solid",
											theme: "blue",
											size: "sm",
											"icon-left": "lucide-send",
											label: "Send First Email",
											onClick: re,
									  })),
						  ]))
						: p("", !0),
					!g.value && f.value.length > 0 && z.value.length > 1
						? (l(),
						  r("div", Rt, [
								n[15] ||
									(n[15] = t(
										"span",
										{ class: "text-xs font-semibold text-ink-gray-6 mr-1" },
										"Filter Source:",
										-1
									)),
								u(
									a(x),
									{
										variant: F.value === "all" ? "solid" : "subtle",
										theme: F.value === "all" ? "blue" : "gray",
										size: "xs",
										label: `All Sources (${f.value.length})`,
										onClick: n[4] || (n[4] = (i) => (F.value = "all")),
									},
									null,
									8,
									["variant", "theme", "label"]
								),
								(l(!0),
								r(
									H,
									null,
									Y(
										z.value,
										(i) => (
											l(),
											_(
												a(x),
												{
													key: i,
													variant: F.value === i ? "solid" : "subtle",
													theme: F.value === i ? "blue" : "gray",
													size: "xs",
													label: `${i} (${
														f.value.filter((P) => P.origin_label === i)
															.length
													})`,
													onClick: (P) => (F.value = i),
												},
												null,
												8,
												["variant", "theme", "label", "onClick"]
											)
										)
									),
									128
								)),
						  ]))
						: p("", !0),
					!g.value && $.value.length > 0
						? (l(),
						  r("div", Lt, [
								(l(!0),
								r(
									H,
									null,
									Y(
										$.value,
										(i) => (
											l(),
											r(
												"div",
												{
													key:
														i.name ||
														`${i.communication_date}-${i.subject}`,
													class: O([
														"rounded-6 border transition-all bg-surface-base shadow-sm",
														Z(i)
															? "border-outline-blue-2"
															: "border-outline-green-2",
													]),
												},
												[
													t("div", Nt, [
														t("div", Ft, [
															t(
																"div",
																{
																	class: O([
																		"w-8 h-8 rounded-4 flex items-center justify-center shrink-0",
																		Z(i)
																			? "bg-surface-blue-1 text-[#032e92] border border-outline-blue-2"
																			: "bg-surface-green-1 text-ink-green-6 border border-outline-green-2",
																	]),
																},
																[
																	t(
																		"span",
																		{
																			class: O([
																				Z(i)
																					? "lucide-send"
																					: "lucide-inbox",
																				"size-4",
																			]),
																			"aria-hidden": "true",
																		},
																		null,
																		2
																	),
																],
																2
															),
															t("div", Bt, [
																t("div", Pt, [
																	u(
																		a(K),
																		{
																			label: Z(i)
																				? "Outgoing"
																				: "Incoming",
																			theme: Z(i)
																				? "blue"
																				: "green",
																			variant: "subtle",
																			size: "sm",
																		},
																		null,
																		8,
																		["label", "theme"]
																	),
																	i.origin_label
																		? (l(),
																		  _(
																				a(K),
																				{
																					key: 0,
																					label: i.origin_label,
																					theme: "violet",
																					variant:
																						"subtle",
																					size: "sm",
																				},
																				null,
																				8,
																				["label"]
																		  ))
																		: p("", !0),
																	Q(i)
																		? (l(),
																		  _(
																				a(K),
																				{
																					key: 1,
																					label: pe(i),
																					theme: "gray",
																					variant:
																						"outline",
																					size: "sm",
																				},
																				{
																					prefix: q(
																						() => [
																							...(n[16] ||
																								(n[16] =
																									[
																										t(
																											"span",
																											{
																												class: "lucide-paperclip size-3",
																												"aria-hidden":
																													"true",
																											},
																											null,
																											-1
																										),
																									])),
																						]
																					),
																					_: 1,
																				},
																				8,
																				["label"]
																		  ))
																		: p("", !0),
																]),
																t(
																	"h4",
																	Wt,
																	W(
																		(i.subject || "").trim() ||
																			"(No Subject)"
																	),
																	1
																),
															]),
														]),
														t("div", Ot, [
															n[17] ||
																(n[17] = t(
																	"span",
																	{
																		class: "lucide-clock size-3",
																		"aria-hidden": "true",
																	},
																	null,
																	-1
																)),
															t(
																"span",
																null,
																W(a(Ze)(i.communication_date)),
																1
															),
														]),
													]),
													t("div", Dt, [
														t("div", It, [
															t("div", Ut, [
																n[18] ||
																	(n[18] = t(
																		"span",
																		{ class: "font-semibold" },
																		"From: ",
																		-1
																	)),
																t(
																	"span",
																	qt,
																	W(
																		(i.sender || "").trim() ||
																			"Unknown Sender"
																	),
																	1
																),
															]),
															t("div", Ht, [
																n[19] ||
																	(n[19] = t(
																		"span",
																		{ class: "font-semibold" },
																		"To: ",
																		-1
																	)),
																t(
																	"span",
																	Kt,
																	W(
																		(
																			i.recipients || ""
																		).trim() ||
																			"Unknown Recipient"
																	),
																	1
																),
															]),
														]),
														u(
															a(x),
															{
																variant: "ghost",
																theme: "blue",
																size: "xs",
																"icon-left": "lucide-reply",
																label: "Reply",
																onClick: (P) => ve(i),
															},
															null,
															8,
															["onClick"]
														),
													]),
													t("div", Gt, [
														t(
															"div",
															{
																class: O([
																	"relative transition-all",
																	ae(i) && !k[b(i)]
																		? "max-h-36 overflow-hidden"
																		: "",
																]),
															},
															[
																S[b(i)] === "plain" ||
																(!i.content && i.text_content)
																	? (l(),
																	  r(
																			"p",
																			Qt,
																			W(
																				(
																					i.text_content ||
																					""
																				).trim() ||
																					U(i) ||
																					"(Empty message body)"
																			),
																			1
																	  ))
																	: i.content
																	? (l(),
																	  r(
																			"div",
																			{
																				key: 1,
																				class: "text-xs text-ink-gray-9 leading-relaxed overflow-x-auto [&_a]:text-[#032e92] [&_a]:underline [&_table]:border-collapse [&_table]:w-full [&_td]:border [&_td]:border-outline-gray-1 [&_td]:p-1.5 [&_th]:border [&_th]:border-outline-gray-1 [&_th]:p-1.5 [&_th]:bg-surface-gray-1",
																				innerHTML: me(
																					i.content
																				),
																			},
																			null,
																			8,
																			Jt
																	  ))
																	: (l(),
																	  r(
																			"p",
																			Yt,
																			" (No message content provided) "
																	  )),
																ae(i) && !k[b(i)]
																	? (l(), r("div", Xt))
																	: p("", !0),
															],
															2
														),
														t("div", Zt, [
															t("div", ea, [
																ae(i)
																	? (l(),
																	  _(
																			a(x),
																			{
																				key: 0,
																				variant: "ghost",
																				theme: "blue",
																				size: "xs",
																				"icon-right": k[
																					b(i)
																				]
																					? "lucide-chevron-up"
																					: "lucide-chevron-down",
																				label: k[b(i)]
																					? "Show Less"
																					: "Show Full Message",
																				onClick: (P) =>
																					J(i),
																			},
																			null,
																			8,
																			[
																				"icon-right",
																				"label",
																				"onClick",
																			]
																	  ))
																	: p("", !0),
																i.content && i.text_content
																	? (l(),
																	  _(
																			a(x),
																			{
																				key: 1,
																				variant: "ghost",
																				theme: "gray",
																				size: "xs",
																				"icon-left":
																					"lucide-file-text",
																				label:
																					S[b(i)] ===
																					"plain"
																						? "HTML View"
																						: "Plain Text",
																				onClick: (P) =>
																					ie(i),
																			},
																			null,
																			8,
																			["label", "onClick"]
																	  ))
																	: p("", !0),
															]),
															Array.isArray(i.attachments) &&
															i.attachments.length > 0
																? (l(),
																  r("div", ta, [
																		(l(!0),
																		r(
																			H,
																			null,
																			Y(
																				i.attachments,
																				(P, se) => (
																					l(),
																					_(
																						a(x),
																						{
																							key:
																								P.name ||
																								se,
																							href:
																								P.file_url ||
																								"#",
																							variant:
																								"outline",
																							theme: "gray",
																							size: "xs",
																							"icon-left":
																								"lucide-paperclip",
																							label:
																								P.file_name ||
																								"Attachment",
																						},
																						null,
																						8,
																						[
																							"href",
																							"label",
																						]
																					)
																				)
																			),
																			128
																		)),
																  ]))
																: p("", !0),
														]),
													]),
												],
												2
											)
										)
									),
									128
								)),
						  ]))
						: p("", !0),
					!g.value && A.value
						? (l(),
						  r("div", aa, [
								u(
									a(x),
									{
										variant: "outline",
										theme: "gray",
										size: "sm",
										label: `Load More Conversations (${f.value.length} of ${N.value})`,
										loading: M.value,
										onClick: n[5] || (n[5] = (i) => G(j.value + 1, !0)),
									},
									null,
									8,
									["label", "loading"]
								),
						  ]))
						: p("", !0),
				])
			);
		},
	},
	sa = { class: "space-y-4" },
	na = {
		class: "flex items-center justify-between gap-3 pb-2.5 border-b border-outline-gray-1 flex-wrap",
	},
	oa = { class: "flex items-center gap-2 flex-wrap" },
	ia = { class: "flex items-center gap-2 flex-wrap" },
	ra = { key: 0, class: "flex items-center gap-1.5 flex-wrap" },
	ua = {
		class: "rounded-6 border border-outline-gray-1 bg-[#f7f9fc] flex flex-col h-[460px] overflow-hidden shadow-sm",
	},
	da = {
		key: 0,
		class: "h-full flex flex-col items-center justify-center py-16 gap-2 text-ink-gray-5",
	},
	ca = {
		key: 1,
		class: "h-full flex flex-col items-center justify-center text-center p-6 space-y-3",
	},
	pa = { class: "text-xs text-ink-gray-6 max-w-sm mx-auto mt-1" },
	ma = { key: 0, class: "text-center py-2" },
	va = { class: "flex items-center gap-1.5 flex-wrap mb-1" },
	fa = { class: "text-xs sm:text-sm leading-relaxed whitespace-pre-wrap break-words" },
	ba = { key: 0, class: "lucide-check-check size-3 text-cyan-300", title: "Read" },
	ga = { key: 1, class: "lucide-check-check size-3 text-gray-300", title: "Delivered" },
	ya = { key: 2, class: "lucide-clock size-3 text-amber-300", title: "Queued" },
	ha = ["title"],
	xa = { key: 4, class: "lucide-check size-3 text-gray-300", title: "Sent" },
	ka = { key: 0, class: "mt-1.5 pt-1.5 border-t border-red-400/30 text-[10px] text-red-200" },
	_a = { class: "p-3 bg-surface-base border-t border-outline-gray-1 shrink-0 space-y-2" },
	wa = {
		key: 0,
		class: "px-3 py-1.5 bg-surface-amber-1 rounded-5 border border-outline-amber-2 text-xs text-ink-amber-7 flex items-center justify-between gap-2",
	},
	$a = { class: "flex-1" },
	Ca = { class: "flex items-center gap-1.5 pb-1" },
	za = { class: "space-y-4 pt-1" },
	Sa = { key: 0, class: "space-y-2.5" },
	Aa = {
		class: "bg-surface-green-1 border border-outline-green-2 rounded-5 p-3.5 text-xs text-ink-gray-9 leading-relaxed",
	},
	Ta = { class: "flex items-center justify-end gap-2 w-full" },
	Ea = 50,
	Ja = {
		__name: "WhatsAppConversations",
		props: {
			doctype: { type: String, required: !0 },
			docName: { type: String, required: !0 },
			recipientPhone: { type: String, default: "" },
			contactName: { type: String, default: "" },
			initialMessages: { type: Array, default: null },
			initialTotal: { type: Number, default: 0 },
			initialHasMore: { type: Boolean, default: !1 },
		},
		emits: ["countChange"],
		setup(V, { emit: h }) {
			const s = V,
				D = h,
				f = d(s.initialMessages || []),
				N = d(s.initialTotal),
				A = d(s.initialHasMore),
				j = d(1),
				g = d(s.initialMessages === null),
				M = d(!1),
				R = d(""),
				w = d("all"),
				v = d(!1),
				L = d(null),
				C = d([]),
				I = d(!0),
				c = d(s.recipientPhone),
				B = d(""),
				T = d(""),
				F = be({}),
				k = d(!1),
				S = d(!1),
				E = d({ type: "", message: "" }),
				z = d(null),
				$ = y(() =>
					Array.from(new Set(f.value.map((m) => m.origin_label).filter(Boolean)))
				),
				b = y(() =>
					w.value === "all" ? f.value : f.value.filter((m) => m.origin_label === w.value)
				),
				Z = y(() =>
					C.value.map((m) => ({
						label: `${m.label || m.name} (${m.category || "Template"})`,
						value: m.name,
					}))
				),
				U = y(() => C.value.find((m) => m.name === T.value)),
				ae = y(() => {
					if (!U.value) return "";
					let m = U.value.body_template || "";
					return (
						(U.value.params || []).forEach((o, e) => {
							const n = F[o] || `{${o}}`;
							m = m.replace(`{${e}}`, n);
						}),
						m
					);
				});
			function Q(m) {
				return (m.direction || "").toLowerCase() === "outbound";
			}
			function pe(m) {
				return (m.message_type || "").toLowerCase() === "template";
			}
			function me() {
				Se(() => {
					z.value && (z.value.scrollTop = z.value.scrollHeight);
				});
			}
			async function J(m = 1, o = !1) {
				o ? (M.value = !0) : (g.value = !0), (R.value = "");
				try {
					const e = await te.getWhatsAppConversations(s.doctype, s.docName, m, Ea),
						n = Array.isArray(e.messages) ? e.messages : [],
						i = typeof e.total_count == "number" ? e.total_count : n.length,
						P = !!e.has_more;
					(f.value = o ? [...n, ...f.value] : n),
						o || me(),
						(N.value = i),
						(A.value = P),
						(j.value = m),
						(v.value = !!e.is_session_active),
						(L.value = e.session_expires_at),
						Array.isArray(e.templates) &&
							e.templates.length > 0 &&
							(C.value = e.templates),
						typeof e.provider_configured == "boolean" &&
							(I.value = e.provider_configured),
						e.recipient_phone && (c.value = e.recipient_phone),
						D("countChange", i);
				} catch (e) {
					R.value = e.message || "Failed to load WhatsApp conversations.";
				} finally {
					(g.value = !1), (M.value = !1);
				}
			}
			ce(
				() => [s.docName, s.doctype],
				() => {
					s.docName && ((c.value = s.recipientPhone), J(1, !1));
				},
				{ immediate: !0 }
			);
			function ie(m) {
				Object.keys(F).forEach((o) => delete F[o]),
					m &&
						(m.params || []).forEach((o) => {
							const e = o.toLowerCase();
							F[o] =
								((e.includes("customer") ||
									e.includes("client") ||
									e.includes("name")) &&
									s.contactName) ||
								"";
						});
			}
			function G(m = "") {
				const o = C.value.find((e) => e.name === m) || C.value[0];
				o && ((T.value = o.name), ie(o)), (k.value = !0);
			}
			function re(m) {
				const o = C.value.find((e) => e.name === m);
				ie(o);
			}
			async function le() {
				if (B.value.trim()) {
					if (!c.value) {
						E.value = {
							type: "error",
							message: `This ${s.doctype} does not have a registered mobile number.`,
						};
						return;
					}
					(S.value = !0), (E.value = { type: "", message: "" });
					try {
						const m = await te.sendWhatsAppMessage({
							doctype: s.doctype,
							name: s.docName,
							message: B.value.trim(),
						});
						(B.value = ""),
							m.warning
								? ((E.value = { type: "warning", message: m.warning }),
								  X.warning(m.warning))
								: ((E.value = {
										type: "success",
										message: "WhatsApp message dispatched successfully!",
								  }),
								  X.success("WhatsApp message sent")),
							await J(1, !1);
					} catch (m) {
						E.value = {
							type: "error",
							message: m.message || "Failed to send WhatsApp message.",
						};
					} finally {
						S.value = !1;
					}
				}
			}
			async function ve() {
				if (!(!U.value || !c.value)) {
					(S.value = !0), (E.value = { type: "", message: "" });
					try {
						const m = (U.value.params || []).map((e) => F[e] || ""),
							o = await te.sendWhatsAppMessage({
								doctype: s.doctype,
								name: s.docName,
								template_name: U.value.name,
								template_params: m,
							});
						if (((k.value = !1), o.warning))
							(E.value = { type: "warning", message: o.warning }),
								X.warning(o.warning);
						else {
							const e = `Template "${U.value.label || U.value.name}" dispatched!`;
							(E.value = { type: "success", message: e }), X.success(e);
						}
						await J(1, !1);
					} catch (m) {
						E.value = {
							type: "error",
							message: m.message || "Failed to send WhatsApp template.",
						};
					} finally {
						S.value = !1;
					}
				}
			}
			return (m, o) => (
				l(),
				r("div", sa, [
					t("div", na, [
						t("div", oa, [
							o[12] ||
								(o[12] = t(
									"span",
									{ class: "w-2.5 h-2.5 rounded-full bg-surface-green-6" },
									null,
									-1
								)),
							o[13] ||
								(o[13] = t(
									"h3",
									{ class: "text-xs font-bold text-ink-gray-9 uppercase" },
									" WhatsApp Communications ",
									-1
								)),
							u(
								a(K),
								{
									label: `${N.value} ${N.value === 1 ? "message" : "messages"}`,
									theme: "gray",
									variant: "subtle",
									size: "sm",
								},
								null,
								8,
								["label"]
							),
							c.value
								? (l(),
								  _(
										a(K),
										{
											key: 0,
											label: `+${c.value}`,
											theme: "green",
											variant: "outline",
											size: "sm",
										},
										{
											prefix: q(() => [
												...(o[11] ||
													(o[11] = [
														t(
															"span",
															{
																class: "lucide-phone size-3",
																"aria-hidden": "true",
															},
															null,
															-1
														),
													])),
											]),
											_: 1,
										},
										8,
										["label"]
								  ))
								: p("", !0),
						]),
						t("div", ia, [
							u(
								a(xe),
								{
									text: v.value
										? `Customer service session open until ${
												L.value || "24 hours"
										  }`
										: "Outside 24-hour service window. Meta requires approved WhatsApp templates.",
								},
								{
									default: q(() => [
										u(
											a(K),
											{
												label: v.value
													? "24h Session Open"
													: "Template Window",
												theme: v.value ? "green" : "amber",
												variant: "subtle",
												size: "sm",
											},
											{
												prefix: q(() => [
													t(
														"span",
														{
															class: O([
																v.value
																	? "lucide-clock"
																	: "lucide-shield-alert",
																"size-3",
															]),
															"aria-hidden": "true",
														},
														null,
														2
													),
												]),
												_: 1,
											},
											8,
											["label", "theme"]
										),
									]),
									_: 1,
								},
								8,
								["text"]
							),
							u(
								a(x),
								{
									variant: "outline",
									theme: "gray",
									size: "sm",
									"icon-left": "lucide-refresh-cw",
									label: "Refresh",
									loading: g.value,
									onClick: o[0] || (o[0] = (e) => J(1, !1)),
								},
								null,
								8,
								["loading"]
							),
							u(a(x), {
								variant: "solid",
								theme: "green",
								size: "sm",
								"icon-left": "lucide-file-text",
								label: "Templates",
								onClick: o[1] || (o[1] = (e) => G()),
							}),
						]),
					]),
					!g.value && f.value.length > 0 && $.value.length > 1
						? (l(),
						  r("div", ra, [
								o[14] ||
									(o[14] = t(
										"span",
										{ class: "text-xs font-semibold text-ink-gray-6 mr-1" },
										"Filter Source:",
										-1
									)),
								u(
									a(x),
									{
										variant: w.value === "all" ? "solid" : "subtle",
										theme: w.value === "all" ? "green" : "gray",
										size: "xs",
										label: `All Sources (${f.value.length})`,
										onClick: o[2] || (o[2] = (e) => (w.value = "all")),
									},
									null,
									8,
									["variant", "theme", "label"]
								),
								(l(!0),
								r(
									H,
									null,
									Y(
										$.value,
										(e) => (
											l(),
											_(
												a(x),
												{
													key: e,
													variant: w.value === e ? "solid" : "subtle",
													theme: w.value === e ? "green" : "gray",
													size: "xs",
													label: `${e} (${
														f.value.filter((n) => n.origin_label === e)
															.length
													})`,
													onClick: (n) => (w.value = e),
												},
												null,
												8,
												["variant", "theme", "label", "onClick"]
											)
										)
									),
									128
								)),
						  ]))
						: p("", !0),
					I.value
						? p("", !0)
						: (l(),
						  _(a(ee), {
								key: 1,
								theme: "amber",
								title: "WhatsApp API Integration Ready",
								description:
									"Meta WhatsApp Cloud API credentials (phone_number_id and whatsapp_access_token) can be registered in Dhanada Settings. Outbound messages sent from KNAPS CRM are tracked and queued.",
						  })),
					E.value.message
						? (l(),
						  _(
								a(ee),
								{
									key: 2,
									theme:
										E.value.type === "success"
											? "green"
											: E.value.type === "warning"
											? "amber"
											: "red",
									title: E.value.message,
									dismissible: "",
									onDismiss:
										o[3] ||
										(o[3] = (e) => (E.value = { type: "", message: "" })),
								},
								null,
								8,
								["theme", "title"]
						  ))
						: p("", !0),
					R.value
						? (l(),
						  _(
								a(ee),
								{
									key: 3,
									theme: "red",
									title: "Error Loading WhatsApp History",
									description: R.value,
									"primary-action": { label: "Retry", onClick: () => J(1, !1) },
								},
								null,
								8,
								["description", "primary-action"]
						  ))
						: p("", !0),
					t("div", ua, [
						t(
							"div",
							{
								ref_key: "scrollAreaEl",
								ref: z,
								class: "flex-1 p-4 sm:p-5 overflow-y-auto space-y-2.5",
							},
							[
								g.value
									? (l(),
									  r("div", da, [
											u(a(Qe), { class: "size-6 text-ink-green-6" }),
											o[15] ||
												(o[15] = t(
													"p",
													{ class: "text-xs font-semibold" },
													"Loading WhatsApp conversations...",
													-1
												)),
									  ]))
									: f.value.length === 0
									? (l(),
									  r("div", ca, [
											o[17] ||
												(o[17] = t(
													"div",
													{
														class: "w-12 h-12 rounded-full bg-surface-green-1 text-ink-green-6 flex items-center justify-center",
													},
													[
														t("span", {
															class: "lucide-message-circle size-6",
															"aria-hidden": "true",
														}),
													],
													-1
												)),
											t("div", null, [
												o[16] ||
													(o[16] = t(
														"h4",
														{
															class: "text-xs font-bold text-ink-gray-9",
														},
														"No WhatsApp messages yet",
														-1
													)),
												t(
													"p",
													pa,
													" Start communicating with " +
														W(V.contactName || "this contact") +
														" via integrated WhatsApp. ",
													1
												),
											]),
											u(a(x), {
												variant: "solid",
												theme: "green",
												size: "sm",
												label: "Send Welcome Template",
												onClick:
													o[4] || (o[4] = (e) => G("knaps_welcome")),
											}),
									  ]))
									: (l(),
									  r(
											H,
											{ key: 2 },
											[
												A.value
													? (l(),
													  r("div", ma, [
															u(
																a(x),
																{
																	variant: "outline",
																	theme: "gray",
																	size: "xs",
																	label: "Load Older Messages",
																	loading: M.value,
																	onClick:
																		o[5] ||
																		(o[5] = (e) =>
																			J(j.value + 1, !0)),
																},
																null,
																8,
																["loading"]
															),
													  ]))
													: p("", !0),
												(l(!0),
												r(
													H,
													null,
													Y(
														b.value,
														(e) => (
															l(),
															r(
																"div",
																{
																	key:
																		e.name ||
																		e.message_id ||
																		e.creation,
																	class: O([
																		"flex w-full",
																		Q(e)
																			? "justify-end"
																			: "justify-start",
																	]),
																},
																[
																	t(
																		"div",
																		{
																			class: O([
																				"max-w-[85%] sm:max-w-[75%] rounded-6 px-4 py-3 shadow-sm",
																				Q(e)
																					? "bg-[#032e92] text-white"
																					: "bg-surface-base text-ink-gray-9 border border-outline-gray-1",
																			]),
																		},
																		[
																			t("div", va, [
																				pe(e)
																					? (l(),
																					  _(
																							a(K),
																							{
																								key: 0,
																								label: `Template · ${
																									e.template_name ||
																									"Official"
																								}`,
																								theme: Q(
																									e
																								)
																									? "blue"
																									: "violet",
																								variant:
																									"subtle",
																								size: "sm",
																							},
																							null,
																							8,
																							[
																								"label",
																								"theme",
																							]
																					  ))
																					: p("", !0),
																				e.origin_label
																					? (l(),
																					  _(
																							a(K),
																							{
																								key: 1,
																								label: e.origin_label,
																								theme: Q(
																									e
																								)
																									? "blue"
																									: "gray",
																								variant:
																									"subtle",
																								size: "sm",
																							},
																							null,
																							8,
																							[
																								"label",
																								"theme",
																							]
																					  ))
																					: p("", !0),
																			]),
																			t(
																				"p",
																				fa,
																				W(e.content || ""),
																				1
																			),
																			t(
																				"div",
																				{
																					class: O([
																						"flex items-center justify-end gap-1.5 mt-1 text-[10px]",
																						Q(e)
																							? "text-blue-200"
																							: "text-ink-gray-5",
																					]),
																				},
																				[
																					t(
																						"span",
																						null,
																						W(
																							e.sent_at_formatted ||
																								e.creation ||
																								""
																						),
																						1
																					),
																					Q(e)
																						? (l(),
																						  r(
																								H,
																								{
																									key: 0,
																								},
																								[
																									e.status ===
																									"Read"
																										? (l(),
																										  r(
																												"span",
																												ba
																										  ))
																										: e.status ===
																										  "Delivered"
																										? (l(),
																										  r(
																												"span",
																												ga
																										  ))
																										: e.status ===
																										  "Queued"
																										? (l(),
																										  r(
																												"span",
																												ya
																										  ))
																										: e.status ===
																										  "Failed"
																										? (l(),
																										  r(
																												"span",
																												{
																													key: 3,
																													class: "lucide-alert-triangle size-3 text-red-300",
																													title:
																														e.error_message ||
																														"Failed",
																												},
																												null,
																												8,
																												ha
																										  ))
																										: (l(),
																										  r(
																												"span",
																												xa
																										  )),
																								],
																								64
																						  ))
																						: p(
																								"",
																								!0
																						  ),
																				],
																				2
																			),
																			e.status ===
																				"Failed" &&
																			e.error_message
																				? (l(),
																				  r(
																						"div",
																						ka,
																						W(
																							e.error_message
																						),
																						1
																				  ))
																				: p("", !0),
																		],
																		2
																	),
																],
																2
															)
														)
													),
													128
												)),
											],
											64
									  )),
							],
							512
						),
						t("div", _a, [
							v.value
								? p("", !0)
								: (l(),
								  r("div", wa, [
										o[18] ||
											(o[18] = t(
												"span",
												{ class: "flex items-center gap-1.5" },
												[
													t("span", {
														class: "lucide-shield-alert size-3.5",
														"aria-hidden": "true",
													}),
													t(
														"span",
														null,
														"24h window closed. Use an approved template for best delivery."
													),
												],
												-1
											)),
										u(a(x), {
											variant: "ghost",
											theme: "gray",
											size: "xs",
											label: "Choose Template",
											onClick: o[6] || (o[6] = (e) => G()),
										}),
								  ])),
							t(
								"form",
								{ class: "flex items-end gap-2", onSubmit: fe(le, ["prevent"]) },
								[
									t("div", $a, [
										u(
											a(ze),
											{
												modelValue: B.value,
												"onUpdate:modelValue":
													o[7] || (o[7] = (e) => (B.value = e)),
												rows: 2,
												variant: "outline",
												disabled: S.value || !c.value,
												placeholder: c.value
													? `Type a message to +${c.value} (Press Enter to send)...`
													: "No mobile number available for this contact...",
												onKeydown: Je(fe(le, ["exact", "prevent"]), [
													"enter",
												]),
											},
											null,
											8,
											["modelValue", "disabled", "placeholder", "onKeydown"]
										),
									]),
									t("div", Ca, [
										u(
											a(xe),
											{ text: "Send WhatsApp Template" },
											{
												default: q(() => [
													u(a(x), {
														variant: "outline",
														theme: "gray",
														size: "md",
														icon: "lucide-file-text",
														"aria-label": "Send WhatsApp Template",
														onClick: o[8] || (o[8] = (e) => G()),
													}),
												]),
												_: 1,
											}
										),
										u(
											a(x),
											{
												variant: "solid",
												theme: "green",
												size: "md",
												type: "submit",
												"icon-left": "lucide-send",
												label: "Send",
												loading: S.value,
												disabled: !B.value.trim() || !c.value,
											},
											null,
											8,
											["loading", "disabled"]
										),
									]),
								],
								32
							),
						]),
					]),
					u(
						a(Ae),
						{
							open: k.value,
							"onUpdate:open": o[10] || (o[10] = (e) => (k.value = e)),
							title: "Approved WhatsApp Templates",
							message: "Compliant with Meta WhatsApp Business policies",
							icon: "lucide-file-text",
							theme: "green",
							size: "lg",
						},
						{
							actions: q(({ close: e }) => [
								t("div", Ta, [
									u(
										a(x),
										{
											variant: "outline",
											theme: "gray",
											label: "Cancel",
											disabled: S.value,
											onClick: e,
										},
										null,
										8,
										["disabled", "onClick"]
									),
									u(
										a(x),
										{
											variant: "solid",
											theme: "green",
											"icon-left": "lucide-send",
											label: "Send Template",
											loading: S.value,
											disabled: !U.value || !c.value,
											onClick: ve,
										},
										null,
										8,
										["loading", "disabled"]
									),
								]),
							]),
							default: q(() => [
								t("div", za, [
									u(
										a(ke),
										{
											modelValue: T.value,
											"onUpdate:modelValue": [
												o[9] || (o[9] = (e) => (T.value = e)),
												re,
											],
											type: "combobox",
											trigger: "button",
											label: "Select Template",
											options: Z.value,
										},
										null,
										8,
										["modelValue", "options"]
									),
									U.value
										? (l(),
										  r(
												H,
												{ key: 0 },
												[
													Array.isArray(U.value.params) &&
													U.value.params.length > 0
														? (l(),
														  r("div", Sa, [
																u(a(ge), {
																	label: "Template Parameters",
																}),
																(l(!0),
																r(
																	H,
																	null,
																	Y(
																		U.value.params,
																		(e) => (
																			l(),
																			_(
																				a(ke),
																				{
																					key: e,
																					modelValue:
																						F[e],
																					"onUpdate:modelValue":
																						(n) =>
																							(F[e] =
																								n),
																					label: e,
																					placeholder: `Enter ${e}...`,
																				},
																				null,
																				8,
																				[
																					"modelValue",
																					"onUpdate:modelValue",
																					"label",
																					"placeholder",
																				]
																			)
																		)
																	),
																	128
																)),
														  ]))
														: p("", !0),
													t("div", null, [
														o[19] ||
															(o[19] = t(
																"span",
																{
																	class: "block text-xs font-bold text-ink-gray-7 uppercase mb-1.5",
																},
																"Preview",
																-1
															)),
														t("div", Aa, W(ae.value), 1),
													]),
												],
												64
										  ))
										: p("", !0),
								]),
							]),
							_: 1,
						},
						8,
						["open"]
					),
				])
			);
		},
	},
	Va = { class: "space-y-5 pt-1 max-h-[70vh] overflow-y-auto pr-1" },
	ja = { class: "space-y-2" },
	Ma = { class: "flex items-center gap-2 flex-wrap" },
	Ra = { class: "font-bold text-ink-gray-9" },
	La = {
		class: "flex items-center justify-between bg-surface-gray-1 p-3 rounded-5 border border-outline-gray-1 text-xs",
	},
	Na = { class: "w-40" },
	Fa = { key: 1 },
	Ba = {
		key: 0,
		class: "bg-surface-blue-1/60 border border-outline-blue-2 rounded-6 p-3.5 space-y-2.5",
	},
	Pa = { key: 3, class: "space-y-4 pt-2" },
	Wa = { class: "space-y-1.5" },
	Oa = { class: "flex items-center gap-2" },
	Da = { class: "grid grid-cols-1 sm:grid-cols-2 gap-2" },
	Ia = {
		key: 0,
		class: "bg-surface-gray-1 p-3.5 rounded-6 border border-outline-gray-1 space-y-2.5",
	},
	Ua = { class: "flex items-center justify-between text-xs" },
	qa = { class: "font-bold text-ink-gray-9 flex items-center gap-1.5" },
	Ha = { class: "flex justify-end w-full" },
	Ya = {
		__name: "SendFormDialog",
		props: {
			open: { type: Boolean, default: !1 },
			record: { type: Object, default: () => ({}) },
			referenceDoctype: { type: String, default: "Lead" },
		},
		emits: ["update:open", "formSent"],
		setup(V, { emit: h }) {
			const s = V,
				D = h,
				f = [
					{
						id: "risk_profiler",
						title: "Risk Profiler Only",
						subtitle:
							"5-question assessment to determine investor risk profile and score.",
						icon: "lucide-shield-check",
						badge: "Questionnaire Only",
						badgeTheme: "amber",
					},
					{
						id: "client_onboarding",
						title: "Client Onboarding Only",
						subtitle:
							"Personal KYC, nominee with minor/guardian logic, and bank details.",
						icon: "lucide-id-card",
						badge: "Onboarding Only",
						badgeTheme: "blue",
					},
					{
						id: "combined_onboarding",
						title: "Combined Risk Profiler + Onboarding",
						subtitle:
							"Single integrated journey weaving risk questions directly into personal & financial steps.",
						icon: "lucide-layers",
						badge: "Recommended",
						badgeTheme: "green",
					},
				],
				N = [
					{ label: "3 Days", value: 3 },
					{ label: "7 Days (Standard)", value: 7 },
					{ label: "14 Days", value: 14 },
					{ label: "30 Days", value: 30 },
				],
				A = d("combined_onboarding"),
				j = d(7),
				g = d(!1),
				M = d(""),
				R = d(!1),
				w = d(!1),
				v = d(null),
				L = d(!1),
				C = d({ type: "", message: "" }),
				I = y(
					() =>
						s.record?.lead_name ||
						s.record?.client_name ||
						`${s.record?.first_name || ""} ${s.record?.last_name || ""}`.trim() ||
						"Customer"
				),
				c = y(() => (s.record?.email || "").trim().toLowerCase()),
				B = y(() => s.record?.mobile_no || ""),
				T = y(() => {
					if (!v.value?.form_url) return "#";
					const z =
							A.value === "risk_profiler"
								? "Risk Profiler"
								: A.value === "client_onboarding"
								? "Client Onboarding"
								: "Client Onboarding & Risk Profiler",
						$ = encodeURIComponent(`Hello ${I.value},

Please complete your ${z} form with KNAPS using this secure link:
${v.value.form_url}

Regards,
Team KNAPS`),
						b = B.value.replace(/\D/g, "");
					return `https://api.whatsapp.com/send?phone=${
						b.startsWith("91") ? b : `91${b}`
					}&text=${$}`;
				});
			ce(
				() => s.open,
				(z) => {
					z &&
						((A.value = "combined_onboarding"),
						(j.value = 7),
						(g.value = !!c.value),
						(M.value = ""),
						(v.value = null),
						(L.value = !1),
						(C.value = { type: "", message: "" }));
				}
			);
			function F(z) {
				(A.value = z), (v.value = null);
			}
			async function k() {
				(R.value = !0), (C.value = { type: "", message: "" });
				try {
					const z = await te.generateFormLink(
						s.referenceDoctype,
						s.record.name,
						A.value,
						Number(j.value),
						g.value && !!c.value,
						M.value
					);
					v.value = z;
					const $ = z.email_sent
						? `Form link generated and sent to ${z.email_recipient || c.value}!`
						: "Secure token and form link generated successfully!";
					(C.value = { type: "success", message: $ }), X.success($), D("formSent", z);
				} catch (z) {
					C.value = {
						type: "error",
						message: z.message || "Failed to generate form link.",
					};
				} finally {
					R.value = !1;
				}
			}
			function S() {
				v.value?.form_url &&
					(navigator.clipboard?.writeText(v.value.form_url),
					(L.value = !0),
					X.success("Form URL copied to clipboard"),
					setTimeout(() => {
						L.value = !1;
					}, 2500));
			}
			async function E() {
				if (v.value?.token) {
					(w.value = !0), (C.value = { type: "", message: "" });
					try {
						await te.sendFormEmail(v.value.token, M.value);
						const z = `Form link successfully dispatched to ${c.value}!`;
						(C.value = { type: "success", message: z }), X.success(z);
					} catch (z) {
						C.value = {
							type: "error",
							message: z.message || "Failed to dispatch email.",
						};
					} finally {
						w.value = !1;
					}
				}
			}
			return (z, $) => (
				l(),
				_(
					a(Ae),
					{
						open: V.open,
						title: "Send Form Workflow",
						message: `To: ${I.value} (${V.referenceDoctype})`,
						icon: "lucide-link",
						theme: "blue",
						size: "3xl",
						"onUpdate:open": $[5] || ($[5] = (b) => D("update:open", b)),
					},
					{
						actions: q(({ close: b }) => [
							t("div", Ha, [
								u(
									a(x),
									{
										variant: "outline",
										theme: "gray",
										label: "Close",
										onClick: b,
									},
									null,
									8,
									["onClick"]
								),
							]),
						]),
						default: q(() => [
							t("div", Va, [
								C.value.message
									? (l(),
									  _(
											a(ee),
											{
												key: 0,
												theme:
													C.value.type === "success" ? "green" : "red",
												title: C.value.message,
											},
											null,
											8,
											["theme", "title"]
									  ))
									: p("", !0),
								t("div", ja, [
									u(a(ge), { label: "1. Select Form Workflow" }),
									u(
										a(ct),
										{
											"model-value": A.value,
											padded: "",
											class: "space-y-2",
											"onUpdate:modelValue": F,
										},
										{
											default: q(() => [
												(l(),
												r(
													H,
													null,
													Y(f, (b) =>
														u(
															a(ut),
															{
																key: b.id,
																value: b.id,
																class: "w-full",
															},
															{
																label: q(() => [
																	t("div", Ma, [
																		t(
																			"span",
																			{
																				class: O([
																					b.icon,
																					"size-3.5 text-[#032e92] shrink-0",
																				]),
																				"aria-hidden":
																					"true",
																			},
																			null,
																			2
																		),
																		t(
																			"span",
																			Ra,
																			W(b.title),
																			1
																		),
																		u(
																			a(K),
																			{
																				label: b.badge,
																				theme: b.badgeTheme,
																				variant: "subtle",
																				size: "sm",
																			},
																			null,
																			8,
																			["label", "theme"]
																		),
																	]),
																]),
																description: q(() => [
																	t(
																		"span",
																		null,
																		W(b.subtitle),
																		1
																	),
																]),
																_: 2,
															},
															1032,
															["value"]
														)
													),
													64
												)),
											]),
											_: 1,
										},
										8,
										["model-value"]
									),
								]),
								t("div", La, [
									$[6] ||
										($[6] = t(
											"span",
											{ class: "font-semibold text-ink-gray-9" },
											"Link Validity Duration:",
											-1
										)),
									t("div", Na, [
										u(
											a(Ye),
											{
												modelValue: j.value,
												"onUpdate:modelValue":
													$[0] || ($[0] = (b) => (j.value = b)),
												trigger: "button",
												options: N,
												disabled: !!v.value,
												variant: "outline",
												size: "sm",
											},
											null,
											8,
											["modelValue", "disabled"]
										),
									]),
								]),
								v.value
									? p("", !0)
									: (l(),
									  r("div", Fa, [
											c.value
												? (l(),
												  r("div", Ba, [
														u(
															a(Xe),
															{
																modelValue: g.value,
																"onUpdate:modelValue":
																	$[1] ||
																	($[1] = (b) => (g.value = b)),
																label: `Send form link directly to customer's email (${c.value})`,
															},
															null,
															8,
															["modelValue", "label"]
														),
														g.value
															? (l(),
															  _(
																	a(oe),
																	{
																		key: 0,
																		modelValue: M.value,
																		"onUpdate:modelValue":
																			$[2] ||
																			($[2] = (b) =>
																				(M.value = b)),
																		variant: "outline",
																		size: "sm",
																		placeholder:
																			"Add an optional personal message in the email...",
																	},
																	null,
																	8,
																	["modelValue"]
															  ))
															: p("", !0),
												  ]))
												: (l(),
												  _(a(ee), {
														key: 1,
														theme: "amber",
														title: "No email on record",
														description:
															"Link will be generated for 1-click copy and WhatsApp sharing.",
												  })),
									  ])),
								v.value
									? (l(),
									  r("div", Pa, [
											u(a(at)),
											t("div", Wa, [
												u(a(ge), {
													label: "Secure Customer Link (Expiring Token)",
												}),
												t("div", Oa, [
													u(
														a(oe),
														{
															modelValue: v.value.form_url,
															"onUpdate:modelValue":
																$[3] ||
																($[3] = (b) =>
																	(v.value.form_url = b)),
															readonly: "",
															variant: "outline",
															size: "sm",
															class: "flex-1",
														},
														null,
														8,
														["modelValue"]
													),
													u(
														a(x),
														{
															variant: (L.value, "solid"),
															theme: L.value ? "green" : "blue",
															size: "sm",
															"icon-left": L.value
																? "lucide-check"
																: "lucide-copy",
															label: L.value ? "Copied!" : "Copy",
															onClick: S,
														},
														null,
														8,
														["variant", "theme", "icon-left", "label"]
													),
												]),
											]),
											t("div", Da, [
												u(
													a(x),
													{
														href: T.value,
														variant: "subtle",
														theme: "green",
														size: "sm",
														"icon-left": "lucide-message-circle",
														label: "Share via WhatsApp",
														class: "w-full",
													},
													null,
													8,
													["href"]
												),
												u(
													a(x),
													{
														href: v.value.form_url,
														variant: "outline",
														theme: "gray",
														size: "sm",
														"icon-left": "lucide-external-link",
														label: "Open Form Preview",
														class: "w-full",
													},
													null,
													8,
													["href"]
												),
											]),
											c.value
												? (l(),
												  r("div", Ia, [
														t("div", Ua, [
															t("span", qa, [
																$[7] ||
																	($[7] = t(
																		"span",
																		{
																			class: "lucide-mail size-3.5 text-[#032e92]",
																			"aria-hidden": "true",
																		},
																		null,
																		-1
																	)),
																t(
																	"span",
																	null,
																	"Email: " + W(c.value),
																	1
																),
															]),
															v.value.email_sent
																? (l(),
																  _(a(K), {
																		key: 0,
																		label: "Sent",
																		theme: "green",
																		variant: "subtle",
																		size: "sm",
																  }))
																: p("", !0),
														]),
														u(
															a(oe),
															{
																modelValue: M.value,
																"onUpdate:modelValue":
																	$[4] ||
																	($[4] = (b) => (M.value = b)),
																variant: "outline",
																size: "sm",
																placeholder:
																	"Optional message to include in email...",
															},
															null,
															8,
															["modelValue"]
														),
														u(
															a(x),
															{
																variant: "outline",
																theme: "blue",
																size: "sm",
																class: "w-full",
																"icon-left": "lucide-send",
																label: v.value.email_sent
																	? "Resend Link via Email"
																	: "Send Link via Email",
																loading: w.value,
																onClick: E,
															},
															null,
															8,
															["label", "loading"]
														),
												  ]))
												: p("", !0),
									  ]))
									: (l(),
									  _(
											a(x),
											{
												key: 2,
												variant: "solid",
												theme: "blue",
												size: "md",
												class: "w-full",
												"icon-left":
													g.value && c.value
														? "lucide-send"
														: "lucide-link",
												label:
													g.value && c.value
														? "Generate & Send Form Link to Customer"
														: "Generate Customer Form Link",
												loading: R.value,
												onClick: k,
											},
											null,
											8,
											["icon-left", "label", "loading"]
									  )),
							]),
						]),
						_: 1,
					},
					8,
					["open", "message"]
				)
			);
		},
	};
export { Ya as _, Qa as a, Ja as b };
