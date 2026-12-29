import {
	Q as j,
	I as N,
	c as a,
	a as e,
	b as c,
	u as r,
	_ as C,
	w as L,
	q as R,
	m as x,
	t as l,
	F as b,
	r as $,
	S as V,
	e as g,
	i as D,
	x as f,
	g as B,
	U as P,
	o,
	n as U,
	f as h,
	z as F,
	A as T,
	h as q,
} from "./index-CCWvChXv.js";
import { _ as S } from "./ClientStatusBadge-CgvwzL2S.js";
const Q = { class: "space-y-6" },
	E = { class: "flex items-center justify-between gap-4 flex-wrap" },
	K = { class: "crm-card p-4 sm:p-5 flex items-center justify-between gap-4 flex-wrap" },
	M = { class: "flex-1 min-w-[240px] max-w-md" },
	W = { class: "flex items-center gap-3" },
	G = { class: "text-xs font-semibold text-ink-gray-6" },
	H = { class: "text-ink-gray-9" },
	J = { class: "grid grid-cols-1 lg:grid-cols-12 gap-5" },
	O = { class: "lg:col-span-5 crm-card overflow-hidden flex flex-col" },
	X = { key: 0, class: "p-10 text-center text-xs text-ink-gray-5" },
	Y = { key: 1, class: "divide-y divide-outline-gray-1 max-h-[680px] overflow-y-auto" },
	Z = ["onClick"],
	ee = { class: "min-w-0 space-y-1" },
	te = { class: "flex items-center gap-2 flex-wrap" },
	se = { class: "font-bold text-sm text-ink-gray-9 truncate" },
	ne = { class: "text-xs text-ink-gray-6 flex items-center gap-2 flex-wrap" },
	ae = { key: 0 },
	oe = { key: 1 },
	ie = { key: 2 },
	le = { class: "lg:col-span-7 crm-card p-5 sm:p-6 space-y-5" },
	re = { key: 0, class: "py-12 flex flex-col items-center justify-center" },
	ce = { key: 1, class: "py-14 text-center space-y-2" },
	de = {
		class: "flex items-start justify-between gap-4 flex-wrap pb-4 border-b border-outline-gray-1",
	},
	ue = { class: "flex items-center gap-2 flex-wrap" },
	me = { class: "text-xl font-extrabold text-ink-gray-9 mt-1" },
	pe = { key: 0, class: "flex items-center gap-2 shrink-0" },
	xe = { class: "grid grid-cols-1 sm:grid-cols-3 gap-3" },
	ge = { class: "bg-surface-gray-1 p-3 rounded-6 border border-outline-gray-1" },
	fe = { class: "text-xs font-bold text-ink-gray-9 mt-1 block" },
	_e = { class: "bg-surface-gray-1 p-3 rounded-6 border border-outline-gray-1" },
	ve = { class: "text-xs font-bold text-ink-gray-9 mt-1 block" },
	ye = { class: "bg-surface-gray-1 p-3 rounded-6 border border-outline-gray-1" },
	be = { class: "text-xs font-bold text-ink-gray-9 mt-1 block truncate" },
	he = { class: "space-y-3" },
	ke = { class: "text-xs font-bold uppercase tracking-wider text-ink-gray-7" },
	we = { key: 0, class: "p-6 text-center rounded-6 bg-surface-gray-1 text-xs text-ink-gray-5" },
	Ne = { key: 1, class: "space-y-2.5" },
	Ce = { class: "space-y-1" },
	$e = { class: "flex items-center gap-2 flex-wrap" },
	Se = { class: "text-xs font-extrabold text-ink-gray-9" },
	ze = { class: "text-xs text-ink-gray-5" },
	Ae = { class: "text-xs text-ink-gray-6" },
	Ie = ["onClick"],
	je = { key: 1 },
	Ve = {
		__name: "NomineesPage",
		props: { nomineeName: { type: String, default: "" } },
		setup(z) {
			const k = z,
				w = P(),
				p = D(),
				{ state: d } = q(),
				_ = f(""),
				u = f(null),
				i = f(null),
				v = f(!1),
				y = B(() => {
					const n = (_.value || d.searchQuery || "").trim().toLowerCase();
					return n
						? (d.nominees || []).filter(
								(t) =>
									(t.nominee_name && t.nominee_name.toLowerCase().includes(n)) ||
									(t.pan && t.pan.toLowerCase().includes(n)) ||
									(t.mobile_no && t.mobile_no.toLowerCase().includes(n)) ||
									(t.email && t.email.toLowerCase().includes(n))
						  )
						: d.nominees || [];
				});
			async function m(n) {
				if (n) {
					v.value = !0;
					try {
						(i.value = await F.getNomineeDetails(n)), (u.value = { name: n });
					} catch (t) {
						T.error(t.message || "Failed to load nominee details");
					} finally {
						v.value = !1;
					}
				}
			}
			function A(n) {
				(u.value = n), p.replace(`/nominees/${encodeURIComponent(n.name)}`), m(n.name);
			}
			return (
				j(() => {
					const n = k.nomineeName || w.params.nomineeName;
					n ? m(String(n)) : d.nominees?.length > 0 && m(d.nominees[0].name);
				}),
				N(
					() => d.relationshipRefreshKey,
					() => {
						u.value?.name && m(u.value.name);
					}
				),
				N(
					() => k.nomineeName || w.params.nomineeName,
					(n) => {
						n && m(String(n));
					}
				),
				(n, t) => (
					o(),
					a("div", Q, [
						e("div", E, [
							c(r(C), {
								variant: "outline",
								theme: "gray",
								size: "sm",
								"icon-left": "lucide-arrow-left",
								label: "Back to Clients",
								onClick: t[0] || (t[0] = (s) => r(p).push("/clients")),
							}),
						]),
						e("div", K, [
							e("div", M, [
								c(
									r(R),
									{
										modelValue: _.value,
										"onUpdate:modelValue":
											t[1] || (t[1] = (s) => (_.value = s)),
										type: "search",
										size: "md",
										variant: "outline",
										placeholder:
											"Search nominees by name, PAN, mobile, or email...",
									},
									{
										prefix: L(() => [
											...(t[3] ||
												(t[3] = [
													e(
														"span",
														{
															class: "lucide-search size-3.5 text-ink-gray-5",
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
									["modelValue"]
								),
							]),
							e("div", W, [
								e("span", G, [
									t[4] || (t[4] = x(" Showing ", -1)),
									e("strong", H, l(y.value.length), 1),
									t[5] || (t[5] = x(" Nominees ", -1)),
								]),
							]),
						]),
						e("div", J, [
							e("div", O, [
								t[6] ||
									(t[6] = e(
										"div",
										{
											class: "px-5 py-3.5 border-b border-outline-gray-1 bg-surface-gray-1 flex items-center justify-between",
										},
										[
											e(
												"h3",
												{
													class: "text-xs font-bold uppercase tracking-wider text-ink-gray-7",
												},
												" Nominee "
											),
										],
										-1
									)),
								y.value.length === 0
									? (o(),
									  a(
											"div",
											X,
											" No nominees found. Nominees appear here once assigned to an investment or policy. "
									  ))
									: (o(),
									  a("div", Y, [
											(o(!0),
											a(
												b,
												null,
												$(
													y.value,
													(s) => (
														o(),
														a(
															"button",
															{
																key: s.name,
																type: "button",
																class: U([
																	"w-full text-left p-4 transition-colors flex items-start justify-between gap-3 cursor-pointer",
																	u.value?.name === s.name
																		? "bg-surface-blue-1/70 border-l-4 border-[#032e92]"
																		: "hover:bg-surface-gray-1/70",
																]),
																onClick: (I) => A(s),
															},
															[
																e("div", ee, [
																	e("div", te, [
																		e(
																			"span",
																			se,
																			l(s.nominee_name),
																			1
																		),
																		c(
																			S,
																			{ status: s.status },
																			null,
																			8,
																			["status"]
																		),
																	]),
																	e("div", ne, [
																		s.relation
																			? (o(),
																			  a(
																					"span",
																					ae,
																					l(s.relation),
																					1
																			  ))
																			: g("", !0),
																		s.pan
																			? (o(),
																			  a(
																					"span",
																					oe,
																					"· PAN: " +
																						l(s.pan),
																					1
																			  ))
																			: g("", !0),
																		s.mobile_no
																			? (o(),
																			  a(
																					"span",
																					ie,
																					"· " +
																						l(
																							s.mobile_no
																						),
																					1
																			  ))
																			: g("", !0),
																	]),
																]),
																c(
																	r(h),
																	{
																		label: `${
																			s.nomination_count || 0
																		} inv`,
																		theme: "blue",
																		variant: "subtle",
																		size: "sm",
																		class: "shrink-0",
																	},
																	null,
																	8,
																	["label"]
																),
															],
															10,
															Z
														)
													)
												),
												128
											)),
									  ])),
							]),
							e("div", le, [
								v.value
									? (o(),
									  a("div", re, [
											c(r(V), { class: "size-6 text-[#032e92] mb-2" }),
											t[7] ||
												(t[7] = e(
													"p",
													{ class: "text-xs text-ink-gray-6" },
													"Loading nominee profile...",
													-1
												)),
									  ]))
									: i.value
									? (o(),
									  a(
											b,
											{ key: 2 },
											[
												e("div", de, [
													e("div", null, [
														e("div", ue, [
															t[9] ||
																(t[9] = e(
																	"span",
																	{
																		class: "text-[11px] font-bold uppercase tracking-wider text-[#032e92]",
																	},
																	" Nominee Profile ",
																	-1
																)),
															c(
																S,
																{ status: i.value.nominee.status },
																null,
																8,
																["status"]
															),
														]),
														e(
															"h2",
															me,
															l(i.value.nominee.nominee_name),
															1
														),
													]),
													i.value.nominee.client
														? (o(),
														  a("div", pe, [
																c(
																	r(C),
																	{
																		variant: "outline",
																		theme: "blue",
																		size: "sm",
																		"icon-right":
																			"lucide-external-link",
																		label: `Client: ${
																			i.value.nominee
																				.linked_client_name ||
																			i.value.nominee.client
																		}`,
																		onClick:
																			t[2] ||
																			(t[2] = (s) =>
																				r(p).push(
																					`/clients/${encodeURIComponent(
																						i.value
																							.nominee
																							.client
																					)}`
																				)),
																	},
																	null,
																	8,
																	["label"]
																),
														  ]))
														: g("", !0),
												]),
												e("div", xe, [
													e("div", ge, [
														t[10] ||
															(t[10] = e(
																"span",
																{
																	class: "text-[10px] font-bold uppercase text-ink-gray-5 block",
																},
																" PAN ",
																-1
															)),
														e(
															"span",
															fe,
															l(i.value.nominee.pan || "N/A"),
															1
														),
													]),
													e("div", _e, [
														t[11] ||
															(t[11] = e(
																"span",
																{
																	class: "text-[10px] font-bold uppercase text-ink-gray-5 block",
																},
																" Date of Birth ",
																-1
															)),
														e(
															"span",
															ve,
															l(i.value.nominee.dob || "N/A"),
															1
														),
													]),
													e("div", ye, [
														t[12] ||
															(t[12] = e(
																"span",
																{
																	class: "text-[10px] font-bold uppercase text-ink-gray-5 block",
																},
																" Contact ",
																-1
															)),
														e(
															"span",
															be,
															l(
																i.value.nominee.mobile_no ||
																	i.value.nominee.email ||
																	"N/A"
															),
															1
														),
													]),
												]),
												e("div", he, [
													e(
														"h3",
														ke,
														" Investments Where Nominated (" +
															l(i.value.appearances.length) +
															") ",
														1
													),
													i.value.appearances.length === 0
														? (o(),
														  a(
																"div",
																we,
																" This nominee has not been assigned to any investments or insurance policies yet. "
														  ))
														: (o(),
														  a("div", Ne, [
																(o(!0),
																a(
																	b,
																	null,
																	$(
																		i.value.appearances,
																		(s) => (
																			o(),
																			a(
																				"div",
																				{
																					key: s.entry_name,
																					class: "p-3.5 rounded-6 border border-outline-gray-2 bg-white flex items-center justify-between gap-3 flex-wrap",
																				},
																				[
																					e("div", Ce, [
																						e(
																							"div",
																							$e,
																							[
																								c(
																									r(
																										h
																									),
																									{
																										label: s.category,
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
																									Se,
																									l(
																										s.provider ||
																											s.parent
																									),
																									1
																								),
																								e(
																									"span",
																									ze,
																									" #" +
																										l(
																											s.reference_no
																										),
																									1
																								),
																							]
																						),
																						e(
																							"div",
																							Ae,
																							[
																								t[13] ||
																									(t[13] =
																										x(
																											" Investor: ",
																											-1
																										)),
																								s.investor_client
																									? (o(),
																									  a(
																											"button",
																											{
																												key: 0,
																												type: "button",
																												class: "font-bold text-[#032e92] hover:underline cursor-pointer",
																												onClick:
																													(
																														I
																													) =>
																														r(
																															p
																														).push(
																															`/clients/${encodeURIComponent(
																																s.investor_client
																															)}`
																														),
																											},
																											l(
																												s.investor_name
																											),
																											9,
																											Ie
																									  ))
																									: (o(),
																									  a(
																											"span",
																											je,
																											l(
																												s.investor_name
																											),
																											1
																									  )),
																								t[14] ||
																									(t[14] =
																										x(
																											" · Relation: ",
																											-1
																										)),
																								e(
																									"strong",
																									null,
																									l(
																										s.relation ||
																											"N/A"
																									),
																									1
																								),
																							]
																						),
																					]),
																					c(
																						r(h),
																						{
																							label: `${s.share_percent}% Share`,
																							theme: "green",
																							variant:
																								"subtle",
																							size: "sm",
																						},
																						null,
																						8,
																						["label"]
																					),
																				]
																			)
																		)
																	),
																	128
																)),
														  ])),
												]),
											],
											64
									  ))
									: (o(),
									  a("div", ce, [
											...(t[8] ||
												(t[8] = [
													e(
														"span",
														{
															class: "lucide-shield-check size-8 text-ink-gray-4 mx-auto block",
															"aria-hidden": "true",
														},
														null,
														-1
													),
													e(
														"p",
														{
															class: "text-sm font-bold text-ink-gray-8",
														},
														" Select a Nominee to view profile ",
														-1
													),
													e(
														"p",
														{ class: "text-xs text-ink-gray-5" },
														" Inspect personal information, Client linkage status, and Investments nominated in. ",
														-1
													),
												])),
									  ])),
							]),
						]),
					])
				)
			);
		},
	};
export { Ve as default };
