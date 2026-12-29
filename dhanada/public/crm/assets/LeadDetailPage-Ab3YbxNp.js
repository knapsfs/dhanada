import {
	W as me,
	$ as ye,
	af as Ae,
	ak as Ee,
	o as s,
	k as f,
	w as F,
	a2 as ve,
	u as l,
	al as xe,
	g as S,
	am as Fe,
	an as _e,
	ao as qe,
	a3 as Oe,
	c as r,
	t as o,
	a as e,
	e as v,
	b as m,
	p as Ue,
	F as I,
	r as W,
	n as H,
	I as ue,
	m as V,
	_ as y,
	K as de,
	B as he,
	f as z,
	R as ge,
	q as We,
	E as Be,
	S as ke,
	j as ce,
	L as He,
	x as g,
	z as E,
	A as U,
	C as Je,
	v as Ke,
	O as Xe,
	J as Ge,
	U as Qe,
	i as Ye,
	h as Ze,
	y as et,
	V as tt,
	ac as be,
} from "./index-CCWvChXv.js";
import { c as fe, g as at } from "./crmContactUtils-BvJvsaDs.js";
import { a as st, b as lt, _ as nt } from "./SendFormDialog-CoTeSN-B.js";
const Q = 100,
	[ot, it] = Fe("ProgressRoot"),
	te = (c) => typeof c == "number";
function rt(c, p) {
	return _e(c) || (te(c) && !Number.isNaN(c) && c <= p && c >= 0)
		? c
		: (console.error(`Invalid prop \`value\` of value \`${c}\` supplied to \`ProgressRoot\`. The \`value\` prop must be:
  - a positive number
  - less than the value passed to \`max\` (or ${Q} if no \`max\` prop is set)
  - \`null\`  or \`undefined\` if the progress is indeterminate.

Defaulting to \`null\`.`),
		  null);
}
function ut(c) {
	return te(c) && !Number.isNaN(c) && c > 0
		? c
		: (console.error(
				`Invalid prop \`max\` of value \`${c}\` supplied to \`ProgressRoot\`. Only numbers greater than 0 are valid max values. Defaulting to \`${Q}\`.`
		  ),
		  Q);
}
var dt = me({
		__name: "ProgressRoot",
		props: {
			modelValue: { type: [Number, null], required: !1 },
			max: { type: Number, required: !1, default: Q },
			getValueLabel: {
				type: Function,
				required: !1,
				default: (c, p) => (te(c) ? `${Math.round((c / p) * Q)}%` : void 0),
			},
			getValueText: { type: Function, required: !1 },
			asChild: { type: Boolean, required: !1 },
			as: { type: [String, Object, Function], required: !1 },
		},
		emits: ["update:modelValue", "update:max"],
		setup(c, { emit: p }) {
			const h = c,
				w = p;
			ye();
			const $ = qe(h, "modelValue", w),
				x = S(() => ut(h.max)),
				k = S(() => rt($.value, x.value));
			Ae(() => {
				x.value !== h.max && w("update:max", x.value);
			}),
				Ee(() => {
					k.value !== $.value && ($.value = k.value);
				});
			const C = S(() =>
				_e(k.value) ? "indeterminate" : k.value === x.value ? "complete" : "loading"
			);
			return (
				it({ modelValue: k, max: x, progressState: C }),
				(b, M) => (
					s(),
					f(
						l(xe),
						{
							"as-child": c.asChild,
							as: c.as,
							"aria-valuemax": x.value,
							"aria-valuemin": 0,
							"aria-valuenow": te(k.value) ? k.value : void 0,
							"aria-valuetext": c.getValueText?.(k.value, x.value),
							"aria-label": c.getValueLabel(k.value, x.value),
							role: "progressbar",
							"data-state": C.value,
							"data-value": k.value ?? void 0,
							"data-max": x.value,
						},
						{
							default: F(() => [ve(b.$slots, "default", { modelValue: k.value })]),
							_: 3,
						},
						8,
						[
							"as-child",
							"as",
							"aria-valuemax",
							"aria-valuenow",
							"aria-valuetext",
							"aria-label",
							"data-state",
							"data-value",
							"data-max",
						]
					)
				)
			);
		},
	}),
	ct = dt,
	mt = me({
		__name: "ProgressIndicator",
		props: {
			asChild: { type: Boolean, required: !1 },
			as: { type: [String, Object, Function], required: !1 },
		},
		setup(c) {
			const p = c,
				h = ot();
			return (
				ye(),
				(w, $) => (
					s(),
					f(
						l(xe),
						Oe(p, {
							"data-state": l(h).progressState.value,
							"data-value": l(h).modelValue?.value ?? void 0,
							"data-max": l(h).max.value,
						}),
						{ default: F(() => [ve(w.$slots, "default")]), _: 3 },
						16,
						["data-state", "data-value", "data-max"]
					)
				)
			);
		},
	}),
	vt = mt;
