import {
	l as ne,
	c as g,
	a as o,
	b as n,
	u as s,
	f as A,
	w as i,
	_ as v,
	e as h,
	m as f,
	p as oe,
	q as E,
	C as V,
	s as G,
	k as z,
	t as _,
	v as P,
	F as B,
	r as re,
	h as ie,
	g as p,
	i as ue,
	x as q,
	y as de,
	z as ce,
	A as me,
	o as c,
} from "./index-CCWvChXv.js";
import {
	_ as fe,
	a as C,
	b as ve,
	c as k,
	d as pe,
	e as xe,
} from "./ListRows.vue_vue_type_script_setup_true_lang-BQIm7egd.js";
import { m as ge, a as be, f as ye, g as _e } from "./crmContactUtils-BvJvsaDs.js";
const we = { class: "crm-card overflow-hidden flex flex-col" },
	Ce = {
		class: "p-4 sm:p-5 border-b border-outline-gray-1 flex flex-col sm:flex-row items-center justify-between gap-4",
	},
	ke = { class: "flex items-center gap-3 flex-wrap w-full sm:w-auto" },
	he = { class: "flex items-center gap-2" },
	$e = { key: 0, class: "flex items-center gap-2" },
	De = { class: "flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap" },
	Le = { class: "overflow-x-auto" },
	Ae = { class: "min-w-[1000px]" },
	Ve = { class: "space-y-1" },
	ze = { key: 0, class: "grid grid-cols-2 gap-1" },
	Ne = { class: "flex justify-end items-center h-7" },
	Se = { key: 1, class: "text-ink-gray-4 text-xs select-none" },
	Fe = { key: 0, class: "py-12 text-center" },
	Te = { class: "flex flex-col items-center justify-center gap-2" },
	Ie = { class: "min-w-0" },
	Pe = {
		class: "text-[13px] font-bold text-ink-gray-9 hover:text-[#032e92] transition-colors truncate",
	},
	Ue = { key: 0, class: "flex items-center gap-1.5 mt-0.5 flex-wrap" },
	Me = { class: "min-w-0" },
	Re = { class: "font-semibold text-ink-gray-9" },
	je = { class: "text-xs text-ink-gray-6 truncate" },
	Oe = { class: "truncate" },
	Ee = { class: "flex items-center justify-end gap-1" },
	Ge = {
		class: "p-3 sm:px-6 sm:py-3.5 border-t border-outline-gray-1 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ink-gray-6 bg-surface-gray-1/50",
	},
	Be = { class: "flex items-center gap-3 flex-wrap" },
	qe = { class: "text-ink-gray-9" },
	Ye = { class: "text-ink-gray-9" },
	Qe = { class: "text-ink-gray-9" },
	Je = { class: "flex items-center gap-2 ml-2 border-l border-outline-gray-1 pl-3" },
	Ke = { class: "w-20" },
	He = { key: 0, class: "flex items-center gap-1" },
	We = { key: 0, class: "px-2 py-1 text-ink-gray-5 select-none" },
	lt = {
		__name: "LeadsPage",
		setup(Xe) {
			const b = ue(),
				{ state: x, openNewLeadModal: Y, handleLeadDeleted: Q } = ie(),
				U = [
					"minmax(155px, 1fr)",
					"minmax(145px, 1fr)",
					"minmax(155px, 1fr)",
					"minmax(125px, 1fr)",
					"minmax(115px, 1fr)",
					"minmax(115px, 1fr)",
					"104px",
				],
				J = ["New", "Interested", "Nurturing", "Converted", "Not Interested", "Junk"],
				a = ne({
					lead: "",
					contact: "",
					product: "All",
					source: "All",
					status: x.statusFilter || "All",
					createdPreset: "all",
					createdFrom: "",
					createdTo: "",
				}),
				u = q(1),
				$ = q(15),
				K = [
					{ label: "All Time", value: "all" },
					{ label: "Today", value: "today" },
					{ label: "Yesterday", value: "yesterday" },
					{ label: "Last 7 Days", value: "last_7_days" },
					{ label: "Last 30 Days", value: "last_30_days" },
					{ label: "This Month", value: "this_month" },
					{ label: "Custom Range...", value: "custom" },
				],
				H = p(() => {
					const t = new Set();
					return (
						x.leads.forEach((e) => {
							e.product_interest?.trim() && t.add(e.product_interest.trim());
						}),
						[
							{ label: "All Goals / Products", value: "All" },
							...Array.from(t)
								.sort()
								.map((e) => ({ label: e, value: e })),
						]
					);
				}),
				W = p(() => {
					const t = new Set();
					return (
						x.leads.forEach((e) => {
							e.source?.trim() && t.add(e.source.trim());
						}),
						[
							{ label: "All Sources", value: "All" },
							...Array.from(t)
								.sort()
								.map((e) => ({ label: e, value: e })),
						]
					);
				}),
				X = p(() => {
					const t = new Set(J);
					return (
						x.leads.forEach((e) => {
							e.status?.trim() && t.add(e.status.trim());
						}),
						[
							{ label: "All Statuses", value: "All" },
							...Array.from(t).map((e) => ({ label: e, value: e })),
						]
					);
				}),
				D = p(() => {
					let t = 0;
					return (
						a.lead.trim() && t++,
						a.contact.trim() && t++,
						a.product !== "All" && t++,
						a.source !== "All" && t++,
						a.status !== "All" && t++,
						a.createdPreset !== "all" && t++,
						t
					);
				});
			function Z(t, e, l, d) {
				if (!e || e === "all") return !0;
				if (!t) return !1;
				const m = new Date(t);
				if (isNaN(m.getTime())) return !0;
				const w = new Date(),
					L = (r) => new Date(r.getFullYear(), r.getMonth(), r.getDate(), 0, 0, 0, 0),
					I = (r) =>
						new Date(r.getFullYear(), r.getMonth(), r.getDate(), 23, 59, 59, 999),
					S = I(w);
				if (e === "today") return m >= L(w) && m <= S;
				if (e === "yesterday") {
					const r = new Date(w);
					return r.setDate(r.getDate() - 1), m >= L(r) && m <= I(r);
				}
				if (e === "last_7_days") {
					const r = new Date(w);
					return r.setDate(r.getDate() - 7), m >= L(r) && m <= S;
				}
				if (e === "last_30_days") {
					const r = new Date(w);
					return r.setDate(r.getDate() - 30), m >= L(r) && m <= S;
				}
				if (e === "this_month")
					return m >= new Date(w.getFullYear(), w.getMonth(), 1, 0, 0, 0, 0) && m <= S;
				if (e === "custom") {
					if (l) {
						const r = L(new Date(l));
						if (!isNaN(r.getTime()) && m < r) return !1;
					}
					if (d) {
						const r = I(new Date(d));
						if (!isNaN(r.getTime()) && m > r) return !1;
					}
					return !0;
				}
				return !0;
			}
			const M = p(() =>
					x.leads.filter((t) => {
						if (a.lead.trim()) {
							const e = a.lead.trim().toLowerCase(),
								l = t.lead_name && t.lead_name.toLowerCase().includes(e),
								d = t.name && t.name.toLowerCase().includes(e);
							if (!l && !d) return !1;
						}
						if (a.contact.trim()) {
							const e = a.contact.trim().toLowerCase(),
								l = t.mobile_no && t.mobile_no.toLowerCase().includes(e),
								d = t.email && t.email.toLowerCase().includes(e);
							if (!l && !d) return !1;
						}
						if (a.product !== "All") {
							if (t.product_interest) {
								if (t.product_interest.toLowerCase() !== a.product.toLowerCase())
									return !1;
							} else if (a.product !== "General") return !1;
						}
						if (
							(a.source !== "All" &&
								(!t.source ||
									t.source.toLowerCase() !== a.source.toLowerCase())) ||
							(a.status !== "All" && t.status !== a.status) ||
							(a.createdPreset !== "all" &&
								!Z(t.creation, a.createdPreset, a.createdFrom, a.createdTo))
						)
							return !1;
						if (x.searchQuery.trim()) {
							const e = x.searchQuery.trim().toLowerCase();
							if (
								!(
									(t.lead_name && t.lead_name.toLowerCase().includes(e)) ||
									(t.mobile_no && t.mobile_no.toLowerCase().includes(e)) ||
									(t.email && t.email.toLowerCase().includes(e)) ||
									(t.product_interest &&
										t.product_interest.toLowerCase().includes(e)) ||
									(t.name && t.name.toLowerCase().includes(e))
								)
							)
								return !1;
						}
						return !0;
					})
				),
				y = p(() => M.value.length),
				N = p(() => Math.max(1, Math.ceil(y.value / Number($.value)))),
				F = p(() => (u.value - 1) * Number($.value)),
				R = p(() => Math.min(F.value + Number($.value), y.value)),
				ee = p(() => M.value.slice(F.value, R.value)),
				te = p(() => {
					const t = N.value,
						e = u.value;
					return t <= 5
						? Array.from({ length: t }, (l, d) => d + 1)
						: e <= 3
						? [1, 2, 3, 4, "...", t]
						: e >= t - 2
						? [1, "...", t - 3, t - 2, t - 1, t]
						: [1, "...", e - 1, e, e + 1, "...", t];
				});
			function le(t) {
				(x.statusFilter = t), (u.value = 1);
			}
			function T() {
				(a.lead = ""),
					(a.contact = ""),
					(a.product = "All"),
					(a.source = "All"),
					(a.status = "All"),
					(a.createdPreset = "all"),
					(a.createdFrom = ""),
					(a.createdTo = ""),
					(x.statusFilter = "All"),
					(x.searchQuery = ""),
					(u.value = 1);
			}
			function j(t) {
				return _e(t.last_contacted_on, t.days_since_contact, t.is_contact_overdue);
			}
			function O(t) {
				return t ? String(t).replace(/\D/g, "") : "";
			}
			function se(t) {
				return (
					{
						New: "blue",
						Interested: "amber",
						Nurturing: "violet",
						Converted: "green",
						"Not Interested": "gray",
						Junk: "red",
					}[t] || "gray"
				);
			}
			function ae(t) {
				de.danger({
					title: "Delete Lead?",
					message: `Are you sure you want to delete ${t.lead_name} (${t.name})? This will permanently remove the lead and all its interaction history.`,
					confirmLabel: "Delete Lead",
					onConfirm: async () => {
						await ce.deleteLead(t.name),
							Q(t.name),
							me.success(`Lead ${t.lead_name} deleted`);
					},
				});
			}
			return (t, e) => (
				c(),
				g("div", we, [
					o("div", Ce, [
						o("div", ke, [
							o("div", he, [
								e[19] ||
									(e[19] = o(
										"span",
										{ class: "text-xs font-bold text-ink-gray-9 uppercase" },
										"All Leads",
										-1
									)),
								n(
									s(A),
									{
										label: `${y.value} ${y.value === 1 ? "lead" : "leads"}`,
										theme: "blue",
										variant: "subtle",
										size: "sm",
									},
									null,
									8,
									["label"]
								),
							]),
							D.value > 0
								? (c(),
								  g("div", $e, [
										n(
											s(A),
											{
												label: `${D.value} ${
													D.value === 1 ? "filter" : "filters"
												} active`,
												theme: "amber",
												variant: "subtle",
												size: "sm",
											},
											{
												prefix: i(() => [
													...(e[20] ||
														(e[20] = [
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
										n(s(v), {
											variant: "ghost",
											theme: "red",
											size: "xs",
											"icon-left": "lucide-rotate-ccw",
											label: "Reset All",
											onClick: T,
										}),
								  ]))
								: h("", !0),
						]),
						o("div", De, [
							n(s(v), {
								variant: "outline",
								theme: "blue",
								size: "sm",
								"icon-left": "lucide-columns-3",
								label: "Open Lead Pipeline (Kanban)",
								onClick: e[0] || (e[0] = (l) => s(b).push("/pipeline")),
							}),
							n(s(v), {
								variant: "solid",
								theme: "blue",
								size: "sm",
								"icon-left": "lucide-plus",
								label: "Add Lead",
								onClick: e[1] || (e[1] = (l) => s(Y)("New")),
							}),
						]),
					]),
					o("div", Le, [
						o("div", Ae, [
							n(
								s(xe),
								{
									columns: U,
									divider: "full",
									class: "list-row-px-5",
									style: { "--list-gap": "12px" },
								},
								{
									default: i(() => [
										n(
											s(fe),
											{
												class: "bg-surface-gray-1 text-xs font-bold text-ink-gray-6 uppercase py-2.5",
											},
											{
												default: i(() => [
													n(s(C), null, {
														default: i(() => [
															...(e[21] ||
																(e[21] = [f("Lead", -1)])),
														]),
														_: 1,
													}),
													n(s(C), null, {
														default: i(() => [
															...(e[22] ||
																(e[22] = [f("Contact", -1)])),
														]),
														_: 1,
													}),
													n(s(C), null, {
														default: i(() => [
															...(e[23] ||
																(e[23] = [
																	f("Goal / Product", -1),
																])),
														]),
														_: 1,
													}),
													n(s(C), null, {
														default: i(() => [
															...(e[24] ||
																(e[24] = [f("Source", -1)])),
														]),
														_: 1,
													}),
													n(s(C), null, {
														default: i(() => [
															...(e[25] ||
																(e[25] = [f("Status", -1)])),
														]),
														_: 1,
													}),
													n(s(C), null, {
														default: i(() => [
															...(e[26] ||
																(e[26] = [f("Created", -1)])),
														]),
														_: 1,
													}),
													n(
														s(C),
														{ class: "justify-end" },
														{
															default: i(() => [
																...(e[27] ||
																	(e[27] = [f("Actions", -1)])),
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
												class: "grid items-start gap-3 py-2 px-5 bg-surface-gray-1/60 border-b border-outline-gray-1 text-xs",
												style: oe({ gridTemplateColumns: U.join(" ") }),
											},
											[
												n(
													s(E),
													{
														modelValue: a.lead,
														"onUpdate:modelValue": [
															e[2] || (e[2] = (l) => (a.lead = l)),
															e[3] || (e[3] = (l) => (u.value = 1)),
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
													s(E),
													{
														modelValue: a.contact,
														"onUpdate:modelValue": [
															e[4] ||
																(e[4] = (l) => (a.contact = l)),
															e[5] || (e[5] = (l) => (u.value = 1)),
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
													s(V),
													{
														modelValue: a.product,
														"onUpdate:modelValue": [
															e[6] ||
																(e[6] = (l) => (a.product = l)),
															e[7] || (e[7] = (l) => (u.value = 1)),
														],
														trigger: "button",
														options: H.value,
														variant: "outline",
														size: "sm",
													},
													null,
													8,
													["modelValue", "options"]
												),
												n(
													s(V),
													{
														modelValue: a.source,
														"onUpdate:modelValue": [
															e[8] || (e[8] = (l) => (a.source = l)),
															e[9] || (e[9] = (l) => (u.value = 1)),
														],
														trigger: "button",
														options: W.value,
														variant: "outline",
														size: "sm",
													},
													null,
													8,
													["modelValue", "options"]
												),
												n(
													s(V),
													{
														modelValue: a.status,
														"onUpdate:modelValue": [
															e[10] ||
																(e[10] = (l) => (a.status = l)),
															le,
														],
														trigger: "button",
														options: X.value,
														variant: "outline",
														size: "sm",
													},
													null,
													8,
													["modelValue", "options"]
												),
												o("div", Ve, [
													n(
														s(V),
														{
															modelValue: a.createdPreset,
															"onUpdate:modelValue": [
																e[11] ||
																	(e[11] = (l) =>
																		(a.createdPreset = l)),
																e[12] ||
																	(e[12] = (l) => (u.value = 1)),
															],
															trigger: "button",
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
														  g("div", ze, [
																n(
																	s(G),
																	{
																		modelValue: a.createdFrom,
																		"onUpdate:modelValue":
																			e[13] ||
																			(e[13] = (l) =>
																				(a.createdFrom =
																					l)),
																		size: "xs",
																		variant: "outline",
																		placeholder: "From",
																	},
																	null,
																	8,
																	["modelValue"]
																),
																n(
																	s(G),
																	{
																		modelValue: a.createdTo,
																		"onUpdate:modelValue":
																			e[14] ||
																			(e[14] = (l) =>
																				(a.createdTo = l)),
																		size: "xs",
																		variant: "outline",
																		placeholder: "To",
																	},
																	null,
																	8,
																	["modelValue"]
																),
														  ]))
														: h("", !0),
												]),
												o("div", Ne, [
													D.value > 0
														? (c(),
														  z(s(v), {
																key: 0,
																variant: "subtle",
																theme: "red",
																size: "xs",
																"icon-left": "lucide-rotate-ccw",
																label: "Reset",
																onClick: T,
														  }))
														: (c(), g("span", Se, "—")),
												]),
											],
											4
										),
										y.value === 0
											? (c(),
											  g("div", Fe, [
													o("div", Te, [
														e[28] ||
															(e[28] = o(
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
														e[29] ||
															(e[29] = o(
																"p",
																{
																	class: "text-sm font-semibold text-ink-gray-9",
																},
																" No leads match the selected filters ",
																-1
															)),
														e[30] ||
															(e[30] = o(
																"p",
																{
																	class: "text-xs text-ink-gray-6",
																},
																" Try adjusting your search criteria or resetting filters ",
																-1
															)),
														D.value > 0
															? (c(),
															  z(s(v), {
																	key: 0,
																	variant: "solid",
																	theme: "blue",
																	size: "sm",
																	"icon-left":
																		"lucide-rotate-ccw",
																	label: "Reset All Filters",
																	class: "mt-2",
																	onClick: T,
															  }))
															: h("", !0),
													]),
											  ]))
											: (c(),
											  z(
													s(pe),
													{ key: 1, items: ee.value, "row-key": "name" },
													{
														default: i(({ item: l }) => [
															n(
																s(ve),
																{
																	value: l.name,
																	class: "py-3 text-xs hover:bg-surface-blue-1/40 transition-colors",
																},
																{
																	default: i(() => [
																		n(
																			s(k),
																			{
																				class: "cursor-pointer",
																				onClick: (d) =>
																					s(b).push(
																						`/leads/${encodeURIComponent(
																							l.name
																						)}`
																					),
																			},
																			{
																				default: i(() => [
																					o("div", Ie, [
																						o(
																							"div",
																							Pe,
																							_(
																								l.lead_name
																							),
																							1
																						),
																						j(l)
																							.isOverdue
																							? (c(),
																							  g(
																									"div",
																									Ue,
																									[
																										n(
																											s(
																												A
																											),
																											{
																												label: j(
																													l
																												)
																													.label,
																												theme: "amber",
																												variant:
																													"subtle",
																												size: "sm",
																											},
																											{
																												prefix: i(
																													() => [
																														...(e[31] ||
																															(e[31] =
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
																										),
																									]
																							  ))
																							: h(
																									"",
																									!0
																							  ),
																					]),
																				]),
																				_: 2,
																			},
																			1032,
																			["onClick"]
																		),
																		n(
																			s(k),
																			{
																				class: "cursor-pointer",
																				onClick: (d) =>
																					s(b).push(
																						`/leads/${encodeURIComponent(
																							l.name
																						)}`
																					),
																			},
																			{
																				default: i(() => [
																					o("div", Me, [
																						o(
																							"div",
																							Re,
																							_(
																								s(
																									ge
																								)(
																									l.mobile_no,
																									4
																								)
																							),
																							1
																						),
																						o(
																							"div",
																							je,
																							_(
																								s(
																									be
																								)(
																									l.email,
																									4
																								)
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
																			s(k),
																			{
																				class: "cursor-pointer",
																				onClick: (d) =>
																					s(b).push(
																						`/leads/${encodeURIComponent(
																							l.name
																						)}`
																					),
																			},
																			{
																				default: i(() => [
																					n(
																						s(A),
																						{
																							label:
																								l.product_interest ||
																								"General",
																							theme: "blue",
																							variant:
																								"subtle",
																							size: "sm",
																							class: "max-w-full",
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
																			s(k),
																			{
																				class: "cursor-pointer text-ink-gray-6 font-medium",
																				onClick: (d) =>
																					s(b).push(
																						`/leads/${encodeURIComponent(
																							l.name
																						)}`
																					),
																			},
																			{
																				default: i(() => [
																					o(
																						"span",
																						Oe,
																						_(
																							l.source ||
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
																			s(k),
																			{
																				class: "cursor-pointer",
																				onClick: (d) =>
																					s(b).push(
																						`/leads/${encodeURIComponent(
																							l.name
																						)}`
																					),
																			},
																			{
																				default: i(() => [
																					n(
																						s(A),
																						{
																							label:
																								l.status ||
																								"New",
																							theme: se(
																								l.status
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
																			s(k),
																			{
																				class: "cursor-pointer text-ink-gray-6 text-xs",
																				onClick: (d) =>
																					s(b).push(
																						`/leads/${encodeURIComponent(
																							l.name
																						)}`
																					),
																			},
																			{
																				default: i(() => [
																					f(
																						_(
																							s(ye)(
																								l.creation,
																								!0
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
																			s(k),
																			{
																				class: "justify-end",
																			},
																			{
																				default: i(() => [
																					o("div", Ee, [
																						O(
																							l.mobile_no
																						)
																							? (c(),
																							  z(
																									s(
																										P
																									),
																									{
																										key: 0,
																										text: "Call Lead",
																									},
																									{
																										default:
																											i(
																												() => [
																													n(
																														s(
																															v
																														),
																														{
																															href: `tel:${O(
																																l.mobile_no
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
																							: h(
																									"",
																									!0
																							  ),
																						n(
																							s(P),
																							{
																								text: "View Details",
																							},
																							{
																								default:
																									i(
																										() => [
																											n(
																												s(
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
																															s(
																																b
																															).push(
																																`/leads/${encodeURIComponent(
																																	l.name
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
																							s(P),
																							{
																								text: "Delete Lead",
																							},
																							{
																								default:
																									i(
																										() => [
																											n(
																												s(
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
																															ae(
																																l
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
					o("div", Ge, [
						o("div", Be, [
							o("span", null, [
								e[32] || (e[32] = f(" Showing ", -1)),
								o("strong", qe, _(y.value === 0 ? 0 : F.value + 1), 1),
								e[33] || (e[33] = f(" to ", -1)),
								o("strong", Ye, _(R.value), 1),
								e[34] || (e[34] = f(" of ", -1)),
								o("strong", Qe, _(y.value), 1),
								e[35] || (e[35] = f(" leads ", -1)),
							]),
							o("div", Je, [
								e[36] ||
									(e[36] = o(
										"span",
										{ class: "text-ink-gray-6 text-xs whitespace-nowrap" },
										"Rows per page:",
										-1
									)),
								o("div", Ke, [
									n(
										s(V),
										{
											modelValue: $.value,
											"onUpdate:modelValue": [
												e[15] || (e[15] = (l) => ($.value = l)),
												e[16] || (e[16] = (l) => (u.value = 1)),
											],
											trigger: "button",
											options: [10, 15, 25, 50].map((l) => ({
												label: String(l),
												value: l,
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
							  g("div", He, [
									n(
										s(v),
										{
											variant: "outline",
											theme: "gray",
											size: "xs",
											"icon-left": "lucide-chevron-left",
											label: "Prev",
											disabled: u.value === 1,
											onClick:
												e[17] ||
												(e[17] = (l) =>
													(u.value = Math.max(1, u.value - 1))),
										},
										null,
										8,
										["disabled"]
									),
									(c(!0),
									g(
										B,
										null,
										re(
											te.value,
											(l, d) => (
												c(),
												g(
													B,
													{ key: `${l}-${d}` },
													[
														l === "..."
															? (c(), g("span", We, "..."))
															: (c(),
															  z(
																	s(v),
																	{
																		key: 1,
																		variant:
																			u.value === l
																				? "solid"
																				: "outline",
																		theme:
																			u.value === l
																				? "blue"
																				: "gray",
																		size: "xs",
																		label: String(l),
																		onClick: (m) =>
																			(u.value = l),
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
										s(v),
										{
											variant: "outline",
											theme: "gray",
											size: "xs",
											"icon-right": "lucide-chevron-right",
											label: "Next",
											disabled: u.value === N.value || y.value === 0,
											onClick:
												e[18] ||
												(e[18] = (l) =>
													(u.value = Math.min(N.value, u.value + 1))),
										},
										null,
										8,
										["disabled"]
									),
							  ]))
							: h("", !0),
					]),
				])
			);
		},
	};
export { lt as default };
