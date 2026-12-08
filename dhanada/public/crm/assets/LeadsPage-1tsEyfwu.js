import {
	m as oe,
	c as p,
	a as o,
	b as n,
	u as l,
	f as C,
	w as r,
	_ as v,
	e as $,
	p as f,
	q as ie,
	s as B,
	S as A,
	v as E,
	l as D,
	j as re,
	t as x,
	x as P,
	F as G,
	r as ue,
	h as de,
	g as b,
	i as ce,
	y as q,
	z as me,
	A as fe,
	B as pe,
	o as c,
} from "./index-C0vapaIV.js";
import {
	_ as ve,
	a as w,
	b as xe,
	c as k,
	d as be,
	e as ge,
} from "./ListRows.vue_vue_type_script_setup_true_lang-Bq9WT10U.js";
import { f as ye, g as _e } from "./crmContactUtils-5zuZBmVC.js";
const we = { class: "crm-card overflow-hidden flex flex-col" },
	ke = {
		class: "p-4 sm:p-5 border-b border-outline-gray-1 flex flex-col sm:flex-row items-center justify-between gap-4",
	},
	he = { class: "flex items-center gap-3 flex-wrap w-full sm:w-auto" },
	Ce = { class: "flex items-center gap-2" },
	$e = { key: 0, class: "flex items-center gap-2" },
	Ae = { class: "flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap" },
	De = { class: "overflow-x-auto" },
	Le = { class: "min-w-[1180px]" },
	Ve = { class: "space-y-1" },
	ze = { key: 0, class: "grid grid-cols-2 gap-1" },
	Ne = { class: "flex justify-end items-center h-7" },
	Se = { key: 1, class: "text-ink-gray-4 text-xs select-none" },
	Te = { key: 0, class: "py-12 text-center" },
	Fe = { class: "flex flex-col items-center justify-center gap-2" },
	Ue = { class: "flex items-start gap-2.5 min-w-0" },
	Ie = { class: "min-w-0" },
	Pe = {
		class: "text-[13px] font-bold text-ink-gray-9 hover:text-[#032e92] transition-colors truncate",
	},
	Re = { class: "flex items-center gap-1.5 mt-0.5 flex-wrap" },
	je = { class: "text-[11px] text-ink-gray-5 font-medium" },
	Me = { key: 1, class: "text-[11px] text-ink-gray-5" },
	Oe = { key: 0, class: "text-xs text-ink-gray-6 italic mt-1 line-clamp-1" },
	Be = { class: "min-w-0" },
	Ee = { class: "font-semibold text-ink-gray-9" },
	Ge = { class: "text-xs text-ink-gray-6 truncate" },
	qe = { class: "truncate" },
	Ye = { class: "flex items-center justify-end gap-1" },
	Qe = {
		class: "p-3 sm:px-6 sm:py-3.5 border-t border-outline-gray-1 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ink-gray-6 bg-surface-gray-1/50",
	},
	Je = { class: "flex items-center gap-3 flex-wrap" },
	We = { class: "text-ink-gray-9" },
	Ke = { class: "text-ink-gray-9" },
	He = { class: "text-ink-gray-9" },
	Xe = { class: "flex items-center gap-2 ml-2 border-l border-outline-gray-1 pl-3" },
	Ze = { class: "w-20" },
	et = { key: 0, class: "flex items-center gap-1" },
	tt = { key: 0, class: "px-2 py-1 text-ink-gray-5 select-none" },
	ot = {
		__name: "LeadsPage",
		setup(st) {
			const y = ce(),
				{ state: g, openNewLeadModal: Y, handleLeadDeleted: Q } = de(),
				R = [
					"minmax(200px, 1.8fr)",
					"minmax(160px, 1.4fr)",
					"minmax(150px, 1.2fr)",
					"125px",
					"125px",
					"130px",
					"160px",
					"110px",
				],
				J = ["New", "Interested", "Nurturing", "Converted", "Not Interested", "Junk"],
				a = oe({
					lead: "",
					contact: "",
					product: "All",
					source: "All",
					touchpoints: "All",
					status: g.statusFilter || "All",
					createdPreset: "all",
					createdFrom: "",
					createdTo: "",
				}),
				u = q(1),
				L = q(15),
				W = [
					{ label: "All", value: "All" },
					{ label: "With Touchpoints", value: "with" },
					{ label: "Without Touchpoints", value: "without" },
				],
				K = [
					{ label: "All Time", value: "all" },
					{ label: "Today", value: "today" },
					{ label: "Yesterday", value: "yesterday" },
					{ label: "Last 7 Days", value: "last_7_days" },
					{ label: "Last 30 Days", value: "last_30_days" },
					{ label: "This Month", value: "this_month" },
					{ label: "Custom Range...", value: "custom" },
				],
				H = b(() => {
					const s = new Set();
					return (
						g.leads.forEach((e) => {
							e.product_interest?.trim() && s.add(e.product_interest.trim());
						}),
						[
							{ label: "All Goals / Products", value: "All" },
							...Array.from(s)
								.sort()
								.map((e) => ({ label: e, value: e })),
						]
					);
				}),
				X = b(() => {
					const s = new Set();
					return (
						g.leads.forEach((e) => {
							e.source?.trim() && s.add(e.source.trim());
						}),
						[
							{ label: "All Sources", value: "All" },
							...Array.from(s)
								.sort()
								.map((e) => ({ label: e, value: e })),
						]
					);
				}),
				Z = b(() => {
					const s = new Set(J);
					return (
						g.leads.forEach((e) => {
							e.status?.trim() && s.add(e.status.trim());
						}),
						[
							{ label: "All Statuses", value: "All" },
							...Array.from(s).map((e) => ({ label: e, value: e })),
						]
					);
				}),
				V = b(() => {
					let s = 0;
					return (
						a.lead.trim() && s++,
						a.contact.trim() && s++,
						a.product !== "All" && s++,
						a.source !== "All" && s++,
						a.touchpoints !== "All" && s++,
						a.status !== "All" && s++,
						a.createdPreset !== "all" && s++,
						s
					);
				});
			function ee(s, e, t, d) {
				if (!e || e === "all") return !0;
				if (!s) return !1;
				const m = new Date(s);
				if (isNaN(m.getTime())) return !0;
				const h = new Date(),
					z = (i) => new Date(i.getFullYear(), i.getMonth(), i.getDate(), 0, 0, 0, 0),
					I = (i) =>
						new Date(i.getFullYear(), i.getMonth(), i.getDate(), 23, 59, 59, 999),
					S = I(h);
				if (e === "today") return m >= z(h) && m <= S;
				if (e === "yesterday") {
					const i = new Date(h);
					return i.setDate(i.getDate() - 1), m >= z(i) && m <= I(i);
				}
				if (e === "last_7_days") {
					const i = new Date(h);
					return i.setDate(i.getDate() - 7), m >= z(i) && m <= S;
				}
				if (e === "last_30_days") {
					const i = new Date(h);
					return i.setDate(i.getDate() - 30), m >= z(i) && m <= S;
				}
				if (e === "this_month")
					return m >= new Date(h.getFullYear(), h.getMonth(), 1, 0, 0, 0, 0) && m <= S;
				if (e === "custom") {
					if (t) {
						const i = z(new Date(t));
						if (!isNaN(i.getTime()) && m < i) return !1;
					}
					if (d) {
						const i = I(new Date(d));
						if (!isNaN(i.getTime()) && m > i) return !1;
					}
					return !0;
				}
				return !0;
			}
			const j = b(() =>
					g.leads.filter((s) => {
						if (a.lead.trim()) {
							const e = a.lead.trim().toLowerCase(),
								t = s.lead_name && s.lead_name.toLowerCase().includes(e),
								d = s.name && s.name.toLowerCase().includes(e);
							if (!t && !d) return !1;
						}
						if (a.contact.trim()) {
							const e = a.contact.trim().toLowerCase(),
								t = s.mobile_no && s.mobile_no.toLowerCase().includes(e),
								d = s.email && s.email.toLowerCase().includes(e);
							if (!t && !d) return !1;
						}
						if (a.product !== "All") {
							if (s.product_interest) {
								if (s.product_interest.toLowerCase() !== a.product.toLowerCase())
									return !1;
							} else if (a.product !== "General") return !1;
						}
						if (
							(a.source !== "All" &&
								(!s.source ||
									s.source.toLowerCase() !== a.source.toLowerCase())) ||
							(a.touchpoints === "with" && Number(s.interaction_count || 0) <= 0) ||
							(a.touchpoints === "without" &&
								Number(s.interaction_count || 0) > 0) ||
							(a.status !== "All" && s.status !== a.status) ||
							(a.createdPreset !== "all" &&
								!ee(s.creation, a.createdPreset, a.createdFrom, a.createdTo))
						)
							return !1;
						if (g.searchQuery.trim()) {
							const e = g.searchQuery.trim().toLowerCase();
							if (
								!(
									(s.lead_name && s.lead_name.toLowerCase().includes(e)) ||
									(s.mobile_no && s.mobile_no.toLowerCase().includes(e)) ||
									(s.email && s.email.toLowerCase().includes(e)) ||
									(s.product_interest &&
										s.product_interest.toLowerCase().includes(e)) ||
									(s.name && s.name.toLowerCase().includes(e))
								)
							)
								return !1;
						}
						return !0;
					})
				),
				_ = b(() => j.value.length),
				N = b(() => Math.max(1, Math.ceil(_.value / Number(L.value)))),
				T = b(() => (u.value - 1) * Number(L.value)),
				M = b(() => Math.min(T.value + Number(L.value), _.value)),
				te = b(() => j.value.slice(T.value, M.value)),
				se = b(() => {
					const s = N.value,
						e = u.value;
					return s <= 5
						? Array.from({ length: s }, (t, d) => d + 1)
						: e <= 3
						? [1, 2, 3, 4, "...", s]
						: e >= s - 2
						? [1, "...", s - 3, s - 2, s - 1, s]
						: [1, "...", e - 1, e, e + 1, "...", s];
				});
			function le(s) {
				(g.statusFilter = s), (u.value = 1);
			}
			function F() {
				(a.lead = ""),
					(a.contact = ""),
					(a.product = "All"),
					(a.source = "All"),
					(a.touchpoints = "All"),
					(a.status = "All"),
					(a.createdPreset = "all"),
					(a.createdFrom = ""),
					(a.createdTo = ""),
					(g.statusFilter = "All"),
					(g.searchQuery = ""),
					(u.value = 1);
			}
			function U(s) {
				return _e(s.last_contacted_on, s.days_since_contact, s.is_contact_overdue);
			}
			function O(s) {
				return s ? String(s).replace(/\D/g, "") : "";
			}
			function ae(s) {
				return (
					{
						New: "blue",
						Interested: "amber",
						Nurturing: "violet",
						Converted: "green",
						"Not Interested": "gray",
						Junk: "red",
					}[s] || "gray"
				);
			}
			function ne(s) {
				me.danger({
					title: "Delete Lead?",
					message: `Are you sure you want to delete ${s.lead_name} (${s.name})? This will permanently remove the lead and all its touchpoint history.`,
					confirmLabel: "Delete Lead",
					onConfirm: async () => {
						await fe.deleteLead(s.name),
							Q(s.name),
							pe.success(`Lead ${s.lead_name} deleted`);
					},
				});
			}
			return (s, e) => (
				c(),
				p("div", we, [
					o("div", ke, [
						o("div", he, [
							o("div", Ce, [
								e[21] ||
									(e[21] = o(
										"span",
										{ class: "text-xs font-bold text-ink-gray-9 uppercase" },
										"All Leads",
										-1
									)),
								n(
									l(C),
									{
										label: `${_.value} ${_.value === 1 ? "lead" : "leads"}`,
										theme: "blue",
										variant: "subtle",
										size: "sm",
									},
									null,
									8,
									["label"]
								),
							]),
							V.value > 0
								? (c(),
								  p("div", $e, [
										n(
											l(C),
											{
												label: `${V.value} ${
													V.value === 1 ? "filter" : "filters"
												} active`,
												theme: "amber",
												variant: "subtle",
												size: "sm",
											},
											{
												prefix: r(() => [
													...(e[22] ||
														(e[22] = [
															o(
																"span",
																{
																	class: "lucide-filter size-3",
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
										),
										n(l(v), {
											variant: "ghost",
											theme: "red",
											size: "xs",
											"icon-left": "lucide-rotate-ccw",
											label: "Reset All",
											onClick: F,
										}),
								  ]))
								: $("", !0),
						]),
						o("div", Ae, [
							n(l(v), {
								variant: "outline",
								theme: "blue",
								size: "sm",
								"icon-left": "lucide-columns-3",
								label: "Open Lead Pipeline (Kanban)",
								onClick: e[0] || (e[0] = (t) => l(y).push("/pipeline")),
							}),
							n(l(v), {
								variant: "solid",
								theme: "blue",
								size: "sm",
								"icon-left": "lucide-plus",
								label: "Add Lead",
								onClick: e[1] || (e[1] = (t) => l(Y)("New")),
							}),
						]),
					]),
					o("div", De, [
						o("div", Le, [
							n(
								l(ge),
								{ columns: R, divider: "full", class: "list-row-px-5" },
								{
									default: r(() => [
										n(
											l(ve),
											{
												class: "bg-surface-gray-1 text-xs font-bold text-ink-gray-6 uppercase py-2.5",
											},
											{
												default: r(() => [
													n(l(w), null, {
														default: r(() => [
															...(e[23] ||
																(e[23] = [f("Lead", -1)])),
														]),
														_: 1,
													}),
													n(l(w), null, {
														default: r(() => [
															...(e[24] ||
																(e[24] = [f("Contact", -1)])),
														]),
														_: 1,
													}),
													n(l(w), null, {
														default: r(() => [
															...(e[25] ||
																(e[25] = [
																	f("Goal / Product", -1),
																])),
														]),
														_: 1,
													}),
													n(l(w), null, {
														default: r(() => [
															...(e[26] ||
																(e[26] = [f("Source", -1)])),
														]),
														_: 1,
													}),
													n(
														l(w),
														{ class: "justify-center" },
														{
															default: r(() => [
																...(e[27] ||
																	(e[27] = [
																		f("Touchpoints", -1),
																	])),
															]),
															_: 1,
														}
													),
													n(l(w), null, {
														default: r(() => [
															...(e[28] ||
																(e[28] = [f("Status", -1)])),
														]),
														_: 1,
													}),
													n(l(w), null, {
														default: r(() => [
															...(e[29] ||
																(e[29] = [f("Created", -1)])),
														]),
														_: 1,
													}),
													n(
														l(w),
														{ class: "justify-end" },
														{
															default: r(() => [
																...(e[30] ||
																	(e[30] = [f("Actions", -1)])),
															]),
															_: 1,
														}
													),
												]),
												_: 1,
											}
										),
										o(
											"div",
											{
												class: "grid items-start gap-2 py-2 px-5 bg-surface-gray-1/60 border-b border-outline-gray-1 text-xs",
												style: ie({ gridTemplateColumns: R.join(" ") }),
											},
											[
												n(
													l(B),
													{
														modelValue: a.lead,
														"onUpdate:modelValue": [
															e[2] || (e[2] = (t) => (a.lead = t)),
															e[3] || (e[3] = (t) => (u.value = 1)),
														],
														type: "search",
														size: "sm",
														variant: "outline",
														placeholder: "Search name/ID...",
													},
													null,
													8,
													["modelValue"]
												),
												n(
													l(B),
													{
														modelValue: a.contact,
														"onUpdate:modelValue": [
															e[4] ||
																(e[4] = (t) => (a.contact = t)),
															e[5] || (e[5] = (t) => (u.value = 1)),
														],
														type: "search",
														size: "sm",
														variant: "outline",
														placeholder: "Mobile / email...",
													},
													null,
													8,
													["modelValue"]
												),
												n(
													l(A),
													{
														modelValue: a.product,
														"onUpdate:modelValue": [
															e[6] ||
																(e[6] = (t) => (a.product = t)),
															e[7] || (e[7] = (t) => (u.value = 1)),
														],
														options: H.value,
														variant: "outline",
														size: "sm",
													},
													null,
													8,
													["modelValue", "options"]
												),
												n(
													l(A),
													{
														modelValue: a.source,
														"onUpdate:modelValue": [
															e[8] || (e[8] = (t) => (a.source = t)),
															e[9] || (e[9] = (t) => (u.value = 1)),
														],
														options: X.value,
														variant: "outline",
														size: "sm",
													},
													null,
													8,
													["modelValue", "options"]
												),
												n(
													l(A),
													{
														modelValue: a.touchpoints,
														"onUpdate:modelValue": [
															e[10] ||
																(e[10] = (t) =>
																	(a.touchpoints = t)),
															e[11] ||
																(e[11] = (t) => (u.value = 1)),
														],
														options: W,
														variant: "outline",
														size: "sm",
													},
													null,
													8,
													["modelValue"]
												),
												n(
													l(A),
													{
														modelValue: a.status,
														"onUpdate:modelValue": [
															e[12] ||
																(e[12] = (t) => (a.status = t)),
															le,
														],
														options: Z.value,
														variant: "outline",
														size: "sm",
													},
													null,
													8,
													["modelValue", "options"]
												),
												o("div", Ve, [
													n(
														l(A),
														{
															modelValue: a.createdPreset,
															"onUpdate:modelValue": [
																e[13] ||
																	(e[13] = (t) =>
																		(a.createdPreset = t)),
																e[14] ||
																	(e[14] = (t) => (u.value = 1)),
															],
															options: K,
															variant: "outline",
															size: "sm",
														},
														null,
														8,
														["modelValue"]
													),
													a.createdPreset === "custom"
														? (c(),
														  p("div", ze, [
																n(
																	l(E),
																	{
																		modelValue: a.createdFrom,
																		"onUpdate:modelValue":
																			e[15] ||
																			(e[15] = (t) =>
																				(a.createdFrom =
																					t)),
																		size: "xs",
																		variant: "outline",
																		placeholder: "From",
																	},
																	null,
																	8,
																	["modelValue"]
																),
																n(
																	l(E),
																	{
																		modelValue: a.createdTo,
																		"onUpdate:modelValue":
																			e[16] ||
																			(e[16] = (t) =>
																				(a.createdTo = t)),
																		size: "xs",
																		variant: "outline",
																		placeholder: "To",
																	},
																	null,
																	8,
																	["modelValue"]
																),
														  ]))
														: $("", !0),
												]),
												o("div", Ne, [
													V.value > 0
														? (c(),
														  D(l(v), {
																key: 0,
																variant: "subtle",
																theme: "red",
																size: "xs",
																"icon-left": "lucide-rotate-ccw",
																label: "Reset",
																onClick: F,
														  }))
														: (c(), p("span", Se, "—")),
												]),
											],
											4
										),
										_.value === 0
											? (c(),
											  p("div", Te, [
													o("div", Fe, [
														e[31] ||
															(e[31] = o(
																"div",
																{
																	class: "w-10 h-10 rounded-full bg-surface-gray-2 flex items-center justify-center text-ink-gray-6",
																},
																[
																	o("span", {
																		class: "lucide-filter size-4",
																		"aria-hidden": "true",
																	}),
																],
																-1
															)),
														e[32] ||
															(e[32] = o(
																"p",
																{
																	class: "text-sm font-semibold text-ink-gray-9",
																},
																"No leads match the selected filters",
																-1
															)),
														e[33] ||
															(e[33] = o(
																"p",
																{
																	class: "text-xs text-ink-gray-6",
																},
																"Try adjusting your search criteria or resetting filters",
																-1
															)),
														V.value > 0
															? (c(),
															  D(l(v), {
																	key: 0,
																	variant: "solid",
																	theme: "blue",
																	size: "sm",
																	"icon-left":
																		"lucide-rotate-ccw",
																	label: "Reset All Filters",
																	class: "mt-2",
																	onClick: F,
															  }))
															: $("", !0),
													]),
											  ]))
											: (c(),
											  D(
													l(be),
													{ key: 1, items: te.value, "row-key": "name" },
													{
														default: r(({ item: t }) => [
															n(
																l(xe),
																{
																	value: t.name,
																	class: "py-3 text-xs hover:bg-surface-blue-1/40 transition-colors",
																},
																{
																	default: r(() => [
																		n(
																			l(k),
																			{
																				class: "cursor-pointer",
																				onClick: (d) =>
																					l(y).push(
																						`/leads/${encodeURIComponent(
																							t.name
																						)}`
																					),
																			},
																			{
																				default: r(() => [
																					o("div", Ue, [
																						n(
																							l(re),
																							{
																								label:
																									t.lead_name ||
																									t.name,
																								size: "md",
																								shape: "circle",
																								theme: "blue",
																								class: "mt-0.5 shrink-0",
																							},
																							null,
																							8,
																							[
																								"label",
																							]
																						),
																						o(
																							"div",
																							Ie,
																							[
																								o(
																									"div",
																									Pe,
																									x(
																										t.lead_name
																									),
																									1
																								),
																								o(
																									"div",
																									Re,
																									[
																										o(
																											"span",
																											je,
																											x(
																												t.name
																											),
																											1
																										),
																										U(
																											t
																										)
																											.isOverdue
																											? (c(),
																											  D(
																													l(
																														C
																													),
																													{
																														key: 0,
																														label: U(
																															t
																														)
																															.label,
																														theme: "amber",
																														variant:
																															"subtle",
																														size: "sm",
																													},
																													{
																														prefix: r(
																															() => [
																																...(e[34] ||
																																	(e[34] =
																																		[
																																			o(
																																				"span",
																																				{
																																					class: "lucide-alert-triangle size-3",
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
																													[
																														"label",
																													]
																											  ))
																											: (c(),
																											  p(
																													"span",
																													Me,
																													"· " +
																														x(
																															U(
																																t
																															)
																																.label
																														),
																													1
																											  )),
																									]
																								),
																								t.latest_remark
																									? (c(),
																									  p(
																											"p",
																											Oe,
																											[
																												e[35] ||
																													(e[35] =
																														o(
																															"span",
																															{
																																class: "font-semibold not-italic text-ink-gray-9",
																															},
																															"Remark: ",
																															-1
																														)),
																												f(
																													x(
																														t.latest_remark
																													),
																													1
																												),
																											]
																									  ))
																									: $(
																											"",
																											!0
																									  ),
																							]
																						),
																					]),
																				]),
																				_: 2,
																			},
																			1032,
																			["onClick"]
																		),
																		n(
																			l(k),
																			{
																				class: "cursor-pointer",
																				onClick: (d) =>
																					l(y).push(
																						`/leads/${encodeURIComponent(
																							t.name
																						)}`
																					),
																			},
																			{
																				default: r(() => [
																					o("div", Be, [
																						o(
																							"div",
																							Ee,
																							x(
																								t.mobile_no ||
																									"—"
																							),
																							1
																						),
																						o(
																							"div",
																							Ge,
																							x(
																								t.email ||
																									""
																							),
																							1
																						),
																					]),
																				]),
																				_: 2,
																			},
																			1032,
																			["onClick"]
																		),
																		n(
																			l(k),
																			{
																				class: "cursor-pointer",
																				onClick: (d) =>
																					l(y).push(
																						`/leads/${encodeURIComponent(
																							t.name
																						)}`
																					),
																			},
																			{
																				default: r(() => [
																					n(
																						l(C),
																						{
																							label:
																								t.product_interest ||
																								"General",
																							theme: "blue",
																							variant:
																								"subtle",
																							size: "sm",
																						},
																						null,
																						8,
																						["label"]
																					),
																				]),
																				_: 2,
																			},
																			1032,
																			["onClick"]
																		),
																		n(
																			l(k),
																			{
																				class: "cursor-pointer text-ink-gray-6 font-medium",
																				onClick: (d) =>
																					l(y).push(
																						`/leads/${encodeURIComponent(
																							t.name
																						)}`
																					),
																			},
																			{
																				default: r(() => [
																					o(
																						"span",
																						qe,
																						x(
																							t.source ||
																								"—"
																						),
																						1
																					),
																				]),
																				_: 2,
																			},
																			1032,
																			["onClick"]
																		),
																		n(
																			l(k),
																			{
																				class: "justify-center cursor-pointer",
																				onClick: (d) =>
																					l(y).push(
																						`/leads/${encodeURIComponent(
																							t.name
																						)}`
																					),
																			},
																			{
																				default: r(() => [
																					n(
																						l(C),
																						{
																							label: String(
																								t.interaction_count ||
																									0
																							),
																							theme: "gray",
																							variant:
																								"subtle",
																							size: "sm",
																						},
																						{
																							prefix: r(
																								() => [
																									...(e[36] ||
																										(e[36] =
																											[
																												o(
																													"span",
																													{
																														class: "lucide-message-square size-3 text-ink-blue-6",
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
																					),
																				]),
																				_: 2,
																			},
																			1032,
																			["onClick"]
																		),
																		n(
																			l(k),
																			{
																				class: "cursor-pointer",
																				onClick: (d) =>
																					l(y).push(
																						`/leads/${encodeURIComponent(
																							t.name
																						)}`
																					),
																			},
																			{
																				default: r(() => [
																					n(
																						l(C),
																						{
																							label:
																								t.status ||
																								"New",
																							theme: ae(
																								t.status
																							),
																							variant:
																								"subtle",
																							size: "md",
																						},
																						null,
																						8,
																						[
																							"label",
																							"theme",
																						]
																					),
																				]),
																				_: 2,
																			},
																			1032,
																			["onClick"]
																		),
																		n(
																			l(k),
																			{
																				class: "cursor-pointer text-ink-gray-6 text-xs",
																				onClick: (d) =>
																					l(y).push(
																						`/leads/${encodeURIComponent(
																							t.name
																						)}`
																					),
																			},
																			{
																				default: r(() => [
																					f(
																						x(
																							l(ye)(
																								t.creation
																							)
																						),
																						1
																					),
																				]),
																				_: 2,
																			},
																			1032,
																			["onClick"]
																		),
																		n(
																			l(k),
																			{
																				class: "justify-end",
																			},
																			{
																				default: r(() => [
																					o("div", Ye, [
																						O(
																							t.mobile_no
																						)
																							? (c(),
																							  D(
																									l(
																										P
																									),
																									{
																										key: 0,
																										text: "Call Lead",
																									},
																									{
																										default:
																											r(
																												() => [
																													n(
																														l(
																															v
																														),
																														{
																															href: `tel:${O(
																																t.mobile_no
																															)}`,
																															variant:
																																"subtle",
																															theme: "gray",
																															size: "xs",
																															icon: "lucide-phone",
																															"aria-label":
																																"Call Lead",
																														},
																														null,
																														8,
																														[
																															"href",
																														]
																													),
																												]
																											),
																										_: 2,
																									},
																									1024
																							  ))
																							: $(
																									"",
																									!0
																							  ),
																						n(
																							l(P),
																							{
																								text: "View Details",
																							},
																							{
																								default:
																									r(
																										() => [
																											n(
																												l(
																													v
																												),
																												{
																													variant:
																														"subtle",
																													theme: "blue",
																													size: "xs",
																													icon: "lucide-eye",
																													"aria-label":
																														"View Details",
																													onClick:
																														(
																															d
																														) =>
																															l(
																																y
																															).push(
																																`/leads/${encodeURIComponent(
																																	t.name
																																)}`
																															),
																												},
																												null,
																												8,
																												[
																													"onClick",
																												]
																											),
																										]
																									),
																								_: 2,
																							},
																							1024
																						),
																						n(
																							l(P),
																							{
																								text: "Delete Lead",
																							},
																							{
																								default:
																									r(
																										() => [
																											n(
																												l(
																													v
																												),
																												{
																													variant:
																														"subtle",
																													theme: "red",
																													size: "xs",
																													icon: "lucide-trash-2",
																													"aria-label":
																														"Delete Lead",
																													onClick:
																														(
																															d
																														) =>
																															ne(
																																t
																															),
																												},
																												null,
																												8,
																												[
																													"onClick",
																												]
																											),
																										]
																									),
																								_: 2,
																							},
																							1024
																						),
																					]),
																				]),
																				_: 2,
																			},
																			1024
																		),
																	]),
																	_: 2,
																},
																1032,
																["value"]
															),
														]),
														_: 1,
													},
													8,
													["items"]
											  )),
									]),
									_: 1,
								}
							),
						]),
					]),
					o("div", Qe, [
						o("div", Je, [
							o("span", null, [
								e[37] || (e[37] = f(" Showing ", -1)),
								o("strong", We, x(_.value === 0 ? 0 : T.value + 1), 1),
								e[38] || (e[38] = f(" to ", -1)),
								o("strong", Ke, x(M.value), 1),
								e[39] || (e[39] = f(" of ", -1)),
								o("strong", He, x(_.value), 1),
								e[40] || (e[40] = f(" leads ", -1)),
							]),
							o("div", Xe, [
								e[41] ||
									(e[41] = o(
										"span",
										{ class: "text-ink-gray-6 text-xs whitespace-nowrap" },
										"Rows per page:",
										-1
									)),
								o("div", Ze, [
									n(
										l(A),
										{
											modelValue: L.value,
											"onUpdate:modelValue": [
												e[17] || (e[17] = (t) => (L.value = t)),
												e[18] || (e[18] = (t) => (u.value = 1)),
											],
											options: [10, 15, 25, 50].map((t) => ({
												label: String(t),
												value: t,
											})),
											variant: "outline",
											size: "xs",
										},
										null,
										8,
										["modelValue", "options"]
									),
								]),
							]),
						]),
						N.value > 1
							? (c(),
							  p("div", et, [
									n(
										l(v),
										{
											variant: "outline",
											theme: "gray",
											size: "xs",
											"icon-left": "lucide-chevron-left",
											label: "Prev",
											disabled: u.value === 1,
											onClick:
												e[19] ||
												(e[19] = (t) =>
													(u.value = Math.max(1, u.value - 1))),
										},
										null,
										8,
										["disabled"]
									),
									(c(!0),
									p(
										G,
										null,
										ue(
											se.value,
											(t, d) => (
												c(),
												p(
													G,
													{ key: `${t}-${d}` },
													[
														t === "..."
															? (c(), p("span", tt, "..."))
															: (c(),
															  D(
																	l(v),
																	{
																		key: 1,
																		variant:
																			u.value === t
																				? "solid"
																				: "outline",
																		theme:
																			u.value === t
																				? "blue"
																				: "gray",
																		size: "xs",
																		label: String(t),
																		onClick: (m) =>
																			(u.value = t),
																	},
																	null,
																	8,
																	[
																		"variant",
																		"theme",
																		"label",
																		"onClick",
																	]
															  )),
													],
													64
												)
											)
										),
										128
									)),
									n(
										l(v),
										{
											variant: "outline",
											theme: "gray",
											size: "xs",
											"icon-right": "lucide-chevron-right",
											label: "Next",
											disabled: u.value === N.value || _.value === 0,
											onClick:
												e[20] ||
												(e[20] = (t) =>
													(u.value = Math.min(N.value, u.value + 1))),
										},
										null,
										8,
										["disabled"]
									),
							  ]))
							: $("", !0),
					]),
				])
			);
		},
	};
export { ot as default };
