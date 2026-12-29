import {
	Q as z,
	I as N,
	c as l,
	a as s,
	b as o,
	u as r,
	J as P,
	w as S,
	q as V,
	_ as T,
	m as h,
	t as p,
	S as j,
	F as g,
	r as k,
	g as w,
	x as c,
	i as L,
	o as i,
	f as b,
	z as R,
	A as U,
	h as B,
} from "./index-CCWvChXv.js";
import { _ as q } from "./NewInvestmentDialog-vImVA0vp.js";
import "./nomineeShareUtils-B-K58zUX.js";
const F = { class: "space-y-6" },
	D = { class: "crm-card p-4 sm:p-5 flex items-center justify-between gap-4 flex-wrap" },
	M = { class: "flex items-center gap-3 max-w-full overflow-x-auto pb-1 sm:pb-0" },
	O = { class: "flex items-center gap-3 flex-wrap" },
	Q = { class: "min-w-[220px] sm:w-64" },
	E = { class: "crm-card overflow-hidden" },
	J = {
		class: "px-5 py-3.5 border-b border-outline-gray-1 bg-surface-gray-1 flex items-center justify-between",
	},
	K = { class: "text-xs text-ink-gray-6" },
	G = { key: 0, class: "p-12 flex flex-col items-center justify-center" },
	H = { key: 1, class: "p-12 text-center text-xs text-ink-gray-5" },
	W = { key: 2, class: "overflow-x-auto" },
	X = { class: "w-full text-left border-collapse min-w-[740px]" },
	Y = { class: "divide-y divide-outline-gray-1 text-xs" },
	Z = ["onClick"],
	ee = { class: "px-5 py-3.5" },
	se = { class: "font-bold text-ink-gray-9" },
	te = { class: "px-4 py-3.5" },
	ne = { class: "px-4 py-3.5 font-semibold text-ink-gray-9" },
	ae = { class: "px-4 py-3.5" },
	le = { key: 0, class: "space-y-1" },
	ie = { class: "font-semibold text-ink-gray-9" },
	oe = { key: 1, class: "text-ink-gray-4 italic" },
	re = { class: "px-5 py-3.5 text-right" },
	me = {
		__name: "InsurancePage",
		setup(ce) {
			const $ = L(),
				{ state: u } = B(),
				d = c("All"),
				m = c(""),
				y = c(!0),
				f = c([]),
				x = c(!1),
				I = w(() => {
					const n = u.identityMasters?.insurance_types || [],
						e = f.value.map((a) => a.sub_type).filter(Boolean),
						t = Array.from(new Set([...n, ...e]));
					return [
						{ value: "All", label: "All Policies" },
						...t.map((a) => ({ value: a, label: a })),
					];
				}),
				v = w(() => {
					const n = (m.value || u.searchQuery || "").trim().toLowerCase();
					return f.value.filter((e) =>
						d.value !== "All" && e.sub_type !== d.value
							? !1
							: n
							? `${e.client_name} ${e.provider} ${e.reference_no} ${e.sub_type} ${(
									e.nominees || []
							  )
									.map((a) => a.display_name)
									.join(" ")}`
									.toLowerCase()
									.includes(n)
							: !0
					);
				});
			async function _() {
				y.value = !0;
				try {
					const n = (await R.getInvestments()) || [];
					(u.investments = n), (f.value = n.filter((e) => e.category === "Insurance"));
				} catch (n) {
					U.error(n.message || "Failed to load insurance policies");
				} finally {
					y.value = !1;
				}
			}
			function C(n) {
				!n?.doctype ||
					!n?.name ||
					$.push(
						`/investments/${encodeURIComponent(n.doctype)}/${encodeURIComponent(
							n.name
						)}`
					);
			}
			return (
				z(_),
				N(() => u.relationshipRefreshKey, _),
				(n, e) => (
					i(),
					l("div", F, [
						s("div", D, [
							s("div", M, [
								o(
									r(P),
									{
										modelValue: d.value,
										"onUpdate:modelValue":
											e[0] || (e[0] = (t) => (d.value = t)),
										options: I.value,
										variant: "subtle",
										size: "sm",
									},
									null,
									8,
									["modelValue", "options"]
								),
							]),
							s("div", O, [
								s("div", Q, [
									o(
										r(V),
										{
											modelValue: m.value,
											"onUpdate:modelValue":
												e[1] || (e[1] = (t) => (m.value = t)),
											type: "search",
											size: "md",
											variant: "outline",
											placeholder: "Search policyholder, insurer, policy...",
										},
										{
											prefix: S(() => [
												...(e[4] ||
													(e[4] = [
														s(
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
								o(r(T), {
									variant: "solid",
									theme: "blue",
									size: "sm",
									"icon-left": "lucide-plus",
									label: "Add Insurance",
									onClick: e[2] || (e[2] = (t) => (x.value = !0)),
								}),
							]),
						]),
						s("div", E, [
							s("div", J, [
								e[7] ||
									(e[7] = s(
										"h3",
										{
											class: "text-xs font-bold uppercase tracking-wider text-ink-gray-7",
										},
										" Client Insurance Policies ",
										-1
									)),
								s("span", K, [
									e[5] || (e[5] = h(" Showing ", -1)),
									s("strong", null, p(v.value.length), 1),
									e[6] || (e[6] = h(" policies ", -1)),
								]),
							]),
							y.value
								? (i(),
								  l("div", G, [
										o(r(j), { class: "size-6 text-[#032e92] mb-2" }),
										e[8] ||
											(e[8] = s(
												"p",
												{ class: "text-xs text-ink-gray-6" },
												"Loading insurance policies...",
												-1
											)),
								  ]))
								: v.value.length === 0
								? (i(),
								  l("div", H, " No insurance policies found for this filter. "))
								: (i(),
								  l("div", W, [
										s("table", X, [
											e[9] ||
												(e[9] = s(
													"thead",
													null,
													[
														s(
															"tr",
															{
																class: "border-b border-outline-gray-1 bg-surface-gray-1/60 text-[11px] font-bold uppercase text-ink-gray-6",
															},
															[
																s(
																	"th",
																	{ class: "px-5 py-3" },
																	"Policyholder (Client)"
																),
																s(
																	"th",
																	{ class: "px-4 py-3" },
																	"Insurance Type"
																),
																s(
																	"th",
																	{ class: "px-4 py-3" },
																	"Insurer / Provider"
																),
																s(
																	"th",
																	{ class: "px-4 py-3" },
																	"Nominee"
																),
																s(
																	"th",
																	{
																		class: "px-5 py-3 text-right",
																	},
																	"Status"
																),
															]
														),
													],
													-1
												)),
											s("tbody", Y, [
												(i(!0),
												l(
													g,
													null,
													k(
														v.value,
														(t) => (
															i(),
															l(
																"tr",
																{
																	key: `${t.doctype}-${t.name}`,
																	class: "hover:bg-surface-blue-1/30 transition-colors cursor-pointer",
																	onClick: (a) => C(t),
																},
																[
																	s("td", ee, [
																		s(
																			"span",
																			se,
																			p(t.client_name),
																			1
																		),
																	]),
																	s("td", te, [
																		o(
																			r(b),
																			{
																				label:
																					t.sub_type ||
																					"Insurance",
																				theme: "blue",
																				variant: "subtle",
																				size: "sm",
																			},
																			null,
																			8,
																			["label"]
																		),
																	]),
																	s(
																		"td",
																		ne,
																		p(t.provider || "N/A"),
																		1
																	),
																	s("td", ae, [
																		t.nominees?.length
																			? (i(),
																			  l("div", le, [
																					(i(!0),
																					l(
																						g,
																						null,
																						k(
																							t.nominees,
																							(
																								a,
																								A
																							) => (
																								i(),
																								l(
																									"div",
																									{
																										key: A,
																										class: "flex items-center gap-1.5 flex-wrap",
																									},
																									[
																										s(
																											"span",
																											ie,
																											p(
																												a.display_name
																											),
																											1
																										),
																										o(
																											r(
																												b
																											),
																											{
																												label:
																													a.relation ||
																													"N/A",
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
																									]
																								)
																							)
																						),
																						128
																					)),
																			  ]))
																			: (i(),
																			  l(
																					"span",
																					oe,
																					"No nominee"
																			  )),
																	]),
																	s("td", re, [
																		o(
																			r(b),
																			{
																				label:
																					t.status ||
																					"Active",
																				theme:
																					t.status ===
																						"Rejected" ||
																					t.status ===
																						"Cancelled" ||
																					t.status ===
																						"Lapsed"
																						? "red"
																						: "green",
																				variant: "subtle",
																				size: "sm",
																			},
																			null,
																			8,
																			["label", "theme"]
																		),
																	]),
																],
																8,
																Z
															)
														)
													),
													128
												)),
											]),
										]),
								  ])),
						]),
						o(
							q,
							{
								open: x.value,
								"default-doctype": "Insurance Policy",
								mode: "insurance",
								"onUpdate:open": e[3] || (e[3] = (t) => (x.value = t)),
								onCreated: _,
							},
							null,
							8,
							["open"]
						),
					])
				)
			);
		},
	};
export { me as default };
