import {
	R as ve,
	W as xe,
	aa as Ee,
	af as Fe,
	o as s,
	l as f,
	w as F,
	Z as pe,
	u as l,
	ag as _e,
	g as S,
	ah as Oe,
	ai as he,
	aj as qe,
	$ as Ue,
	c as i,
	t as o,
	a as e,
	e as v,
	b as c,
	q as We,
	F as D,
	r as q,
	n as X,
	H as de,
	p as V,
	_ as y,
	K as ce,
	j as ke,
	f as N,
	ak as ge,
	s as Be,
	D as He,
	J as we,
	k as me,
	L as Ke,
	y as b,
	A as E,
	B as O,
	x as be,
	S as Je,
	d as Xe,
	O as Ge,
	I as Qe,
	al as Ye,
	i as Ze,
	h as et,
	z as ye,
	Q as tt,
	am as fe,
} from "./index-C0vapaIV.js";
import { a as ue, g as at } from "./crmContactUtils-5zuZBmVC.js";
import { a as st, b as lt, _ as nt } from "./SendFormDialog-Dl3J1bKM.js";
const Z = 100,
	[ot, it] = Oe("ProgressRoot"),
	te = (d) => typeof d == "number";
function rt(d, p) {
	return he(d) || (te(d) && !Number.isNaN(d) && d <= p && d >= 0)
		? d
		: (console.error(`Invalid prop \`value\` of value \`${d}\` supplied to \`ProgressRoot\`. The \`value\` prop must be:
  - a positive number
  - less than the value passed to \`max\` (or ${Z} if no \`max\` prop is set)
  - \`null\`  or \`undefined\` if the progress is indeterminate.

Defaulting to \`null\`.`),
		  null);
}
function ut(d) {
	return te(d) && !Number.isNaN(d) && d > 0
		? d
		: (console.error(
				`Invalid prop \`max\` of value \`${d}\` supplied to \`ProgressRoot\`. Only numbers greater than 0 are valid max values. Defaulting to \`${Z}\`.`
		  ),
		  Z);
}
var dt = ve({
		__name: "ProgressRoot",
		props: {
			modelValue: { type: [Number, null], required: !1 },
			max: { type: Number, required: !1, default: Z },
			getValueLabel: {
				type: Function,
				required: !1,
				default: (d, p) => (te(d) ? `${Math.round((d / p) * Z)}%` : void 0),
			},
			getValueText: { type: Function, required: !1 },
			asChild: { type: Boolean, required: !1 },
			as: { type: [String, Object, Function], required: !1 },
		},
		emits: ["update:modelValue", "update:max"],
		setup(d, { emit: p }) {
			const _ = d,
				w = p;
			xe();
			const z = qe(_, "modelValue", w),
				x = S(() => ut(_.max)),
				h = S(() => rt(z.value, x.value));
			Ee(() => {
				x.value !== _.max && w("update:max", x.value);
			}),
				Fe(() => {
					h.value !== z.value && (z.value = h.value);
				});
			const C = S(() =>
				he(h.value) ? "indeterminate" : h.value === x.value ? "complete" : "loading"
			);
			return (
				it({ modelValue: h, max: x, progressState: C }),
				(g, P) => (
					s(),
					f(
						l(_e),
						{
							"as-child": d.asChild,
							as: d.as,
							"aria-valuemax": x.value,
							"aria-valuemin": 0,
							"aria-valuenow": te(h.value) ? h.value : void 0,
							"aria-valuetext": d.getValueText?.(h.value, x.value),
							"aria-label": d.getValueLabel(h.value, x.value),
							role: "progressbar",
							"data-state": C.value,
							"data-value": h.value ?? void 0,
							"data-max": x.value,
						},
						{
							default: F(() => [pe(g.$slots, "default", { modelValue: h.value })]),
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
	mt = ve({
		__name: "ProgressIndicator",
		props: {
			asChild: { type: Boolean, required: !1 },
			as: { type: [String, Object, Function], required: !1 },
		},
		setup(d) {
			const p = d,
				_ = ot();
			return (
				xe(),
				(w, z) => (
					s(),
					f(
						l(_e),
						Ue(p, {
							"data-state": l(_).progressState.value,
							"data-value": l(_).modelValue?.value ?? void 0,
							"data-max": l(_).max.value,
						}),
						{ default: F(() => [pe(w.$slots, "default")]), _: 3 },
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
	yt = { key: 1 },
	ft = { key: 2, class: "self-end" },
	xt = { class: "text-base-medium text-ink-gray-4" },
	_t = 0,
	ee = 100,
	ht = ve({
		__name: "Progress",
		props: {
			value: {},
			size: { default: "sm" },
			label: { default: "" },
			hint: { type: Boolean, default: !1 },
			intervals: {},
		},
		setup(d) {
			const p = d,
				_ = S(() => {
					const C = { sm: "h-[2px]", md: "h-1", lg: "h-2", xl: "h-3" }[p.size],
						g = p.intervals ? "flex gap-1" : "bg-surface-gray-2";
					return [C, g];
				}),
				w = S(() => Math.min(Math.max(Number(p.value), _t), ee)),
				z = S(() => w.value - ee),
				x = S(() => p.label || "Progress"),
				h = S(() => Math.round((w.value / ee) * (p.intervals ?? 0)));
			return (C, g) => (
				s(),
				i("div", pt, [
					p.label || p.hint || C.$slots.hint
						? (s(),
						  i("div", gt, [
								p.label
									? (s(), i("span", bt, o(p.label), 1))
									: (s(), i("span", yt)),
								p.hint || C.$slots.hint
									? (s(),
									  i("span", ft, [
											pe(C.$slots, "hint", {}, () => [
												e("span", xt, o(p.value) + "% ", 1),
											]),
									  ]))
									: v("", !0),
						  ]))
						: v("", !0),
					c(
						l(ct),
						{
							"model-value": w.value,
							max: ee,
							"get-value-label": () => x.value,
							class: X([
								"transform-gpu overflow-hidden rounded-7",
								[_.value, !p.intervals && "rtl:[scale:-1_1]"],
							]),
						},
						{
							default: F(() => [
								p.intervals
									? (s(!0),
									  i(
											D,
											{ key: 1 },
											q(
												p.intervals,
												(P) => (
													s(),
													i(
														"div",
														{
															class: X([
																"h-full w-full",
																P <= h.value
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
												style: We(`transform: translateX(${z.value}%)`),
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
	Pt = { class: "text-xs text-ink-gray-5 font-mono" },
	Tt = {
		class: "grid grid-cols-2 gap-2 pt-2 border-t border-outline-blue-1 text-xs text-ink-gray-6",
	},
	Rt = { class: "text-ink-gray-9" },
	jt = { class: "text-ink-gray-9" },
	It = { class: "font-mono text-ink-gray-9" },
	At = { class: "text-ink-gray-9" },
	Et = { class: "flex items-center justify-end gap-2 pt-2" },
	Ft = { key: 2, class: "space-y-4" },
	Ot = { key: 1, class: "space-y-2.5" },
	qt = { class: "flex items-center justify-between" },
	Ut = { class: "text-xs font-bold text-ink-gray-9 uppercase" },
	Wt = { class: "space-y-2 max-h-60 overflow-y-auto pr-1" },
	Bt = ["onClick"],
	Ht = { class: "space-y-1 min-w-0" },
	Kt = { class: "flex items-center gap-2 flex-wrap" },
	Jt = { class: "font-bold text-xs text-ink-gray-9 truncate" },
	Xt = { class: "flex items-center gap-3 flex-wrap text-xs text-ink-gray-6" },
	Gt = { key: 0 },
	Qt = { key: 1 },
	Yt = { key: 2, class: "font-mono" },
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
	da = { key: 2, class: "font-mono" },
	ca = { key: 3, class: "py-8 text-center text-xs text-ink-gray-5 space-y-1" },
	ma = { class: "flex items-center justify-between w-full text-xs text-ink-gray-5" },
	va = {
		__name: "MapToClientDialog",
		props: { open: { type: Boolean, default: !1 }, leadData: { type: Object, default: null } },
		emits: ["update:open", "mapped", "openClientProfile"],
		setup(d, { emit: p }) {
			const _ = d,
				w = p,
				z = b(!1),
				x = b(""),
				h = b([]),
				C = b([]),
				g = b(null),
				P = b(!1),
				U = b(!1),
				L = b(""),
				a = b(null);
			let M = null;
			function T(k) {
				return [
					"p-3.5 rounded-6 border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3",
					k.is_current
						? "bg-surface-gray-1 border-outline-gray-1 opacity-60 cursor-not-allowed"
						: "bg-surface-base border-outline-gray-1 hover:border-outline-blue-3 hover:bg-surface-blue-1/30 cursor-pointer",
				];
			}
			async function H(k = "") {
				if (_.leadData?.name) {
					(z.value = !0), (L.value = "");
					try {
						const r = await E.searchClientsForMapping(_.leadData.name, k);
						(h.value = r.suggested || []), (C.value = r.results || []);
					} catch (r) {
						L.value = r.message || "Failed to search clients.";
					} finally {
						z.value = !1;
					}
				}
			}
			de(
				() => _.open,
				(k) => {
					k &&
						_.leadData?.name &&
						((x.value = ""),
						(g.value = null),
						(P.value = !1),
						(L.value = ""),
						(a.value = null),
						H(""));
				}
			);
			function K(k) {
				clearTimeout(M);
				const r = String(k || "").trim();
				(r.length >= 2 || r.length === 0) && (M = setTimeout(() => H(r), 200));
			}
			function W(k) {
				if (k.is_current) {
					L.value = "This lead is already mapped to this client.";
					return;
				}
				(L.value = ""), (g.value = k), (P.value = !0);
			}
			async function G() {
				if (!(!g.value || !_.leadData?.name)) {
					(U.value = !0), (L.value = "");
					try {
						const k = await E.mapLeadToClient(_.leadData.name, g.value.name);
						(a.value = {
							client_id: g.value.name,
							client_name: g.value.client_name,
							message: k.message || "Lead mapped successfully!",
						}),
							O.success(`Mapped to ${g.value.client_name}`),
							w("mapped", {
								..._.leadData,
								client: g.value.name,
								client_name: g.value.client_name,
							});
					} catch (k) {
						L.value = k.message || "Failed to map lead to client.";
					} finally {
						U.value = !1;
					}
				}
			}
			function J() {
				const k = a.value?.client_id;
				w("update:open", !1), k && w("openClientProfile", k);
			}
			return (k, r) => (
				s(),
				f(
					l(Ke),
					{
						open: d.open,
						title: "Map to Existing Client",
						message: `Link ${d.leadData?.lead_name || ""} (${
							d.leadData?.product_interest || "General Opportunity"
						}) to an existing client profile`,
						icon: "lucide-link",
						theme: "blue",
						size: "2xl",
						"onUpdate:open": r[3] || (r[3] = (u) => w("update:open", u)),
					},
					{
						actions: F(({ close: u }) => [
							e("div", ma, [
								r[15] ||
									(r[15] = e(
										"span",
										null,
										"Linking maintains a single client identity across opportunities.",
										-1
									)),
								c(
									l(y),
									{
										variant: "outline",
										theme: "gray",
										label: "Close",
										disabled: U.value,
										onClick: u,
									},
									null,
									8,
									["disabled", "onClick"]
								),
							]),
						]),
						default: F(() => [
							e("div", kt, [
								a.value
									? (s(),
									  i("div", wt, [
											r[7] ||
												(r[7] = e(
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
												r[6] ||
													(r[6] = e(
														"h4",
														{
															class: "text-base font-bold text-ink-gray-9",
														},
														"Successfully Mapped!",
														-1
													)),
												e("p", Ct, [
													r[4] || (r[4] = V(" Lead ", -1)),
													e("strong", $t, o(d.leadData?.lead_name), 1),
													r[5] ||
														(r[5] = V(
															" is now linked to client ",
															-1
														)),
													e("strong", Nt, o(a.value.client_name), 1),
													V(" (" + o(a.value.client_id) + "). ", 1),
												]),
											]),
											e("div", zt, [
												c(l(y), {
													variant: "solid",
													theme: "blue",
													label: "Open Client Profile",
													"icon-right": "lucide-external-link",
													onClick: J,
												}),
												c(l(y), {
													variant: "outline",
													theme: "gray",
													label: "Stay on Lead",
													onClick:
														r[0] ||
														(r[0] = (u) => w("update:open", !1)),
												}),
											]),
									  ]))
									: P.value && g.value
									? (s(),
									  i("div", St, [
											c(
												l(ce),
												{
													theme: "amber",
													title: "Confirm Client Mapping",
													description: `Map ${
														d.leadData?.product_interest ||
														"Opportunity"
													} to ${g.value.client_name} (${
														g.value.name
													}). Lead interaction history stays preserved while conversations aggregate on the client profile.`,
												},
												null,
												8,
												["description"]
											),
											e("div", Lt, [
												e("div", Vt, [
													e("div", Mt, [
														c(
															l(ke),
															{
																label: g.value.client_name,
																size: "sm",
																theme: "blue",
															},
															null,
															8,
															["label"]
														),
														e("div", null, [
															e("h4", Dt, o(g.value.client_name), 1),
															e("p", Pt, o(g.value.name), 1),
														]),
													]),
													c(
														l(N),
														{
															label: g.value.kyc_status || "Pending",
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
														r[8] || (r[8] = V("Mobile: ", -1)),
														e(
															"strong",
															Rt,
															o(g.value.mobile_no || "N/A"),
															1
														),
													]),
													e("div", null, [
														r[9] || (r[9] = V("Email: ", -1)),
														e(
															"strong",
															jt,
															o(g.value.email || "N/A"),
															1
														),
													]),
													e("div", null, [
														r[10] || (r[10] = V("PAN: ", -1)),
														e(
															"strong",
															It,
															o(g.value.pan || "N/A"),
															1
														),
													]),
													e("div", null, [
														r[11] || (r[11] = V("Risk: ", -1)),
														e(
															"strong",
															At,
															o(
																g.value.risk_profile ||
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
												c(
													l(y),
													{
														variant: "outline",
														theme: "gray",
														label: "Back to Search",
														disabled: U.value,
														onClick:
															r[1] ||
															(r[1] = (u) => {
																(P.value = !1), (g.value = null);
															}),
													},
													null,
													8,
													["disabled"]
												),
												c(
													l(y),
													{
														variant: "solid",
														theme: "blue",
														label: "Confirm & Map",
														"icon-left": "lucide-check",
														loading: U.value,
														onClick: G,
													},
													null,
													8,
													["loading"]
												),
											]),
									  ]))
									: (s(),
									  i("div", Ft, [
											c(
												l(Be),
												{
													modelValue: x.value,
													"onUpdate:modelValue": [
														r[2] || (r[2] = (u) => (x.value = u)),
														K,
													],
													type: "search",
													size: "md",
													variant: "outline",
													placeholder:
														"Search by Client Name, Phone, Email, PAN, or Client ID...",
												},
												He(
													{
														prefix: F(() => [
															r[12] ||
																(r[12] = e(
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
														z.value
															? {
																	name: "suffix",
																	fn: F(() => [
																		c(l(we), {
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
											h.value.length > 0 && !x.value.trim()
												? (s(),
												  i("div", Ot, [
														e("div", qt, [
															e(
																"h4",
																Ut,
																" Suggested Matches (" +
																	o(h.value.length) +
																	") ",
																1
															),
															r[13] ||
																(r[13] = e(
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
															i(
																D,
																null,
																q(
																	h.value,
																	(u) => (
																		s(),
																		i(
																			"div",
																			{
																				key: u.name,
																				class: X(T(u)),
																				onClick: (B) =>
																					!u.is_current &&
																					W(u),
																			},
																			[
																				e("div", Ht, [
																					e("div", Kt, [
																						e(
																							"span",
																							Jt,
																							o(
																								u.client_name
																							),
																							1
																						),
																						c(
																							l(N),
																							{
																								label: u.name,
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
																						u.match_reason
																							? (s(),
																							  f(
																									l(
																										N
																									),
																									{
																										key: 0,
																										label: u.match_reason,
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
																						u.is_current
																							? (s(),
																							  f(
																									l(
																										N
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
																						u.mobile_no
																							? (s(),
																							  i(
																									"span",
																									Gt,
																									o(
																										u.mobile_no
																									),
																									1
																							  ))
																							: v(
																									"",
																									!0
																							  ),
																						u.email
																							? (s(),
																							  i(
																									"span",
																									Qt,
																									o(
																										u.email
																									),
																									1
																							  ))
																							: v(
																									"",
																									!0
																							  ),
																						u.pan
																							? (s(),
																							  i(
																									"span",
																									Yt,
																									"PAN: " +
																										o(
																											u.pan
																										),
																									1
																							  ))
																							: v(
																									"",
																									!0
																							  ),
																					]),
																				]),
																				u.is_current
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
																									me(
																										(
																											B
																										) =>
																											W(
																												u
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
												  i("div", Zt, [
														e(
															"h4",
															ea,
															" Search Results (" +
																o(C.value.length) +
																") ",
															1
														),
														C.value.length === 0 && !z.value
															? (s(),
															  i(
																	"div",
																	ta,
																	' No matching clients found for "' +
																		o(x.value) +
																		'". ',
																	1
															  ))
															: (s(),
															  i("div", aa, [
																	(s(!0),
																	i(
																		D,
																		null,
																		q(
																			C.value,
																			(u) => (
																				s(),
																				i(
																					"div",
																					{
																						key: u.name,
																						class: X(
																							T(u)
																						),
																						onClick: (
																							B
																						) =>
																							!u.is_current &&
																							W(u),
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
																												u.client_name
																											),
																											1
																										),
																										c(
																											l(
																												N
																											),
																											{
																												label: u.name,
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
																										u.is_current
																											? (s(),
																											  f(
																													l(
																														N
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
																										u.mobile_no
																											? (s(),
																											  i(
																													"span",
																													ra,
																													o(
																														u.mobile_no
																													),
																													1
																											  ))
																											: v(
																													"",
																													!0
																											  ),
																										u.email
																											? (s(),
																											  i(
																													"span",
																													ua,
																													o(
																														u.email
																													),
																													1
																											  ))
																											: v(
																													"",
																													!0
																											  ),
																										u.pan
																											? (s(),
																											  i(
																													"span",
																													da,
																													"PAN: " +
																														o(
																															u.pan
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
																						u.is_current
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
																											me(
																												(
																													B
																												) =>
																													W(
																														u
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
											!z.value && h.value.length === 0 && !x.value.trim()
												? (s(),
												  i("div", ca, [
														...(r[14] ||
															(r[14] = [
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
																	"Use the search bar above to look up existing clients by name, phone, email, or PAN.",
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
	ya = { class: "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4" },
	fa = { class: "flex items-center gap-2.5 flex-wrap" },
	xa = {
		class: "flex items-center gap-1.5 bg-surface-base px-2.5 py-1 rounded-5 border border-outline-gray-1",
	},
	_a = { class: "font-mono text-xs font-bold text-ink-gray-7" },
	ha = { class: "flex items-center gap-2" },
	ka = { class: "w-40" },
	wa = { class: "flex items-center gap-2 flex-wrap" },
	Ca = { class: "crm-card p-5 sm:p-7" },
	$a = { class: "flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6" },
	Na = { class: "flex items-start gap-4" },
	za = { class: "space-y-2" },
	Sa = { class: "flex items-center gap-2 flex-wrap" },
	La = { class: "text-2xl sm:text-3xl font-extrabold tracking-tight text-ink-gray-9" },
	Va = { class: "text-xs text-ink-gray-6 font-medium flex items-center gap-3 flex-wrap" },
	Ma = { class: "text-ink-gray-9" },
	Da = { class: "grid grid-cols-2 sm:grid-cols-3 gap-3 shrink-0" },
	Pa = { class: "bg-surface-gray-1 p-3.5 rounded-6 border border-outline-gray-1" },
	Ta = { class: "mt-1" },
	Ra = { key: 0, class: "text-xs font-bold text-ink-amber-7 flex items-center gap-1" },
	ja = { key: 1, class: "text-xs font-medium text-ink-gray-6" },
	Ia = { key: 2, class: "text-xs font-bold text-ink-green-6" },
	Aa = { class: "bg-surface-gray-1 p-3.5 rounded-6 border border-outline-gray-1" },
	Ea = { class: "text-xs font-bold text-ink-gray-9 mt-1 truncate" },
	Fa = {
		class: "bg-surface-gray-1 p-3.5 rounded-6 border border-outline-gray-1 col-span-2 sm:col-span-1",
	},
	Oa = { class: "text-xs font-bold text-ink-gray-9 mt-1" },
	qa = { class: "grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" },
	Ua = { class: "lg:col-span-8 space-y-6" },
	Wa = {
		class: "bg-surface-base rounded-7 border border-outline-gray-1 p-5 sm:p-6 shadow-sm space-y-4",
	},
	Ba = { class: "flex items-center justify-between gap-3 flex-wrap" },
	Ha = { class: "bg-surface-gray-1 rounded-6 p-4 border border-outline-gray-1 text-xs" },
	Ka = {
		class: "text-ink-gray-9 font-medium leading-relaxed whitespace-pre-wrap text-sm italic",
	},
	Ja = {
		class: "mt-3 pt-3 border-t border-outline-gray-1 flex items-center justify-between gap-3 text-xs text-ink-gray-6 flex-wrap",
	},
	Xa = { class: "text-ink-gray-9" },
	Ga = { key: 1, class: "text-ink-gray-5 italic py-2" },
	Qa = { class: "flex items-center justify-between gap-3 flex-wrap" },
	Ya = { class: "flex items-center gap-1.5 flex-wrap" },
	Za = {
		class: "px-4 sm:px-6 pt-3 border-b border-outline-gray-1 bg-surface-gray-1/40 overflow-x-auto",
	},
	es = { class: "p-5 sm:p-6" },
	ts = { key: 0, class: "space-y-6" },
	as = { class: "grid grid-cols-1 md:grid-cols-2 gap-5" },
	ss = { class: "bg-surface-gray-1 rounded-6 p-4 border border-outline-gray-1 space-y-3" },
	ls = { class: "flex items-center justify-between" },
	ns = { key: 0, class: "text-xs text-ink-gray-5 italic py-4 text-center" },
	os = { key: 1, class: "space-y-2" },
	is = { class: "flex items-center justify-between gap-2" },
	rs = { class: "font-semibold text-ink-gray-9 truncate" },
	us = { class: "text-[11px] text-ink-gray-5 flex items-center justify-between" },
	ds = { class: "bg-surface-gray-1 rounded-6 p-4 border border-outline-gray-1 space-y-3" },
	cs = { class: "flex items-center justify-between" },
	ms = { key: 0, class: "text-xs text-ink-gray-5 italic py-4 text-center" },
	vs = { key: 1, class: "space-y-2" },
	ps = { class: "flex items-center justify-between gap-2" },
	gs = { class: "font-semibold text-ink-gray-9 truncate" },
	bs = { class: "text-[11px] text-ink-gray-5" },
	ys = { class: "space-y-2.5" },
	fs = { class: "grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs" },
	xs = { class: "bg-surface-gray-1 p-3.5 rounded-6 border border-outline-gray-1" },
	_s = { class: "font-bold text-ink-gray-9 mt-1 block" },
	hs = { class: "bg-surface-gray-1 p-3.5 rounded-6 border border-outline-gray-1" },
	ks = { class: "font-bold text-ink-gray-9 mt-1 block" },
	ws = { class: "bg-surface-gray-1 p-3.5 rounded-6 border border-outline-gray-1" },
	Cs = { class: "font-bold text-ink-gray-9 mt-1 block" },
	$s = { key: 3, class: "space-y-5" },
	Ns = { class: "flex items-center justify-between pb-3 border-b border-outline-gray-1" },
	zs = {
		key: 0,
		class: "py-12 text-center bg-surface-gray-1 rounded-6 border border-dashed border-outline-gray-2 space-y-2",
	},
	Ss = { key: 1, class: "relative border-l-2 border-outline-blue-2 ml-3 space-y-5 py-1" },
	Ls = {
		class: "bg-surface-base p-4 rounded-6 border border-outline-gray-1 shadow-sm space-y-2",
	},
	Vs = { class: "flex items-start justify-between gap-3 flex-wrap" },
	Ms = { class: "text-xs font-bold text-ink-gray-9" },
	Ds = { class: "text-xs text-ink-gray-5" },
	Ps = { class: "flex items-center gap-2 text-xs flex-wrap" },
	Ts = { class: "text-ink-gray-5" },
	Rs = {
		key: 0,
		class: "text-xs text-ink-gray-7 bg-surface-gray-1 p-3 rounded-4 whitespace-pre-wrap",
	},
	js = { key: 4, class: "space-y-5" },
	Is = { class: "flex items-center justify-between pb-3 border-b border-outline-gray-1" },
	As = {
		key: 0,
		class: "py-12 text-center bg-surface-gray-1 rounded-6 border border-dashed border-outline-gray-2 space-y-2",
	},
	Es = { key: 1, class: "space-y-3" },
	Fs = { class: "flex-1 min-w-0" },
	Os = { class: "flex items-center gap-2.5 mt-1 text-xs text-ink-gray-6 flex-wrap" },
	qs = { key: 0, class: "text-xs text-ink-gray-6 mt-2 bg-surface-gray-1 p-2.5 rounded-4" },
	Us = { class: "lg:col-span-4 space-y-6" },
	Ws = {
		class: "bg-surface-base rounded-7 border border-outline-gray-1 p-5 sm:p-6 shadow-sm space-y-3.5",
	},
	Bs = { class: "space-y-3 text-xs" },
	Hs = {
		class: "p-3 bg-surface-gray-1 rounded-5 border border-outline-gray-1 flex items-center justify-between gap-2",
	},
	Ks = { class: "font-bold text-ink-gray-9 text-sm font-mono" },
	Js = {
		class: "p-3 bg-surface-gray-1 rounded-5 border border-outline-gray-1 flex items-center justify-between gap-2",
	},
	Xs = { class: "min-w-0" },
	Gs = { class: "font-medium text-ink-gray-9 truncate block" },
	Qs = { class: "p-3 bg-surface-gray-1 rounded-5 border border-outline-gray-1" },
	Ys = { class: "font-semibold text-ink-gray-9" },
	Zs = { class: "p-3 bg-surface-gray-1 rounded-5 border border-outline-gray-1" },
	el = { class: "font-semibold text-ink-gray-9" },
	tl = {
		class: "bg-surface-base rounded-7 border border-outline-gray-1 p-5 sm:p-6 shadow-sm space-y-3.5",
	},
	al = { class: "space-y-3 text-xs" },
	sl = { class: "p-3 bg-surface-gray-1 rounded-5 border border-outline-gray-1" },
	ll = { class: "font-bold text-ink-gray-9 text-sm" },
	nl = { class: "p-3 bg-surface-gray-1 rounded-5 border border-outline-gray-1" },
	ol = { class: "font-semibold text-ink-gray-9" },
	il = { class: "p-3 bg-surface-gray-1 rounded-5 border border-outline-gray-1 space-y-2" },
	rl = { class: "flex items-center justify-between" },
	ul = { class: "font-bold text-[#032e92]" },
	dl = { class: "text-xs text-ink-gray-6 block" },
	cl = { class: "text-ink-gray-9" },
	ml = {
		key: 0,
		class: "bg-surface-amber-1 rounded-7 border border-outline-amber-2 p-5 shadow-sm space-y-2",
	},
	vl = {
		class: "text-xs text-ink-gray-9 leading-relaxed whitespace-pre-wrap bg-surface-base p-3 rounded-5 border border-outline-amber-2",
	},
	yl = {
		__name: "LeadDetailPage",
		props: { leadName: { type: String, required: !0 } },
		setup(d) {
			const p = d,
				_ = Ye(),
				w = Ze(),
				{
					state: z,
					handleLeadUpdated: x,
					handleLeadDeleted: h,
					openNewTaskModal: C,
					openNewInteractionModal: g,
					openNewAppointmentModal: P,
				} = et(),
				U = ["New", "Interested", "Nurturing", "Converted", "Not Interested", "Junk"],
				L = [
					"Connected on Call",
					"WhatsApp Shared",
					"Meeting Scheduled",
					"Requested Proposal",
				],
				a = b(null),
				M = b([]),
				T = b([]),
				H = b([]),
				K = b(0),
				W = b(!1),
				G = b([]),
				J = b(0),
				k = b(!1),
				r = b(_.query.tab ? String(_.query.tab) : "overview"),
				u = b(!1),
				B = b(!0),
				R = b(""),
				$ = b({ type: "", message: "" }),
				j = b(""),
				ae = b(!1),
				Q = b(""),
				se = b(!1),
				le = b(!1),
				ne = b(null),
				Y = S(() => a.value?.welcome_email_status === "Sent"),
				oe = S(() => (a.value?.mobile_no ? a.value.mobile_no.replace(/\D/g, "") : "")),
				ie = S(() => a.value?.client || a.value?.converted_client || null),
				I = S(() =>
					at(
						a.value?.last_contacted_on,
						a.value?.days_since_contact,
						a.value?.is_contact_overdue
					)
				),
				Ce = S(() =>
					a.value?.creation
						? new Date(a.value.creation).toLocaleDateString("en-IN", {
								day: "numeric",
								month: "short",
								year: "numeric",
						  })
						: "—"
				),
				$e = S(() => [
					{ value: "overview", label: "Overview & Activity" },
					{ value: "emails", label: `Email Conversations (${K.value})` },
					{ value: "whatsapp", label: `WhatsApp (${J.value})` },
					{ value: "timeline", label: `Interactions (${M.value.length})` },
					{ value: "tasks", label: `Tasks (${T.value.length})` },
				]);
			function Ne(m) {
				return (
					{
						New: "blue",
						Interested: "amber",
						Nurturing: "violet",
						Converted: "green",
						"Not Interested": "gray",
						Junk: "red",
					}[m] || "gray"
				);
			}
			async function A(m = !1) {
				if (p.leadName) {
					(B.value = !0), m || ($.value = { type: "", message: "" });
					try {
						const t = await E.getLeadDetails(p.leadName);
						(a.value = t.lead),
							(M.value = t.interactions || []),
							(T.value = t.tasks || []),
							(H.value = t.conversations || []),
							(K.value = t.conversations_total || H.value.length),
							(W.value = !!t.conversations_has_more),
							(G.value = t.whatsapp_messages || []),
							(J.value = t.whatsapp_total || G.value.length),
							(k.value = !!t.whatsapp_has_more);
					} catch (t) {
						$.value = {
							type: "error",
							message: t.message || "Failed to load lead details.",
						};
					} finally {
						B.value = !1;
					}
				}
			}
			de(
				() => [p.leadName, z.leadDetailRefreshKey],
				() => {
					A(!1);
				},
				{ immediate: !0 }
			),
				de(
					() => _.query.tab,
					(m) => {
						m && (r.value = String(m));
					}
				);
			async function ze(m) {
				if (!(!a.value || a.value.status === m)) {
					R.value = "status";
					try {
						const t = await E.updateLeadStatus(a.value.name, m);
						(a.value = t), x(t), O.success(`Lead status updated to ${m}`), await A(!0);
					} catch (t) {
						$.value = {
							type: "error",
							message: t.message || "Failed to update status.",
						};
					} finally {
						R.value = "";
					}
				}
			}
			async function Se() {
				if (!Y.value) {
					R.value = "welcome";
					try {
						await E.sendWelcomeEmail(a.value.name),
							O.success("Welcome email queued successfully"),
							($.value = {
								type: "success",
								message: "Welcome email queued successfully!",
							}),
							await A(!0),
							x({ ...a.value, welcome_email_status: "Sent" });
					} catch (m) {
						const t = m.message || "";
						m.status === 409 ||
						t.toLowerCase().includes("already been sent") ||
						t.toLowerCase().includes("duplicate")
							? ($.value = {
									type: "info",
									message: "Welcome email has already been sent to this lead.",
							  })
							: ($.value = {
									type: "error",
									message: t || "Failed to send welcome email.",
							  }),
							await A(!0);
					} finally {
						R.value = "";
					}
				}
			}
			function Le() {
				ye.confirm({
					title: "Convert Lead to Client?",
					message: `Convert ${
						a.value?.lead_name || "this lead"
					} into a formal KNAPS Client?`,
					confirmLabel: "Convert to Client",
					theme: "blue",
					onConfirm: async () => {
						R.value = "convert";
						try {
							const t = `Lead successfully converted to Client ${
								(await E.convertToClient(a.value.name)).client_id || ""
							}!`;
							($.value = { type: "success", message: t }),
								O.success(t),
								await A(!0),
								x({ ...a.value, status: "Converted" });
						} finally {
							R.value = "";
						}
					},
				});
			}
			function Ve() {
				ye.danger({
					title: "Delete Lead?",
					message: `Are you sure you want to delete ${a.value?.lead_name} (${a.value?.name})? All touchpoint logs will be permanently deleted.`,
					confirmLabel: "Delete Lead",
					onConfirm: async () => {
						await E.deleteLead(a.value.name),
							h(a.value.name),
							O.success("Lead deleted"),
							w.push("/leads");
					},
				});
			}
			async function Me() {
				if (j.value.trim()) {
					ae.value = !0;
					try {
						const m = await E.saveContactRemark("Lead", a.value.name, j.value.trim());
						j.value = "";
						const t = {
							...a.value,
							latest_remark: m.latest_remark,
							last_contacted_by: m.last_contacted_by,
							last_contacted_on: m.last_contacted_on,
							days_since_contact: m.days_since_contact,
							is_contact_overdue: m.is_contact_overdue,
						};
						(a.value = t),
							x(t),
							O.success("Remark saved and contact timer reset"),
							await A(!0);
					} catch (m) {
						$.value = {
							type: "error",
							message: m.message || "Failed to save remark.",
						};
					} finally {
						ae.value = !1;
					}
				}
			}
			function De(m) {
				j.value = j.value ? `${j.value} - ${m}` : m;
			}
			async function Pe(m) {
				const t = m.status === "Completed" ? "Open" : "Completed";
				try {
					await E.updateTaskStatus(m.name, t), await A(!0);
				} catch (n) {
					O.error(n.message || "Failed to update task");
				}
			}
			function re(m, t) {
				m &&
					(navigator.clipboard?.writeText(m),
					(Q.value = t),
					O.success("Copied to clipboard"),
					setTimeout(() => {
						Q.value = "";
					}, 2e3));
			}
			function Te() {
				(r.value = "emails"),
					(u.value = !0),
					fe(() => ne.value?.scrollIntoView({ behavior: "smooth", block: "start" }));
			}
			function Re() {
				(r.value = "whatsapp"),
					fe(() => ne.value?.scrollIntoView({ behavior: "smooth", block: "start" }));
			}
			async function je() {
				await A(!0), a.value && x({ ...a.value });
			}
			async function Ie(m) {
				(a.value = m),
					x(m),
					($.value = {
						type: "success",
						message: `Lead successfully mapped to Client ${
							m.client_name || m.client
						}!`,
					}),
					await A(!0);
			}
			return (m, t) => (
				s(),
				i("div", pa, [
					B.value && !a.value
						? (s(),
						  i("div", ga, [
								e("div", ba, [
									c(l(we), { class: "size-7 text-[#032e92]" }),
									t[20] ||
										(t[20] = e(
											"p",
											{ class: "text-sm font-medium text-ink-gray-6" },
											"Loading lead details...",
											-1
										)),
								]),
						  ]))
						: (s(),
						  i(
								D,
								{ key: 1 },
								[
									e("div", ya, [
										e("div", fa, [
											c(l(y), {
												variant: "outline",
												theme: "gray",
												size: "sm",
												"icon-left": "lucide-arrow-left",
												label: "Back to Leads",
												onClick:
													t[0] || (t[0] = (n) => l(w).push("/leads")),
											}),
											e("div", xa, [
												e("span", _a, o(a.value?.name || d.leadName), 1),
												c(
													l(be),
													{ text: "Copy Lead ID" },
													{
														default: F(() => [
															c(
																l(y),
																{
																	variant: "ghost",
																	theme: "gray",
																	size: "xs",
																	icon:
																		Q.value === "leadId"
																			? "lucide-check"
																			: "lucide-copy",
																	onClick:
																		t[1] ||
																		(t[1] = (n) =>
																			re(
																				a.value?.name ||
																					d.leadName,
																				"leadId"
																			)),
																},
																null,
																8,
																["icon"]
															),
														]),
														_: 1,
													}
												),
											]),
											e("div", ha, [
												t[21] ||
													(t[21] = e(
														"span",
														{
															class: "text-xs font-semibold text-ink-gray-6 hidden sm:inline",
														},
														"Stage:",
														-1
													)),
												e("div", ka, [
													c(
														l(Je),
														{
															modelValue: a.value?.status || "New",
															options: U,
															disabled: R.value === "status",
															variant: "outline",
															size: "sm",
															"onUpdate:modelValue": ze,
														},
														null,
														8,
														["modelValue", "disabled"]
													),
												]),
											]),
										]),
										e("div", wa, [
											oe.value
												? (s(),
												  f(
														l(y),
														{
															key: 0,
															href: `tel:${oe.value}`,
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
											oe.value
												? (s(),
												  f(l(y), {
														key: 1,
														variant: "subtle",
														theme: "green",
														size: "sm",
														"icon-left": "lucide-message-circle",
														label: "WhatsApp",
														onClick: Re,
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
														onClick: Te,
												  }))
												: v("", !0),
											c(
												l(y),
												{
													variant: "outline",
													theme: Y.value ? "green" : "gray",
													size: "sm",
													"icon-left": Y.value
														? "lucide-check-circle-2"
														: "lucide-send",
													label: Y.value
														? "Welcome Sent"
														: "Welcome Email",
													loading: R.value === "welcome",
													disabled: Y.value,
													onClick: Se,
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
											c(l(y), {
												variant: "outline",
												theme: "blue",
												size: "sm",
												"icon-left": "lucide-send",
												label: "Send Form",
												onClick: t[2] || (t[2] = (n) => (se.value = !0)),
											}),
											c(l(y), {
												variant: "outline",
												theme: "blue",
												size: "sm",
												"icon-left": "lucide-calendar-days",
												label: "Schedule Meeting",
												onClick:
													t[3] ||
													(t[3] = (n) => l(P)({ lead: a.value })),
											}),
											ie.value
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
																a.value?.client_name || ie.value
															}`,
															onClick:
																t[4] ||
																(t[4] = (n) =>
																	l(w).push(
																		`/clients/${encodeURIComponent(
																			ie.value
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
															t[5] ||
															(t[5] = (n) => (le.value = !0)),
												  })),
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
															loading: R.value === "convert",
															onClick: Le,
														},
														null,
														8,
														["loading"]
												  ))
												: v("", !0),
											c(
												l(be),
												{ text: "Delete Lead" },
												{
													default: F(() => [
														c(l(y), {
															variant: "outline",
															theme: "red",
															size: "sm",
															icon: "lucide-trash-2",
															"aria-label": "Delete Lead",
															onClick: Ve,
														}),
													]),
													_: 1,
												}
											),
										]),
									]),
									$.value.message
										? (s(),
										  f(
												l(ce),
												{
													key: 0,
													theme:
														$.value.type === "success"
															? "green"
															: $.value.type === "info"
															? "blue"
															: $.value.type === "warning"
															? "amber"
															: "red",
													title: $.value.message,
													dismissible: "",
													onDismiss:
														t[6] ||
														(t[6] = (n) =>
															($.value = { type: "", message: "" })),
												},
												null,
												8,
												["theme", "title"]
										  ))
										: v("", !0),
									e("div", Ca, [
										e("div", $a, [
											e("div", Na, [
												c(
													l(ke),
													{
														label: a.value?.lead_name || d.leadName,
														size: "3xl",
														shape: "circle",
														theme: "blue",
														class: "shrink-0 mt-0.5 hidden sm:inline-flex",
													},
													null,
													8,
													["label"]
												),
												e("div", za, [
													e("div", Sa, [
														c(
															l(N),
															{
																label: a.value?.status || "New",
																theme: Ne(a.value?.status),
																variant: "subtle",
																size: "md",
															},
															null,
															8,
															["label", "theme"]
														),
														a.value?.source
															? (s(),
															  f(
																	l(N),
																	{
																		key: 0,
																		label: `Source: ${a.value.source}`,
																		theme: "gray",
																		variant: "subtle",
																		size: "md",
																	},
																	null,
																	8,
																	["label"]
															  ))
															: v("", !0),
														a.value?.product_interest
															? (s(),
															  f(
																	l(N),
																	{
																		key: 1,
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
														La,
														o(a.value?.lead_name || "Lead Details"),
														1
													),
													e("p", Va, [
														e(
															"span",
															null,
															"Created on " + o(Ce.value),
															1
														),
														t[23] ||
															(t[23] = e("span", null, "•", -1)),
														e("span", null, [
															t[22] || (t[22] = V("City: ", -1)),
															e(
																"strong",
																Ma,
																o(
																	a.value?.city ||
																		"Not Specified"
																),
																1
															),
														]),
													]),
												]),
											]),
											e("div", Da, [
												e("div", Pa, [
													t[25] ||
														(t[25] = e(
															"span",
															{
																class: "text-[10px] uppercase font-bold text-ink-gray-5 block",
															},
															"Contact Health",
															-1
														)),
													e("div", Ta, [
														I.value.isOverdue
															? (s(),
															  i("span", Ra, [
																	t[24] ||
																		(t[24] = e(
																			"span",
																			{
																				class: "lucide-alert-triangle size-3.5",
																				"aria-hidden":
																					"true",
																			},
																			null,
																			-1
																		)),
																	V(
																		" Overdue (" +
																			o(I.value.days) +
																			"d) ",
																		1
																	),
															  ]))
															: I.value.status === "never_contacted"
															? (s(),
															  i("span", ja, " No contact yet "))
															: (s(),
															  i("span", Ia, o(I.value.label), 1)),
													]),
												]),
												e("div", Aa, [
													t[26] ||
														(t[26] = e(
															"span",
															{
																class: "text-[10px] uppercase font-bold text-ink-gray-5 block",
															},
															"Risk Profile",
															-1
														)),
													e(
														"p",
														Ea,
														o(
															a.value?.risk_profile ||
																"Pending Profiler"
														),
														1
													),
												]),
												e("div", Fa, [
													t[27] ||
														(t[27] = e(
															"span",
															{
																class: "text-[10px] uppercase font-bold text-ink-gray-5 block",
															},
															"Touchpoints",
															-1
														)),
													e(
														"p",
														Oa,
														o(M.value.length) +
															" " +
															o(
																M.value.length === 1
																	? "interaction"
																	: "interactions"
															),
														1
													),
												]),
											]),
										]),
									]),
									e("div", qa, [
										e("div", Ua, [
											e("div", Wa, [
												e("div", Ba, [
													t[28] ||
														(t[28] = Xe(
															'<div class="flex items-center gap-2.5"><div class="w-8 h-8 rounded-5 bg-surface-blue-1 text-[#032e92] flex items-center justify-center"><span class="lucide-message-square size-4" aria-hidden="true"></span></div><div><h3 class="text-sm font-bold text-ink-gray-9">Contact Health &amp; Latest Remark</h3><p class="text-xs text-ink-gray-5">Track communication and maintain advisor compliance</p></div></div>',
															1
														)),
													c(
														l(N),
														{
															label: I.value.label,
															theme: I.value.isOverdue
																? "amber"
																: I.value.status ===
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
												I.value.isOverdue
													? (s(),
													  f(
															l(ce),
															{
																key: 0,
																theme: "amber",
																title: "Follow-up Overdue Warning",
																description: `This lead has not been contacted in ${I.value.days} days. Record a remark below to reset the contact timer.`,
															},
															null,
															8,
															["description"]
													  ))
													: v("", !0),
												e("div", Ha, [
													a.value?.latest_remark
														? (s(),
														  i(
																D,
																{ key: 0 },
																[
																	e(
																		"p",
																		Ka,
																		' "' +
																			o(
																				a.value
																					.latest_remark
																			) +
																			'" ',
																		1
																	),
																	e("div", Ja, [
																		e("span", null, [
																			t[29] ||
																				(t[29] = V(
																					"Contacted by: ",
																					-1
																				)),
																			e(
																				"strong",
																				Xa,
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
																				l(ue)(
																					a.value
																						.last_contacted_on
																				)
																			),
																			1
																		),
																	]),
																],
																64
														  ))
														: (s(),
														  i(
																"p",
																Ga,
																" No contact remark recorded yet. Enter a remark below to record contact and reset the compliance timer. "
														  )),
												]),
												e(
													"form",
													{
														class: "space-y-3",
														onSubmit: me(Me, ["prevent"]),
													},
													[
														c(
															l(Ge),
															{
																modelValue: j.value,
																"onUpdate:modelValue":
																	t[7] ||
																	(t[7] = (n) => (j.value = n)),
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
														e("div", Qa, [
															e("div", Ya, [
																(s(),
																i(
																	D,
																	null,
																	q(L, (n) =>
																		c(
																			l(y),
																			{
																				key: n,
																				variant: "subtle",
																				theme: "gray",
																				size: "xs",
																				label: `+ ${n}`,
																				onClick: (Ae) =>
																					De(n),
																			},
																			null,
																			8,
																			["label", "onClick"]
																		)
																	),
																	64
																)),
															]),
															c(
																l(y),
																{
																	variant: "solid",
																	theme: "blue",
																	size: "sm",
																	type: "submit",
																	"icon-left": "lucide-save",
																	label: "Save Remark",
																	loading: ae.value,
																	disabled: !j.value.trim(),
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
													ref: ne,
													class: "bg-surface-base rounded-7 border border-outline-gray-1 shadow-sm overflow-hidden",
												},
												[
													e("div", Za, [
														c(
															l(Qe),
															{
																modelValue: r.value,
																"onUpdate:modelValue":
																	t[8] ||
																	(t[8] = (n) => (r.value = n)),
																options: $e.value,
																variant: "subtle",
																size: "sm",
															},
															null,
															8,
															["modelValue", "options"]
														),
													]),
													e("div", es, [
														r.value === "overview"
															? (s(),
															  i("div", ts, [
																	e("div", as, [
																		e("div", ss, [
																			e("div", ls, [
																				t[30] ||
																					(t[30] = e(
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
																				c(l(y), {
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
																			T.value.length === 0
																				? (s(),
																				  i(
																						"p",
																						ns,
																						" No open tasks for this lead. "
																				  ))
																				: (s(),
																				  i("div", os, [
																						(s(!0),
																						i(
																							D,
																							null,
																							q(
																								T.value.slice(
																									0,
																									3
																								),
																								(
																									n
																								) => (
																									s(),
																									i(
																										"div",
																										{
																											key: n.name,
																											class: "p-2.5 bg-surface-base rounded-5 border border-outline-gray-1 text-xs space-y-1",
																										},
																										[
																											e(
																												"div",
																												is,
																												[
																													e(
																														"span",
																														rs,
																														o(
																															n.title
																														),
																														1
																													),
																													c(
																														l(
																															N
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
																												us,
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
																		e("div", ds, [
																			e("div", cs, [
																				t[31] ||
																					(t[31] = e(
																						"span",
																						{
																							class: "text-xs font-bold text-ink-gray-9 flex items-center gap-1.5",
																						},
																						[
																							e(
																								"span",
																								{
																									class: "lucide-message-square size-3.5 text-[#032e92]",
																									"aria-hidden":
																										"true",
																								}
																							),
																							e(
																								"span",
																								null,
																								"Recent Touchpoints"
																							),
																						],
																						-1
																					)),
																				c(l(y), {
																					variant:
																						"ghost",
																					theme: "blue",
																					size: "xs",
																					"icon-left":
																						"lucide-plus",
																					label: "Log Touchpoint",
																					onClick:
																						t[10] ||
																						(t[10] = (
																							n
																						) =>
																							l(g)({
																								lead: a.value,
																							})),
																				}),
																			]),
																			M.value.length === 0
																				? (s(),
																				  i(
																						"p",
																						ms,
																						" No touchpoints recorded yet. "
																				  ))
																				: (s(),
																				  i("div", vs, [
																						(s(!0),
																						i(
																							D,
																							null,
																							q(
																								M.value.slice(
																									0,
																									3
																								),
																								(
																									n
																								) => (
																									s(),
																									i(
																										"div",
																										{
																											key: n.name,
																											class: "p-2.5 bg-surface-base rounded-5 border border-outline-gray-1 text-xs space-y-1",
																										},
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
																													c(
																														l(
																															N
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
																												]
																											),
																											e(
																												"p",
																												bs,
																												o(
																													l(
																														ue
																													)(
																														n.interaction_date
																													)
																												),
																												1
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
																	e("div", ys, [
																		t[35] ||
																			(t[35] = e(
																				"h4",
																				{
																					class: "text-xs font-bold text-ink-gray-6 uppercase",
																				},
																				"Client Lifecycle Milestones",
																				-1
																			)),
																		e("div", fs, [
																			e("div", xs, [
																				t[32] ||
																					(t[32] = e(
																						"span",
																						{
																							class: "text-ink-gray-5 block text-[10px] uppercase font-bold",
																						},
																						"Welcome Email",
																						-1
																					)),
																				e(
																					"span",
																					_s,
																					o(
																						a.value
																							?.welcome_email_status ||
																							"Not Sent"
																					),
																					1
																				),
																			]),
																			e("div", hs, [
																				t[33] ||
																					(t[33] = e(
																						"span",
																						{
																							class: "text-ink-gray-5 block text-[10px] uppercase font-bold",
																						},
																						"Risk Profiler",
																						-1
																					)),
																				e(
																					"span",
																					ks,
																					o(
																						a.value
																							?.risk_profiler_status ||
																							"Not Initiated"
																					),
																					1
																				),
																			]),
																			e("div", ws, [
																				t[34] ||
																					(t[34] = e(
																						"span",
																						{
																							class: "text-ink-gray-5 block text-[10px] uppercase font-bold",
																						},
																						"KYC & Onboarding",
																						-1
																					)),
																				e(
																					"span",
																					Cs,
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
															: r.value === "emails"
															? (s(),
															  f(
																	st,
																	{
																		key: 1,
																		doctype: "Lead",
																		"doc-name":
																			a.value?.name ||
																			d.leadName,
																		"contact-email":
																			a.value?.email,
																		"initial-conversations":
																			H.value,
																		"initial-total": K.value,
																		"initial-has-more":
																			W.value,
																		"auto-focus-composer":
																			u.value,
																		onCountChange:
																			t[11] ||
																			(t[11] = (n) =>
																				(K.value = n)),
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
															: r.value === "whatsapp"
															? (s(),
															  f(
																	lt,
																	{
																		key: 2,
																		doctype: "Lead",
																		"doc-name":
																			a.value?.name ||
																			d.leadName,
																		"recipient-phone":
																			a.value?.mobile_no,
																		"contact-name":
																			a.value?.lead_name,
																		"initial-messages":
																			G.value,
																		"initial-total": J.value,
																		"initial-has-more":
																			k.value,
																		onCountChange:
																			t[12] ||
																			(t[12] = (n) =>
																				(J.value = n)),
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
															: r.value === "timeline"
															? (s(),
															  i("div", $s, [
																	e("div", Ns, [
																		t[36] ||
																			(t[36] = e(
																				"div",
																				null,
																				[
																					e(
																						"h4",
																						{
																							class: "text-xs font-bold text-ink-gray-9",
																						},
																						"Complete Touchpoint History"
																					),
																					e(
																						"p",
																						{
																							class: "text-xs text-ink-gray-5",
																						},
																						"Chronological history of calls, meetings, emails, and notes"
																					),
																				],
																				-1
																			)),
																		c(l(y), {
																			variant: "solid",
																			theme: "blue",
																			size: "sm",
																			"icon-left":
																				"lucide-message-square",
																			label: "Log New Touchpoint",
																			onClick:
																				t[13] ||
																				(t[13] = (n) =>
																					l(g)({
																						lead: a.value,
																					})),
																		}),
																	]),
																	M.value.length === 0
																		? (s(),
																		  i("div", zs, [
																				...(t[37] ||
																					(t[37] = [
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
																							"No interactions recorded yet",
																							-1
																						),
																					])),
																		  ]))
																		: (s(),
																		  i("div", Ss, [
																				(s(!0),
																				i(
																					D,
																					null,
																					q(
																						M.value,
																						(n) => (
																							s(),
																							i(
																								"div",
																								{
																									key: n.name,
																									class: "relative pl-6",
																								},
																								[
																									t[38] ||
																										(t[38] =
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
																										Ls,
																										[
																											e(
																												"div",
																												Vs,
																												[
																													e(
																														"span",
																														Ms,
																														o(
																															n.summary
																														),
																														1
																													),
																													e(
																														"span",
																														Ds,
																														o(
																															l(
																																ue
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
																												Ps,
																												[
																													c(
																														l(
																															N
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
																														Ts,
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
																												  i(
																														"p",
																														Rs,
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
																															N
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
															: r.value === "tasks"
															? (s(),
															  i("div", js, [
																	e("div", Is, [
																		t[39] ||
																			(t[39] = e(
																				"div",
																				null,
																				[
																					e(
																						"h4",
																						{
																							class: "text-xs font-bold text-ink-gray-9",
																						},
																						"Associated Follow-up Tasks"
																					),
																					e(
																						"p",
																						{
																							class: "text-xs text-ink-gray-5",
																						},
																						"Scheduled reminders and client action items"
																					),
																				],
																				-1
																			)),
																		c(l(y), {
																			variant: "solid",
																			theme: "blue",
																			size: "sm",
																			"icon-left":
																				"lucide-list-checks",
																			label: "Add Follow-up Task",
																			onClick:
																				t[14] ||
																				(t[14] = (n) =>
																					l(C)({
																						lead: a.value,
																					})),
																		}),
																	]),
																	T.value.length === 0
																		? (s(),
																		  i("div", As, [
																				...(t[40] ||
																					(t[40] = [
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
																							"No open tasks for this lead",
																							-1
																						),
																					])),
																		  ]))
																		: (s(),
																		  i("div", Es, [
																				(s(!0),
																				i(
																					D,
																					null,
																					q(
																						T.value,
																						(n) => (
																							s(),
																							i(
																								"div",
																								{
																									key: n.name,
																									class: X(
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
																									c(
																										l(
																											tt
																										),
																										{
																											modelValue:
																												n.status ===
																												"Completed",
																											"onUpdate:modelValue":
																												(
																													Ae
																												) =>
																													Pe(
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
																										Fs,
																										[
																											e(
																												"h5",
																												{
																													class: X(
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
																												Os,
																												[
																													c(
																														l(
																															N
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
																															t[41] ||
																																(t[41] =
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
																															t[42] ||
																																(t[42] =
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
																												  i(
																														"p",
																														qs,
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
										e("div", Us, [
											e("div", Ws, [
												t[47] ||
													(t[47] = e(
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
												e("div", Bs, [
													e("div", Hs, [
														e("div", null, [
															t[43] ||
																(t[43] = e(
																	"span",
																	{
																		class: "text-[10px] text-ink-gray-5 font-bold uppercase block",
																	},
																	"Mobile Number",
																	-1
																)),
															e(
																"span",
																Ks,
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
																			Q.value === "mobile"
																				? "lucide-check"
																				: "lucide-copy",
																		onClick:
																			t[15] ||
																			(t[15] = (n) =>
																				re(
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
													e("div", Js, [
														e("div", Xs, [
															t[44] ||
																(t[44] = e(
																	"span",
																	{
																		class: "text-[10px] text-ink-gray-5 font-bold uppercase block",
																	},
																	"Email Address",
																	-1
																)),
															e(
																"span",
																Gs,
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
																			Q.value === "email"
																				? "lucide-check"
																				: "lucide-copy",
																		onClick:
																			t[16] ||
																			(t[16] = (n) =>
																				re(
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
													e("div", Qs, [
														t[45] ||
															(t[45] = e(
																"span",
																{
																	class: "text-[10px] text-ink-gray-5 font-bold uppercase block",
																},
																"City / Location",
																-1
															)),
														e(
															"span",
															Ys,
															o(a.value?.city || "Not Specified"),
															1
														),
													]),
													e("div", Zs, [
														t[46] ||
															(t[46] = e(
																"span",
																{
																	class: "text-[10px] text-ink-gray-5 font-bold uppercase block",
																},
																"Acquisition Source",
																-1
															)),
														e(
															"span",
															el,
															o(
																a.value?.source ||
																	"Direct Form / Portal"
															),
															1
														),
													]),
												]),
											]),
											e("div", tl, [
												t[52] ||
													(t[52] = e(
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
												e("div", al, [
													e("div", sl, [
														t[48] ||
															(t[48] = e(
																"span",
																{
																	class: "text-[10px] text-ink-gray-5 font-bold uppercase block",
																},
																"Investment Range",
																-1
															)),
														e(
															"span",
															ll,
															o(
																a.value?.investment_amount_range ||
																	"Not Defined"
															),
															1
														),
													]),
													e("div", nl, [
														t[49] ||
															(t[49] = e(
																"span",
																{
																	class: "text-[10px] text-ink-gray-5 font-bold uppercase block",
																},
																"Time Horizon",
																-1
															)),
														e(
															"span",
															ol,
															o(
																a.value?.investment_horizon ||
																	"Not Defined"
															),
															1
														),
													]),
													e("div", il, [
														e("div", rl, [
															t[50] ||
																(t[50] = e(
																	"span",
																	{
																		class: "text-[10px] text-ink-gray-5 font-bold uppercase",
																	},
																	"Risk Profiler Score",
																	-1
																)),
															e(
																"span",
																ul,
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
														e("span", dl, [
															t[51] ||
																(t[51] = V(" Category: ", -1)),
															e(
																"strong",
																cl,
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
												  i("div", ml, [
														t[53] ||
															(t[53] = e(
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
														e("p", vl, o(a.value.notes), 1),
												  ]))
												: v("", !0),
										]),
									]),
								],
								64
						  )),
					c(
						nt,
						{
							open: se.value,
							"onUpdate:open": t[17] || (t[17] = (n) => (se.value = n)),
							record: a.value || {},
							"reference-doctype": "Lead",
							onFormSent: je,
						},
						null,
						8,
						["open", "record"]
					),
					c(
						va,
						{
							open: le.value,
							"onUpdate:open": t[18] || (t[18] = (n) => (le.value = n)),
							"lead-data": a.value,
							onMapped: Ie,
							onOpenClientProfile:
								t[19] ||
								(t[19] = (n) => l(w).push(`/clients/${encodeURIComponent(n)}`)),
						},
						null,
						8,
						["open", "lead-data"]
					),
				])
			);
		},
	};
export { yl as default };
