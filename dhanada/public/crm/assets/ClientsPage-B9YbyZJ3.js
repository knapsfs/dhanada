import {
	c,
	a as l,
	b as s,
	w as n,
	u as t,
	s as B,
	p as d,
	t as u,
	l as w,
	j as D,
	f as $,
	e as y,
	x as R,
	_,
	F as q,
	K,
	O as T,
	k as Y,
	L as I,
	y as m,
	g as Q,
	h as G,
	i as H,
	o as i,
	A as J,
	B as X,
} from "./index-C0vapaIV.js";
import {
	_ as Z,
	a as b,
	b as ee,
	c as g,
	d as te,
	e as ae,
} from "./ListRows.vue_vue_type_script_setup_true_lang-Bq9WT10U.js";
import { a as se, g as le } from "./crmContactUtils-5zuZBmVC.js";
import { _ as ne, a as oe, b as ie } from "./SendFormDialog-Dl3J1bKM.js";
const re = { class: "crm-card overflow-hidden flex flex-col" },
	ue = {
		class: "p-4 sm:p-5 border-b border-outline-gray-1 flex items-center justify-between gap-4 flex-wrap",
	},
	me = { class: "flex-1 min-w-[240px] max-w-md" },
	ce = { class: "text-xs font-semibold text-ink-gray-6" },
	de = { class: "text-ink-gray-9" },
	pe = { class: "overflow-x-auto" },
	ve = { class: "min-w-[980px]" },
	_e = { key: 0, class: "py-12 text-center text-xs text-ink-gray-5 font-medium" },
	fe = { class: "flex items-start gap-2.5 min-w-0" },
	xe = { class: "min-w-0" },
	ke = {
		class: "text-[13px] font-bold text-ink-gray-9 hover:text-[#032e92] transition-colors truncate",
	},
	ye = { class: "flex items-center gap-1.5 mt-0.5 flex-wrap" },
	be = { class: "text-[11px] text-ink-gray-5 font-medium" },
	ge = { key: 1, class: "text-[11px] text-ink-gray-5" },
	Ce = { key: 0, class: "text-xs text-ink-gray-6 italic mt-1 line-clamp-1 max-w-xs" },
	he = { class: "min-w-0" },
	we = { class: "font-semibold text-ink-gray-9" },
	$e = { class: "text-xs text-ink-gray-6 truncate" },
	Re = { class: "font-mono text-xs font-bold text-ink-gray-9 mb-1" },
	ze = { key: 0, class: "inline-flex items-center gap-1.5 font-semibold text-ink-gray-9" },
	Ue = { key: 1, class: "text-ink-gray-6" },
	Fe = { class: "flex items-center justify-end gap-1" },
	Ae = { key: 0, class: "space-y-4 pt-1" },
	Se = { class: "bg-surface-gray-1 rounded-5 p-3.5 border border-outline-gray-1 text-xs" },
	Ve = { class: "text-ink-gray-9 font-medium leading-relaxed whitespace-pre-wrap" },
	Ne = {
		class: "mt-3 pt-2 border-t border-outline-gray-1 flex items-center justify-between gap-3 text-xs text-ink-gray-6 flex-wrap",
	},
	je = { class: "text-ink-gray-9" },
	Le = { key: 1, class: "text-ink-gray-5 italic" },
	Ie = { class: "flex items-center justify-end gap-2 w-full" },
	Ee = { key: 0, class: "max-h-[70vh] overflow-y-auto pr-1 pt-1" },
	Me = { class: "flex justify-end w-full" },
	Oe = { key: 0, class: "max-h-[70vh] overflow-y-auto pr-1 pt-1" },
	We = { class: "flex justify-end w-full" },
	Te = {
		__name: "ClientsPage",
		setup(Pe) {
			const C = H(),
				{ state: z, handleClientUpdated: M } = G(),
				O = [
					"minmax(220px, 2fr)",
					"minmax(175px, 1.4fr)",
					"minmax(145px, 1.2fr)",
					"120px",
					"105px",
					"95px",
					"175px",
				],
				U = m(""),
				r = m(null),
				F = m(!1),
				f = m(""),
				A = m(!1),
				x = m({ type: "", message: "" }),
				E = m(null),
				S = m(!1),
				k = m(null),
				V = m(!1),
				p = m(null),
				N = m(!1),
				j = Q(() => {
					const o = (U.value || z.searchQuery).trim().toLowerCase();
					return o
						? z.clients.filter(
								(e) =>
									(e.client_name && e.client_name.toLowerCase().includes(o)) ||
									(e.email && e.email.toLowerCase().includes(o)) ||
									(e.mobile_no && e.mobile_no.includes(o)) ||
									(e.pan && e.pan.toLowerCase().includes(o)) ||
									(e.name && e.name.toLowerCase().includes(o))
						  )
						: z.clients;
				});
			function h(o) {
				return le(o.last_contacted_on, o.days_since_contact, o.is_contact_overdue);
			}
			function L(o) {
				return o ? String(o).replace(/\D/g, "") : "";
			}
			function W(o) {
				(r.value = o),
					(f.value = ""),
					(x.value = { type: "", message: "" }),
					(F.value = !0);
			}
			async function P() {
				if (!(!f.value.trim() || !r.value)) {
					(A.value = !0), (x.value = { type: "", message: "" });
					try {
						const o = await J.saveContactRemark(
								"Client",
								r.value.name,
								f.value.trim()
							),
							e = {
								...r.value,
								latest_remark: o.latest_remark,
								last_contacted_by: o.last_contacted_by,
								last_contacted_on: o.last_contacted_on,
								days_since_contact: o.days_since_contact,
								is_contact_overdue: o.is_contact_overdue,
							};
						(r.value = e),
							(f.value = ""),
							(x.value = {
								type: "success",
								message: "Latest remark and contact timestamp saved successfully!",
							}),
							X.success("Contact remark saved"),
							M(e);
					} catch (o) {
						x.value = { type: "error", message: o.message || "Failed to save remark" };
					} finally {
						A.value = !1;
					}
				}
			}
			return (o, e) => (
				i(),
				c("div", re, [
					l("div", ue, [
						l("div", me, [
							s(
								t(B),
								{
									modelValue: U.value,
									"onUpdate:modelValue": e[0] || (e[0] = (a) => (U.value = a)),
									type: "search",
									size: "md",
									variant: "outline",
									placeholder: "Search by client name, mobile, PAN, or email...",
								},
								{
									prefix: n(() => [
										...(e[6] ||
											(e[6] = [
												l(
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
						l("div", ce, [
							e[7] || (e[7] = d(" Showing ", -1)),
							l("strong", de, u(j.value.length), 1),
							e[8] || (e[8] = d(" Clients ", -1)),
						]),
					]),
					l("div", pe, [
						l("div", ve, [
							s(
								t(ae),
								{ columns: O, divider: "full", class: "list-row-px-5" },
								{
									default: n(() => [
										s(
											t(Z),
											{
												class: "bg-surface-gray-1 text-xs font-bold text-ink-gray-6 uppercase py-2.5",
											},
											{
												default: n(() => [
													s(t(b), null, {
														default: n(() => [
															...(e[9] ||
																(e[9] = [d("Client", -1)])),
														]),
														_: 1,
													}),
													s(t(b), null, {
														default: n(() => [
															...(e[10] ||
																(e[10] = [d("Contact", -1)])),
														]),
														_: 1,
													}),
													s(t(b), null, {
														default: n(() => [
															...(e[11] ||
																(e[11] = [d("PAN & KYC", -1)])),
														]),
														_: 1,
													}),
													s(t(b), null, {
														default: n(() => [
															...(e[12] ||
																(e[12] = [d("Family Role", -1)])),
														]),
														_: 1,
													}),
													s(t(b), null, {
														default: n(() => [
															...(e[13] ||
																(e[13] = [d("Category", -1)])),
														]),
														_: 1,
													}),
													s(t(b), null, {
														default: n(() => [
															...(e[14] ||
																(e[14] = [d("Status", -1)])),
														]),
														_: 1,
													}),
													s(
														t(b),
														{ class: "justify-end" },
														{
															default: n(() => [
																...(e[15] ||
																	(e[15] = [d("Actions", -1)])),
															]),
															_: 1,
														}
													),
												]),
												_: 1,
											}
										),
										j.value.length === 0
											? (i(),
											  c(
													"div",
													_e,
													u(
														t(z).loading
															? "Loading clients..."
															: "No clients found in records."
													),
													1
											  ))
											: (i(),
											  w(
													t(te),
													{ key: 1, items: j.value, "row-key": "name" },
													{
														default: n(({ item: a }) => [
															s(
																t(ee),
																{
																	value: a.name,
																	class: "py-3 text-xs hover:bg-surface-blue-1/40 transition-colors",
																},
																{
																	default: n(() => [
																		s(
																			t(g),
																			{
																				class: "cursor-pointer",
																				onClick: (v) =>
																					t(C).push(
																						`/clients/${encodeURIComponent(
																							a.name
																						)}`
																					),
																			},
																			{
																				default: n(() => [
																					l("div", fe, [
																						s(
																							t(D),
																							{
																								label:
																									a.client_name ||
																									a.name,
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
																						l(
																							"div",
																							xe,
																							[
																								l(
																									"div",
																									ke,
																									u(
																										a.client_name
																									),
																									1
																								),
																								l(
																									"div",
																									ye,
																									[
																										l(
																											"span",
																											be,
																											u(
																												a.name
																											),
																											1
																										),
																										h(
																											a
																										)
																											.isOverdue
																											? (i(),
																											  w(
																													t(
																														$
																													),
																													{
																														key: 0,
																														label: h(
																															a
																														)
																															.label,
																														theme: "amber",
																														variant:
																															"subtle",
																														size: "sm",
																													},
																													{
																														prefix: n(
																															() => [
																																...(e[16] ||
																																	(e[16] =
																																		[
																																			l(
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
																											: (i(),
																											  c(
																													"span",
																													ge,
																													"· " +
																														u(
																															h(
																																a
																															)
																																.label
																														),
																													1
																											  )),
																									]
																								),
																								a.latest_remark
																									? (i(),
																									  c(
																											"p",
																											Ce,
																											[
																												e[17] ||
																													(e[17] =
																														l(
																															"span",
																															{
																																class: "font-semibold not-italic text-ink-gray-9",
																															},
																															"Remark: ",
																															-1
																														)),
																												d(
																													u(
																														a.latest_remark
																													),
																													1
																												),
																											]
																									  ))
																									: y(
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
																		s(
																			t(g),
																			{
																				class: "cursor-pointer",
																				onClick: (v) =>
																					t(C).push(
																						`/clients/${encodeURIComponent(
																							a.name
																						)}`
																					),
																			},
																			{
																				default: n(() => [
																					l("div", he, [
																						l(
																							"div",
																							we,
																							u(
																								a.mobile_no ||
																									"—"
																							),
																							1
																						),
																						l(
																							"div",
																							$e,
																							u(
																								a.email ||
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
																		s(
																			t(g),
																			{
																				class: "cursor-pointer",
																				onClick: (v) =>
																					t(C).push(
																						`/clients/${encodeURIComponent(
																							a.name
																						)}`
																					),
																			},
																			{
																				default: n(() => [
																					l(
																						"div",
																						null,
																						[
																							l(
																								"div",
																								Re,
																								u(
																									a.pan ||
																										"PAN Pending"
																								),
																								1
																							),
																							s(
																								t(
																									$
																								),
																								{
																									label: `KYC: ${
																										a.kyc_status ||
																										"Pending"
																									}`,
																									theme:
																										a.kyc_status ===
																										"Verified"
																											? "green"
																											: "amber",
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
																					),
																				]),
																				_: 2,
																			},
																			1032,
																			["onClick"]
																		),
																		s(
																			t(g),
																			{
																				class: "cursor-pointer",
																				onClick: (v) =>
																					t(C).push(
																						`/clients/${encodeURIComponent(
																							a.name
																						)}`
																					),
																			},
																			{
																				default: n(() => [
																					a.family
																						? (i(),
																						  c(
																								"span",
																								ze,
																								[
																									e[18] ||
																										(e[18] =
																											l(
																												"span",
																												{
																													class: "lucide-users size-3.5 text-[#032e92]",
																													"aria-hidden":
																														"true",
																												},
																												null,
																												-1
																											)),
																									l(
																										"span",
																										null,
																										u(
																											a.family_role ||
																												"Member"
																										),
																										1
																									),
																								]
																						  ))
																						: (i(),
																						  c(
																								"span",
																								Ue,
																								"Individual"
																						  )),
																				]),
																				_: 2,
																			},
																			1032,
																			["onClick"]
																		),
																		s(
																			t(g),
																			{
																				class: "cursor-pointer",
																				onClick: (v) =>
																					t(C).push(
																						`/clients/${encodeURIComponent(
																							a.name
																						)}`
																					),
																			},
																			{
																				default: n(() => [
																					s(
																						t($),
																						{
																							label:
																								a.investor_category ||
																								"Retail",
																							theme: "gray",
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
																		s(
																			t(g),
																			{
																				class: "cursor-pointer",
																				onClick: (v) =>
																					t(C).push(
																						`/clients/${encodeURIComponent(
																							a.name
																						)}`
																					),
																			},
																			{
																				default: n(() => [
																					s(
																						t($),
																						{
																							label:
																								a.client_status ||
																								"Active",
																							theme:
																								a.client_status ===
																								"Active"
																									? "green"
																									: "gray",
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
																		s(
																			t(g),
																			{
																				class: "justify-end",
																			},
																			{
																				default: n(() => [
																					l("div", Fe, [
																						s(
																							t(R),
																							{
																								text: "Send Form Workflow",
																							},
																							{
																								default:
																									n(
																										() => [
																											s(
																												t(
																													_
																												),
																												{
																													variant:
																														"subtle",
																													theme: "green",
																													size: "xs",
																													icon: "lucide-send",
																													"aria-label":
																														"Send Form Workflow",
																													onClick:
																														(
																															v
																														) => {
																															(E.value =
																																a),
																																(S.value =
																																	!0);
																														},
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
																						s(
																							t(R),
																							{
																								text: "Record / View Contact Remark",
																							},
																							{
																								default:
																									n(
																										() => [
																											s(
																												t(
																													_
																												),
																												{
																													variant:
																														"subtle",
																													theme: "blue",
																													size: "xs",
																													icon: "lucide-message-square",
																													"aria-label":
																														"Contact Remark",
																													onClick:
																														(
																															v
																														) =>
																															W(
																																a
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
																						L(
																							a.mobile_no
																						)
																							? (i(),
																							  w(
																									t(
																										R
																									),
																									{
																										key: 0,
																										text: "Call Client",
																									},
																									{
																										default:
																											n(
																												() => [
																													s(
																														t(
																															_
																														),
																														{
																															href: `tel:${L(
																																a.mobile_no
																															)}`,
																															variant:
																																"subtle",
																															theme: "gray",
																															size: "xs",
																															icon: "lucide-phone",
																															"aria-label":
																																"Call Client",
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
																							: y(
																									"",
																									!0
																							  ),
																						L(
																							a.mobile_no
																						)
																							? (i(),
																							  w(
																									t(
																										R
																									),
																									{
																										key: 1,
																										text: "WhatsApp Conversations",
																									},
																									{
																										default:
																											n(
																												() => [
																													s(
																														t(
																															_
																														),
																														{
																															variant:
																																"subtle",
																															theme: "green",
																															size: "xs",
																															icon: "lucide-message-circle",
																															"aria-label":
																																"WhatsApp Conversations",
																															onClick:
																																(
																																	v
																																) => {
																																	(p.value =
																																		a),
																																		(N.value =
																																			!0);
																																},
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
																							  ))
																							: y(
																									"",
																									!0
																							  ),
																						s(
																							t(R),
																							{
																								text: "Email Conversations & Compose",
																							},
																							{
																								default:
																									n(
																										() => [
																											s(
																												t(
																													_
																												),
																												{
																													variant:
																														"subtle",
																													theme: "blue",
																													size: "xs",
																													icon: "lucide-mail",
																													"aria-label":
																														"Email Conversations",
																													onClick:
																														(
																															v
																														) => {
																															(k.value =
																																a),
																																(V.value =
																																	!0);
																														},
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
					s(
						t(I),
						{
							open: F.value,
							"onUpdate:open": e[2] || (e[2] = (a) => (F.value = a)),
							title: r.value?.client_name || "Contact Remark",
							message: r.value?.name || "",
							icon: "lucide-message-square",
							theme: "blue",
							size: "lg",
						},
						{
							actions: n(({ close: a }) => [
								l("div", Ie, [
									s(
										t(_),
										{
											variant: "outline",
											theme: "gray",
											label: "Close",
											onClick: a,
										},
										null,
										8,
										["onClick"]
									),
									s(
										t(_),
										{
											variant: "solid",
											theme: "blue",
											type: "submit",
											form: "client-remark-form",
											"icon-left": "lucide-save",
											label: "Save Remark",
											loading: A.value,
											disabled: !f.value.trim(),
										},
										null,
										8,
										["loading", "disabled"]
									),
								]),
							]),
							default: n(() => [
								r.value
									? (i(),
									  c("div", Ae, [
											s(
												t($),
												{
													label: h(r.value).label,
													theme: h(r.value).isOverdue
														? "amber"
														: h(r.value).status === "never_contacted"
														? "gray"
														: "blue",
													variant: "subtle",
													size: "md",
												},
												null,
												8,
												["label", "theme"]
											),
											l("div", Se, [
												e[20] ||
													(e[20] = l(
														"span",
														{
															class: "text-[10px] font-bold text-ink-gray-6 uppercase block mb-1",
														},
														"Current Latest Remark",
														-1
													)),
												r.value.latest_remark
													? (i(),
													  c(
															q,
															{ key: 0 },
															[
																l(
																	"p",
																	Ve,
																	' "' +
																		u(r.value.latest_remark) +
																		'" ',
																	1
																),
																l("div", Ne, [
																	l("span", null, [
																		e[19] ||
																			(e[19] = d(
																				"Contacted by: ",
																				-1
																			)),
																		l(
																			"strong",
																			je,
																			u(
																				r.value
																					.last_contacted_by ||
																					"Unknown"
																			),
																			1
																		),
																	]),
																	l(
																		"span",
																		null,
																		u(
																			t(se)(
																				r.value
																					.last_contacted_on
																			)
																		),
																		1
																	),
																]),
															],
															64
													  ))
													: (i(),
													  c(
															"p",
															Le,
															"No contact remark recorded yet."
													  )),
											]),
											x.value.message
												? (i(),
												  w(
														t(K),
														{
															key: 0,
															theme:
																x.value.type === "success"
																	? "green"
																	: "red",
															title: x.value.message,
														},
														null,
														8,
														["theme", "title"]
												  ))
												: y("", !0),
											l(
												"form",
												{
													id: "client-remark-form",
													class: "space-y-3",
													onSubmit: Y(P, ["prevent"]),
												},
												[
													s(
														t(T),
														{
															modelValue: f.value,
															"onUpdate:modelValue":
																e[1] ||
																(e[1] = (a) => (f.value = a)),
															type: "textarea",
															label: "Record New Contact Remark",
															placeholder:
																"Enter client portfolio review notes, follow-up call, or discussion outcome...",
															rows: 3,
														},
														null,
														8,
														["modelValue"]
													),
												],
												32
											),
									  ]))
									: y("", !0),
							]),
							_: 1,
						},
						8,
						["open", "title", "message"]
					),
					s(
						ne,
						{
							open: S.value,
							"onUpdate:open": e[3] || (e[3] = (a) => (S.value = a)),
							record: E.value || {},
							"reference-doctype": "Client",
						},
						null,
						8,
						["open", "record"]
					),
					s(
						t(I),
						{
							open: V.value,
							"onUpdate:open": e[4] || (e[4] = (a) => (V.value = a)),
							title: `Email Conversations · ${k.value?.client_name || ""}`,
							message: k.value?.email || k.value?.name || "",
							icon: "lucide-mail",
							theme: "blue",
							size: "4xl",
						},
						{
							actions: n(({ close: a }) => [
								l("div", Me, [
									s(
										t(_),
										{
											variant: "outline",
											theme: "gray",
											label: "Close",
											onClick: a,
										},
										null,
										8,
										["onClick"]
									),
								]),
							]),
							default: n(() => [
								k.value
									? (i(),
									  c("div", Ee, [
											s(
												oe,
												{
													doctype: "Client",
													"doc-name": k.value.name,
													"contact-email": k.value.email,
													"auto-focus-composer": !0,
												},
												null,
												8,
												["doc-name", "contact-email"]
											),
									  ]))
									: y("", !0),
							]),
							_: 1,
						},
						8,
						["open", "title", "message"]
					),
					s(
						t(I),
						{
							open: N.value,
							"onUpdate:open": e[5] || (e[5] = (a) => (N.value = a)),
							title: `WhatsApp Conversations · ${p.value?.client_name || ""}`,
							message: p.value?.mobile_no
								? `+${p.value.mobile_no}`
								: p.value?.name || "",
							icon: "lucide-message-circle",
							theme: "green",
							size: "4xl",
						},
						{
							actions: n(({ close: a }) => [
								l("div", We, [
									s(
										t(_),
										{
											variant: "outline",
											theme: "gray",
											label: "Close",
											onClick: a,
										},
										null,
										8,
										["onClick"]
									),
								]),
							]),
							default: n(() => [
								p.value
									? (i(),
									  c("div", Oe, [
											s(
												ie,
												{
													doctype: "Client",
													"doc-name": p.value.name,
													"recipient-phone": p.value.mobile_no,
													"contact-name": p.value.client_name,
												},
												null,
												8,
												["doc-name", "recipient-phone", "contact-name"]
											),
									  ]))
									: y("", !0),
							]),
							_: 1,
						},
						8,
						["open", "title", "message"]
					),
				])
			);
		},
	};
export { Te as default };