const pt = { class: "w-full space-y-[10px]" },
	gt = { key: 0, class: "flex items-baseline justify-between" },
	bt = { key: 0, class: "text-base-medium text-ink-gray-8" },
	ft = { key: 1 },
	yt = { key: 2, class: "self-end" },
	xt = { class: "text-base-medium text-ink-gray-4" },
	_t = 0,
	ee = 100,
	ht = me({
		__name: "Progress",
		props: {
			value: {},
			size: { default: "sm" },
			label: { default: "" },
			hint: { type: Boolean, default: !1 },
			intervals: {},
		},
		setup(c) {
			const p = c,
				h = S(() => {
					const C = { sm: "h-[2px]", md: "h-1", lg: "h-2", xl: "h-3" }[p.size],
						b = p.intervals ? "flex gap-1" : "bg-surface-gray-2";
					return [C, b];
				}),
				w = S(() => Math.min(Math.max(Number(p.value), _t), ee)),
				$ = S(() => w.value - ee),
				x = S(() => p.label || "Progress"),
				k = S(() => Math.round((w.value / ee) * (p.intervals ?? 0)));
			return (C, b) => (
				s(),
				r("div", pt, [
					p.label || p.hint || C.$slots.hint
						? (s(),
						  r("div", gt, [
								p.label
									? (s(), r("span", bt, o(p.label), 1))
									: (s(), r("span", ft)),
								p.hint || C.$slots.hint
									? (s(),
									  r("span", yt, [
											ve(C.$slots, "hint", {}, () => [
												e("span", xt, o(p.value) + "% ", 1),
											]),
									  ]))
									: v("", !0),
						  ]))
						: v("", !0),
					m(
						l(ct),
						{
							"model-value": w.value,
							max: ee,
							"get-value-label": () => x.value,
							class: H([
								"transform-gpu overflow-hidden rounded-7",
								[h.value, !p.intervals && "rtl:[scale:-1_1]"],
							]),
						},
						{
							default: F(() => [
								p.intervals
									? (s(!0),
									  r(
											I,
											{ key: 1 },
											W(
												p.intervals,
												(M) => (
													s(),
													r(
														"div",
														{
															class: H([
																"h-full w-full",
																M <= k.value
																	? "bg-surface-gray-10"
																	: "bg-surface-gray-2",
															]),
														},
														null,
														2
													)
												)
											),
											256
									  ))
									: (s(),
									  f(
											l(vt),
											{
												key: 0,
												class: "h-full w-full bg-surface-gray-10 transition-transform duration-[660ms] ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none",
												style: Ue(`transform: translateX(${$.value}%)`),
											},
											null,
											8,
											["style"]
									  )),
							]),
							_: 1,
						},
						8,
						["model-value", "get-value-label", "class"]
					),
				])
			);
		},
	}),
	kt = { class: "space-y-4 pt-1 max-h-[68vh] overflow-y-auto pr-1" },
	wt = { key: 0, class: "py-8 text-center space-y-4" },
	Ct = { class: "text-xs text-ink-gray-6 mt-1 max-w-md mx-auto" },
	$t = { class: "text-ink-gray-9" },
	Nt = { class: "text-ink-gray-9" },
	zt = { class: "flex items-center justify-center gap-2.5 pt-2" },
	St = { key: 1, class: "space-y-4" },
	Lt = { class: "p-4 rounded-6 border border-outline-blue-2 bg-surface-blue-1/40 space-y-2.5" },
	Vt = { class: "flex items-center justify-between gap-2" },
	Mt = { class: "flex items-center gap-2" },
	Dt = { class: "text-sm font-bold text-ink-gray-9" },
	Pt = { class: "text-xs text-ink-gray-5" },
	Tt = {
		class: "grid grid-cols-2 gap-2 pt-2 border-t border-outline-blue-1 text-xs text-ink-gray-6",
	},
	Rt = { class: "text-ink-gray-9" },
	It = { class: "text-ink-gray-9" },
	jt = { class: "text-ink-gray-9" },
	At = { class: "text-ink-gray-9" },
	Et = { class: "flex items-center justify-end gap-2 pt-2" },
	Ft = { key: 2, class: "space-y-4" },
	qt = { key: 1, class: "space-y-2.5" },
	Ot = { class: "flex items-center justify-between" },
	Ut = { class: "text-xs font-bold text-ink-gray-9 uppercase" },
	Wt = { class: "space-y-2 max-h-60 overflow-y-auto pr-1" },
	Bt = ["onClick"],
	Ht = { class: "space-y-1 min-w-0" },
	Jt = { class: "flex items-center gap-2 flex-wrap" },
	Kt = { class: "font-bold text-xs text-ink-gray-9 truncate" },
	Xt = { class: "flex items-center gap-3 flex-wrap text-xs text-ink-gray-6" },
	Gt = { key: 0 },
	Qt = { key: 1 },
	Yt = { key: 2 },
	Zt = { key: 2, class: "space-y-2.5" },
	ea = { class: "text-xs font-bold text-ink-gray-9 uppercase" },
	ta = { key: 0, class: "py-8 text-center text-xs text-ink-gray-5" },
	aa = { key: 1, class: "space-y-2 max-h-64 overflow-y-auto pr-1" },
	sa = ["onClick"],
	la = { class: "space-y-1 min-w-0" },
	na = { class: "flex items-center gap-2 flex-wrap" },
	oa = { class: "font-bold text-xs text-ink-gray-9 truncate" },
	ia = { class: "flex items-center gap-3 flex-wrap text-xs text-ink-gray-6" },
	ra = { key: 0 },
	ua = { key: 1 },
	da = { key: 2 },
	ca = { key: 3, class: "py-8 text-center text-xs text-ink-gray-5 space-y-1" },
	ma = { class: "flex items-center justify-between w-full text-xs text-ink-gray-5" },
	va = {
		__name: "MapToClientDialog",
		props: { open: { type: Boolean, default: !1 }, leadData: { type: Object, default: null } },
		emits: ["update:open", "mapped", "openClientProfile"],
		setup(c, { emit: p }) {
			const h = c,
				w = p,
				$ = g(!1),
				x = g(""),
				k = g([]),
				C = g([]),
				b = g(null),
				M = g(!1),
				q = g(!1),
				L = g(""),
				j = g(null);
			let a = null;
			function D(_) {
				return [
					"p-3.5 rounded-6 border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3",
					_.is_current
						? "bg-surface-gray-1 border-outline-gray-1 opacity-60 cursor-not-allowed"
						: "bg-surface-base border-outline-gray-1 hover:border-outline-blue-3 hover:bg-surface-blue-1/30 cursor-pointer",
				];
			}
			async function P(_ = "") {
				if (h.leadData?.name) {
					($.value = !0), (L.value = "");
					try {
						const d = await E.searchClientsForMapping(h.leadData.name, _);
						(k.value = d.suggested || []), (C.value = d.results || []);
					} catch (d) {
						L.value = d.message || "Failed to search clients.";
					} finally {
						$.value = !1;
					}
				}
			}
			ue(
				() => h.open,
				(_) => {
					_ &&
						h.leadData?.name &&
						((x.value = ""),
						(b.value = null),
						(M.value = !1),
						(L.value = ""),
						(j.value = null),
						P(""));
				}
			);
			function J(_) {
				clearTimeout(a);
				const d = String(_ || "").trim();
				(d.length >= 2 || d.length === 0) && (a = setTimeout(() => P(d), 200));
			}
			function T(_) {
				if (_.is_current) {
					L.value = "This lead is already mapped to this client.";
					return;
				}
				(L.value = ""), (b.value = _), (M.value = !0);
			}
			async function Y() {
				if (!(!b.value || !h.leadData?.name)) {
					(q.value = !0), (L.value = "");
					try {
						const _ = await E.mapLeadToClient(h.leadData.name, b.value.name);
						(j.value = {
							client_id: b.value.name,
							client_name: b.value.client_name,
							message: _.message || "Lead mapped successfully!",
						}),
							U.success(`Mapped to ${b.value.client_name}`),
							w("mapped", {
								...h.leadData,
								client: b.value.name,
								client_name: b.value.client_name,
							});
					} catch (_) {
						L.value = _.message || "Failed to map lead to client.";
					} finally {
						q.value = !1;
					}
				}
			}
			function K() {
				const _ = j.value?.client_id;
				w("update:open", !1), _ && w("openClientProfile", _);
			}
			return (_, d) => (
				s(),
				f(
					l(He),
					{
						open: c.open,
						title: "Map to Existing Client",
						message: `Link ${c.leadData?.lead_name || ""} (${
							c.leadData?.product_interest || "General Opportunity"
						}) to an existing client profile`,
						icon: "lucide-link",
						theme: "blue",
						size: "4xl",
						"onUpdate:open": d[3] || (d[3] = (i) => w("update:open", i)),
					},
					{
						actions: F(({ close: i }) => [
							e("div", ma, [
								d[15] ||
									(d[15] = e(
										"span",
										null,
										"Linking maintains a single client identity across opportunities.",
										-1
									)),
								m(
									l(y),
									{
										variant: "outline",
										theme: "gray",
										label: "Close",
										disabled: q.value,
										onClick: i,
									},
									null,
									8,
									["disabled", "onClick"]
								),
							]),
						]),
						default: F(() => [
							e("div", kt, [
								j.value
									? (s(),
									  r("div", wt, [
											d[7] ||
												(d[7] = e(
													"div",
													{
														class: "w-14 h-14 mx-auto rounded-full bg-surface-green-2 text-ink-green-6 flex items-center justify-center",
													},
													[
														e("span", {
															class: "lucide-check-circle-2 size-7",
															"aria-hidden": "true",
														}),
													],
													-1
												)),
											e("div", null, [
												d[6] ||
													(d[6] = e(
														"h4",
														{
															class: "text-base font-bold text-ink-gray-9",
														},
														"Successfully Mapped!",
														-1
													)),
												e("p", Ct, [
													d[4] || (d[4] = V(" Lead ", -1)),
													e("strong", $t, o(c.leadData?.lead_name), 1),
													d[5] ||
														(d[5] = V(
															" is now linked to client ",
															-1
														)),
													e("strong", Nt, o(j.value.client_name), 1),
													V(" (" + o(j.value.client_id) + "). ", 1),
												]),
											]),
											e("div", zt, [
												m(l(y), {
													variant: "solid",
													theme: "blue",
													label: "Open Client Profile",
													"icon-right": "lucide-external-link",
													onClick: K,
												}),
												m(l(y), {
													variant: "outline",
													theme: "gray",
													label: "Stay on Lead",
													onClick:
														d[0] ||
														(d[0] = (i) => w("update:open", !1)),
												}),
											]),
									  ]))
									: M.value && b.value
									? (s(),
									  r("div", St, [
											m(
												l(de),
												{
													theme: "amber",
													title: "Confirm Client Mapping",
													description: `Map ${
														c.leadData?.product_interest ||
														"Opportunity"
													} to ${b.value.client_name} (${
														b.value.name
													}). Lead interaction history stays preserved while conversations aggregate on the client profile.`,
												},
												null,
												8,
												["description"]
											),
											e("div", Lt, [
												e("div", Vt, [
													e("div", Mt, [
														m(
															l(he),
															{
																label: b.value.client_name,
																size: "sm",
																theme: "blue",
															},
															null,
															8,
															["label"]
														),
														e("div", null, [
															e("h4", Dt, o(b.value.client_name), 1),
															e("p", Pt, o(b.value.name), 1),
														]),
													]),
													m(
														l(z),
														{
															label: b.value.kyc_status || "Pending",
															theme: "green",
															variant: "subtle",
															size: "sm",
														},
														null,
														8,
														["label"]
													),
												]),
												e("div", Tt, [
													e("div", null, [
														d[8] || (d[8] = V(" Mobile: ", -1)),
														e(
															"strong",
															Rt,
															o(b.value.mobile_no || "N/A"),
															1
														),
													]),
													e("div", null, [
														d[9] || (d[9] = V(" Email: ", -1)),
														e(
															"strong",
															It,
															o(b.value.email || "N/A"),
															1
														),
													]),
													e("div", null, [
														d[10] || (d[10] = V(" PAN: ", -1)),
														e(
															"strong",
															jt,
															o(b.value.pan || "N/A"),
															1
														),
													]),
													e("div", null, [
														d[11] || (d[11] = V(" Risk: ", -1)),
														e(
															"strong",
															At,
															o(
																b.value.risk_profile ||
																	"Not Assessed"
															),
															1
														),
													]),
												]),
											]),
											L.value
												? (s(),
												  f(l(ge), { key: 0, message: L.value }, null, 8, [
														"message",
												  ]))
												: v("", !0),
											e("div", Et, [
												m(
													l(y),
													{
														variant: "outline",
														theme: "gray",
														label: "Back to Search",
														disabled: q.value,
														onClick:
															d[1] ||
															(d[1] = (i) => {
																(M.value = !1), (b.value = null);
															}),
													},
													null,
													8,
													["disabled"]
												),
												m(
													l(y),
													{
														variant: "solid",
														theme: "blue",
														label: "Confirm & Map",
														"icon-left": "lucide-check",
														loading: q.value,
														onClick: Y,
													},
													null,
													8,
													["loading"]
												),
											]),
									  ]))
									: (s(),
									  r("div", Ft, [
											m(
												l(We),
												{
													modelValue: x.value,
													"onUpdate:modelValue": [
														d[2] || (d[2] = (i) => (x.value = i)),
														J,
													],
													type: "search",
													size: "md",
													variant: "outline",
													placeholder:
														"Search by Client Name, Phone, Email, PAN, or Client ID...",
												},
												Be(
													{
														prefix: F(() => [
															d[12] ||
																(d[12] = e(
																	"span",
																	{
																		class: "lucide-search size-4 text-ink-gray-5",
																		"aria-hidden": "true",
																	},
																	null,
																	-1
																)),
														]),
														_: 2,
													},
													[
														$.value
															? {
																	name: "suffix",
																	fn: F(() => [
																		m(l(ke), {
																			class: "size-4 text-[#032e92]",
																		}),
																	]),
																	key: "0",
															  }
															: void 0,
													]
												),
												1032,
												["modelValue"]
											),
											L.value
												? (s(),
												  f(l(ge), { key: 0, message: L.value }, null, 8, [
														"message",
												  ]))
												: v("", !0),
											k.value.length > 0 && !x.value.trim()
												? (s(),
												  r("div", qt, [
														e("div", Ot, [
															e(
																"h4",
																Ut,
																" Suggested Matches (" +
																	o(k.value.length) +
																	") ",
																1
															),
															d[13] ||
																(d[13] = e(
																	"span",
																	{
																		class: "text-xs text-ink-gray-5",
																	},
																	"Based on phone, email, or name",
																	-1
																)),
														]),
														e("div", Wt, [
															(s(!0),
															r(
																I,
																null,
																W(
																	k.value,
																	(i) => (
																		s(),
																		r(
																			"div",
																			{
																				key: i.name,
																				class: H(D(i)),
																				onClick: (B) =>
																					!i.is_current &&
																					T(i),
																			},
																			[
																				e("div", Ht, [
																					e("div", Jt, [
																						e(
																							"span",
																							Kt,
																							o(
																								i.client_name
																							),
																							1
																						),
																						m(
																							l(z),
																							{
																								label: i.name,
																								theme: "gray",
																								variant:
																									"subtle",
																								size: "sm",
																							},
																							null,
																							8,
																							[
																								"label",
																							]
																						),
																						i.match_reason
																							? (s(),
																							  f(
																									l(
																										z
																									),
																									{
																										key: 0,
																										label: i.match_reason,
																										theme: "blue",
																										variant:
																											"subtle",
																										size: "sm",
																									},
																									null,
																									8,
																									[
																										"label",
																									]
																							  ))
																							: v(
																									"",
																									!0
																							  ),
																						i.is_current
																							? (s(),
																							  f(
																									l(
																										z
																									),
																									{
																										key: 1,
																										label: "Currently Linked",
																										theme: "green",
																										variant:
																											"subtle",
																										size: "sm",
																									}
																							  ))
																							: v(
																									"",
																									!0
																							  ),
																					]),
																					e("div", Xt, [
																						i.mobile_no
																							? (s(),
																							  r(
																									"span",
																									Gt,
																									o(
																										i.mobile_no
																									),
																									1
																							  ))
																							: v(
																									"",
																									!0
																							  ),
																						i.email
																							? (s(),
																							  r(
																									"span",
																									Qt,
																									o(
																										i.email
																									),
																									1
																							  ))
																							: v(
																									"",
																									!0
																							  ),
																						i.pan
																							? (s(),
																							  r(
																									"span",
																									Yt,
																									"PAN: " +
																										o(
																											i.pan
																										),
																									1
																							  ))
																							: v(
																									"",
																									!0
																							  ),
																					]),
																				]),
																				i.is_current
																					? v("", !0)
																					: (s(),
																					  f(
																							l(y),
																							{
																								key: 0,
																								variant:
																									"solid",
																								theme: "blue",
																								size: "xs",
																								label: "Select & Map",
																								onClick:
																									ce(
																										(
																											B
																										) =>
																											T(
																												i
																											),
																										[
																											"stop",
																										]
																									),
																							},
																							null,
																							8,
																							[
																								"onClick",
																							]
																					  )),
																			],
																			10,
																			Bt
																		)
																	)
																),
																128
															)),
														]),
												  ]))
												: v("", !0),
											x.value.trim()
												? (s(),
												  r("div", Zt, [
														e(
															"h4",
															ea,
															" Search Results (" +
																o(C.value.length) +
																") ",
															1
														),
														C.value.length === 0 && !$.value
															? (s(),
															  r(
																	"div",
																	ta,
																	' No matching clients found for "' +
																		o(x.value) +
																		'". ',
																	1
															  ))
															: (s(),
															  r("div", aa, [
																	(s(!0),
																	r(
																		I,
																		null,
																		W(
																			C.value,
																			(i) => (
																				s(),
																				r(
																					"div",
																					{
																						key: i.name,
																						class: H(
																							D(i)
																						),
																						onClick: (
																							B
																						) =>
																							!i.is_current &&
																							T(i),
																					},
																					[
																						e(
																							"div",
																							la,
																							[
																								e(
																									"div",
																									na,
																									[
																										e(
																											"span",
																											oa,
																											o(
																												i.client_name
																											),
																											1
																										),
																										m(
																											l(
																												z
																											),
																											{
																												label: i.name,
																												theme: "gray",
																												variant:
																													"subtle",
																												size: "sm",
																											},
																											null,
																											8,
																											[
																												"label",
																											]
																										),
																										i.is_current
																											? (s(),
																											  f(
																													l(
																														z
																													),
																													{
																														key: 0,
																														label: "Currently Linked",
																														theme: "green",
																														variant:
																															"subtle",
																														size: "sm",
																													}
																											  ))
																											: v(
																													"",
																													!0
																											  ),
																									]
																								),
																								e(
																									"div",
																									ia,
																									[
																										i.mobile_no
																											? (s(),
																											  r(
																													"span",
																													ra,
																													o(
																														i.mobile_no
																													),
																													1
																											  ))
																											: v(
																													"",
																													!0
																											  ),
																										i.email
																											? (s(),
																											  r(
																													"span",
																													ua,
																													o(
																														i.email
																													),
																													1
																											  ))
																											: v(
																													"",
																													!0
																											  ),
																										i.pan
																											? (s(),
																											  r(
																													"span",
																													da,
																													"PAN: " +
																														o(
																															i.pan
																														),
																													1
																											  ))
																											: v(
																													"",
																													!0
																											  ),
																									]
																								),
																							]
																						),
																						i.is_current
																							? v(
																									"",
																									!0
																							  )
																							: (s(),
																							  f(
																									l(
																										y
																									),
																									{
																										key: 0,
																										variant:
																											"solid",
																										theme: "blue",
																										size: "xs",
																										label: "Select & Map",
																										onClick:
																											ce(
																												(
																													B
																												) =>
																													T(
																														i
																													),
																												[
																													"stop",
																												]
																											),
																									},
																									null,
																									8,
																									[
																										"onClick",
																									]
																							  )),
																					],
																					10,
																					sa
																				)
																			)
																		),
																		128
																	)),
															  ])),
												  ]))
												: v("", !0),
											!$.value && k.value.length === 0 && !x.value.trim()
												? (s(),
												  r("div", ca, [
														...(d[14] ||
															(d[14] = [
																e(
																	"p",
																	{
																		class: "font-semibold text-ink-gray-8",
																	},
																	"No automatic matches found",
																	-1
																),
																e(
																	"p",
																	null,
																	" Use the search bar above to look up existing clients by name, phone, email, or PAN. ",
																	-1
																),
															])),
												  ]))
												: v("", !0),
									  ])),
							]),
						]),
						_: 1,
					},
					8,
					["open", "message"]
				)
			);
		},
	},
	pa = { class: "max-w-7xl mx-auto space-y-6 pb-12" },
	ga = { key: 0, class: "flex h-80 items-center justify-center" },
	ba = { class: "flex flex-col items-center gap-3" },
	fa = { class: "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4" },
	ya = { class: "flex items-center gap-2.5 flex-wrap" },
	xa = { class: "flex items-center gap-2" },
	_a = { class: "w-40" },
	ha = { class: "flex items-center gap-2 flex-wrap" },
	ka = { class: "crm-card p-5 sm:p-7" },
	wa = { class: "flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6" },
	Ca = { class: "flex items-start gap-4" },
	$a = { class: "space-y-2" },
	Na = { class: "flex items-center gap-2 flex-wrap" },
	za = { class: "text-2xl sm:text-3xl font-extrabold tracking-tight text-ink-gray-9" },
	Sa = { class: "text-xs text-ink-gray-6 font-medium flex items-center gap-3 flex-wrap" },
	La = { class: "grid grid-cols-2 gap-3 shrink-0" },
	Va = { class: "bg-surface-gray-1 p-3.5 rounded-6 border border-outline-gray-1" },
	Ma = { class: "text-xs font-bold text-ink-gray-9 mt-1 truncate" },
	Da = { class: "bg-surface-gray-1 p-3.5 rounded-6 border border-outline-gray-1" },
	Pa = { class: "text-xs font-bold text-ink-gray-9 mt-1" },
	Ta = { class: "grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" },
	Ra = { class: "lg:col-span-8 space-y-6" },
	Ia = {
		class: "bg-surface-base rounded-7 border border-outline-gray-1 p-5 sm:p-6 shadow-sm space-y-4",
	},
	ja = { class: "flex items-center justify-between gap-3 flex-wrap" },
	Aa = { key: 1, class: "bg-surface-gray-1 rounded-6 p-4 border border-outline-gray-1 text-xs" },
	Ea = {
		class: "text-ink-gray-9 font-medium leading-relaxed whitespace-pre-wrap text-sm italic",
	},
	Fa = {
		class: "mt-3 pt-3 border-t border-outline-gray-1 flex items-center justify-between gap-3 text-xs text-ink-gray-6 flex-wrap",
	},
	qa = { class: "text-ink-gray-9" },
	Oa = { class: "flex items-center justify-between gap-3 flex-wrap" },
	Ua = { class: "flex items-center gap-1.5 flex-wrap" },
	Wa = {
		class: "px-4 sm:px-6 pt-3 border-b border-outline-gray-1 bg-surface-gray-1/40 overflow-x-auto",
	},
	Ba = { class: "p-5 sm:p-6" },
	Ha = { key: 0, class: "space-y-6" },
	Ja = { class: "grid grid-cols-1 gap-5" },
	Ka = { class: "bg-surface-gray-1 rounded-6 p-4 border border-outline-gray-1 space-y-3" },
	Xa = { class: "flex items-center justify-between" },
	Ga = { key: 0, class: "text-xs text-ink-gray-5 italic py-4 text-center" },
	Qa = { key: 1, class: "space-y-2" },
	Ya = { class: "flex items-center justify-between gap-2" },
	Za = { class: "font-semibold text-ink-gray-9 truncate" },
	es = { class: "text-[11px] text-ink-gray-5 flex items-center justify-between" },
	ts = { class: "space-y-2.5" },
	as = { class: "grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs" },
	ss = { class: "bg-surface-gray-1 p-3.5 rounded-6 border border-outline-gray-1" },
	ls = { class: "font-bold text-ink-gray-9 mt-1 block" },
	ns = { class: "bg-surface-gray-1 p-3.5 rounded-6 border border-outline-gray-1" },
	os = { class: "font-bold text-ink-gray-9 mt-1 block" },
	is = { class: "bg-surface-gray-1 p-3.5 rounded-6 border border-outline-gray-1" },
	rs = { class: "font-bold text-ink-gray-9 mt-1 block" },
	us = { key: 3, class: "space-y-5" },
	ds = { class: "flex items-center justify-between pb-3 border-b border-outline-gray-1" },
	cs = {
		key: 0,
		class: "py-12 text-center bg-surface-gray-1 rounded-6 border border-dashed border-outline-gray-2 space-y-2",
	},
	ms = { key: 1, class: "relative border-l-2 border-outline-blue-2 ml-3 space-y-5 py-1" },
	vs = {
		class: "bg-surface-base p-4 rounded-6 border border-outline-gray-1 shadow-sm space-y-2",
	},
	ps = { class: "flex items-start justify-between gap-3 flex-wrap" },
	gs = { class: "text-xs font-bold text-ink-gray-9" },
	bs = { class: "text-xs text-ink-gray-5" },
	fs = { class: "flex items-center gap-2 text-xs flex-wrap" },
	ys = { class: "text-ink-gray-5" },
	xs = {
		key: 0,
		class: "text-xs text-ink-gray-7 bg-surface-gray-1 p-3 rounded-4 whitespace-pre-wrap",
	},
	_s = { key: 4, class: "space-y-5" },
	hs = { class: "flex items-center justify-between pb-3 border-b border-outline-gray-1" },
	ks = {
		key: 0,
		class: "py-12 text-center bg-surface-gray-1 rounded-6 border border-dashed border-outline-gray-2 space-y-2",
	},
	ws = { key: 1, class: "space-y-3" },
	Cs = { class: "flex-1 min-w-0" },
	$s = { class: "flex items-center gap-2.5 mt-1 text-xs text-ink-gray-6 flex-wrap" },
	Ns = { key: 0, class: "text-xs text-ink-gray-6 mt-2 bg-surface-gray-1 p-2.5 rounded-4" },
	zs = { class: "lg:col-span-4 space-y-6" },
	Ss = {
		class: "bg-surface-base rounded-7 border border-outline-gray-1 p-5 sm:p-6 shadow-sm space-y-3.5",
	},
	Ls = { class: "space-y-3 text-xs" },
	Vs = {
		class: "p-3 bg-surface-gray-1 rounded-5 border border-outline-gray-1 flex items-center justify-between gap-2",
	},
	Ms = { class: "font-bold text-ink-gray-9 text-sm" },
	Ds = {
		class: "p-3 bg-surface-gray-1 rounded-5 border border-outline-gray-1 flex items-center justify-between gap-2",
	},
	Ps = { class: "min-w-0" },
	Ts = { class: "font-medium text-ink-gray-9 truncate block" },
	Rs = { class: "p-3 bg-surface-gray-1 rounded-5 border border-outline-gray-1" },
	Is = { class: "font-semibold text-ink-gray-9" },
	js = { class: "p-3 bg-surface-gray-1 rounded-5 border border-outline-gray-1" },
	As = { class: "font-semibold text-ink-gray-9" },
	Es = {
		class: "bg-surface-base rounded-7 border border-outline-gray-1 p-5 sm:p-6 shadow-sm space-y-3.5",
	},
	Fs = { class: "space-y-3 text-xs" },
	qs = { class: "p-3 bg-surface-gray-1 rounded-5 border border-outline-gray-1" },
	Os = { class: "font-bold text-ink-gray-9 text-sm" },
	Us = { class: "p-3 bg-surface-gray-1 rounded-5 border border-outline-gray-1" },
	Ws = { class: "font-semibold text-ink-gray-9" },
	Bs = { class: "p-3 bg-surface-gray-1 rounded-5 border border-outline-gray-1 space-y-2" },
	Hs = { class: "flex items-center justify-between" },
	Js = { class: "font-bold text-[#032e92]" },
	Ks = { class: "text-xs text-ink-gray-6 block" },
	Xs = { class: "text-ink-gray-9" },
	Gs = {
		key: 0,
		class: "bg-surface-amber-1 rounded-7 border border-outline-amber-2 p-5 shadow-sm space-y-2",
	},
	Qs = {
		class: "text-xs text-ink-gray-9 leading-relaxed whitespace-pre-wrap bg-surface-base p-3 rounded-5 border border-outline-amber-2",
	},
	tl = {
		__name: "LeadDetailPage",
		props: { leadName: { type: String, required: !0 } },
		setup(c) {
			const p = c,
				h = Qe(),
				w = Ye(),
				{
					state: $,
					handleLeadUpdated: x,
					handleLeadDeleted: k,
					openNewTaskModal: C,
					openNewInteractionModal: b,
					openNewAppointmentModal: M,
					openNewClientModal: q,
				} = Ze(),
				L = ["New", "Interested", "Nurturing", "Converted", "Not Interested", "Junk"],
				j = [
					"Connected on Call",
					"WhatsApp Shared",
					"Meeting Scheduled",
					"Requested Proposal",
				],
				a = g(null),
				D = g([]),
				P = g([]),
				J = g([]),
				T = g(0),
				Y = g(!1),
				K = g([]),
				_ = g(0),
				d = g(!1),
				i = g(h.query.tab ? String(h.query.tab) : "overview"),
				B = g(!1),
				ae = g(!0),
				O = g(""),
				N = g({ type: "", message: "" }),
				R = g(""),
				se = g(!1),
				Z = g(""),
				le = g(!1),
				ne = g(!1),
				oe = g(null),
				X = S(() => a.value?.welcome_email_status === "Sent"),
				ie = S(() => (a.value?.mobile_no ? a.value.mobile_no.replace(/\D/g, "") : "")),
				re = S(() => a.value?.client || a.value?.converted_client || null),
				G = S(() =>
					at(
						a.value?.last_contacted_on,
						a.value?.days_since_contact,
						a.value?.is_contact_overdue
					)
				),
				we = S(() =>
					a.value?.creation
						? new Date(a.value.creation).toLocaleDateString("en-IN", {
								day: "numeric",
								month: "short",
								year: "numeric",
						  })
						: "—"
				),
				Ce = S(() => [
					{ value: "overview", label: "Overview & Activity" },
					{ value: "emails", label: `Email Conversations (${T.value})` },
					{ value: "whatsapp", label: `WhatsApp (${_.value})` },
					{ value: "timeline", label: `Interactions (${D.value.length})` },
					{ value: "tasks", label: `Tasks (${P.value.length})` },
				]);
			function $e(u) {
				return (
					{
						New: "blue",
						Interested: "amber",
						Nurturing: "violet",
						Converted: "green",
						"Not Interested": "gray",
						Junk: "red",
					}[u] || "gray"
				);
			}
			async function A(u = !1) {
				if (p.leadName) {
					(ae.value = !0), u || (N.value = { type: "", message: "" });
					try {
						const t = await E.getLeadDetails(p.leadName);
						(a.value = t.lead),
							(D.value = t.interactions || []),
							(P.value = t.tasks || []),
							(J.value = t.conversations || []),
							(T.value = t.conversations_total || J.value.length),
							(Y.value = !!t.conversations_has_more),
							(K.value = t.whatsapp_messages || []),
							(_.value = t.whatsapp_total || K.value.length),
							(d.value = !!t.whatsapp_has_more);
					} catch (t) {
						N.value = {
							type: "error",
							message: t.message || "Failed to load lead details.",
						};
					} finally {
						ae.value = !1;
					}
				}
			}
			ue(
				() => [p.leadName, $.leadDetailRefreshKey],
				() => {
					A(!1);
				},
				{ immediate: !0 }
			),
				ue(
					() => h.query.tab,
					(u) => {
						u && (i.value = String(u));
					}
				);
			async function Ne(u) {
				if (!(!a.value || a.value.status === u)) {
					O.value = "status";
					try {
						const t = await E.updateLeadStatus(a.value.name, u);
						(a.value = t), x(t), U.success(`Lead status updated to ${u}`), await A(!0);
					} catch (t) {
						N.value = {
							type: "error",
							message: t.message || "Failed to update status.",
						};
					} finally {
						O.value = "";
					}
				}
			}
			async function ze() {
				if (!X.value) {
					O.value = "welcome";
					try {
						await E.sendWelcomeEmail(a.value.name),
							U.success("Welcome email queued successfully"),
							(N.value = {
								type: "success",
								message: "Welcome email queued successfully!",
							}),
							await A(!0),
							x({ ...a.value, welcome_email_status: "Sent" });
					} catch (u) {
						const t = u.message || "";
						u.status === 409 ||
						t.toLowerCase().includes("already been sent") ||
						t.toLowerCase().includes("duplicate")
							? (N.value = {
									type: "info",
									message: "Welcome email has already been sent to this lead.",
							  })
							: (N.value = {
									type: "error",
									message: t || "Failed to send welcome email.",
							  }),
							await A(!0);
					} finally {
						O.value = "";
					}
				}
			}
			function Se() {
				const u = a.value;
				u &&
					q({
						prefill: {
							client_name: u.lead_name || u.first_name || "",
							primary_mobile: u.mobile_no || "",
							primary_email: u.email || "",
							pan: u.pan || "",
							dob: u.dob || "",
							lead: u.name,
						},
						sourceDoctype: "Lead",
						sourceName: u.name,
					});
			}
			function Le() {
				et.danger({
					title: "Delete Lead?",
					message: `Are you sure you want to delete ${a.value?.lead_name} (${a.value?.name})? All interaction logs will be permanently deleted.`,
					confirmLabel: "Delete Lead",
					onConfirm: async () => {
						await E.deleteLead(a.value.name),
							k(a.value.name),
							U.success("Lead deleted"),
							w.push("/leads");
					},
				});
			}
			async function Ve() {
				if (R.value.trim()) {
					se.value = !0;
					try {
						const u = await E.saveContactRemark("Lead", a.value.name, R.value.trim());
						R.value = "";
						const t = {
							...a.value,
							latest_remark: u.latest_remark,
							last_contacted_by: u.last_contacted_by,
							last_contacted_on: u.last_contacted_on,
							days_since_contact: u.days_since_contact,
							is_contact_overdue: u.is_contact_overdue,
						};
						(a.value = t),
							x(t),
							U.success("Remark saved and contact timer reset"),
							await A(!0);
					} catch (u) {
						N.value = {
							type: "error",
							message: u.message || "Failed to save remark.",
						};
					} finally {
						se.value = !1;
					}
				}
			}
			function Me(u) {
				R.value = R.value ? `${R.value} - ${u}` : u;
			}
			async function De(u) {
				const t = u.status === "Completed" ? "Open" : "Completed";
				try {
					await E.updateTaskStatus(u.name, t), await A(!0);
				} catch (n) {
					U.error(n.message || "Failed to update task");
				}
			}
			function pe(u, t) {
				u &&
					(navigator.clipboard?.writeText(u),
					(Z.value = t),
					U.success("Copied to clipboard"),
					setTimeout(() => {
						Z.value = "";
					}, 2e3));
			}
			function Pe() {
				(i.value = "emails"),
					(B.value = !0),
					be(() => oe.value?.scrollIntoView({ behavior: "smooth", block: "start" }));
			}
			function Te() {
				(i.value = "whatsapp"),
					be(() => oe.value?.scrollIntoView({ behavior: "smooth", block: "start" }));
			}
			async function Re() {
				await A(!0), a.value && x({ ...a.value });
			}
			async function Ie(u) {
				(a.value = u),
					x(u),
					(N.value = {
						type: "success",
						message: `Lead successfully mapped to Client ${
							u.client_name || u.client
						}!`,
					}),
					await A(!0);
			}
			return (u, t) => (
				s(),
				r("div", pa, [
					ae.value && !a.value
						? (s(),
						  r("div", ga, [
								e("div", ba, [
									m(l(ke), { class: "size-7 text-[#032e92]" }),
									t[19] ||
										(t[19] = e(
											"p",
											{ class: "text-sm font-medium text-ink-gray-6" },
											"Loading lead details...",
											-1
										)),
								]),
						  ]))
						: (s(),
						  r(
								I,
								{ key: 1 },
								[
									e("div", fa, [
										e("div", ya, [
											m(l(y), {
												variant: "outline",
												theme: "gray",
												size: "sm",
												"icon-left": "lucide-arrow-left",
												label: "Back to Leads",
												onClick:
													t[0] || (t[0] = (n) => l(w).push("/leads")),
											}),
											e("div", xa, [
												t[20] ||
													(t[20] = e(
														"span",
														{
															class: "text-xs font-semibold text-ink-gray-6 hidden sm:inline",
														},
														"Stage:",
														-1
													)),
												e("div", _a, [
													m(
														l(Je),
														{
															modelValue: a.value?.status || "New",
															trigger: "button",
															options: L,
															disabled: O.value === "status",
															variant: "outline",
															size: "sm",
															"onUpdate:modelValue": Ne,
														},
														null,
														8,
														["modelValue", "disabled"]
													),
												]),
											]),
										]),
										e("div", ha, [
											ie.value
												? (s(),
												  f(
														l(y),
														{
															key: 0,
															href: `tel:${ie.value}`,
															variant: "outline",
															theme: "gray",
															size: "sm",
															"icon-left": "lucide-phone",
															label: "Call",
														},
														null,
														8,
														["href"]
												  ))
												: v("", !0),
											ie.value
												? (s(),
												  f(l(y), {
														key: 1,
														variant: "subtle",
														theme: "green",
														size: "sm",
														"icon-left": "lucide-message-circle",
														label: "WhatsApp",
														onClick: Te,
												  }))
												: v("", !0),
											a.value?.email
												? (s(),
												  f(l(y), {
														key: 2,
														variant: "outline",
														theme: "gray",
														size: "sm",
														"icon-left": "lucide-mail",
														label: "Email",
														onClick: Pe,
												  }))
												: v("", !0),
											m(
												l(y),
												{
													variant: "outline",
													theme: X.value ? "green" : "gray",
													size: "sm",
													"icon-left": X.value
														? "lucide-check-circle-2"
														: "lucide-send",
													label: X.value
														? "Welcome Sent"
														: "Welcome Email",
													loading: O.value === "welcome",
													disabled: X.value,
													onClick: ze,
												},
												null,
												8,
												[
													"theme",
													"icon-left",
													"label",
													"loading",
													"disabled",
												]
											),
											m(l(y), {
												variant: "outline",
												theme: "blue",
												size: "sm",
												"icon-left": "lucide-send",
												label: "Send Form",
												onClick: t[1] || (t[1] = (n) => (le.value = !0)),
											}),
											m(l(y), {
												variant: "outline",
												theme: "blue",
												size: "sm",
												"icon-left": "lucide-calendar-days",
												label: "Schedule Meeting",
												onClick:
													t[2] ||
													(t[2] = (n) => l(M)({ lead: a.value })),
											}),
											re.value
												? (s(),
												  f(
														l(y),
														{
															key: 3,
															variant: "subtle",
															theme: "green",
															size: "sm",
															"icon-left": "lucide-link",
															"icon-right": "lucide-external-link",
															label: `Client: ${
																a.value?.client_name || re.value
															}`,
															onClick:
																t[3] ||
																(t[3] = (n) =>
																	l(w).push(
																		`/clients/${encodeURIComponent(
																			re.value
																		)}`
																	)),
														},
														null,
														8,
														["label"]
												  ))
												: (s(),
												  f(l(y), {
														key: 4,
														variant: "outline",
														theme: "blue",
														size: "sm",
														"icon-left": "lucide-link",
														label: "Map to Existing Client",
														onClick:
															t[4] ||
															(t[4] = (n) => (ne.value = !0)),
												  })),
											!a.value?.converted_client &&
											a.value?.status !== "Converted"
												? (s(),
												  f(
														l(y),
														{
															key: 5,
															variant: "solid",
															theme: "blue",
															size: "sm",
															"icon-left": "lucide-user-check",
															label: "Convert to Client",
															loading: O.value === "convert",
															onClick: Se,
														},
														null,
														8,
														["loading"]
												  ))
												: (s(),
												  r(
														I,
														{ key: 6 },
														[
															m(l(z), {
																variant: "subtle",
																theme: "green",
																size: "lg",
																label: "Converted to Client",
															}),
															a.value?.converted_client ||
															a.value?.client
																? (s(),
																  f(l(y), {
																		key: 0,
																		variant: "outline",
																		theme: "gray",
																		size: "sm",
																		"icon-left":
																			"lucide-external-link",
																		label: "View Client",
																		onClick:
																			t[5] ||
																			(t[5] = (n) =>
																				l(w).push(
																					`/clients/${
																						a.value
																							.converted_client ||
																						a.value
																							.client
																					}`
																				)),
																  }))
																: v("", !0),
														],
														64
												  )),
											m(
												l(Ke),
												{ text: "Delete Lead" },
												{
													default: F(() => [
														m(l(y), {
															variant: "outline",
															theme: "red",
															size: "sm",
															icon: "lucide-trash-2",
															"aria-label": "Delete Lead",
															onClick: Le,
														}),
													]),
													_: 1,
												}
											),
										]),
									]),
									N.value.message
										? (s(),
										  f(
												l(de),
												{
													key: 0,
													theme:
														N.value.type === "success"
															? "green"
															: N.value.type === "info"
															? "blue"
															: N.value.type === "warning"
															? "amber"
															: "red",
													title: N.value.message,
													dismissible: "",
													onDismiss:
														t[6] ||
														(t[6] = (n) =>
															(N.value = { type: "", message: "" })),
												},
												null,
												8,
												["theme", "title"]
										  ))
										: v("", !0),
									e("div", ka, [
										e("div", wa, [
											e("div", Ca, [
												m(
													l(he),
													{
														label: a.value?.lead_name || c.leadName,
														size: "3xl",
														shape: "circle",
														theme: "blue",
														class: "shrink-0 mt-0.5 hidden sm:inline-flex",
													},
													null,
													8,
													["label"]
												),
												e("div", $a, [
													e("div", Na, [
														m(
															l(z),
															{
																label: a.value?.status || "New",
																theme: $e(a.value?.status),
																variant: "subtle",
																size: "md",
															},
															null,
															8,
															["label", "theme"]
														),
														a.value?.product_interest
															? (s(),
															  f(
																	l(z),
																	{
																		key: 0,
																		label: a.value
																			.product_interest,
																		theme: "blue",
																		variant: "subtle",
																		size: "md",
																	},
																	null,
																	8,
																	["label"]
															  ))
															: v("", !0),
													]),
													e(
														"h1",
														za,
														o(a.value?.lead_name || "Lead Details"),
														1
													),
													e("p", Sa, [
														e(
															"span",
															null,
															"Created on " + o(we.value),
															1
														),
													]),
												]),
											]),
											e("div", La, [
												e("div", Va, [
													t[21] ||
														(t[21] = e(
															"span",
															{
																class: "text-[10px] uppercase font-bold text-ink-gray-5 block",
															},
															"Risk Profile",
															-1
														)),
													e(
														"p",
														Ma,
														o(
															a.value?.risk_profile ||
																"Pending Profiler"
														),
														1
													),
												]),
												e("div", Da, [
													t[22] ||
														(t[22] = e(
															"span",
															{
																class: "text-[10px] uppercase font-bold text-ink-gray-5 block",
															},
															"Interactions",
															-1
														)),
													e(
														"p",
														Pa,
														o(D.value.length) +
															" " +
															o(
																D.value.length === 1
																	? "interaction"
																	: "interactions"
															),
														1
													),
												]),
											]),
										]),
									]),
									e("div", Ta, [
										e("div", Ra, [
											e("div", Ia, [
												e("div", ja, [
													t[23] ||
														(t[23] = e(
															"div",
															{ class: "flex items-center gap-2.5" },
															[
																e(
																	"div",
																	{
																		class: "w-8 h-8 rounded-5 bg-surface-blue-1 text-[#032e92] flex items-center justify-center",
																	},
																	[
																		e("span", {
																			class: "lucide-message-square size-4",
																			"aria-hidden": "true",
																		}),
																	]
																),
																e("div", null, [
																	e(
																		"h3",
																		{
																			class: "text-sm font-bold text-ink-gray-9",
																		},
																		" Latest Remark "
																	),
																]),
															],
															-1
														)),
													m(
														l(z),
														{
															label: G.value.label,
															theme: G.value.isOverdue
																? "amber"
																: G.value.status ===
																  "never_contacted"
																? "gray"
																: "green",
															variant: "subtle",
															size: "md",
														},
														null,
														8,
														["label", "theme"]
													),
												]),
												G.value.isOverdue
													? (s(),
													  f(
															l(de),
															{
																key: 0,
																theme: "amber",
																title: "Follow-up Overdue Warning",
																description: `This lead has not been contacted in ${G.value.days} days. Record a remark below to reset the contact timer.`,
															},
															null,
															8,
															["description"]
													  ))
													: v("", !0),
												a.value?.latest_remark
													? (s(),
													  r("div", Aa, [
															e(
																"p",
																Ea,
																' "' +
																	o(a.value.latest_remark) +
																	'" ',
																1
															),
															e("div", Fa, [
																e("span", null, [
																	t[24] ||
																		(t[24] = V(
																			"Contacted by: ",
																			-1
																		)),
																	e(
																		"strong",
																		qa,
																		o(
																			a.value
																				.last_contacted_by ||
																				"Team Member"
																		),
																		1
																	),
																]),
																e(
																	"span",
																	null,
																	o(
																		l(fe)(
																			a.value
																				.last_contacted_on
																		)
																	),
																	1
																),
															]),
													  ]))
													: v("", !0),
												e(
													"form",
													{
														class: "space-y-3",
														onSubmit: ce(Ve, ["prevent"]),
													},
													[
														m(
															l(Xe),
															{
																modelValue: R.value,
																"onUpdate:modelValue":
																	t[7] ||
																	(t[7] = (n) => (R.value = n)),
																type: "textarea",
																label: "Record New Contact Remark",
																placeholder:
																	"Enter latest conversation notes, client discussion, or follow-up outcome...",
																rows: 3,
															},
															null,
															8,
															["modelValue"]
														),
														e("div", Oa, [
															e("div", Ua, [
																(s(),
																r(
																	I,
																	null,
																	W(j, (n) =>
																		m(
																			l(y),
																			{
																				key: n,
																				variant: "subtle",
																				theme: "gray",
																				size: "xs",
																				label: `+ ${n}`,
																				onClick: (je) =>
																					Me(n),
																			},
																			null,
																			8,
																			["label", "onClick"]
																		)
																	),
																	64
																)),
															]),
															m(
																l(y),
																{
																	variant: "solid",
																	theme: "blue",
																	size: "sm",
																	type: "submit",
																	"icon-left": "lucide-save",
																	label: "Save Remark",
																	loading: se.value,
																	disabled: !R.value.trim(),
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
											e(
												"div",
												{
													ref_key: "activityHubEl",
													ref: oe,
													class: "bg-surface-base rounded-7 border border-outline-gray-1 shadow-sm overflow-hidden",
												},
												[
													e("div", Wa, [
														m(
															l(Ge),
															{
																modelValue: i.value,
																"onUpdate:modelValue":
																	t[8] ||
																	(t[8] = (n) => (i.value = n)),
																options: Ce.value,
																variant: "subtle",
																size: "sm",
															},
															null,
															8,
															["modelValue", "options"]
														),
													]),
													e("div", Ba, [
														i.value === "overview"
															? (s(),
															  r("div", Ha, [
																	e("div", Ja, [
																		e("div", Ka, [
																			e("div", Xa, [
																				t[25] ||
																					(t[25] = e(
																						"span",
																						{
																							class: "text-xs font-bold text-ink-gray-9 flex items-center gap-1.5",
																						},
																						[
																							e(
																								"span",
																								{
																									class: "lucide-list-checks size-3.5 text-[#032e92]",
																									"aria-hidden":
																										"true",
																								}
																							),
																							e(
																								"span",
																								null,
																								"Pending Tasks"
																							),
																						],
																						-1
																					)),
																				m(l(y), {
																					variant:
																						"ghost",
																					theme: "blue",
																					size: "xs",
																					"icon-left":
																						"lucide-plus",
																					label: "Add Task",
																					onClick:
																						t[9] ||
																						(t[9] = (
																							n
																						) =>
																							l(C)({
																								lead: a.value,
																							})),
																				}),
																			]),
																			P.value.length === 0
																				? (s(),
																				  r(
																						"p",
																						Ga,
																						" No open tasks for this lead. "
																				  ))
																				: (s(),
																				  r("div", Qa, [
																						(s(!0),
																						r(
																							I,
																							null,
																							W(
																								P.value.slice(
																									0,
																									3
																								),
																								(
																									n
																								) => (
																									s(),
																									r(
																										"div",
																										{
																											key: n.name,
																											class: "p-2.5 bg-surface-base rounded-5 border border-outline-gray-1 text-xs space-y-1",
																										},
																										[
																											e(
																												"div",
																												Ya,
																												[
																													e(
																														"span",
																														Za,
																														o(
																															n.title
																														),
																														1
																													),
																													m(
																														l(
																															z
																														),
																														{
																															label: n.priority,
																															theme: "amber",
																															variant:
																																"subtle",
																															size: "sm",
																														},
																														null,
																														8,
																														[
																															"label",
																														]
																													),
																												]
																											),
																											e(
																												"div",
																												es,
																												[
																													e(
																														"span",
																														null,
																														"Due: " +
																															o(
																																n.due_date
																															),
																														1
																													),
																													e(
																														"span",
																														null,
																														o(
																															n.status
																														),
																														1
																													),
																												]
																											),
																										]
																									)
																								)
																							),
																							128
																						)),
																				  ])),
																		]),
																	]),
																	e("div", ts, [
																		t[29] ||
																			(t[29] = e(
																				"h4",
																				{
																					class: "text-xs font-bold text-ink-gray-6 uppercase",
																				},
																				" Client Lifecycle Milestones ",
																				-1
																			)),
																		e("div", as, [
																			e("div", ss, [
																				t[26] ||
																					(t[26] = e(
																						"span",
																						{
																							class: "text-ink-gray-5 block text-[10px] uppercase font-bold",
																						},
																						"Welcome Email",
																						-1
																					)),
																				e(
																					"span",
																					ls,
																					o(
																						a.value
																							?.welcome_email_status ||
																							"Not Sent"
																					),
																					1
																				),
																			]),
																			e("div", ns, [
																				t[27] ||
																					(t[27] = e(
																						"span",
																						{
																							class: "text-ink-gray-5 block text-[10px] uppercase font-bold",
																						},
																						"Risk Profiler",
																						-1
																					)),
																				e(
																					"span",
																					os,
																					o(
																						a.value
																							?.risk_profiler_status ||
																							"Not Initiated"
																					),
																					1
																				),
																			]),
																			e("div", is, [
																				t[28] ||
																					(t[28] = e(
																						"span",
																						{
																							class: "text-ink-gray-5 block text-[10px] uppercase font-bold",
																						},
																						"KYC & Onboarding",
																						-1
																					)),
																				e(
																					"span",
																					rs,
																					o(
																						a.value
																							?.onboarding_status ||
																							"Not Initiated"
																					),
																					1
																				),
																			]),
																		]),
																	]),
															  ]))
															: i.value === "emails"
															? (s(),
															  f(
																	st,
																	{
																		key: 1,
																		doctype: "Lead",
																		"doc-name":
																			a.value?.name ||
																			c.leadName,
																		"contact-email":
																			a.value?.email,
																		"initial-conversations":
																			J.value,
																		"initial-total": T.value,
																		"initial-has-more":
																			Y.value,
																		"auto-focus-composer":
																			B.value,
																		onCountChange:
																			t[10] ||
																			(t[10] = (n) =>
																				(T.value = n)),
																	},
																	null,
																	8,
																	[
																		"doc-name",
																		"contact-email",
																		"initial-conversations",
																		"initial-total",
																		"initial-has-more",
																		"auto-focus-composer",
																	]
															  ))
															: i.value === "whatsapp"
															? (s(),
															  f(
																	lt,
																	{
																		key: 2,
																		doctype: "Lead",
																		"doc-name":
																			a.value?.name ||
																			c.leadName,
																		"recipient-phone":
																			a.value?.mobile_no,
																		"contact-name":
																			a.value?.lead_name,
																		"initial-messages":
																			K.value,
																		"initial-total": _.value,
																		"initial-has-more":
																			d.value,
																		onCountChange:
																			t[11] ||
																			(t[11] = (n) =>
																				(_.value = n)),
																	},
																	null,
																	8,
																	[
																		"doc-name",
																		"recipient-phone",
																		"contact-name",
																		"initial-messages",
																		"initial-total",
																		"initial-has-more",
																	]
															  ))
															: i.value === "timeline"
															? (s(),
															  r("div", us, [
																	e("div", ds, [
																		t[30] ||
																			(t[30] = e(
																				"div",
																				null,
																				[
																					e(
																						"h4",
																						{
																							class: "text-xs font-bold text-ink-gray-9",
																						},
																						" Complete Interaction History "
																					),
																					e(
																						"p",
																						{
																							class: "text-xs text-ink-gray-5",
																						},
																						" Chronological history of calls, meetings, emails, and notes "
																					),
																				],
																				-1
																			)),
																		m(l(y), {
																			variant: "solid",
																			theme: "blue",
																			size: "sm",
																			"icon-left":
																				"lucide-message-square",
																			label: "Log New Interaction",
																			onClick:
																				t[12] ||
																				(t[12] = (n) =>
																					l(b)({
																						lead: a.value,
																					})),
																		}),
																	]),
																	D.value.length === 0
																		? (s(),
																		  r("div", cs, [
																				...(t[31] ||
																					(t[31] = [
																						e(
																							"span",
																							{
																								class: "lucide-message-square size-6 text-ink-gray-4 mx-auto block",
																								"aria-hidden":
																									"true",
																							},
																							null,
																							-1
																						),
																						e(
																							"p",
																							{
																								class: "text-xs font-bold text-ink-gray-8",
																							},
																							" No interactions recorded yet ",
																							-1
																						),
																					])),
																		  ]))
																		: (s(),
																		  r("div", ms, [
																				(s(!0),
																				r(
																					I,
																					null,
																					W(
																						D.value,
																						(n) => (
																							s(),
																							r(
																								"div",
																								{
																									key: n.name,
																									class: "relative pl-6",
																								},
																								[
																									t[32] ||
																										(t[32] =
																											e(
																												"div",
																												{
																													class: "absolute -left-[7px] top-1.5 w-3 h-3 rounded-full bg-[#032e92] border-2 border-white",
																												},
																												null,
																												-1
																											)),
																									e(
																										"div",
																										vs,
																										[
																											e(
																												"div",
																												ps,
																												[
																													e(
																														"span",
																														gs,
																														o(
																															n.summary
																														),
																														1
																													),
																													e(
																														"span",
																														bs,
																														o(
																															l(
																																fe
																															)(
																																n.interaction_date
																															)
																														),
																														1
																													),
																												]
																											),
																											e(
																												"div",
																												fs,
																												[
																													m(
																														l(
																															z
																														),
																														{
																															label: n.interaction_type,
																															theme: "blue",
																															variant:
																																"subtle",
																															size: "sm",
																														},
																														null,
																														8,
																														[
																															"label",
																														]
																													),
																													e(
																														"span",
																														ys,
																														"Logged by " +
																															o(
																																n.logged_by ||
																																	"Team Member"
																															),
																														1
																													),
																												]
																											),
																											n.details
																												? (s(),
																												  r(
																														"p",
																														xs,
																														o(
																															n.details
																														),
																														1
																												  ))
																												: v(
																														"",
																														!0
																												  ),
																											n.outcome
																												? (s(),
																												  f(
																														l(
																															z
																														),
																														{
																															key: 1,
																															label: `Outcome: ${n.outcome}`,
																															theme: "green",
																															variant:
																																"subtle",
																															size: "sm",
																														},
																														null,
																														8,
																														[
																															"label",
																														]
																												  ))
																												: v(
																														"",
																														!0
																												  ),
																										]
																									),
																								]
																							)
																						)
																					),
																					128
																				)),
																		  ])),
															  ]))
															: i.value === "tasks"
															? (s(),
															  r("div", _s, [
																	e("div", hs, [
																		t[33] ||
																			(t[33] = e(
																				"div",
																				null,
																				[
																					e(
																						"h4",
																						{
																							class: "text-xs font-bold text-ink-gray-9",
																						},
																						" Associated Follow-up Tasks "
																					),
																					e(
																						"p",
																						{
																							class: "text-xs text-ink-gray-5",
																						},
																						" Scheduled reminders and client action items "
																					),
																				],
																				-1
																			)),
																		m(l(y), {
																			variant: "solid",
																			theme: "blue",
																			size: "sm",
																			"icon-left":
																				"lucide-list-checks",
																			label: "Add Follow-up Task",
																			onClick:
																				t[13] ||
																				(t[13] = (n) =>
																					l(C)({
																						lead: a.value,
																					})),
																		}),
																	]),
																	P.value.length === 0
																		? (s(),
																		  r("div", ks, [
																				...(t[34] ||
																					(t[34] = [
																						e(
																							"span",
																							{
																								class: "lucide-list-checks size-6 text-ink-gray-4 mx-auto block",
																								"aria-hidden":
																									"true",
																							},
																							null,
																							-1
																						),
																						e(
																							"p",
																							{
																								class: "text-xs font-bold text-ink-gray-8",
																							},
																							" No open tasks for this lead ",
																							-1
																						),
																					])),
																		  ]))
																		: (s(),
																		  r("div", ws, [
																				(s(!0),
																				r(
																					I,
																					null,
																					W(
																						P.value,
																						(n) => (
																							s(),
																							r(
																								"div",
																								{
																									key: n.name,
																									class: H(
																										[
																											"p-4 rounded-6 border transition-all flex items-start gap-3",
																											n.status ===
																											"Completed"
																												? "bg-surface-gray-1 border-outline-gray-1 opacity-60"
																												: "bg-surface-base border-outline-gray-1",
																										]
																									),
																								},
																								[
																									m(
																										l(
																											tt
																										),
																										{
																											modelValue:
																												n.status ===
																												"Completed",
																											"onUpdate:modelValue":
																												(
																													je
																												) =>
																													De(
																														n
																													),
																										},
																										null,
																										8,
																										[
																											"modelValue",
																											"onUpdate:modelValue",
																										]
																									),
																									e(
																										"div",
																										Cs,
																										[
																											e(
																												"h5",
																												{
																													class: H(
																														[
																															"text-xs font-bold",
																															n.status ===
																															"Completed"
																																? "line-through text-ink-gray-5"
																																: "text-ink-gray-9",
																														]
																													),
																												},
																												o(
																													n.title
																												),
																												3
																											),
																											e(
																												"div",
																												$s,
																												[
																													m(
																														l(
																															z
																														),
																														{
																															label: n.priority,
																															theme: "amber",
																															variant:
																																"subtle",
																															size: "sm",
																														},
																														null,
																														8,
																														[
																															"label",
																														]
																													),
																													e(
																														"span",
																														null,
																														[
																															t[35] ||
																																(t[35] =
																																	V(
																																		"Due: ",
																																		-1
																																	)),
																															e(
																																"strong",
																																null,
																																o(
																																	n.due_date
																																),
																																1
																															),
																														]
																													),
																													e(
																														"span",
																														null,
																														[
																															t[36] ||
																																(t[36] =
																																	V(
																																		"Status: ",
																																		-1
																																	)),
																															e(
																																"strong",
																																null,
																																o(
																																	n.status
																																),
																																1
																															),
																														]
																													),
																												]
																											),
																											n.description
																												? (s(),
																												  r(
																														"p",
																														Ns,
																														o(
																															n.description
																														),
																														1
																												  ))
																												: v(
																														"",
																														!0
																												  ),
																										]
																									),
																								],
																								2
																							)
																						)
																					),
																					128
																				)),
																		  ])),
															  ]))
															: v("", !0),
													]),
												],
												512
											),
										]),
										e("div", zs, [
											e("div", Ss, [
												t[41] ||
													(t[41] = e(
														"h4",
														{
															class: "text-xs font-bold text-ink-gray-5 uppercase flex items-center gap-2",
														},
														[
															e("span", {
																class: "lucide-user size-3.5 text-[#032e92]",
																"aria-hidden": "true",
															}),
															e("span", null, "Contact Profile"),
														],
														-1
													)),
												e("div", Ls, [
													e("div", Vs, [
														e("div", null, [
															t[37] ||
																(t[37] = e(
																	"span",
																	{
																		class: "text-[10px] text-ink-gray-5 font-bold uppercase block",
																	},
																	"Mobile Number",
																	-1
																)),
															e(
																"span",
																Ms,
																o(a.value?.mobile_no || "—"),
																1
															),
														]),
														a.value?.mobile_no
															? (s(),
															  f(
																	l(y),
																	{
																		key: 0,
																		variant: "ghost",
																		theme: "gray",
																		size: "xs",
																		icon:
																			Z.value === "mobile"
																				? "lucide-check"
																				: "lucide-copy",
																		onClick:
																			t[14] ||
																			(t[14] = (n) =>
																				pe(
																					a.value
																						.mobile_no,
																					"mobile"
																				)),
																	},
																	null,
																	8,
																	["icon"]
															  ))
															: v("", !0),
													]),
													e("div", Ds, [
														e("div", Ps, [
															t[38] ||
																(t[38] = e(
																	"span",
																	{
																		class: "text-[10px] text-ink-gray-5 font-bold uppercase block",
																	},
																	"Email Address",
																	-1
																)),
															e(
																"span",
																Ts,
																o(a.value?.email || "—"),
																1
															),
														]),
														a.value?.email
															? (s(),
															  f(
																	l(y),
																	{
																		key: 0,
																		variant: "ghost",
																		theme: "gray",
																		size: "xs",
																		icon:
																			Z.value === "email"
																				? "lucide-check"
																				: "lucide-copy",
																		onClick:
																			t[15] ||
																			(t[15] = (n) =>
																				pe(
																					a.value.email,
																					"email"
																				)),
																	},
																	null,
																	8,
																	["icon"]
															  ))
															: v("", !0),
													]),
													e("div", Rs, [
														t[39] ||
															(t[39] = e(
																"span",
																{
																	class: "text-[10px] text-ink-gray-5 font-bold uppercase block",
																},
																"City / Location",
																-1
															)),
														e(
															"span",
															Is,
															o(a.value?.city || "Not Specified"),
															1
														),
													]),
													e("div", js, [
														t[40] ||
															(t[40] = e(
																"span",
																{
																	class: "text-[10px] text-ink-gray-5 font-bold uppercase block",
																},
																"Acquisition Source",
																-1
															)),
														e(
															"span",
															As,
															o(
																a.value?.source ||
																	"Direct Form / Portal"
															),
															1
														),
													]),
												]),
											]),
											e("div", Es, [
												t[46] ||
													(t[46] = e(
														"h4",
														{
															class: "text-xs font-bold text-ink-gray-5 uppercase flex items-center gap-2",
														},
														[
															e("span", {
																class: "lucide-coins size-3.5 text-ink-amber-6",
																"aria-hidden": "true",
															}),
															e(
																"span",
																null,
																"Investment Goals & Profiler"
															),
														],
														-1
													)),
												e("div", Fs, [
													e("div", qs, [
														t[42] ||
															(t[42] = e(
																"span",
																{
																	class: "text-[10px] text-ink-gray-5 font-bold uppercase block",
																},
																"Investment Range",
																-1
															)),
														e(
															"span",
															Os,
															o(
																a.value?.investment_amount_range ||
																	"Not Defined"
															),
															1
														),
													]),
													e("div", Us, [
														t[43] ||
															(t[43] = e(
																"span",
																{
																	class: "text-[10px] text-ink-gray-5 font-bold uppercase block",
																},
																"Time Horizon",
																-1
															)),
														e(
															"span",
															Ws,
															o(
																a.value?.investment_horizon ||
																	"Not Defined"
															),
															1
														),
													]),
													e("div", Bs, [
														e("div", Hs, [
															t[44] ||
																(t[44] = e(
																	"span",
																	{
																		class: "text-[10px] text-ink-gray-5 font-bold uppercase",
																	},
																	"Risk Profiler Score",
																	-1
																)),
															e(
																"span",
																Js,
																o(
																	a.value?.risk_score
																		? `${a.value.risk_score} / 50`
																		: "—"
																),
																1
															),
														]),
														a.value?.risk_score
															? (s(),
															  f(
																	l(ht),
																	{
																		key: 0,
																		value: Math.min(
																			100,
																			Math.max(
																				0,
																				Number(
																					a.value
																						.risk_score
																				) * 2
																			)
																		),
																		size: "sm",
																	},
																	null,
																	8,
																	["value"]
															  ))
															: v("", !0),
														e("span", Ks, [
															t[45] ||
																(t[45] = V(" Category: ", -1)),
															e(
																"strong",
																Xs,
																o(
																	a.value?.risk_profile ||
																		"Pending Profiler"
																),
																1
															),
														]),
													]),
												]),
											]),
											a.value?.notes
												? (s(),
												  r("div", Gs, [
														t[47] ||
															(t[47] = e(
																"h4",
																{
																	class: "text-xs font-bold text-ink-amber-8 uppercase flex items-center gap-2",
																},
																[
																	e("span", {
																		class: "lucide-file-text size-3.5",
																		"aria-hidden": "true",
																	}),
																	e(
																		"span",
																		null,
																		"Internal Private Notes"
																	),
																],
																-1
															)),
														e("p", Qs, o(a.value.notes), 1),
												  ]))
												: v("", !0),
										]),
									]),
								],
								64
						  )),
					m(
						nt,
						{
							open: le.value,
							"onUpdate:open": t[16] || (t[16] = (n) => (le.value = n)),
							record: a.value || {},
							"reference-doctype": "Lead",
							onFormSent: Re,
						},
						null,
						8,
						["open", "record"]
					),
					m(
						va,
						{
							open: ne.value,
							"onUpdate:open": t[17] || (t[17] = (n) => (ne.value = n)),
							"lead-data": a.value,
							onMapped: Ie,
							onOpenClientProfile:
								t[18] ||
								(t[18] = (n) => l(w).push(`/clients/${encodeURIComponent(n)}`)),
						},
						null,
						8,
						["open", "lead-data"]
					),
				])
			);
		},
	};
export { tl as default };
