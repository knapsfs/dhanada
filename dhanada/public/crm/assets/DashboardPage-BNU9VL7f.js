import {
	c as a,
	a as e,
	F as m,
	r as v,
	b as n,
	u as i,
	_ as d,
	d as M,
	e as f,
	f as b,
	g as x,
	h as I,
	i as R,
	o as r,
	n as C,
	t as c,
	w as S,
	j as T,
	k as D,
} from "./index-CCWvChXv.js";
const V = { class: "space-y-6" },
	A = { class: "grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-3.5 sm:gap-4" },
	U = ["onClick"],
	P = { class: "mb-2.5" },
	O = {
		class: "text-[11px] font-bold text-ink-gray-6 uppercase tracking-wider leading-snug block",
	},
	q = {
		class: "text-2xl sm:text-[26px] font-extrabold text-ink-gray-9 group-hover:text-[#032e92] transition-colors tabular-nums leading-none",
	},
	F = { class: "crm-card p-3.5 sm:p-4 flex items-center justify-between gap-3 flex-wrap" },
	G = { class: "flex items-center gap-2.5 flex-wrap" },
	J = { class: "grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" },
	Q = { class: "lg:col-span-7 crm-card overflow-hidden" },
	W = {
		class: "p-4 sm:p-5 border-b border-outline-gray-1 flex items-center justify-between gap-3",
	},
	E = { class: "divide-y divide-outline-gray-1" },
	H = {
		key: 0,
		class: "flex flex-col items-center justify-center gap-2 py-12 text-center px-4",
	},
	K = ["onClick"],
	X = { class: "min-w-0 flex-1" },
	Y = { class: "flex items-center gap-2 mb-1 flex-wrap" },
	Z = {
		class: "text-[13px] font-bold text-ink-gray-9 group-hover:text-[#032e92] transition-colors truncate",
	},
	ee = { class: "flex items-center gap-2 text-xs text-ink-gray-6 flex-wrap" },
	te = { class: "font-medium shrink-0 inline-flex items-center text-ink-gray-6" },
	se = { class: "lg:col-span-5 space-y-6" },
	ie = { class: "crm-card overflow-hidden" },
	le = { class: "p-4 border-b border-outline-gray-1 flex items-center justify-between gap-2" },
	ne = { class: "flex items-center gap-2" },
	re = { class: "p-3.5 divide-y divide-outline-gray-1" },
	ae = { key: 0, class: "py-8 text-center flex flex-col items-center gap-2" },
	oe = { class: "min-w-0" },
	de = { class: "text-xs font-bold text-ink-gray-9 truncate" },
	ce = {
		class: "text-[11px] text-ink-gray-5 font-medium inline-flex items-center gap-1 mt-0.5",
	},
	ue = { class: "crm-card overflow-hidden" },
	ge = { class: "p-4 border-b border-outline-gray-1 flex items-center justify-between gap-2" },
	pe = { class: "flex items-center gap-2" },
	be = { class: "p-3.5 divide-y divide-outline-gray-1" },
	me = { key: 0, class: "py-8 text-center flex flex-col items-center gap-2" },
	ve = { class: "min-w-0" },
	fe = { class: "text-xs font-bold text-ink-gray-9 truncate" },
	xe = { class: "text-[11px] text-ink-gray-5 font-medium" },
	ye = {
		__name: "DashboardPage",
		setup(he) {
			const o = R(),
				{
					state: g,
					metrics: u,
					openNewLeadModal: _,
					openNewTaskModal: w,
					openNewAppointmentModal: z,
				} = I(),
				N = x(() => [
					{
						label: "Total Leads",
						value: u.value.total_leads ?? 0,
						icon: "lucide-users",
						iconColorClass: "text-ink-blue-6 ring-outline-blue-2",
						iconBgClass: "bg-surface-blue-1",
						borderClass: "border-t-ink-blue-6",
						to: "/leads",
					},
					{
						label: "New Leads",
						value: u.value.new_leads ?? 0,
						icon: "lucide-user-plus",
						iconColorClass: "text-[#032e92] ring-outline-blue-2",
						iconBgClass: "bg-surface-blue-1",
						borderClass: "border-t-[#032e92]",
						to: "/leads",
					},
					{
						label: "Interested",
						value: u.value.interested_leads ?? 0,
						icon: "lucide-pie-chart",
						iconColorClass: "text-ink-amber-7 ring-outline-amber-2",
						iconBgClass: "bg-surface-amber-1",
						borderClass: "border-t-ink-amber-6",
						to: "/leads",
					},
					{
						label: "Converted Clients",
						value: u.value.converted_leads ?? 0,
						icon: "lucide-user-check",
						iconColorClass: "text-ink-green-6 ring-outline-green-2",
						iconBgClass: "bg-surface-green-1",
						borderClass: "border-t-ink-green-6",
						to: "/clients",
					},
					{
						label: "Total Clients",
						value: u.value.total_clients ?? 0,
						icon: "lucide-shield-check",
						iconColorClass: "text-ink-teal-6 ring-outline-teal-2",
						iconBgClass: "bg-surface-teal-1",
						borderClass: "border-t-ink-teal-6",
						to: "/clients",
					},
					{
						label: "Open Tasks",
						value: u.value.open_tasks ?? 0,
						icon: "lucide-list-checks",
						iconColorClass: "text-ink-violet-6 ring-outline-violet-2",
						iconBgClass: "bg-surface-violet-1",
						borderClass: "border-t-ink-violet-6",
						to: "/tasks",
					},
					{
						label: "Upcoming Renewals",
						value: u.value.upcoming_renewals ?? 0,
						icon: "lucide-refresh-cw",
						iconColorClass: "text-ink-red-6 ring-outline-red-2",
						iconBgClass: "bg-surface-red-1",
						borderClass: "border-t-ink-red-6",
						to: "/renewals",
					},
				]),
				y = x(() => {
					const l = g.searchQuery.trim().toLowerCase();
					return (
						l
							? g.leads.filter(
									(t) =>
										(t.lead_name && t.lead_name.toLowerCase().includes(l)) ||
										(t.mobile_no && t.mobile_no.toLowerCase().includes(l)) ||
										(t.email && t.email.toLowerCase().includes(l)) ||
										(t.product_interest &&
											t.product_interest.toLowerCase().includes(l))
							  )
							: g.leads
					).slice(0, 5);
				}),
				h = x(() =>
					g.tasks
						.filter((l) => l.status === "Open" || l.status === "In Progress")
						.slice(0, 4)
				),
				k = x(() => g.renewals.filter((l) => l.status === "Upcoming").slice(0, 4));
			function L(l) {
				return l ? String(l).replace(/\D/g, "") : "";
			}
			function $(l) {
				return (
					{
						New: "blue",
						Interested: "amber",
						Nurturing: "violet",
						Converted: "green",
						"Not Interested": "gray",
						Junk: "red",
					}[l] || "blue"
				);
			}
			function j(l) {
				return (
					{
						New: "bg-surface-blue-7",
						Interested: "bg-surface-amber-7",
						Nurturing: "bg-surface-violet-7",
						Converted: "bg-surface-green-7",
						"Not Interested": "bg-surface-gray-7",
						Junk: "bg-surface-red-7",
					}[l] || "bg-surface-blue-7"
				);
			}
			function B(l) {
				return { Urgent: "red", High: "amber", Medium: "blue", Low: "gray" }[l] || "amber";
			}
			return (l, s) => (
				r(),
				a("div", V, [
					e("div", A, [
						(r(!0),
						a(
							m,
							null,
							v(
								N.value,
								(t) => (
									r(),
									a(
										"div",
										{
											key: t.label,
											class: C([
												"crm-card p-4 border-t-[3px] hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer group flex flex-col justify-between",
												t.borderClass,
											]),
											onClick: (p) => i(o).push(t.to),
										},
										[
											e("div", P, [e("span", O, c(t.label), 1)]),
											e("div", q, c(t.value), 1),
										],
										10,
										U
									)
								)
							),
							128
						)),
					]),
					e("div", F, [
						e("div", G, [
							s[10] ||
								(s[10] = e(
									"span",
									{
										class: "text-xs font-bold text-ink-gray-7 uppercase tracking-wider inline-flex items-center gap-1.5 mr-1",
									},
									[
										e("span", {
											class: "lucide-zap size-3.5 text-[#032e92]",
											"aria-hidden": "true",
										}),
										e("span", null, "Quick Actions"),
									],
									-1
								)),
							n(i(d), {
								variant: "solid",
								theme: "blue",
								size: "sm",
								"icon-left": "lucide-plus",
								label: "Create Lead",
								onClick: s[0] || (s[0] = (t) => i(_)("New")),
							}),
							n(i(d), {
								variant: "outline",
								theme: "gray",
								size: "sm",
								"icon-left": "lucide-list-checks",
								label: "Create Task",
								onClick: s[1] || (s[1] = (t) => i(w)()),
							}),
							n(i(d), {
								variant: "subtle",
								theme: "blue",
								size: "sm",
								"icon-left": "lucide-calendar-days",
								label: "Schedule Meeting",
								onClick: s[2] || (s[2] = (t) => i(z)()),
							}),
						]),
						n(i(d), {
							variant: "outline",
							theme: "blue",
							size: "sm",
							"icon-left": "lucide-columns-3",
							"icon-right": "lucide-arrow-right",
							label: "Open Lead Pipeline (Kanban)",
							onClick: s[3] || (s[3] = (t) => i(o).push("/pipeline")),
						}),
					]),
					e("div", J, [
						e("div", Q, [
							e("div", W, [
								s[11] ||
									(s[11] = M(
										'<div class="flex items-center gap-2.5"><div class="w-8 h-8 rounded-5 bg-surface-blue-1 text-[#032e92] flex items-center justify-center shrink-0"><span class="lucide-users size-4" aria-hidden="true"></span></div><div><h2 class="text-sm font-bold text-ink-gray-9 leading-tight"> Recent Inquiries &amp; Leads </h2><p class="text-xs text-ink-gray-5 font-medium mt-0.5"> Newest prospects entering the CRM </p></div></div>',
										1
									)),
								n(i(d), {
									variant: "subtle",
									theme: "blue",
									size: "sm",
									"icon-right": "lucide-arrow-right",
									label: "View All",
									onClick: s[4] || (s[4] = (t) => i(o).push("/leads")),
								}),
							]),
							e("div", E, [
								y.value.length === 0
									? (r(),
									  a("div", H, [
											...(s[12] ||
												(s[12] = [
													e(
														"div",
														{
															class: "rounded-full bg-surface-gray-2 p-3 text-ink-gray-5",
														},
														[
															e("span", {
																class: "lucide-users size-5",
																"aria-hidden": "true",
															}),
														],
														-1
													),
													e(
														"p",
														{
															class: "text-xs font-semibold text-ink-gray-6",
														},
														" No recent leads available. ",
														-1
													),
												])),
									  ]))
									: f("", !0),
								(r(!0),
								a(
									m,
									null,
									v(
										y.value,
										(t) => (
											r(),
											a(
												"div",
												{
													key: t.name,
													class: "p-4 hover:bg-surface-blue-1/50 transition-colors cursor-pointer flex items-center justify-between gap-3 group",
													onClick: (p) =>
														i(o).push(
															`/leads/${encodeURIComponent(t.name)}`
														),
												},
												[
													e("div", X, [
														e("div", Y, [
															e("h3", Z, c(t.lead_name), 1),
															n(
																i(b),
																{
																	label: t.status || "New",
																	theme: $(t.status),
																	variant: "subtle",
																	size: "md",
																},
																{
																	prefix: S(() => [
																		e(
																			"span",
																			{
																				class: C([
																					"w-1.5 h-1.5 rounded-full",
																					j(t.status),
																				]),
																				"aria-hidden":
																					"true",
																			},
																			null,
																			2
																		),
																	]),
																	_: 2,
																},
																1032,
																["label", "theme"]
															),
														]),
														e("div", ee, [
															e("span", te, [
																e(
																	"span",
																	null,
																	c(t.mobile_no || "No Phone"),
																	1
																),
															]),
														]),
													]),
													e(
														"div",
														{
															class: "flex items-center gap-2 shrink-0",
															onClick:
																s[5] ||
																(s[5] = T(() => {}, ["stop"])),
														},
														[
															L(t.mobile_no)
																? (r(),
																  D(
																		i(d),
																		{
																			key: 0,
																			variant: "subtle",
																			theme: "green",
																			size: "xs",
																			"icon-left":
																				"lucide-message-circle",
																			label: "WhatsApp",
																			tooltip:
																				"Open Lead WhatsApp Conversations",
																			onClick: (p) =>
																				i(o).push({
																					name: "LeadDetail",
																					params: {
																						leadName:
																							t.name,
																					},
																					query: {
																						tab: "whatsapp",
																					},
																				}),
																		},
																		null,
																		8,
																		["onClick"]
																  ))
																: f("", !0),
															n(
																i(d),
																{
																	variant: "outline",
																	theme: "blue",
																	size: "xs",
																	"icon-right":
																		"lucide-chevron-right",
																	label: "Details",
																	onClick: (p) =>
																		i(o).push(
																			`/leads/${encodeURIComponent(
																				t.name
																			)}`
																		),
																},
																null,
																8,
																["onClick"]
															),
														]
													),
												],
												8,
												K
											)
										)
									),
									128
								)),
							]),
						]),
						e("div", se, [
							e("div", ie, [
								e("div", le, [
									e("div", ne, [
										s[13] ||
											(s[13] = e(
												"div",
												{
													class: "w-7 h-7 rounded-4 bg-surface-blue-1 text-[#032e92] flex items-center justify-center shrink-0",
												},
												[
													e("span", {
														class: "lucide-list-checks size-3.5",
														"aria-hidden": "true",
													}),
												],
												-1
											)),
										s[14] ||
											(s[14] = e(
												"h2",
												{ class: "text-xs font-bold text-ink-gray-9" },
												" Upcoming Follow-up Tasks ",
												-1
											)),
										n(
											i(b),
											{
												label: String(h.value.length),
												theme: "blue",
												variant: "subtle",
												size: "sm",
											},
											null,
											8,
											["label"]
										),
									]),
									n(i(d), {
										variant: "ghost",
										theme: "blue",
										size: "xs",
										"icon-right": "lucide-arrow-right",
										label: "View",
										onClick: s[6] || (s[6] = (t) => i(o).push("/tasks")),
									}),
								]),
								e("div", re, [
									h.value.length === 0
										? (r(),
										  a("div", ae, [
												...(s[15] ||
													(s[15] = [
														e(
															"div",
															{
																class: "w-10 h-10 rounded-full bg-surface-green-1 text-ink-green-6 flex items-center justify-center",
															},
															[
																e("span", {
																	class: "lucide-check-circle-2 size-5",
																	"aria-hidden": "true",
																}),
															],
															-1
														),
														e(
															"p",
															{
																class: "text-xs font-semibold text-ink-gray-6",
															},
															" No pending follow-ups. Great job! ",
															-1
														),
													])),
										  ]))
										: f("", !0),
									(r(!0),
									a(
										m,
										null,
										v(
											h.value,
											(t) => (
												r(),
												a(
													"div",
													{
														key: t.name,
														class: "py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-2.5 cursor-pointer hover:bg-surface-blue-1/40 rounded-5 px-2 -mx-2 transition-colors",
														onClick:
															s[7] ||
															(s[7] = (p) => i(o).push("/tasks")),
													},
													[
														e("div", oe, [
															e("p", de, c(t.title), 1),
															e("span", ce, [
																s[16] ||
																	(s[16] = e(
																		"span",
																		{
																			class: "lucide-clock size-3 text-ink-gray-4",
																			"aria-hidden": "true",
																		},
																		null,
																		-1
																	)),
																e(
																	"span",
																	null,
																	"Due: " +
																		c(t.due_date || "—") +
																		" • " +
																		c(
																			t.activity_type ||
																				"General"
																		),
																	1
																),
															]),
														]),
														n(
															i(b),
															{
																label: t.priority || "Medium",
																theme: B(t.priority),
																variant: "subtle",
																size: "md",
															},
															null,
															8,
															["label", "theme"]
														),
													]
												)
											)
										),
										128
									)),
								]),
							]),
							e("div", ue, [
								e("div", ge, [
									e("div", pe, [
										s[17] ||
											(s[17] = e(
												"div",
												{
													class: "w-7 h-7 rounded-4 bg-surface-amber-1 text-ink-amber-7 flex items-center justify-center shrink-0",
												},
												[
													e("span", {
														class: "lucide-refresh-cw size-3.5",
														"aria-hidden": "true",
													}),
												],
												-1
											)),
										s[18] ||
											(s[18] = e(
												"h2",
												{ class: "text-xs font-bold text-ink-gray-9" },
												"Approaching Renewals",
												-1
											)),
										n(
											i(b),
											{
												label: String(k.value.length),
												theme: "amber",
												variant: "subtle",
												size: "sm",
											},
											null,
											8,
											["label"]
										),
									]),
									n(i(d), {
										variant: "ghost",
										theme: "blue",
										size: "xs",
										"icon-right": "lucide-arrow-right",
										label: "View",
										onClick: s[8] || (s[8] = (t) => i(o).push("/renewals")),
									}),
								]),
								e("div", be, [
									k.value.length === 0
										? (r(),
										  a("div", me, [
												...(s[19] ||
													(s[19] = [
														e(
															"div",
															{
																class: "w-10 h-10 rounded-full bg-surface-gray-2 text-ink-gray-5 flex items-center justify-center",
															},
															[
																e("span", {
																	class: "lucide-calendar-check size-5",
																	"aria-hidden": "true",
																}),
															],
															-1
														),
														e(
															"p",
															{
																class: "text-xs font-semibold text-ink-gray-6",
															},
															" No upcoming renewals for this period. ",
															-1
														),
													])),
										  ]))
										: f("", !0),
									(r(!0),
									a(
										m,
										null,
										v(
											k.value,
											(t) => (
												r(),
												a(
													"div",
													{
														key: t.name,
														class: "py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-2.5 cursor-pointer hover:bg-surface-blue-1/40 rounded-5 px-2 -mx-2 transition-colors",
														onClick:
															s[9] ||
															(s[9] = (p) => i(o).push("/renewals")),
													},
													[
														e("div", ve, [
															e(
																"p",
																fe,
																c(t.client_name || t.client),
																1
															),
															e(
																"span",
																xe,
																c(
																	t.product_name ||
																		"Mandate Renewal"
																),
																1
															),
														]),
														n(
															i(b),
															{
																label: t.renewal_date || "—",
																theme: "blue",
																variant: "subtle",
																size: "md",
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
								]),
							]),
						]),
					]),
				])
			);
		},
	};
export { ye as default };
