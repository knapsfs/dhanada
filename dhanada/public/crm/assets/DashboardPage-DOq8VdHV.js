import {
	c as r,
	a as e,
	F as m,
	r as f,
	b as l,
	u as i,
	_ as d,
	d as M,
	e as x,
	f as g,
	g as v,
	h as I,
	i as R,
	o as a,
	n as h,
	t as c,
	j as S,
	w as T,
	k as V,
	l as D,
} from "./index-C0vapaIV.js";
const A = { class: "space-y-6" },
	U = { class: "grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-3.5 sm:gap-4" },
	P = ["onClick"],
	O = { class: "flex items-start justify-between gap-2 mb-3" },
	q = { class: "text-[11px] font-bold text-ink-gray-6 uppercase tracking-wider leading-snug" },
	F = { class: "flex items-end justify-between gap-2" },
	G = {
		class: "text-2xl sm:text-[26px] font-extrabold text-ink-gray-9 group-hover:text-[#032e92] transition-colors tabular-nums leading-none",
	},
	J = { class: "crm-card p-3.5 sm:p-4 flex items-center justify-between gap-3 flex-wrap" },
	Q = { class: "flex items-center gap-2.5 flex-wrap" },
	W = { class: "grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" },
	E = { class: "lg:col-span-7 crm-card overflow-hidden" },
	H = {
		class: "p-4 sm:p-5 border-b border-outline-gray-1 flex items-center justify-between gap-3",
	},
	K = { class: "divide-y divide-outline-gray-1" },
	X = {
		key: 0,
		class: "flex flex-col items-center justify-center gap-2 py-12 text-center px-4",
	},
	Y = ["onClick"],
	Z = { class: "flex items-center gap-3 min-w-0 flex-1" },
	ee = { class: "min-w-0 flex-1" },
	te = { class: "flex items-center gap-2 mb-1 flex-wrap" },
	se = {
		class: "text-[13px] font-bold text-ink-gray-9 group-hover:text-[#032e92] transition-colors truncate",
	},
	ie = { class: "flex items-center gap-2 text-xs text-ink-gray-6 flex-wrap" },
	ne = { class: "font-medium shrink-0 inline-flex items-center gap-1 text-ink-gray-6" },
	le = { class: "lg:col-span-5 space-y-6" },
	ae = { class: "crm-card overflow-hidden" },
	re = { class: "p-4 border-b border-outline-gray-1 flex items-center justify-between gap-2" },
	oe = { class: "flex items-center gap-2" },
	de = { class: "p-3.5 divide-y divide-outline-gray-1" },
	ce = { key: 0, class: "py-8 text-center flex flex-col items-center gap-2" },
	ue = { class: "min-w-0" },
	ge = { class: "text-xs font-bold text-ink-gray-9 truncate" },
	pe = {
		class: "text-[11px] text-ink-gray-5 font-medium inline-flex items-center gap-1 mt-0.5",
	},
	be = { class: "crm-card overflow-hidden" },
	me = { class: "p-4 border-b border-outline-gray-1 flex items-center justify-between gap-2" },
	fe = { class: "flex items-center gap-2" },
	xe = { class: "p-3.5 divide-y divide-outline-gray-1" },
	ve = { key: 0, class: "py-8 text-center flex flex-col items-center gap-2" },
	he = { class: "min-w-0" },
	ke = { class: "text-xs font-bold text-ink-gray-9 truncate" },
	ye = { class: "text-[11px] text-ink-gray-5 font-medium" },
	_e = {
		__name: "DashboardPage",
		setup(we) {
			const o = R(),
				{
					state: p,
					metrics: u,
					openNewLeadModal: C,
					openNewTaskModal: _,
					openNewAppointmentModal: z,
				} = I(),
				N = v(() => [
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
				w = v(() => {
					const n = p.searchQuery.trim().toLowerCase();
					return (
						n
							? p.leads.filter(
									(t) =>
										(t.lead_name && t.lead_name.toLowerCase().includes(n)) ||
										(t.mobile_no && t.mobile_no.toLowerCase().includes(n)) ||
										(t.email && t.email.toLowerCase().includes(n)) ||
										(t.product_interest &&
											t.product_interest.toLowerCase().includes(n))
							  )
							: p.leads
					).slice(0, 5);
				}),
				k = v(() =>
					p.tasks
						.filter((n) => n.status === "Open" || n.status === "In Progress")
						.slice(0, 4)
				),
				y = v(() => p.renewals.filter((n) => n.status === "Upcoming").slice(0, 4));
			function j(n) {
				return n ? String(n).replace(/\D/g, "") : "";
			}
			function $(n) {
				return (
					{
						New: "blue",
						Interested: "amber",
						Nurturing: "violet",
						Converted: "green",
						"Not Interested": "gray",
						Junk: "red",
					}[n] || "blue"
				);
			}
			function L(n) {
				return (
					{
						New: "bg-surface-blue-7",
						Interested: "bg-surface-amber-7",
						Nurturing: "bg-surface-violet-7",
						Converted: "bg-surface-green-7",
						"Not Interested": "bg-surface-gray-7",
						Junk: "bg-surface-red-7",
					}[n] || "bg-surface-blue-7"
				);
			}
			function B(n) {
				return { Urgent: "red", High: "amber", Medium: "blue", Low: "gray" }[n] || "amber";
			}
			return (n, s) => (
				a(),
				r("div", A, [
					e("div", U, [
						(a(!0),
						r(
							m,
							null,
							f(
								N.value,
								(t) => (
									a(),
									r(
										"div",
										{
											key: t.label,
											class: h([
												"crm-card p-4 border-t-[3px] hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer group flex flex-col justify-between",
												t.borderClass,
											]),
											onClick: (b) => i(o).push(t.to),
										},
										[
											e("div", O, [
												e("span", q, c(t.label), 1),
												e(
													"div",
													{
														class: h([
															"w-8 h-8 rounded-5 flex items-center justify-center shrink-0 transition-transform group-hover:scale-110 ring-1 ring-inset",
															t.iconBgClass,
															t.iconColorClass,
														]),
													},
													[
														e(
															"span",
															{
																class: h([t.icon, "size-4"]),
																"aria-hidden": "true",
															},
															null,
															2
														),
													],
													2
												),
											]),
											e("div", F, [
												e("div", G, c(t.value), 1),
												s[10] ||
													(s[10] = e(
														"span",
														{
															class: "text-[11px] font-semibold text-ink-gray-4 group-hover:text-[#032e92] transition-colors inline-flex items-center gap-0.5",
														},
														[
															e("span", null, "View"),
															e("span", {
																class: "lucide-arrow-right size-3",
																"aria-hidden": "true",
															}),
														],
														-1
													)),
											]),
										],
										10,
										P
									)
								)
							),
							128
						)),
					]),
					e("div", J, [
						e("div", Q, [
							s[11] ||
								(s[11] = e(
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
							l(i(d), {
								variant: "solid",
								theme: "blue",
								size: "sm",
								"icon-left": "lucide-plus",
								label: "Create Lead",
								onClick: s[0] || (s[0] = (t) => i(C)("New")),
							}),
							l(i(d), {
								variant: "outline",
								theme: "gray",
								size: "sm",
								"icon-left": "lucide-list-checks",
								label: "Create Task",
								onClick: s[1] || (s[1] = (t) => i(_)()),
							}),
							l(i(d), {
								variant: "subtle",
								theme: "blue",
								size: "sm",
								"icon-left": "lucide-calendar-days",
								label: "Schedule Meeting",
								onClick: s[2] || (s[2] = (t) => i(z)()),
							}),
						]),
						l(i(d), {
							variant: "outline",
							theme: "blue",
							size: "sm",
							"icon-left": "lucide-columns-3",
							"icon-right": "lucide-arrow-right",
							label: "Open Lead Pipeline (Kanban)",
							onClick: s[3] || (s[3] = (t) => i(o).push("/pipeline")),
						}),
					]),
					e("div", W, [
						e("div", E, [
							e("div", H, [
								s[12] ||
									(s[12] = M(
										'<div class="flex items-center gap-2.5"><div class="w-8 h-8 rounded-5 bg-surface-blue-1 text-[#032e92] flex items-center justify-center shrink-0"><span class="lucide-users size-4" aria-hidden="true"></span></div><div><h2 class="text-sm font-bold text-ink-gray-9 leading-tight">Recent Inquiries &amp; Leads</h2><p class="text-xs text-ink-gray-5 font-medium mt-0.5">Newest prospects entering the CRM</p></div></div>',
										1
									)),
								l(i(d), {
									variant: "subtle",
									theme: "blue",
									size: "sm",
									"icon-right": "lucide-arrow-right",
									label: "View All",
									onClick: s[4] || (s[4] = (t) => i(o).push("/leads")),
								}),
							]),
							e("div", K, [
								w.value.length === 0
									? (a(),
									  r("div", X, [
											...(s[13] ||
												(s[13] = [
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
														"No recent leads available.",
														-1
													),
												])),
									  ]))
									: x("", !0),
								(a(!0),
								r(
									m,
									null,
									f(
										w.value,
										(t) => (
											a(),
											r(
												"div",
												{
													key: t.name,
													class: "p-4 hover:bg-surface-blue-1/50 transition-colors cursor-pointer flex items-center justify-between gap-3 group",
													onClick: (b) =>
														i(o).push(
															`/leads/${encodeURIComponent(t.name)}`
														),
												},
												[
													e("div", Z, [
														l(
															i(S),
															{
																label: t.lead_name || t.name,
																size: "lg",
																shape: "circle",
																theme: "blue",
																class: "shrink-0",
															},
															null,
															8,
															["label"]
														),
														e("div", ee, [
															e("div", te, [
																e("h3", se, c(t.lead_name), 1),
																l(
																	i(g),
																	{
																		label: t.status || "New",
																		theme: $(t.status),
																		variant: "subtle",
																		size: "md",
																	},
																	{
																		prefix: T(() => [
																			e(
																				"span",
																				{
																					class: h([
																						"w-1.5 h-1.5 rounded-full",
																						L(
																							t.status
																						),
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
															e("div", ie, [
																l(
																	i(g),
																	{
																		label:
																			t.product_interest ||
																			t.source ||
																			"General",
																		theme: "gray",
																		variant: "outline",
																		size: "sm",
																	},
																	null,
																	8,
																	["label"]
																),
																e("span", ne, [
																	s[14] ||
																		(s[14] = e(
																			"span",
																			{
																				class: "lucide-phone size-3 text-ink-gray-4",
																				"aria-hidden":
																					"true",
																			},
																			null,
																			-1
																		)),
																	e(
																		"span",
																		null,
																		c(
																			t.mobile_no ||
																				"No Phone"
																		),
																		1
																	),
																]),
															]),
														]),
													]),
													e(
														"div",
														{
															class: "flex items-center gap-2 shrink-0",
															onClick:
																s[5] ||
																(s[5] = V(() => {}, ["stop"])),
														},
														[
															j(t.mobile_no)
																? (a(),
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
																			onClick: (b) =>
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
																: x("", !0),
															l(
																i(d),
																{
																	variant: "outline",
																	theme: "blue",
																	size: "xs",
																	"icon-right":
																		"lucide-chevron-right",
																	label: "Details",
																	onClick: (b) =>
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
												Y
											)
										)
									),
									128
								)),
							]),
						]),
						e("div", le, [
							e("div", ae, [
								e("div", re, [
									e("div", oe, [
										s[15] ||
											(s[15] = e(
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
										s[16] ||
											(s[16] = e(
												"h2",
												{ class: "text-xs font-bold text-ink-gray-9" },
												"Upcoming Follow-up Tasks",
												-1
											)),
										l(
											i(g),
											{
												label: String(k.value.length),
												theme: "blue",
												variant: "subtle",
												size: "sm",
											},
											null,
											8,
											["label"]
										),
									]),
									l(i(d), {
										variant: "ghost",
										theme: "blue",
										size: "xs",
										"icon-right": "lucide-arrow-right",
										label: "View",
										onClick: s[6] || (s[6] = (t) => i(o).push("/tasks")),
									}),
								]),
								e("div", de, [
									k.value.length === 0
										? (a(),
										  r("div", ce, [
												...(s[17] ||
													(s[17] = [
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
															"No pending follow-ups. Great job!",
															-1
														),
													])),
										  ]))
										: x("", !0),
									(a(!0),
									r(
										m,
										null,
										f(
											k.value,
											(t) => (
												a(),
												r(
													"div",
													{
														key: t.name,
														class: "py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-2.5 cursor-pointer hover:bg-surface-blue-1/40 rounded-5 px-2 -mx-2 transition-colors",
														onClick:
															s[7] ||
															(s[7] = (b) => i(o).push("/tasks")),
													},
													[
														e("div", ue, [
															e("p", ge, c(t.title), 1),
															e("span", pe, [
																s[18] ||
																	(s[18] = e(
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
														l(
															i(g),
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
							e("div", be, [
								e("div", me, [
									e("div", fe, [
										s[19] ||
											(s[19] = e(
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
										s[20] ||
											(s[20] = e(
												"h2",
												{ class: "text-xs font-bold text-ink-gray-9" },
												"Approaching Renewals",
												-1
											)),
										l(
											i(g),
											{
												label: String(y.value.length),
												theme: "amber",
												variant: "subtle",
												size: "sm",
											},
											null,
											8,
											["label"]
										),
									]),
									l(i(d), {
										variant: "ghost",
										theme: "blue",
										size: "xs",
										"icon-right": "lucide-arrow-right",
										label: "View",
										onClick: s[8] || (s[8] = (t) => i(o).push("/renewals")),
									}),
								]),
								e("div", xe, [
									y.value.length === 0
										? (a(),
										  r("div", ve, [
												...(s[21] ||
													(s[21] = [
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
															"No upcoming renewals for this period.",
															-1
														),
													])),
										  ]))
										: x("", !0),
									(a(!0),
									r(
										m,
										null,
										f(
											y.value,
											(t) => (
												a(),
												r(
													"div",
													{
														key: t.name,
														class: "py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-2.5 cursor-pointer hover:bg-surface-blue-1/40 rounded-5 px-2 -mx-2 transition-colors",
														onClick:
															s[9] ||
															(s[9] = (b) => i(o).push("/renewals")),
													},
													[
														e("div", he, [
															e(
																"p",
																ke,
																c(t.client_name || t.client),
																1
															),
															e(
																"span",
																ye,
																c(
																	t.product_name ||
																		"Mandate Renewal"
																),
																1
															),
														]),
														l(
															i(g),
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
export { _e as default };
