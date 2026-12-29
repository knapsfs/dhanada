import {
	c as o,
	a as s,
	d as A,
	b as r,
	u as a,
	_ as d,
	F as y,
	r as z,
	i as B,
	h as M,
	o as i,
	j as f,
	n as k,
	t as c,
	f as v,
	w as m,
	v as C,
	e as b,
	B as O,
	D as V,
	E as q,
	k as E,
	x as L,
} from "./index-CCWvChXv.js";
import { f as F, g as P } from "./crmContactUtils-BvJvsaDs.js";
const R = { class: "h-full flex flex-col space-y-4" },
	T = {
		class: "crm-card p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3",
	},
	G = { class: "flex items-center gap-2 self-end sm:self-center" },
	W = { class: "flex-1 overflow-x-auto pb-4" },
	K = { class: "flex gap-4 min-w-[1280px] items-start" },
	Q = ["onDragover", "onDragleave", "onDrop"],
	U = { class: "flex items-center gap-2 min-w-0" },
	H = { class: "text-xs font-bold truncate" },
	J = { class: "flex-1 overflow-y-auto p-3 space-y-3" },
	X = { key: 0, class: "py-8 text-center text-ink-gray-5 text-xs" },
	Y = ["onDragstart", "onClick"],
	Z = { class: "flex items-start justify-between gap-2 mb-2.5" },
	ee = { class: "flex items-center gap-2.5 min-w-0" },
	te = { class: "min-w-0" },
	se = {
		class: "text-[13px] font-bold text-ink-gray-9 group-hover:text-[#032e92] transition-colors truncate",
	},
	ae = { class: "text-[11px] text-ink-gray-5 font-medium mt-0.5 truncate" },
	ne = { class: "mb-2" },
	le = { class: "mb-2" },
	re = {
		key: 0,
		class: "mb-2 bg-surface-gray-1 border border-outline-gray-1 rounded-4 p-2 text-xs text-ink-gray-8",
	},
	ie = { class: "line-clamp-2 italic font-medium" },
	oe = {
		key: 1,
		class: "text-xs text-ink-gray-6 line-clamp-2 mb-2 bg-surface-gray-1 p-2 rounded-4",
	},
	ue = {
		class: "pt-2 border-t border-outline-gray-1 flex items-center justify-between gap-2 text-xs text-ink-gray-5",
	},
	be = {
		__name: "PipelinePage",
		setup(de) {
			const x = B(),
				{ pipelineLeads: w, updateLeadStatus: $, openNewLeadModal: D } = M(),
				N = [
					{
						id: "New",
						label: "New Inquiries",
						dotClass: "bg-surface-blue-6",
						headerClass: "bg-surface-blue-1 text-ink-blue-8 border-outline-blue-2",
					},
					{
						id: "Interested",
						label: "Interested / Qualified",
						dotClass: "bg-surface-amber-6",
						headerClass: "bg-surface-amber-1 text-ink-amber-8 border-outline-amber-2",
					},
					{
						id: "Nurturing",
						label: "Nurturing / In Follow-up",
						dotClass: "bg-surface-purple-6",
						headerClass:
							"bg-surface-purple-1 text-ink-purple-8 border-outline-purple-2",
					},
					{
						id: "Converted",
						label: "Converted to Client",
						dotClass: "bg-surface-green-6",
						headerClass: "bg-surface-green-1 text-ink-green-8 border-outline-green-2",
					},
					{
						id: "Not Interested",
						label: "Not Interested / Lost",
						dotClass: "bg-surface-gray-5",
						headerClass: "bg-surface-gray-2 text-ink-gray-8 border-outline-gray-2",
					},
				],
				p = L(null),
				u = L(null);
			function _(l) {
				return w.value.filter((e) => e.status === l);
			}
			function g(l) {
				return P(l.last_contacted_on, l.days_since_contact, l.is_contact_overdue);
			}
			function S(l) {
				return l ? String(l).replace(/\D/g, "") : "";
			}
			function I(l) {
				return [
					{
						group: "Move to stage",
						options: N.map((e) => ({
							label: e.label,
							selected: l.status === e.id,
							onClick: () => {
								l.status !== e.id && $(l.name, e.id);
							},
						})),
					},
				];
			}
			async function j(l) {
				const e = p.value;
				if (((u.value = null), (p.value = null), !e)) return;
				const n = w.value.find((t) => t.name === e);
				n && n.status !== l && (await $(e, l));
			}
			return (l, e) => (
				i(),
				o("div", R, [
					s("div", T, [
						e[5] ||
							(e[5] = A(
								'<div class="flex items-center gap-3"><div class="w-9 h-9 rounded-5 bg-surface-blue-1 text-[#032e92] flex items-center justify-center ring-1 ring-outline-blue-2 shrink-0"><span class="lucide-columns-3 size-4" aria-hidden="true"></span></div><div><h2 class="text-sm font-bold text-ink-gray-9 leading-tight"> Lead Pipeline (Kanban) </h2><p class="text-xs text-ink-gray-5 font-medium mt-0.5"> Stage-by-stage visual lead management — drag cards or use stage menu </p></div></div>',
								1
							)),
						s("div", G, [
							r(a(d), {
								variant: "outline",
								theme: "gray",
								size: "sm",
								"icon-left": "lucide-list",
								label: "Table View",
								onClick: e[0] || (e[0] = (n) => a(x).push("/leads")),
							}),
							r(a(d), {
								variant: "solid",
								theme: "blue",
								size: "sm",
								"icon-left": "lucide-plus",
								label: "Add Lead",
								onClick: e[1] || (e[1] = (n) => a(D)("New")),
							}),
						]),
					]),
					s("div", W, [
						s("div", K, [
							(i(),
							o(
								y,
								null,
								z(N, (n) =>
									s(
										"div",
										{
											key: n.id,
											class: k([
												"w-80 shrink-0 bg-surface-gray-1 rounded-6 border flex flex-col max-h-[calc(100vh-210px)] transition-colors",
												u.value === n.id
													? "border-[#032e92] ring-2 ring-[#032e92]/20"
													: "border-outline-gray-1",
											]),
											onDragover: f((t) => (u.value = n.id), ["prevent"]),
											onDragleave: () => {
												u.value === n.id && (u.value = null);
											},
											onDrop: f((t) => j(n.id), ["prevent"]),
										},
										[
											s(
												"div",
												{
													class: k([
														"p-3.5 rounded-t-6 border-b flex items-center justify-between",
														n.headerClass,
													]),
												},
												[
													s("div", U, [
														s(
															"span",
															{
																class: k([
																	"w-2.5 h-2.5 rounded-full shrink-0",
																	n.dotClass,
																]),
															},
															null,
															2
														),
														s("h3", H, c(n.label), 1),
														r(
															a(v),
															{
																label: String(_(n.id).length),
																theme: "gray",
																variant: "solid",
																size: "sm",
															},
															null,
															8,
															["label"]
														),
													]),
													r(
														a(C),
														{ text: `Add new lead to ${n.label}` },
														{
															default: m(() => [
																r(
																	a(d),
																	{
																		variant: "outline",
																		theme: "gray",
																		size: "xs",
																		icon: "lucide-plus",
																		"aria-label": `Add lead to ${n.label}`,
																		onClick: (t) => a(D)(n.id),
																	},
																	null,
																	8,
																	["aria-label", "onClick"]
																),
															]),
															_: 2,
														},
														1032,
														["text"]
													),
												],
												2
											),
											s("div", J, [
												_(n.id).length === 0
													? (i(),
													  o("div", X, " No leads in this stage "))
													: b("", !0),
												(i(!0),
												o(
													y,
													null,
													z(
														_(n.id),
														(t) => (
															i(),
															o(
																"div",
																{
																	key: t.name,
																	draggable: "true",
																	class: "bg-surface-base rounded-5 p-3.5 border border-outline-gray-1 shadow-sm hover:shadow-md hover:border-outline-blue-3 transition-all cursor-pointer group",
																	onDragstart: (h) =>
																		(p.value = t.name),
																	onDragend:
																		e[4] ||
																		(e[4] = (h) => {
																			(p.value = null),
																				(u.value = null);
																		}),
																	onClick: (h) =>
																		a(x).push(
																			`/leads/${encodeURIComponent(
																				t.name
																			)}`
																		),
																},
																[
																	s("div", Z, [
																		s("div", ee, [
																			r(
																				a(O),
																				{
																					label:
																						t.lead_name ||
																						t.name,
																					size: "sm",
																					shape: "circle",
																					theme: "blue",
																					class: "shrink-0",
																				},
																				null,
																				8,
																				["label"]
																			),
																			s("div", te, [
																				s(
																					"h4",
																					se,
																					c(t.lead_name),
																					1
																				),
																				s(
																					"p",
																					ae,
																					c(t.name),
																					1
																				),
																			]),
																		]),
																		s(
																			"div",
																			{
																				class: "shrink-0",
																				onClick:
																					e[2] ||
																					(e[2] =
																						f(() => {}, [
																							"stop",
																						])),
																			},
																			[
																				r(
																					a(V),
																					{
																						options:
																							I(t),
																						align: "end",
																					},
																					{
																						default: m(
																							() => [
																								r(
																									a(
																										d
																									),
																									{
																										variant:
																											"ghost",
																										theme: "gray",
																										size: "xs",
																										icon: "lucide-more-vertical",
																										"aria-label":
																											"Move stage",
																									}
																								),
																							]
																						),
																						_: 1,
																					},
																					8,
																					["options"]
																				),
																			]
																		),
																	]),
																	s("div", ne, [
																		r(
																			a(v),
																			{
																				label:
																					t.product_interest ||
																					"General Inquiry",
																				theme: "blue",
																				variant: "subtle",
																				size: "sm",
																			},
																			null,
																			8,
																			["label"]
																		),
																	]),
																	s("div", le, [
																		r(
																			a(v),
																			{
																				label: g(t).label,
																				theme: g(t)
																					.isOverdue
																					? "amber"
																					: g(t)
																							.status ===
																					  "never_contacted"
																					? "gray"
																					: "blue",
																				variant: "subtle",
																				size: "sm",
																			},
																			q({ _: 2 }, [
																				g(t).isOverdue
																					? {
																							name: "prefix",
																							fn: m(
																								() => [
																									e[6] ||
																										(e[6] =
																											s(
																												"span",
																												{
																													class: "lucide-alert-triangle size-3",
																													"aria-hidden":
																														"true",
																												},
																												null,
																												-1
																											)),
																								]
																							),
																							key: "0",
																					  }
																					: void 0,
																			]),
																			1032,
																			["label", "theme"]
																		),
																	]),
																	t.latest_remark
																		? (i(),
																		  o("div", re, [
																				e[7] ||
																					(e[7] = s(
																						"span",
																						{
																							class: "font-bold text-ink-gray-6 block text-[10px] uppercase mb-0.5",
																						},
																						"Latest Remark",
																						-1
																					)),
																				s(
																					"p",
																					ie,
																					' "' +
																						c(
																							t.latest_remark
																						) +
																						'" ',
																					1
																				),
																		  ]))
																		: b("", !0),
																	t.notes
																		? (i(),
																		  o(
																				"p",
																				oe,
																				c(t.notes),
																				1
																		  ))
																		: b("", !0),
																	s("div", ue, [
																		s(
																			"span",
																			null,
																			c(a(F)(t.creation)),
																			1
																		),
																		s(
																			"div",
																			{
																				class: "flex items-center gap-1.5",
																				onClick:
																					e[3] ||
																					(e[3] =
																						f(() => {}, [
																							"stop",
																						])),
																			},
																			[
																				t.interaction_count >
																				0
																					? (i(),
																					  E(
																							a(v),
																							{
																								key: 0,
																								label: String(
																									t.interaction_count
																								),
																								theme: "gray",
																								variant:
																									"subtle",
																								size: "sm",
																							},
																							{
																								prefix: m(
																									() => [
																										...(e[8] ||
																											(e[8] =
																												[
																													s(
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
																							[
																								"label",
																							]
																					  ))
																					: b("", !0),
																				S(t.mobile_no)
																					? (i(),
																					  o(
																							y,
																							{
																								key: 1,
																							},
																							[
																								r(
																									a(
																										C
																									),
																									{
																										text: "Call Lead",
																									},
																									{
																										default:
																											m(
																												() => [
																													r(
																														a(
																															d
																														),
																														{
																															href: `tel:${S(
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
																								),
																								r(
																									a(
																										C
																									),
																									{
																										text: "Open WhatsApp Conversations",
																									},
																									{
																										default:
																											m(
																												() => [
																													r(
																														a(
																															d
																														),
																														{
																															variant:
																																"subtle",
																															theme: "green",
																															size: "xs",
																															label: "WA",
																															onClick:
																																(
																																	h
																																) =>
																																	a(
																																		x
																																	).push(
																																		{
																																			name: "LeadDetail",
																																			params: {
																																				leadName:
																																					t.name,
																																			},
																																			query: {
																																				tab: "whatsapp",
																																			},
																																		}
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
																							],
																							64
																					  ))
																					: b("", !0),
																			]
																		),
																	]),
																],
																40,
																Y
															)
														)
													),
													128
												)),
											]),
										],
										42,
										Q
									)
								),
								64
							)),
						]),
					]),
				])
			);
		},
	};
export { be as default };
