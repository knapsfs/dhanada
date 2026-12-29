import {
	c as p,
	a as i,
	b as a,
	u as l,
	f as $,
	_ as c,
	w as o,
	m as y,
	p as R,
	C as M,
	q as S,
	k as b,
	t as C,
	e as f,
	v as A,
	L as I,
	g as j,
	i as W,
	h as q,
	l as B,
	x as _,
	o as u,
} from "./index-CCWvChXv.js";
import {
	_ as D,
	a as g,
	b as Q,
	c as h,
	d as Y,
	e as G,
} from "./ListRows.vue_vue_type_script_setup_true_lang-BQIm7egd.js";
import { m as H, a as J, b as X, g as Z } from "./crmContactUtils-BvJvsaDs.js";
import { _ as ee, a as te, b as le } from "./SendFormDialog-CoTeSN-B.js";
const se = { class: "crm-card overflow-hidden flex flex-col" },
	ae = {
		class: "p-4 sm:p-5 border-b border-outline-gray-1 flex flex-col sm:flex-row items-center justify-between gap-4",
	},
	ne = { class: "flex items-center gap-3 flex-wrap w-full sm:w-auto" },
	ie = { class: "flex items-center gap-2" },
	oe = { class: "flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap" },
	re = { class: "overflow-x-auto" },
	ue = { class: "min-w-[880px]" },
	ce = { class: "flex items-center gap-1.5 min-w-0" },
	me = { class: "flex justify-end items-center h-7" },
	de = { key: 1, class: "text-ink-gray-4 text-xs select-none" },
	pe = { key: 0, class: "py-12 text-center" },
	fe = { class: "flex flex-col items-center justify-center gap-2" },
	ve = { class: "text-sm font-semibold text-ink-gray-9" },
	_e = { key: 0, class: "text-xs text-ink-gray-6" },
	xe = { class: "min-w-0" },
	ye = {
		class: "text-[13px] font-bold text-ink-gray-9 hover:text-[#032e92] transition-colors truncate",
	},
	be = { key: 0, class: "flex items-center gap-1.5 mt-0.5 flex-wrap" },
	Ce = { class: "min-w-0" },
	ge = { class: "font-semibold text-ink-gray-9" },
	he = { class: "text-xs text-ink-gray-6 truncate" },
	ke = { class: "text-xs font-bold text-ink-gray-9 mb-1" },
	we = { class: "flex items-center justify-end gap-1" },
	$e = { key: 0, class: "max-h-[70vh] overflow-y-auto pr-1 pt-1" },
	Ae = { class: "flex justify-end w-full" },
	ze = { key: 0, class: "max-h-[70vh] overflow-y-auto pr-1 pt-1" },
	Ve = { class: "flex justify-end w-full" },
	Ne = {
		__name: "ClientsPage",
		setup(Le) {
			const x = W(),
				{ state: v, openNewClientModal: E } = q(),
				F = [
					"minmax(295px, 1.5fr)",
					"minmax(160px, 1fr)",
					"minmax(150px, 1fr)",
					"minmax(130px, 0.8fr)",
					"150px",
				],
				n = B({ client: "", contact: "", panKyc: "", investorType: "All", status: "All" }),
				N = _(null),
				z = _(!1),
				d = _(null),
				V = _(!1),
				m = _(null),
				L = _(!1),
				O = [
					{ label: "All Categories", value: "All" },
					{ label: "Individual", value: "Individual" },
					{ label: "Organization", value: "Organization" },
				],
				P = j(() => {
					const s = new Set(["Active", "Inactive", "Deceased"]);
					return (
						(v.clients || []).forEach((e) => {
							e.client_status?.trim() && s.add(e.client_status.trim());
						}),
						[
							{ label: "All Statuses", value: "All" },
							...Array.from(s).map((e) => ({ label: e, value: e })),
						]
					);
				}),
				k = j(() => {
					let s = 0;
					return (
						n.client.trim() && s++,
						n.investorType !== "All" && s++,
						n.contact.trim() && s++,
						n.panKyc.trim() && s++,
						n.status !== "All" && s++,
						s
					);
				});
			function U() {
				(n.client = ""),
					(n.investorType = "All"),
					(n.contact = ""),
					(n.panKyc = ""),
					(n.status = "All"),
					(v.searchQuery = "");
			}
			const w = j(() =>
				(v.clients || []).filter((s) => {
					if (
						n.investorType &&
						n.investorType !== "All" &&
						(s.type || "Individual") !== n.investorType
					)
						return !1;
					if (n.client.trim()) {
						const e = n.client.trim().toLowerCase(),
							t = s.client_name && s.client_name.toLowerCase().includes(e),
							r = s.name && s.name.toLowerCase().includes(e);
						if (!t && !r) return !1;
					}
					if (n.contact.trim()) {
						const e = n.contact.trim().toLowerCase(),
							t = s.mobile_no && String(s.mobile_no).toLowerCase().includes(e),
							r = s.email && s.email.toLowerCase().includes(e);
						if (!t && !r) return !1;
					}
					if (n.panKyc.trim()) {
						const e = n.panKyc.trim().toLowerCase(),
							t = s.pan && s.pan.toLowerCase().includes(e),
							r = (s.kyc_status || "Pending").toLowerCase();
						if (!t && !r.includes(e)) return !1;
					}
					if (n.status !== "All" && (s.client_status || "Active").trim() !== n.status)
						return !1;
					if (v.searchQuery.trim()) {
						const e = v.searchQuery.trim().toLowerCase();
						if (
							!(
								(s.client_name && s.client_name.toLowerCase().includes(e)) ||
								(s.email && s.email.toLowerCase().includes(e)) ||
								(s.mobile_no && String(s.mobile_no).toLowerCase().includes(e)) ||
								(s.pan && s.pan.toLowerCase().includes(e)) ||
								(s.name && s.name.toLowerCase().includes(e))
							)
						)
							return !1;
					}
					return !0;
				})
			);
			function K(s) {
				return Z(s.last_contacted_on, s.days_since_contact, s.is_contact_overdue);
			}
			function T(s) {
				return s ? String(s).replace(/\D/g, "") : "";
			}
			return (s, e) => (
				u(),
				p("div", se, [
					i("div", ae, [
						i("div", ne, [
							i("div", ie, [
								e[10] ||
									(e[10] = i(
										"span",
										{ class: "text-xs font-bold text-ink-gray-9 uppercase" },
										"All Clients",
										-1
									)),
								a(
									l($),
									{
										label: `${w.value.length} ${
											w.value.length === 1 ? "client" : "clients"
										}`,
										theme: "blue",
										variant: "subtle",
										size: "sm",
									},
									null,
									8,
									["label"]
								),
							]),
						]),
						i("div", oe, [
							a(l(c), {
								variant: "outline",
								theme: "blue",
								size: "sm",
								"icon-left": "lucide-shield-check",
								label: "View Nominees",
								onClick: e[0] || (e[0] = (t) => l(x).push("/nominees")),
							}),
							a(l(c), {
								variant: "solid",
								theme: "blue",
								size: "sm",
								"icon-left": "lucide-user-plus",
								label: "New Client",
								onClick: e[1] || (e[1] = (t) => l(E)()),
							}),
						]),
					]),
					i("div", re, [
						i("div", ue, [
							a(
								l(G),
								{
									columns: F,
									divider: "full",
									class: "list-row-px-5",
									style: { "--list-gap": "12px" },
								},
								{
									default: o(() => [
										a(
											l(D),
											{
												class: "bg-surface-gray-1 text-xs font-bold text-ink-gray-6 uppercase py-2.5",
											},
											{
												default: o(() => [
													a(l(g), null, {
														default: o(() => [
															...(e[11] ||
																(e[11] = [y("Client", -1)])),
														]),
														_: 1,
													}),
													a(l(g), null, {
														default: o(() => [
															...(e[12] ||
																(e[12] = [y("Contact", -1)])),
														]),
														_: 1,
													}),
													a(l(g), null, {
														default: o(() => [
															...(e[13] ||
																(e[13] = [y("PAN & KYC", -1)])),
														]),
														_: 1,
													}),
													a(l(g), null, {
														default: o(() => [
															...(e[14] ||
																(e[14] = [y("Status", -1)])),
														]),
														_: 1,
													}),
													a(
														l(g),
														{ class: "justify-end" },
														{
															default: o(() => [
																...(e[15] ||
																	(e[15] = [y("Actions", -1)])),
															]),
															_: 1,
														}
													),
												]),
												_: 1,
											}
										),
										i(
											"div",
											{
												class: "grid items-center gap-3 py-2 px-5 bg-surface-gray-1/60 border-b border-outline-gray-1 text-xs",
												style: R({ gridTemplateColumns: F.join(" ") }),
											},
											[
												i("div", ce, [
													a(
														l(M),
														{
															modelValue: n.investorType,
															"onUpdate:modelValue":
																e[2] ||
																(e[2] = (t) =>
																	(n.investorType = t)),
															trigger: "button",
															options: O,
															variant: "outline",
															size: "sm",
															class: "w-[155px] shrink-0",
														},
														null,
														8,
														["modelValue"]
													),
													a(
														l(S),
														{
															modelValue: n.client,
															"onUpdate:modelValue":
																e[3] ||
																(e[3] = (t) => (n.client = t)),
															type: "search",
															size: "sm",
															variant: "outline",
															placeholder: "Search name...",
															class: "flex-1 min-w-0",
														},
														null,
														8,
														["modelValue"]
													),
												]),
												a(
													l(S),
													{
														modelValue: n.contact,
														"onUpdate:modelValue":
															e[4] ||
															(e[4] = (t) => (n.contact = t)),
														type: "search",
														size: "sm",
														variant: "outline",
														placeholder: "Mobile / email...",
													},
													null,
													8,
													["modelValue"]
												),
												a(
													l(S),
													{
														modelValue: n.panKyc,
														"onUpdate:modelValue":
															e[5] || (e[5] = (t) => (n.panKyc = t)),
														type: "search",
														size: "sm",
														variant: "outline",
														placeholder: "PAN / KYC...",
													},
													null,
													8,
													["modelValue"]
												),
												a(
													l(M),
													{
														modelValue: n.status,
														"onUpdate:modelValue":
															e[6] || (e[6] = (t) => (n.status = t)),
														trigger: "button",
														options: P.value,
														variant: "outline",
														size: "sm",
													},
													null,
													8,
													["modelValue", "options"]
												),
												i("div", me, [
													k.value > 0
														? (u(),
														  b(l(c), {
																key: 0,
																variant: "subtle",
																theme: "red",
																size: "xs",
																"icon-left": "lucide-rotate-ccw",
																label: "Reset",
																onClick: U,
														  }))
														: (u(), p("span", de, "—")),
												]),
											],
											4
										),
										w.value.length === 0
											? (u(),
											  p("div", pe, [
													i("div", fe, [
														e[16] ||
															(e[16] = i(
																"div",
																{
																	class: "w-10 h-10 rounded-full bg-surface-gray-2 flex items-center justify-center text-ink-gray-6",
																},
																[
																	i("span", {
																		class: "lucide-filter size-4",
																		"aria-hidden": "true",
																	}),
																],
																-1
															)),
														i(
															"p",
															ve,
															C(
																l(v).loading
																	? "Loading clients..."
																	: k.value > 0
																	? "No clients match the selected filters"
																	: "No clients found in records."
															),
															1
														),
														k.value > 0
															? (u(),
															  p(
																	"p",
																	_e,
																	" Try adjusting your search criteria or resetting filters "
															  ))
															: f("", !0),
														k.value > 0
															? (u(),
															  b(l(c), {
																	key: 1,
																	variant: "solid",
																	theme: "blue",
																	size: "sm",
																	"icon-left":
																		"lucide-rotate-ccw",
																	label: "Reset All Filters",
																	class: "mt-2",
																	onClick: U,
															  }))
															: f("", !0),
													]),
											  ]))
											: (u(),
											  b(
													l(Y),
													{ key: 1, items: w.value, "row-key": "name" },
													{
														default: o(({ item: t }) => [
															a(
																l(Q),
																{
																	value: t.name,
																	class: "py-3 text-xs hover:bg-surface-blue-1/40 transition-colors",
																},
																{
																	default: o(() => [
																		a(
																			l(h),
																			{
																				class: "cursor-pointer",
																				onClick: (r) =>
																					l(x).push(
																						`/clients/${encodeURIComponent(
																							t.name
																						)}`
																					),
																			},
																			{
																				default: o(() => [
																					i("div", xe, [
																						i(
																							"div",
																							ye,
																							C(
																								t.client_name
																							),
																							1
																						),
																						K(t)
																							.isOverdue
																							? (u(),
																							  p(
																									"div",
																									be,
																									[
																										a(
																											l(
																												$
																											),
																											{
																												label: K(
																													t
																												)
																													.label,
																												theme: "amber",
																												variant:
																													"subtle",
																												size: "sm",
																											},
																											{
																												prefix: o(
																													() => [
																														...(e[17] ||
																															(e[17] =
																																[
																																	i(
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
																							: f(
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
																		a(
																			l(h),
																			{
																				class: "cursor-pointer",
																				onClick: (r) =>
																					l(x).push(
																						`/clients/${encodeURIComponent(
																							t.name
																						)}`
																					),
																			},
																			{
																				default: o(() => [
																					i("div", Ce, [
																						i(
																							"div",
																							ge,
																							C(
																								l(
																									H
																								)(
																									t.mobile_no,
																									4
																								)
																							),
																							1
																						),
																						i(
																							"div",
																							he,
																							C(
																								l(
																									J
																								)(
																									t.email,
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
																		a(
																			l(h),
																			{
																				class: "cursor-pointer",
																				onClick: (r) =>
																					l(x).push(
																						`/clients/${encodeURIComponent(
																							t.name
																						)}`
																					),
																			},
																			{
																				default: o(() => [
																					i(
																						"div",
																						null,
																						[
																							i(
																								"div",
																								ke,
																								C(
																									t.pan
																										? l(
																												X
																										  )(
																												t.pan,
																												4
																										  )
																										: "PAN Pending"
																								),
																								1
																							),
																							a(
																								l(
																									$
																								),
																								{
																									label: `KYC: ${
																										t.kyc_status ||
																										"Pending"
																									}`,
																									theme:
																										t.kyc_status ===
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
																		a(
																			l(h),
																			{
																				class: "cursor-pointer",
																				onClick: (r) =>
																					l(x).push(
																						`/clients/${encodeURIComponent(
																							t.name
																						)}`
																					),
																			},
																			{
																				default: o(() => [
																					a(
																						l($),
																						{
																							label:
																								t.client_status ||
																								"Active",
																							theme:
																								t.client_status ===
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
																		a(
																			l(h),
																			{
																				class: "justify-end",
																			},
																			{
																				default: o(() => [
																					i("div", we, [
																						a(
																							l(A),
																							{
																								text: "Send Form Workflow",
																							},
																							{
																								default:
																									o(
																										() => [
																											a(
																												l(
																													c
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
																															r
																														) => {
																															(N.value =
																																t),
																																(z.value =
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
																						T(
																							t.mobile_no
																						)
																							? (u(),
																							  b(
																									l(
																										A
																									),
																									{
																										key: 0,
																										text: "Call Client",
																									},
																									{
																										default:
																											o(
																												() => [
																													a(
																														l(
																															c
																														),
																														{
																															href: `tel:${T(
																																t.mobile_no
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
																							: f(
																									"",
																									!0
																							  ),
																						T(
																							t.mobile_no
																						)
																							? (u(),
																							  b(
																									l(
																										A
																									),
																									{
																										key: 1,
																										text: "WhatsApp Conversations",
																									},
																									{
																										default:
																											o(
																												() => [
																													a(
																														l(
																															c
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
																																	r
																																) => {
																																	(m.value =
																																		t),
																																		(L.value =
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
																							: f(
																									"",
																									!0
																							  ),
																						a(
																							l(A),
																							{
																								text: "Email Conversations & Compose",
																							},
																							{
																								default:
																									o(
																										() => [
																											a(
																												l(
																													c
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
																															r
																														) => {
																															(d.value =
																																t),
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
					a(
						ee,
						{
							open: z.value,
							"onUpdate:open": e[7] || (e[7] = (t) => (z.value = t)),
							record: N.value || {},
							"reference-doctype": "Client",
						},
						null,
						8,
						["open", "record"]
					),
					a(
						l(I),
						{
							open: V.value,
							"onUpdate:open": e[8] || (e[8] = (t) => (V.value = t)),
							title: `Email Conversations · ${d.value?.client_name || ""}`,
							message: d.value?.email || d.value?.name || "",
							icon: "lucide-mail",
							theme: "blue",
							size: "4xl",
						},
						{
							actions: o(({ close: t }) => [
								i("div", Ae, [
									a(
										l(c),
										{
											variant: "outline",
											theme: "gray",
											label: "Close",
											onClick: t,
										},
										null,
										8,
										["onClick"]
									),
								]),
							]),
							default: o(() => [
								d.value
									? (u(),
									  p("div", $e, [
											a(
												te,
												{
													doctype: "Client",
													"doc-name": d.value.name,
													"contact-email": d.value.email,
													"auto-focus-composer": !0,
												},
												null,
												8,
												["doc-name", "contact-email"]
											),
									  ]))
									: f("", !0),
							]),
							_: 1,
						},
						8,
						["open", "title", "message"]
					),
					a(
						l(I),
						{
							open: L.value,
							"onUpdate:open": e[9] || (e[9] = (t) => (L.value = t)),
							title: `WhatsApp Conversations · ${m.value?.client_name || ""}`,
							message: m.value?.mobile_no
								? `+${m.value.mobile_no}`
								: m.value?.name || "",
							icon: "lucide-message-circle",
							theme: "green",
							size: "4xl",
						},
						{
							actions: o(({ close: t }) => [
								i("div", Ve, [
									a(
										l(c),
										{
											variant: "outline",
											theme: "gray",
											label: "Close",
											onClick: t,
										},
										null,
										8,
										["onClick"]
									),
								]),
							]),
							default: o(() => [
								m.value
									? (u(),
									  p("div", ze, [
											a(
												le,
												{
													doctype: "Client",
													"doc-name": m.value.name,
													"recipient-phone": m.value.mobile_no,
													"contact-name": m.value.client_name,
												},
												null,
												8,
												["doc-name", "recipient-phone", "contact-name"]
											),
									  ]))
									: f("", !0),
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
export { Ne as default };
