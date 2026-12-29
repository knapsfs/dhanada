import {
	Q as de,
	I as R,
	c,
	a as t,
	b as n,
	w as x,
	u as s,
	q as ce,
	_ as b,
	t as p,
	F as q,
	r as E,
	S as pe,
	k as V,
	R as I,
	e as N,
	O as y,
	j as K,
	L as W,
	T as ye,
	x as d,
	g as $,
	i as be,
	h as fe,
	U as ve,
	o,
	n as _e,
	m as ge,
	f as J,
	z as O,
	A as B,
} from "./index-CCWvChXv.js";
import { _ as H } from "./ClientStatusBadge-CgvwzL2S.js";
const xe = { class: "space-y-6" },
	he = { class: "crm-card p-4 sm:p-5 flex items-center justify-between gap-4 flex-wrap" },
	ke = { class: "flex items-center gap-3 flex-wrap" },
	Ce = { class: "min-w-[240px] sm:w-80" },
	we = { class: "flex items-center gap-2 flex-wrap" },
	Fe = { class: "grid grid-cols-1 lg:grid-cols-12 gap-5" },
	Me = { class: "lg:col-span-5 crm-card overflow-hidden flex flex-col" },
	Ve = {
		class: "px-5 py-3.5 border-b border-outline-gray-1 bg-surface-gray-1 flex items-center justify-between",
	},
	Ne = { class: "text-xs font-semibold text-ink-gray-6" },
	$e = { key: 0, class: "p-10 text-center text-xs text-ink-gray-5" },
	Se = { key: 1, class: "divide-y divide-outline-gray-1 max-h-[680px] overflow-y-auto" },
	Ue = ["onClick"],
	Ae = { class: "min-w-0" },
	ze = { class: "font-bold text-sm text-ink-gray-9 truncate" },
	je = { class: "text-xs text-ink-gray-6 mt-1 flex items-center gap-2 flex-wrap" },
	De = { class: "text-ink-gray-9" },
	Re = { class: "lg:col-span-7 crm-card p-5 sm:p-6 space-y-5" },
	qe = { key: 0, class: "py-12 flex flex-col items-center justify-center" },
	Oe = { key: 1, class: "py-14 text-center space-y-2" },
	Be = {
		class: "flex items-start justify-between gap-4 flex-wrap pb-4 border-b border-outline-gray-1",
	},
	He = { class: "text-xl font-extrabold text-ink-gray-9 mt-0.5" },
	Le = {
		class: "rounded-6 bg-[#eef5ff]/70 border border-[#032e92]/15 p-4 flex items-center justify-between gap-3 flex-wrap",
	},
	Pe = { class: "flex items-center gap-2 mt-1 flex-wrap" },
	Ge = { class: "text-sm font-extrabold text-ink-gray-9" },
	Qe = { class: "text-xs text-ink-gray-6 mt-0.5" },
	Te = { class: "space-y-3" },
	Ee = { class: "flex items-center justify-between" },
	Ie = { class: "text-xs font-bold uppercase tracking-wider text-ink-gray-7" },
	Ke = { key: 0, class: "p-6 text-center rounded-6 bg-surface-gray-1 text-xs text-ink-gray-5" },
	We = { key: 1, class: "space-y-2.5" },
	Je = { class: "min-w-0 space-y-1" },
	Xe = { class: "flex items-center gap-2 flex-wrap" },
	Ye = { class: "text-sm font-bold text-ink-gray-9" },
	Ze = { class: "text-xs text-ink-gray-6 flex items-center gap-2 flex-wrap" },
	el = { key: 0 },
	ll = { key: 1 },
	al = { class: "flex items-center gap-2 shrink-0" },
	tl = { class: "grid grid-cols-1 sm:grid-cols-2 gap-4" },
	il = { class: "rounded-6 border border-outline-gray-2 bg-surface-gray-1/60 p-3.5 space-y-3" },
	sl = { class: "grid grid-cols-1 sm:grid-cols-3 gap-3" },
	nl = { class: "flex items-center justify-end gap-2 w-full" },
	ol = { class: "grid grid-cols-1 sm:grid-cols-2 gap-4" },
	rl = { class: "grid grid-cols-1 sm:grid-cols-2 gap-4" },
	ml = { class: "grid grid-cols-1 sm:grid-cols-2 gap-4" },
	ul = { class: "flex items-center justify-end gap-2 w-full" },
	pl = {
		__name: "FamiliesPage",
		props: { familyName: { type: String, default: "" } },
		setup(X) {
			const L = X,
				P = ve(),
				S = be(),
				{ state: r, loadCrmData: G, openNewClientModal: Y, handleClientCreated: Z } = fe(),
				U = d(""),
				f = d(null),
				u = d(null),
				A = d(!1),
				h = d(!1),
				z = d(!1),
				v = d(""),
				m = d({
					member_name: "",
					relation: "Spouse",
					dob: "",
					pan: "",
					mobile_no: "",
					email: "",
				}),
				k = d(!1),
				j = d(!1),
				_ = d(""),
				i = d({
					family_name: "",
					family_head: "",
					member_type: "Family Member",
					member_contact: "",
					relation: "Spouse",
				}),
				C = d(!1),
				w = d(""),
				F = d(""),
				D = $(() => {
					const e = (U.value || r.searchQuery || "").trim().toLowerCase();
					return e
						? (r.families || []).filter(
								(l) =>
									(l.family_name && l.family_name.toLowerCase().includes(e)) ||
									(l.family_head_name &&
										l.family_head_name.toLowerCase().includes(e)) ||
									(l.members || []).some((a) =>
										a.display_name?.toLowerCase().includes(e)
									)
						  )
						: r.families || [];
				});
			function Q(e, l = "") {
				return [
					{ label: "— Select Client —", value: "" },
					...(r.clients || [])
						.filter((a) => !l || a.name !== l)
						.map((a) => ({
							label: `${a.client_name} (${a.status || "Active"})`,
							value: a.name,
						})),
					{
						type: "custom",
						key: `add-new-client-${e}`,
						label: "+ Add New Client...",
						icon: "lucide-user-plus",
						condition: () => !0,
						onClick: () => se(e),
					},
				];
			}
			const ee = $(() => Q("family_head")),
				le = $(() => Q("family_member", i.value.family_head));
			function ae(e) {
				return [
					{ label: "— Select Family Member —", value: "" },
					...(r.familyMembers || []).map((l) => ({
						label: `${l.member_name} (${l.status || "Not a Client"})`,
						value: l.name,
					})),
					{
						type: "custom",
						key: `add-new-fm-${e}`,
						label: "+ Add New Family Member...",
						icon: "lucide-user-plus",
						condition: () => !0,
						onClick: () => ne(e),
					},
				];
			}
			const T = $(
				() =>
					r.identityMasters?.relations || [
						"Spouse",
						"Husband",
						"Wife",
						"Father",
						"Mother",
						"Son",
						"Daughter",
						"Brother",
						"Sister",
						"Grandfather",
						"Grandmother",
						"Grandson",
						"Granddaughter",
					]
			);
			async function g(e) {
				if (e) {
					A.value = !0;
					try {
						(u.value = await O.getFamilyDetails(e)), (f.value = { name: e });
					} catch (l) {
						B.error(l.message || "Failed to load family profile");
					} finally {
						A.value = !1;
					}
				}
			}
			function te(e) {
				(f.value = e), S.replace(`/families/${encodeURIComponent(e.name)}`), g(e.name);
			}
			de(() => {
				const e = L.familyName || P.params.familyName;
				e ? g(String(e)) : r.families?.length > 0 && g(r.families[0].name);
			}),
				R(
					() => r.relationshipRefreshKey,
					() => {
						f.value?.name && g(f.value.name);
					}
				),
				R(
					() => L.familyName || P.params.familyName,
					(e) => {
						e && g(String(e));
					}
				),
				R(
					() => [i.value.member_type, i.value.member_contact],
					([e, l]) => {
						if (e === "Family Member" && l) {
							const a = (r.familyMembers || []).find((M) => M.name === l);
							a?.relation && (i.value.relation = a.relation);
						}
					}
				);
			function ie(e) {
				Y({
					prefill: {
						client_name: e.display_name,
						dob: e.dob || "",
						pan: e.pan || "",
						primary_mobile: e.mobile_no || "",
						primary_email: e.email || "",
					},
					sourceDoctype: "Family Member",
					sourceName: e.member_contact,
				});
			}
			function se(e) {
				(w.value = e), (C.value = !0);
			}
			function ne(e) {
				(F.value = e), (v.value = ""), (h.value = !0);
			}
			function oe(e) {
				(h.value = e), e || (F.value = "");
			}
			async function re(e) {
				if (!e?.name) return;
				const l = Array.isArray(r.clients) ? [...r.clients] : [];
				l.some((a) => a.name === e.name) ||
					(l.unshift({
						name: e.name,
						client_name: e.client_name || e.name,
						status: e.status || "Active",
						classification: e.classification || "Resident",
						type: e.type || "Individual",
					}),
					(r.clients = l)),
					Z(e),
					w.value === "family_head"
						? (i.value.family_head = e.name)
						: w.value === "family_member" &&
						  ((i.value.member_type = "Client"), (i.value.member_contact = e.name)),
					(w.value = ""),
					(C.value = !1);
			}
			async function me() {
				if (((v.value = ""), !m.value.member_name.trim())) {
					v.value = "Member Name is required.";
					return;
				}
				z.value = !0;
				try {
					const e = await O.createFamilyMember(m.value),
						l = Array.isArray(r.familyMembers) ? [...r.familyMembers] : [];
					l.some((a) => a.name === e.name) ||
						(l.unshift({
							name: e.name,
							member_name: e.member_name,
							status: e.status || "Not a Client",
							relation: e.relation || "",
							dob: e.dob || "",
							pan: e.pan || "",
							mobile_no: e.mobile_no || "",
							email: e.email || "",
						}),
						(r.familyMembers = l)),
						F.value === "family_member" &&
							((i.value.member_type = "Family Member"),
							(i.value.member_contact = e.name),
							(i.value.relation =
								e.relation || m.value.relation || i.value.relation || "Spouse")),
						(F.value = ""),
						B.success(`Family Member "${e.member_name}" saved (${e.status}).`),
						(h.value = !1),
						(m.value = {
							member_name: "",
							relation: "Spouse",
							dob: "",
							pan: "",
							mobile_no: "",
							email: "",
						}),
						G(!0).catch(() => {});
				} catch (e) {
					v.value = e.message || "Failed to save family member.";
				} finally {
					z.value = !1;
				}
			}
			async function ue() {
				if (((_.value = ""), !i.value.family_name.trim() || !i.value.family_head)) {
					_.value = "Family Name and Family Head are required.";
					return;
				}
				if (!i.value.member_contact) {
					_.value = "Select at least one family member.";
					return;
				}
				j.value = !0;
				try {
					const e = await O.createFamily({
						family_name: i.value.family_name,
						family_head: i.value.family_head,
						members: [
							{
								member_type: i.value.member_type,
								member_contact: i.value.member_contact,
								relation: i.value.relation,
							},
						],
					});
					B.success(`Family "${e.family.family_name}" created.`),
						(k.value = !1),
						await G(!0),
						(u.value = e),
						(f.value = { name: e.family.name });
				} catch (e) {
					_.value = e.message || "Failed to create family.";
				} finally {
					j.value = !1;
				}
			}
			return (e, l) => (
				o(),
				c("div", xe, [
					t("div", he, [
						t("div", ke, [
							t("div", Ce, [
								n(
									s(ce),
									{
										modelValue: U.value,
										"onUpdate:modelValue":
											l[0] || (l[0] = (a) => (U.value = a)),
										type: "search",
										size: "md",
										variant: "outline",
										placeholder: "Search family, head, member...",
									},
									{
										prefix: x(() => [
											...(l[17] ||
												(l[17] = [
													t(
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
						]),
						t("div", we, [
							n(s(b), {
								variant: "solid",
								theme: "blue",
								size: "sm",
								"icon-left": "lucide-plus",
								label: "Create Family",
								onClick: l[1] || (l[1] = (a) => (k.value = !0)),
							}),
						]),
					]),
					t("div", Fe, [
						t("div", Me, [
							t("div", Ve, [
								l[18] ||
									(l[18] = t(
										"h3",
										{
											class: "text-xs font-bold uppercase tracking-wider text-ink-gray-7",
										},
										" Families ",
										-1
									)),
								t("span", Ne, p(D.value.length) + " total ", 1),
							]),
							D.value.length === 0
								? (o(),
								  c(
										"div",
										$e,
										" No families found. Create a Family grouping using an existing Client as Head. "
								  ))
								: (o(),
								  c("div", Se, [
										(o(!0),
										c(
											q,
											null,
											E(
												D.value,
												(a) => (
													o(),
													c(
														"button",
														{
															key: a.name,
															type: "button",
															class: _e([
																"w-full text-left p-4 transition-colors flex items-start justify-between gap-3 cursor-pointer",
																f.value?.name === a.name
																	? "bg-surface-blue-1/70 border-l-4 border-[#032e92]"
																	: "hover:bg-surface-gray-1/70",
															]),
															onClick: (M) => te(a),
														},
														[
															t("div", Ae, [
																t("div", ze, p(a.family_name), 1),
																t("div", je, [
																	t("span", null, [
																		l[19] ||
																			(l[19] = ge(
																				" Head: ",
																				-1
																			)),
																		t(
																			"strong",
																			De,
																			p(a.family_head_name),
																			1
																		),
																	]),
																	n(
																		H,
																		{
																			status: a.family_head_status,
																		},
																		null,
																		8,
																		["status"]
																	),
																]),
															]),
															n(
																s(J),
																{
																	label: `${
																		a.member_count || 0
																	} members`,
																	theme: "blue",
																	variant: "subtle",
																	size: "sm",
																	class: "shrink-0",
																},
																null,
																8,
																["label"]
															),
														],
														10,
														Ue
													)
												)
											),
											128
										)),
								  ])),
						]),
						t("div", Re, [
							A.value
								? (o(),
								  c("div", qe, [
										n(s(pe), { class: "size-6 text-[#032e92] mb-2" }),
										l[20] ||
											(l[20] = t(
												"p",
												{ class: "text-xs text-ink-gray-6" },
												"Loading family relationships...",
												-1
											)),
								  ]))
								: u.value
								? (o(),
								  c(
										q,
										{ key: 2 },
										[
											t("div", Be, [
												t("div", null, [
													l[22] ||
														(l[22] = t(
															"span",
															{
																class: "text-[11px] font-bold uppercase tracking-wider text-[#032e92]",
															},
															" Family Profile ",
															-1
														)),
													t("h2", He, p(u.value.family.family_name), 1),
												]),
											]),
											t("div", Le, [
												t("div", null, [
													l[23] ||
														(l[23] = t(
															"span",
															{
																class: "text-[11px] font-bold uppercase tracking-wider text-[#032e92]",
															},
															" Family Head ",
															-1
														)),
													t("div", Pe, [
														t(
															"span",
															Ge,
															p(
																u.value.head_client?.client_name ||
																	u.value.family.family_head
															),
															1
														),
														n(
															H,
															{
																status:
																	u.value.head_client?.status ||
																	"Active",
															},
															null,
															8,
															["status"]
														),
													]),
													t(
														"p",
														Qe,
														p(
															u.value.head_client?.pan
																? `PAN: ${u.value.head_client.pan}`
																: ""
														) +
															" " +
															p(
																u.value.head_client?.primary_mobile
																	? ` · ${u.value.head_client.primary_mobile}`
																	: ""
															),
														1
													),
												]),
												n(s(b), {
													variant: "outline",
													theme: "blue",
													size: "xs",
													"icon-right": "lucide-external-link",
													label: "Open Client Profile",
													onClick:
														l[2] ||
														(l[2] = (a) =>
															s(S).push(
																`/clients/${encodeURIComponent(
																	u.value.family.family_head
																)}`
															)),
												}),
											]),
											t("div", Te, [
												t("div", Ee, [
													t(
														"h3",
														Ie,
														" Family Members (" +
															p(u.value.members.length) +
															") ",
														1
													),
												]),
												u.value.members.length === 0
													? (o(),
													  c(
															"div",
															Ke,
															" No members added to this family yet. "
													  ))
													: (o(),
													  c("div", We, [
															(o(!0),
															c(
																q,
																null,
																E(
																	u.value.members,
																	(a) => (
																		o(),
																		c(
																			"div",
																			{
																				key: `${a.member_type}-${a.member_contact}`,
																				class: "p-3.5 rounded-6 border border-outline-gray-2 bg-white flex items-center justify-between gap-3 flex-wrap",
																			},
																			[
																				t("div", Je, [
																					t("div", Xe, [
																						t(
																							"span",
																							Ye,
																							p(
																								a.display_name
																							),
																							1
																						),
																						n(
																							s(J),
																							{
																								label:
																									a.relation ||
																									"Member",
																								theme: "blue",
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
																						n(
																							H,
																							{
																								status: a.client_status,
																							},
																							null,
																							8,
																							[
																								"status",
																							]
																						),
																					]),
																					t("div", Ze, [
																						t(
																							"span",
																							null,
																							"Source: " +
																								p(
																									a.member_type
																								),
																							1
																						),
																						a.pan
																							? (o(),
																							  c(
																									"span",
																									el,
																									"· PAN: " +
																										p(
																											a.pan
																										),
																									1
																							  ))
																							: N(
																									"",
																									!0
																							  ),
																						a.mobile_no
																							? (o(),
																							  c(
																									"span",
																									ll,
																									"· " +
																										p(
																											a.mobile_no
																										),
																									1
																							  ))
																							: N(
																									"",
																									!0
																							  ),
																					]),
																				]),
																				t("div", al, [
																					a.linked_client
																						? (o(),
																						  V(
																								s(
																									b
																								),
																								{
																									key: 0,
																									variant:
																										"outline",
																									theme: "blue",
																									size: "xs",
																									"icon-right":
																										"lucide-external-link",
																									label: `Client: ${
																										a.linked_client_name ||
																										a.linked_client
																									}`,
																									onClick:
																										(
																											M
																										) =>
																											s(
																												S
																											).push(
																												`/clients/${encodeURIComponent(
																													a.linked_client
																												)}`
																											),
																								},
																								null,
																								8,
																								[
																									"label",
																									"onClick",
																								]
																						  ))
																						: (o(),
																						  V(
																								s(
																									b
																								),
																								{
																									key: 1,
																									variant:
																										"solid",
																									theme: "blue",
																									size: "xs",
																									"icon-left":
																										"lucide-user-plus",
																									label: "Convert to Client",
																									onClick:
																										(
																											M
																										) =>
																											ie(
																												a
																											),
																								},
																								null,
																								8,
																								[
																									"onClick",
																								]
																						  )),
																				]),
																			]
																		)
																	)
																),
																128
															)),
													  ])),
											]),
										],
										64
								  ))
								: (o(),
								  c("div", Oe, [
										...(l[21] ||
											(l[21] = [
												t(
													"span",
													{
														class: "lucide-users size-8 text-ink-gray-4 mx-auto block",
														"aria-hidden": "true",
													},
													null,
													-1
												),
												t(
													"p",
													{ class: "text-sm font-bold text-ink-gray-8" },
													" Select a Family to view its profile ",
													-1
												),
												t(
													"p",
													{ class: "text-xs text-ink-gray-5" },
													" Inspect Family Head, Member relationships, live Client statuses, and Convert to Client actions. ",
													-1
												),
											])),
								  ])),
						]),
					]),
					n(
						s(W),
						{
							open: k.value,
							title: "Create Family Group",
							message:
								"Group a Client Head with Clients or independent Family Members",
							icon: "lucide-users",
							theme: "blue",
							size: "3xl",
							dismissible: !1,
							"onUpdate:open": l[9] || (l[9] = (a) => (k.value = a)),
						},
						{
							actions: x(({ close: a }) => [
								t("div", nl, [
									n(
										s(b),
										{
											variant: "outline",
											theme: "gray",
											label: "Cancel",
											onClick: a,
										},
										null,
										8,
										["onClick"]
									),
									n(
										s(b),
										{
											variant: "solid",
											theme: "blue",
											type: "submit",
											form: "new-family-form",
											label: "Create Family",
											loading: j.value,
										},
										null,
										8,
										["loading"]
									),
								]),
							]),
							default: x(() => [
								t(
									"form",
									{
										id: "new-family-form",
										class: "space-y-4 pt-1",
										onSubmit: K(ue, ["prevent"]),
									},
									[
										_.value
											? (o(),
											  V(s(I), { key: 0, message: _.value }, null, 8, [
													"message",
											  ]))
											: N("", !0),
										t("div", tl, [
											n(
												s(y),
												{
													modelValue: i.value.family_name,
													"onUpdate:modelValue":
														l[3] ||
														(l[3] = (a) => (i.value.family_name = a)),
													label: "Family Name",
													placeholder: "e.g. Satyam Raj Family",
													required: "",
												},
												null,
												8,
												["modelValue"]
											),
											n(
												s(y),
												{
													modelValue: i.value.family_head,
													"onUpdate:modelValue":
														l[4] ||
														(l[4] = (a) => (i.value.family_head = a)),
													type: "combobox",
													trigger: "button",
													label: "Family Head (Client)",
													options: ee.value,
													placeholder: "— Select Client —",
													required: "",
												},
												null,
												8,
												["modelValue", "options"]
											),
										]),
										t("div", il, [
											l[24] ||
												(l[24] = t(
													"div",
													{
														class: "text-xs font-bold uppercase text-ink-gray-7",
													},
													" First Family Member (Required) ",
													-1
												)),
											t("div", sl, [
												n(
													s(y),
													{
														modelValue: i.value.member_type,
														"onUpdate:modelValue": [
															l[5] ||
																(l[5] = (a) =>
																	(i.value.member_type = a)),
															l[6] ||
																(l[6] = (a) =>
																	(i.value.member_contact = "")),
														],
														type: "combobox",
														trigger: "button",
														label: "Member Source",
														options: ["Family Member", "Client"],
													},
													null,
													8,
													["modelValue"]
												),
												n(
													s(y),
													{
														modelValue: i.value.member_contact,
														"onUpdate:modelValue":
															l[7] ||
															(l[7] = (a) =>
																(i.value.member_contact = a)),
														type: "combobox",
														trigger: "button",
														label: "Select Person",
														options:
															i.value.member_type === "Client"
																? le.value
																: ae("family_member"),
														placeholder:
															i.value.member_type === "Client"
																? "— Select Client —"
																: "— Select Family Member —",
														required: "",
													},
													null,
													8,
													["modelValue", "options", "placeholder"]
												),
												n(
													s(y),
													{
														modelValue: i.value.relation,
														"onUpdate:modelValue":
															l[8] ||
															(l[8] = (a) => (i.value.relation = a)),
														type: "combobox",
														trigger: "button",
														label: "Relation",
														options: T.value,
														required: "",
													},
													null,
													8,
													["modelValue", "options"]
												),
											]),
										]),
									],
									32
								),
							]),
							_: 1,
						},
						8,
						["open"]
					),
					n(
						s(W),
						{
							open: h.value,
							title: "Add Family Member Record",
							message:
								"A Family Member can exist independently without being a Client, or auto-link if strong identity match exists",
							icon: "lucide-user-plus",
							theme: "blue",
							size: "3xl",
							dismissible: !1,
							"onUpdate:open": oe,
						},
						{
							actions: x(({ close: a }) => [
								t("div", ul, [
									n(
										s(b),
										{
											variant: "outline",
											theme: "gray",
											label: "Cancel",
											onClick: a,
										},
										null,
										8,
										["onClick"]
									),
									n(
										s(b),
										{
											variant: "solid",
											theme: "blue",
											type: "submit",
											form: "new-fm-form",
											label: "Save Family Member",
											loading: z.value,
										},
										null,
										8,
										["loading"]
									),
								]),
							]),
							default: x(() => [
								t(
									"form",
									{
										id: "new-fm-form",
										class: "space-y-4 pt-1",
										onSubmit: K(me, ["prevent"]),
									},
									[
										v.value
											? (o(),
											  V(s(I), { key: 0, message: v.value }, null, 8, [
													"message",
											  ]))
											: N("", !0),
										t("div", ol, [
											n(
												s(y),
												{
													modelValue: m.value.member_name,
													"onUpdate:modelValue":
														l[10] ||
														(l[10] = (a) => (m.value.member_name = a)),
													label: "Member Name",
													placeholder: "e.g. Anshika Bajpai",
													required: "",
												},
												null,
												8,
												["modelValue"]
											),
											n(
												s(y),
												{
													modelValue: m.value.relation,
													"onUpdate:modelValue":
														l[11] ||
														(l[11] = (a) => (m.value.relation = a)),
													type: "combobox",
													trigger: "button",
													label: "Default Relationship",
													options: T.value,
												},
												null,
												8,
												["modelValue", "options"]
											),
										]),
										t("div", rl, [
											n(
												s(y),
												{
													modelValue: m.value.dob,
													"onUpdate:modelValue":
														l[12] ||
														(l[12] = (a) => (m.value.dob = a)),
													type: "date",
													label: "Date of Birth",
												},
												null,
												8,
												["modelValue"]
											),
											n(
												s(y),
												{
													modelValue: m.value.pan,
													"onUpdate:modelValue":
														l[13] ||
														(l[13] = (a) => (m.value.pan = a)),
													label: "PAN (Optional)",
													placeholder: "ABCDE1234F",
													maxlength: "10",
												},
												null,
												8,
												["modelValue"]
											),
										]),
										t("div", ml, [
											n(
												s(y),
												{
													modelValue: m.value.mobile_no,
													"onUpdate:modelValue":
														l[14] ||
														(l[14] = (a) => (m.value.mobile_no = a)),
													type: "tel",
													label: "Mobile Number",
													placeholder: "10-digit mobile",
												},
												null,
												8,
												["modelValue"]
											),
											n(
												s(y),
												{
													modelValue: m.value.email,
													"onUpdate:modelValue":
														l[15] ||
														(l[15] = (a) => (m.value.email = a)),
													type: "email",
													label: "Email Address",
													placeholder: "name@example.com",
												},
												null,
												8,
												["modelValue"]
											),
										]),
									],
									32
								),
							]),
							_: 1,
						},
						8,
						["open"]
					),
					n(
						ye,
						{
							open: C.value,
							"onUpdate:open": l[16] || (l[16] = (a) => (C.value = a)),
							dismissible: !1,
							onCreated: re,
						},
						null,
						8,
						["open"]
					),
				])
			);
		},
	};
export { pl as default };
