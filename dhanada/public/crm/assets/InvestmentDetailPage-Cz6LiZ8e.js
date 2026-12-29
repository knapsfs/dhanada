import {
	I as F,
	c as a,
	b as d,
	u as i,
	S as U,
	a as e,
	t as r,
	_ as f,
	K as L,
	F as p,
	k,
	e as m,
	f as g,
	r as b,
	x as $,
	g as z,
	i as V,
	o as n,
	n as D,
	z as O,
} from "./index-CCWvChXv.js";
import { f as S } from "./nomineeShareUtils-B-K58zUX.js";
import { _ as N } from "./ClientStatusBadge-CgvwzL2S.js";
const G = { class: "space-y-6 max-w-7xl mx-auto pb-12" },
	q = {
		key: 0,
		class: "crm-card p-12 text-center flex flex-col items-center justify-center min-h-[360px]",
	},
	H = { class: "text-xs font-semibold text-ink-gray-6" },
	E = { key: 1, class: "crm-card p-8 space-y-4" },
	J = { class: "flex items-center justify-between gap-3 flex-wrap" },
	K = { class: "flex items-center justify-between gap-4 flex-wrap" },
	Y = { class: "flex items-center gap-2 flex-wrap" },
	M = { class: "crm-card p-5 sm:p-7" },
	Q = { class: "flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6" },
	T = { class: "space-y-2.5 min-w-0" },
	W = { class: "flex items-center gap-2 flex-wrap" },
	X = { class: "text-xl sm:text-2xl font-extrabold tracking-tight text-ink-gray-9" },
	Z = { class: "text-xs text-ink-gray-6 font-medium flex items-center gap-3 flex-wrap" },
	ee = { key: 0, class: "flex items-center gap-3 shrink-0 flex-wrap" },
	te = { key: 0, class: "bg-surface-gray-1 px-4 py-3 rounded-6 border border-outline-gray-1" },
	ne = { class: "text-[10px] font-bold uppercase text-ink-gray-5 block" },
	se = { class: "text-base font-extrabold text-ink-gray-9" },
	ae = { key: 1, class: "bg-surface-gray-1 px-4 py-3 rounded-6 border border-outline-gray-1" },
	le = { class: "text-base font-extrabold text-ink-gray-9" },
	ie = { class: "flex items-center gap-2.5 border-b border-outline-gray-1 pb-4" },
	re = {
		class: "w-8 h-8 rounded-5 bg-surface-blue-1 text-[#032e92] flex items-center justify-center",
	},
	oe = { class: "text-sm font-bold text-ink-gray-9" },
	ue = { class: "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 text-xs" },
	ce = { class: "text-[10px] font-bold text-ink-gray-6 uppercase block" },
	de = ["onClick"],
	me = { key: 1, class: "py-1" },
	pe = {
		key: 0,
		class: "bg-surface-base rounded-7 border border-outline-gray-1 p-6 shadow-sm space-y-4",
	},
	ye = { class: "space-y-2.5" },
	be = {
		key: 0,
		class: "p-3.5 rounded-6 border border-outline-gray-2 bg-surface-gray-1/60 flex items-center justify-between gap-3 flex-wrap text-xs",
	},
	_e = { class: "flex items-center gap-2 flex-wrap" },
	ve = { class: "font-bold text-ink-gray-9" },
	fe = { class: "flex items-center gap-2 flex-wrap" },
	xe = { class: "font-bold text-ink-gray-9" },
	ge = {
		class: "bg-surface-base rounded-7 border border-outline-gray-1 p-6 shadow-sm space-y-4",
	},
	he = { class: "flex items-center justify-between gap-3 border-b border-outline-gray-1 pb-4" },
	ke = { class: "flex items-center gap-2.5" },
	we = { class: "text-sm font-bold text-ink-gray-9" },
	Ce = { key: 0, class: "text-xs text-ink-gray-5 italic py-4 text-center" },
	$e = { key: 1, class: "space-y-2.5" },
	Ne = { class: "space-y-1 min-w-0" },
	Ie = { class: "flex items-center gap-2 flex-wrap" },
	ze = { class: "font-bold text-sm text-ink-gray-9" },
	De = { class: "text-xs text-ink-gray-6 flex items-center gap-2 flex-wrap" },
	Se = { key: 0 },
	je = { key: 1 },
	Pe = { class: "text-sm font-bold text-ink-gray-9 border-b border-outline-gray-1 pb-3" },
	Ae = { class: "overflow-x-auto" },
	Be = { class: "w-full text-left border-collapse text-xs" },
	Re = {
		class: "border-b border-outline-gray-1 bg-surface-gray-1/60 text-[11px] font-bold uppercase text-ink-gray-6",
	},
	Fe = { class: "divide-y divide-outline-gray-1" },
	Oe = {
		__name: "InvestmentDetailPage",
		props: {
			investmentDoctype: { type: String, required: !0 },
			investmentName: { type: String, required: !0 },
		},
		setup(j) {
			const _ = j,
				y = V(),
				w = $(!0),
				h = $(""),
				s = $(null),
				v = z(
					() =>
						_.investmentDoctype === "Insurance Policy" ||
						s.value?.doctype === "Insurance Policy" ||
						s.value?.category === "Insurance"
				),
				P = z(() =>
					s.value?.doctype === "Insurance Policy"
						? "Sum Assured"
						: s.value?.doctype === "NPS Account"
						? "Contribution"
						: s.value?.doctype === "AIF Investment"
						? "Commitment Amount"
						: "Investment Amount"
				);
			function C(o) {
				if (o == null || o === "") return "N/A";
				const l = Number(o);
				return Number.isNaN(l) ? String(o) : `₹${l.toLocaleString("en-IN")}`;
			}
			function I(o) {
				if (!o) return "N/A";
				try {
					return new Date(o).toLocaleDateString("en-IN", {
						day: "numeric",
						month: "short",
						year: "numeric",
					});
				} catch {
					return String(o);
				}
			}
			function A(o) {
				return [
					"folio_number",
					"folio_check_digits",
					"account_number",
					"demat_account_number",
					"dp_id",
					"client_id",
					"policy_number",
					"pran",
				].includes(o);
			}
			function B(o) {
				const l = o?.display_value;
				return l == null || l === ""
					? "N/A"
					: o.fieldtype === "Currency"
					? C(l)
					: o.fieldtype === "Percent"
					? `${S(l)}%`
					: o.fieldtype === "Date" || o.fieldtype === "Datetime"
					? I(l)
					: String(l);
			}
			async function R() {
				if (!(!_.investmentDoctype || !_.investmentName)) {
					(w.value = !0), (h.value = "");
					try {
						s.value = await O.getInvestmentDetails(
							_.investmentDoctype,
							_.investmentName
						);
					} catch (o) {
						h.value =
							o.message ||
							(v.value
								? "Failed to load insurance details."
								: "Failed to load investment details.");
					} finally {
						w.value = !1;
					}
				}
			}
			return (
				F(
					() => [_.investmentDoctype, _.investmentName],
					() => {
						R();
					},
					{ immediate: !0 }
				),
				(o, l) => (
					n(),
					a("div", G, [
						w.value && !s.value
							? (n(),
							  a("div", q, [
									d(i(U), { class: "size-7 text-[#032e92] mb-3" }),
									e(
										"p",
										H,
										" Loading " +
											r(v.value ? "insurance" : "investment") +
											" details... ",
										1
									),
							  ]))
							: h.value
							? (n(),
							  a("div", E, [
									e("div", J, [
										d(
											i(f),
											{
												variant: "outline",
												theme: "gray",
												size: "sm",
												"icon-left": "lucide-arrow-left",
												label: v.value
													? "Back to Insurance"
													: "Back to Investments",
												onClick:
													l[0] ||
													(l[0] = (t) =>
														i(y).push(
															v.value ? "/insurance" : "/investments"
														)),
											},
											null,
											8,
											["label"]
										),
									]),
									d(i(L), { theme: "red", title: h.value }, null, 8, ["title"]),
							  ]))
							: s.value
							? (n(),
							  a(
									p,
									{ key: 2 },
									[
										e("div", K, [
											d(
												i(f),
												{
													variant: "outline",
													theme: "gray",
													size: "sm",
													"icon-left": "lucide-arrow-left",
													label: v.value
														? "Back to Insurance"
														: "Back to Investments",
													onClick:
														l[1] ||
														(l[1] = (t) =>
															i(y).push(
																v.value
																	? "/insurance"
																	: "/investments"
															)),
												},
												null,
												8,
												["label"]
											),
											e("div", Y, [
												s.value.client
													? (n(),
													  k(i(f), {
															key: 0,
															variant: "outline",
															theme: "blue",
															size: "sm",
															"icon-left": "lucide-user",
															"icon-right": "lucide-external-link",
															label: "View Client Profile",
															onClick:
																l[2] ||
																(l[2] = (t) =>
																	i(y).push(
																		`/clients/${encodeURIComponent(
																			s.value.client
																		)}`
																	)),
													  }))
													: m("", !0),
											]),
										]),
										e("div", M, [
											e("div", Q, [
												e("div", T, [
													e("div", W, [
														d(
															i(g),
															{
																label: s.value.category,
																theme: "blue",
																variant: "subtle",
																size: "md",
															},
															null,
															8,
															["label"]
														),
													]),
													e(
														"h1",
														X,
														r(
															s.value.provider ||
																s.value.doctype_label ||
																s.value.name
														),
														1
													),
													e("div", Z, [
														e(
															"span",
															null,
															"Created " + r(I(s.value.creation)),
															1
														),
													]),
												]),
												s.value.amount !== null || s.value.premium !== null
													? (n(),
													  a("div", ee, [
															s.value.amount !== null
																? (n(),
																  a("div", te, [
																		e(
																			"span",
																			ne,
																			r(P.value),
																			1
																		),
																		e(
																			"span",
																			se,
																			r(C(s.value.amount)),
																			1
																		),
																  ]))
																: m("", !0),
															s.value.premium !== null
																? (n(),
																  a("div", ae, [
																		l[4] ||
																			(l[4] = e(
																				"span",
																				{
																					class: "text-[10px] font-bold uppercase text-ink-gray-5 block",
																				},
																				" Premium ",
																				-1
																			)),
																		e(
																			"span",
																			le,
																			r(C(s.value.premium)),
																			1
																		),
																  ]))
																: m("", !0),
													  ]))
													: m("", !0),
											]),
										]),
										(n(!0),
										a(
											p,
											null,
											b(
												s.value.sections,
												(t, c) => (
													n(),
													a(
														"div",
														{
															key: `${t.title}-${c}`,
															class: "bg-surface-base rounded-7 border border-outline-gray-1 p-6 shadow-sm space-y-5",
														},
														[
															e("div", ie, [
																e("div", re, [
																	e(
																		"span",
																		{
																			class: D([
																				v.value
																					? "lucide-shield"
																					: "lucide-briefcase",
																				"size-4",
																			]),
																			"aria-hidden": "true",
																		},
																		null,
																		2
																	),
																]),
																e("h3", oe, r(t.title), 1),
															]),
															e("div", ue, [
																(n(!0),
																a(
																	p,
																	null,
																	b(
																		t.fields,
																		(u) => (
																			n(),
																			a(
																				"div",
																				{
																					key: u.fieldname,
																				},
																				[
																					e(
																						"span",
																						ce,
																						r(u.label),
																						1
																					),
																					u.link_doctype ===
																						"Client" &&
																					u.link_name
																						? (n(),
																						  a(
																								"button",
																								{
																									key: 0,
																									type: "button",
																									class: "font-bold text-[#032e92] hover:underline cursor-pointer py-1 text-left",
																									onClick:
																										(
																											x
																										) =>
																											i(
																												y
																											).push(
																												`/clients/${encodeURIComponent(
																													u.link_name
																												)}`
																											),
																								},
																								r(
																									u.display_value ||
																										u.link_name
																								),
																								9,
																								de
																						  ))
																						: u.fieldtype ===
																						  "Check"
																						? (n(),
																						  a(
																								"div",
																								me,
																								[
																									d(
																										i(
																											g
																										),
																										{
																											label: u.value
																												? "Yes"
																												: "No",
																											theme: u.value
																												? "green"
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
																									),
																								]
																						  ))
																						: (n(),
																						  a(
																								"p",
																								{
																									key: 2,
																									class: D(
																										[
																											"py-1 break-words",
																											u.fieldtype ===
																												"Currency" ||
																											A(
																												u.fieldname
																											)
																												? "font-bold text-ink-gray-9"
																												: "font-medium text-ink-gray-9",
																										]
																									),
																								},
																								r(
																									B(
																										u
																									)
																								),
																								3
																						  )),
																				]
																			)
																		)
																	),
																	128
																)),
															]),
														]
													)
												)
											),
											128
										)),
										s.value.holders?.length || s.value.guardian
											? (n(),
											  a("div", pe, [
													l[5] ||
														(l[5] = e(
															"div",
															{
																class: "flex items-center gap-2.5 border-b border-outline-gray-1 pb-4",
															},
															[
																e(
																	"div",
																	{
																		class: "w-8 h-8 rounded-5 bg-surface-blue-1 text-[#032e92] flex items-center justify-center",
																	},
																	[
																		e("span", {
																			class: "lucide-users size-4",
																			"aria-hidden": "true",
																		}),
																	]
																),
																e(
																	"h3",
																	{
																		class: "text-sm font-bold text-ink-gray-9",
																	},
																	" Joint Holders & Guardian Details "
																),
															],
															-1
														)),
													e("div", ye, [
														s.value.guardian
															? (n(),
															  a("div", be, [
																	e("div", _e, [
																		d(i(g), {
																			label: "Guardian",
																			theme: "amber",
																			variant: "subtle",
																			size: "sm",
																		}),
																		e(
																			"span",
																			ve,
																			r(
																				s.value.guardian
																					.client_name
																			),
																			1
																		),
																		d(
																			N,
																			{
																				status: s.value
																					.guardian
																					.status,
																			},
																			null,
																			8,
																			["status"]
																		),
																	]),
																	d(i(f), {
																		variant: "outline",
																		theme: "blue",
																		size: "xs",
																		"icon-right":
																			"lucide-external-link",
																		label: "Open Client",
																		onClick:
																			l[3] ||
																			(l[3] = (t) =>
																				i(y).push(
																					`/clients/${encodeURIComponent(
																						s.value
																							.guardian
																							.client
																					)}`
																				)),
																	}),
															  ]))
															: m("", !0),
														(n(!0),
														a(
															p,
															null,
															b(
																s.value.holders || [],
																(t, c) => (
																	n(),
																	a(
																		"div",
																		{
																			key: `${t.client}-${c}`,
																			class: "p-3.5 rounded-6 border border-outline-gray-2 bg-white flex items-center justify-between gap-3 flex-wrap text-xs",
																		},
																		[
																			e("div", fe, [
																				d(
																					i(g),
																					{
																						label: `Holder ${
																							c + 2
																						}`,
																						theme: "blue",
																						variant:
																							"subtle",
																						size: "sm",
																					},
																					null,
																					8,
																					["label"]
																				),
																				e(
																					"span",
																					xe,
																					r(
																						t.client_name
																					),
																					1
																				),
																				d(
																					N,
																					{
																						status: t.status,
																					},
																					null,
																					8,
																					["status"]
																				),
																			]),
																			d(
																				i(f),
																				{
																					variant:
																						"outline",
																					theme: "blue",
																					size: "xs",
																					"icon-right":
																						"lucide-external-link",
																					label: "Open Client",
																					onClick: (u) =>
																						i(y).push(
																							`/clients/${encodeURIComponent(
																								t.client
																							)}`
																						),
																				},
																				null,
																				8,
																				["onClick"]
																			),
																		]
																	)
																)
															),
															128
														)),
													]),
											  ]))
											: m("", !0),
										e("div", ge, [
											e("div", he, [
												e("div", ke, [
													l[6] ||
														(l[6] = e(
															"div",
															{
																class: "w-8 h-8 rounded-5 bg-surface-amber-1 text-ink-amber-6 flex items-center justify-center",
															},
															[
																e("span", {
																	class: "lucide-shield-check size-4",
																	"aria-hidden": "true",
																}),
															],
															-1
														)),
													e(
														"h3",
														we,
														" Nominee Details (" +
															r(s.value.nominees?.length || 0) +
															") ",
														1
													),
												]),
											]),
											s.value.nominees?.length
												? (n(),
												  a("div", $e, [
														(n(!0),
														a(
															p,
															null,
															b(
																s.value.nominees,
																(t, c) => (
																	n(),
																	a(
																		"div",
																		{
																			key: `${t.nominee_type}-${t.nominee_name}-${c}`,
																			class: "p-3.5 rounded-6 border border-outline-gray-2 bg-white flex items-center justify-between gap-3 flex-wrap text-xs",
																		},
																		[
																			e("div", Ne, [
																				e("div", Ie, [
																					e(
																						"span",
																						ze,
																						r(
																							t.display_name
																						),
																						1
																					),
																					t.relation
																						? (n(),
																						  k(
																								i(
																									g
																								),
																								{
																									key: 0,
																									label: t.relation,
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
																						  ))
																						: m(
																								"",
																								!0
																						  ),
																					d(
																						i(g),
																						{
																							label: `${i(
																								S
																							)(
																								t.share_percent
																							)}% Share`,
																							theme: "green",
																							variant:
																								"subtle",
																							size: "sm",
																						},
																						null,
																						8,
																						["label"]
																					),
																					d(
																						N,
																						{
																							status: t.client_status,
																						},
																						null,
																						8,
																						["status"]
																					),
																				]),
																				e("div", De, [
																					e(
																						"span",
																						null,
																						"Source: " +
																							r(
																								t.nominee_type
																							),
																						1
																					),
																					t.pan
																						? (n(),
																						  a(
																								"span",
																								Se,
																								"· PAN: " +
																									r(
																										t.pan
																									),
																								1
																						  ))
																						: m(
																								"",
																								!0
																						  ),
																					t.is_minor &&
																					t.guardian_name
																						? (n(),
																						  a(
																								"span",
																								je,
																								" · Guardian: " +
																									r(
																										t.guardian_name
																									) +
																									" " +
																									r(
																										t.guardian_relation
																											? `(${t.guardian_relation})`
																											: ""
																									),
																								1
																						  ))
																						: m(
																								"",
																								!0
																						  ),
																				]),
																			]),
																			t.linked_client
																				? (n(),
																				  k(
																						i(f),
																						{
																							key: 0,
																							variant:
																								"outline",
																							theme: "blue",
																							size: "xs",
																							"icon-right":
																								"lucide-external-link",
																							label: "Open Client",
																							onClick:
																								(
																									u
																								) =>
																									i(
																										y
																									).push(
																										`/clients/${encodeURIComponent(
																											t.linked_client
																										)}`
																									),
																						},
																						null,
																						8,
																						["onClick"]
																				  ))
																				: t.nominee_type ===
																						"Nominee" &&
																				  t.nominee_name
																				? (n(),
																				  k(
																						i(f),
																						{
																							key: 1,
																							variant:
																								"outline",
																							theme: "gray",
																							size: "xs",
																							"icon-right":
																								"lucide-external-link",
																							label: "Open Nominee",
																							onClick:
																								(
																									u
																								) =>
																									i(
																										y
																									).push(
																										`/nominees/${encodeURIComponent(
																											t.nominee_name
																										)}`
																									),
																						},
																						null,
																						8,
																						["onClick"]
																				  ))
																				: m("", !0),
																		]
																	)
																)
															),
															128
														)),
												  ]))
												: (n(),
												  a(
														"p",
														Ce,
														" No nominees assigned to this record. "
												  )),
										]),
										(n(!0),
										a(
											p,
											null,
											b(
												s.value.extra_tables || [],
												(t) => (
													n(),
													a(
														"div",
														{
															key: t.fieldname,
															class: "bg-surface-base rounded-7 border border-outline-gray-1 p-6 shadow-sm space-y-4",
														},
														[
															e("h3", Pe, r(t.label), 1),
															e("div", Ae, [
																e("table", Be, [
																	e("thead", null, [
																		e("tr", Re, [
																			(n(!0),
																			a(
																				p,
																				null,
																				b(
																					t.columns,
																					(c) => (
																						n(),
																						a(
																							"th",
																							{
																								key: c.fieldname,
																								class: "px-3 py-2.5",
																							},
																							r(
																								c.label
																							),
																							1
																						)
																					)
																				),
																				128
																			)),
																		]),
																	]),
																	e("tbody", Fe, [
																		(n(!0),
																		a(
																			p,
																			null,
																			b(
																				t.rows,
																				(c, u) => (
																					n(),
																					a(
																						"tr",
																						{ key: u },
																						[
																							(n(!0),
																							a(
																								p,
																								null,
																								b(
																									t.columns,
																									(
																										x
																									) => (
																										n(),
																										a(
																											"td",
																											{
																												key: x.fieldname,
																												class: "px-3 py-2.5 text-ink-gray-9",
																											},
																											r(
																												c[
																													x
																														.fieldname
																												] ===
																													null ||
																													c[
																														x
																															.fieldname
																													] ===
																														void 0 ||
																													c[
																														x
																															.fieldname
																													] ===
																														""
																													? "N/A"
																													: c[
																															x
																																.fieldname
																													  ]
																											),
																											1
																										)
																									)
																								),
																								128
																							)),
																						]
																					)
																				)
																			),
																			128
																		)),
																	]),
																]),
															]),
														]
													)
												)
											),
											128
										)),
									],
									64
							  ))
							: m("", !0),
					])
				)
			);
		},
	};
export { Oe as default };
