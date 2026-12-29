import {
	Q as S,
	I as z,
	c as l,
	a as e,
	b as o,
	u as r,
	J as A,
	w as N,
	q as V,
	_ as F,
	m as h,
	t as c,
	S as P,
	F as b,
	r as k,
	x as d,
	g as O,
	i as R,
	o as n,
	f as g,
	z as j,
	A as U,
	h as D,
} from "./index-CCWvChXv.js";
import { _ as L } from "./NewInvestmentDialog-vImVA0vp.js";
import "./nomineeShareUtils-B-K58zUX.js";
const T = { class: "space-y-6" },
	B = { class: "crm-card p-4 sm:p-5 flex items-center justify-between gap-4 flex-wrap" },
	M = { class: "flex items-center gap-3 flex-wrap" },
	q = { class: "flex items-center gap-3 flex-wrap" },
	E = { class: "min-w-[220px] sm:w-64" },
	Q = { class: "crm-card overflow-hidden" },
	G = {
		class: "px-5 py-3.5 border-b border-outline-gray-1 bg-surface-gray-1 flex items-center justify-between",
	},
	H = { class: "text-xs text-ink-gray-6" },
	J = { key: 0, class: "p-12 flex flex-col items-center justify-center" },
	K = { key: 1, class: "p-12 text-center text-xs text-ink-gray-5" },
	Y = { key: 2, class: "overflow-x-auto" },
	W = { class: "w-full text-left border-collapse min-w-[740px]" },
	X = { class: "divide-y divide-outline-gray-1 text-xs" },
	Z = ["onClick"],
	ee = { class: "px-5 py-3.5" },
	te = { class: "font-bold text-ink-gray-9" },
	se = { class: "px-4 py-3.5" },
	ae = { class: "flex items-center gap-1.5 flex-wrap" },
	le = { class: "text-ink-gray-6" },
	ne = { class: "px-4 py-3.5 font-semibold text-ink-gray-9" },
	oe = { class: "px-4 py-3.5" },
	re = { key: 0, class: "space-y-1" },
	ie = { class: "font-semibold text-ink-gray-9" },
	ce = { key: 1, class: "text-ink-gray-4 italic" },
	de = { class: "px-5 py-3.5 text-right" },
	xe = {
		__name: "InvestmentsPage",
		setup(ue) {
			const w = [
					{ value: "All", label: "All Portfolio" },
					{ value: "Mutual Fund", label: "Mutual Funds" },
					{ value: "Fixed Investment", label: "Fixed Investments" },
					{ value: "Post Office", label: "Post Office" },
					{ value: "Demat", label: "Demat Accounts" },
				],
				I = R(),
				{ state: p } = D(),
				u = d("All"),
				m = d(""),
				f = d(!0),
				x = d([]),
				y = d(!1),
				_ = O(() => {
					const a = (m.value || p.searchQuery || "").trim().toLowerCase();
					return x.value.filter((t) =>
						t.category === "Insurance" || (u.value !== "All" && t.category !== u.value)
							? !1
							: a
							? `${t.client_name} ${t.provider} ${t.reference_no} ${t.category} ${(
									t.nominees || []
							  )
									.map((i) => i.display_name)
									.join(" ")}`
									.toLowerCase()
									.includes(a)
							: !0
					);
				});
			async function v() {
				f.value = !0;
				try {
					(x.value = (await j.getInvestments()) || []), (p.investments = x.value);
				} catch (a) {
					U.error(a.message || "Failed to load investments");
				} finally {
					f.value = !1;
				}
			}
			function $(a) {
				!a?.doctype ||
					!a?.name ||
					I.push(
						`/investments/${encodeURIComponent(a.doctype)}/${encodeURIComponent(
							a.name
						)}`
					);
			}
			return (
				S(v),
				z(() => p.relationshipRefreshKey, v),
				(a, t) => (
					n(),
					l("div", T, [
						e("div", B, [
							e("div", M, [
								o(
									r(A),
									{
										modelValue: u.value,
										"onUpdate:modelValue":
											t[0] || (t[0] = (s) => (u.value = s)),
										options: w,
										variant: "subtle",
										size: "sm",
									},
									null,
									8,
									["modelValue"]
								),
							]),
							e("div", q, [
								e("div", E, [
									o(
										r(V),
										{
											modelValue: m.value,
											"onUpdate:modelValue":
												t[1] || (t[1] = (s) => (m.value = s)),
											type: "search",
											size: "md",
											variant: "outline",
											placeholder: "Search client, folio, provider...",
										},
										{
											prefix: N(() => [
												...(t[4] ||
													(t[4] = [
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
								o(r(F), {
									variant: "solid",
									theme: "blue",
									size: "sm",
									"icon-left": "lucide-plus",
									label: "Add Investment",
									onClick: t[2] || (t[2] = (s) => (y.value = !0)),
								}),
							]),
						]),
						e("div", Q, [
							e("div", G, [
								t[7] ||
									(t[7] = e(
										"h3",
										{
											class: "text-xs font-bold uppercase tracking-wider text-ink-gray-7",
										},
										" Client Investments ",
										-1
									)),
								e("span", H, [
									t[5] || (t[5] = h(" Showing ", -1)),
									e("strong", null, c(_.value.length), 1),
									t[6] || (t[6] = h(" records ", -1)),
								]),
							]),
							f.value
								? (n(),
								  l("div", J, [
										o(r(P), { class: "size-6 text-[#032e92] mb-2" }),
										t[8] ||
											(t[8] = e(
												"p",
												{ class: "text-xs text-ink-gray-6" },
												"Loading investments...",
												-1
											)),
								  ]))
								: _.value.length === 0
								? (n(),
								  l("div", K, " No investment records found for this filter. "))
								: (n(),
								  l("div", Y, [
										e("table", W, [
											t[9] ||
												(t[9] = e(
													"thead",
													null,
													[
														e(
															"tr",
															{
																class: "border-b border-outline-gray-1 bg-surface-gray-1/60 text-[11px] font-bold uppercase text-ink-gray-6",
															},
															[
																e(
																	"th",
																	{ class: "px-5 py-3" },
																	"Investor (Client)"
																),
																e(
																	"th",
																	{ class: "px-4 py-3" },
																	"Product / Holding Nature"
																),
																e(
																	"th",
																	{ class: "px-4 py-3" },
																	"Provider / Scheme"
																),
																e(
																	"th",
																	{ class: "px-4 py-3" },
																	"Nominee"
																),
																e(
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
											e("tbody", X, [
												(n(!0),
												l(
													b,
													null,
													k(
														_.value,
														(s) => (
															n(),
															l(
																"tr",
																{
																	key: `${s.doctype}-${s.name}`,
																	class: "hover:bg-surface-blue-1/30 transition-colors cursor-pointer",
																	onClick: (i) => $(s),
																},
																[
																	e("td", ee, [
																		e(
																			"span",
																			te,
																			c(s.client_name),
																			1
																		),
																	]),
																	e("td", se, [
																		e("div", ae, [
																			o(
																				r(g),
																				{
																					label: s.category,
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
																				le,
																				c(s.holding_type),
																				1
																			),
																		]),
																	]),
																	e(
																		"td",
																		ne,
																		c(s.provider || "—"),
																		1
																	),
																	e("td", oe, [
																		s.nominees?.length
																			? (n(),
																			  l("div", re, [
																					(n(!0),
																					l(
																						b,
																						null,
																						k(
																							s.nominees,
																							(
																								i,
																								C
																							) => (
																								n(),
																								l(
																									"div",
																									{
																										key: C,
																										class: "flex items-center gap-1.5 flex-wrap",
																									},
																									[
																										e(
																											"span",
																											ie,
																											c(
																												i.display_name
																											),
																											1
																										),
																										o(
																											r(
																												g
																											),
																											{
																												label:
																													i.relation ||
																													"—",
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
																			: (n(),
																			  l(
																					"span",
																					ce,
																					"No nominee"
																			  )),
																	]),
																	e("td", de, [
																		o(
																			r(g),
																			{
																				label:
																					s.status ||
																					"Active",
																				theme:
																					s.status ===
																						"Rejected" ||
																					s.status ===
																						"Cancelled"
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
							L,
							{
								open: y.value,
								"onUpdate:open": t[3] || (t[3] = (s) => (y.value = s)),
								onCreated: v,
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
export { xe as default };
