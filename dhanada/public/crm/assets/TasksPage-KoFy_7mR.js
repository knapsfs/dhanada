import {
	G as L,
	c as r,
	a as s,
	b as o,
	u as a,
	I as O,
	f as c,
	_ as b,
	l as i,
	J as y,
	F as x,
	e as d,
	r as S,
	y as h,
	g as I,
	h as U,
	i as N,
	o as n,
	n as C,
	Q as B,
	t as m,
} from "./index-C0vapaIV.js";
const A = { class: "crm-card overflow-hidden flex flex-col" },
	M = {
		class: "p-4 sm:p-5 border-b border-outline-gray-1 flex items-center justify-between gap-4 flex-wrap",
	},
	R = { class: "flex items-center gap-3 flex-wrap" },
	D = { class: "p-4 sm:p-6 space-y-3" },
	F = {
		key: 0,
		class: "py-12 text-center text-ink-gray-5 text-xs flex flex-col items-center gap-2",
	},
	G = { class: "pt-0.5" },
	P = { class: "min-w-0 flex-1" },
	Q = { class: "flex items-center gap-2 flex-wrap mb-1" },
	j = { key: 0, class: "text-xs text-ink-gray-6 mb-2 leading-relaxed" },
	q = { class: "flex items-center gap-2.5 text-xs text-ink-gray-6 flex-wrap" },
	E = { class: "flex items-center gap-1 font-medium" },
	K = {
		__name: "TasksPage",
		setup(H) {
			const g = N(),
				{ state: p, toggleTaskStatus: w, openNewTaskModal: z } = U(),
				u = h("Open"),
				f = h(""),
				$ = L(),
				_ = I(() => {
					const l = p.searchQuery.trim().toLowerCase();
					return p.tasks.filter((e) =>
						(u.value === "Open" &&
							!(e.status === "Open" || e.status === "In Progress")) ||
						(u.value === "Completed" && e.status !== "Completed")
							? !1
							: l
							? (e.title && e.title.toLowerCase().includes(l)) ||
							  (e.description && e.description.toLowerCase().includes(l)) ||
							  (e.related_lead && e.related_lead.toLowerCase().includes(l)) ||
							  (e.related_client && e.related_client.toLowerCase().includes(l))
							: !0
					);
				});
			function k(l) {
				return l.status !== "Completed" && l.due_date && l.due_date < $;
			}
			function V(l) {
				return { Urgent: "red", High: "amber", Medium: "blue", Low: "gray" }[l] || "gray";
			}
			async function T(l) {
				const e = l.status === "Completed" ? "Open" : "Completed";
				f.value = l.name;
				try {
					await w(l.name, e);
				} finally {
					f.value = "";
				}
			}
			return (l, e) => (
				n(),
				r("div", A, [
					s("div", M, [
						s("div", R, [
							o(
								a(O),
								{
									modelValue: u.value,
									"onUpdate:modelValue": e[0] || (e[0] = (t) => (u.value = t)),
									options: [
										{ value: "Open", label: "Open" },
										{ value: "Completed", label: "Completed" },
										{ value: "All", label: "All" },
									],
									variant: "subtle",
									size: "sm",
								},
								null,
								8,
								["modelValue"]
							),
							o(
								a(c),
								{
									label: `${_.value.length} tasks`,
									theme: "gray",
									variant: "subtle",
									size: "md",
								},
								null,
								8,
								["label"]
							),
						]),
						o(a(b), {
							variant: "solid",
							theme: "blue",
							size: "sm",
							"icon-left": "lucide-plus",
							label: "Add Task",
							onClick: e[1] || (e[1] = (t) => a(z)()),
						}),
					]),
					s("div", D, [
						_.value.length === 0
							? (n(),
							  r("div", F, [
									a(p).loading
										? (n(),
										  i(a(y), { key: 0, class: "size-5 text-[#032e92]" }))
										: (n(),
										  r(
												x,
												{ key: 1 },
												[
													e[2] ||
														(e[2] = s(
															"span",
															{
																class: "lucide-list-checks size-6 text-ink-gray-4",
																"aria-hidden": "true",
															},
															null,
															-1
														)),
													e[3] ||
														(e[3] = s(
															"p",
															{ class: "font-medium" },
															"No tasks found for this view.",
															-1
														)),
												],
												64
										  )),
							  ]))
							: d("", !0),
						(n(!0),
						r(
							x,
							null,
							S(
								_.value,
								(t) => (
									n(),
									r(
										"div",
										{
											key: t.name,
											class: C([
												"flex items-start gap-3 p-3.5 rounded-5 border transition-all",
												t.status === "Completed"
													? "bg-surface-gray-1 border-outline-gray-1 opacity-65"
													: "bg-surface-base border-outline-gray-1 hover:border-outline-blue-2 hover:bg-surface-blue-1/20",
											]),
										},
										[
											s("div", G, [
												f.value === t.name
													? (n(),
													  i(a(y), {
															key: 0,
															class: "size-4 text-[#032e92]",
													  }))
													: (n(),
													  i(
															a(B),
															{
																key: 1,
																modelValue:
																	t.status === "Completed",
																"onUpdate:modelValue": (v) => T(t),
															},
															null,
															8,
															["modelValue", "onUpdate:modelValue"]
													  )),
											]),
											s("div", P, [
												s("div", Q, [
													s(
														"h3",
														{
															class: C([
																"text-[13px] font-bold truncate",
																t.status === "Completed"
																	? "line-through text-ink-gray-5"
																	: "text-ink-gray-9",
															]),
														},
														m(t.title),
														3
													),
													o(
														a(c),
														{
															label: t.priority || "Medium",
															theme: V(t.priority),
															variant: "subtle",
															size: "md",
														},
														null,
														8,
														["label", "theme"]
													),
													k(t)
														? (n(),
														  i(a(c), {
																key: 0,
																label: "Overdue",
																theme: "red",
																variant: "solid",
																size: "md",
														  }))
														: d("", !0),
												]),
												t.description
													? (n(), r("p", j, m(t.description), 1))
													: d("", !0),
												s("div", q, [
													s("span", E, [
														e[4] ||
															(e[4] = s(
																"span",
																{
																	class: "lucide-clock size-3",
																	"aria-hidden": "true",
																},
																null,
																-1
															)),
														s(
															"span",
															null,
															"Due: " +
																m(t.due_date || "—") +
																" " +
																m(t.due_time || ""),
															1
														),
													]),
													o(
														a(c),
														{
															label: t.activity_type || "General",
															theme: "gray",
															variant: "subtle",
															size: "sm",
														},
														null,
														8,
														["label"]
													),
													t.related_lead
														? (n(),
														  i(
																a(b),
																{
																	key: 0,
																	variant: "subtle",
																	theme: "blue",
																	size: "xs",
																	label: `Lead: ${t.related_lead}`,
																	onClick: (v) =>
																		a(g).push(
																			`/leads/${encodeURIComponent(
																				t.related_lead
																			)}`
																		),
																},
																null,
																8,
																["label", "onClick"]
														  ))
														: d("", !0),
													t.related_client
														? (n(),
														  i(
																a(b),
																{
																	key: 1,
																	variant: "subtle",
																	theme: "green",
																	size: "xs",
																	label: `Client: ${t.related_client}`,
																	onClick: (v) =>
																		a(g).push(
																			`/clients/${encodeURIComponent(
																				t.related_client
																			)}`
																		),
																},
																null,
																8,
																["label", "onClick"]
														  ))
														: d("", !0),
												]),
											]),
										],
										2
									)
								)
							),
							128
						)),
					]),
				])
			);
		},
	};
export { K as default };
