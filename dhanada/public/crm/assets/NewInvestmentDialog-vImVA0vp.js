import {
	x as C,
	I as H,
	o as y,
	c as N,
	b as o,
	w as O,
	a as m,
	j as me,
	k as M,
	u as n,
	R as G,
	e as k,
	O as i,
	t as Ie,
	f as Q,
	_ as T,
	L as de,
	T as al,
	F as Ve,
	z as J,
	A as ae,
	g as b,
	ac as te,
	h as Ue,
	V as _e,
	r as tl,
	n as nl,
} from "./index-CCWvChXv.js";
import { f as xe, s as ol, v as il } from "./nomineeShareUtils-B-K58zUX.js";
const ul = { class: "grid grid-cols-1 sm:grid-cols-2 gap-4" },
	rl = {
		key: 1,
		class: "rounded-6 border border-outline-blue-2 bg-surface-blue-1/40 p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center",
	},
	sl = { class: "mt-1 flex items-center gap-2" },
	ml = { class: "text-sm font-bold text-ink-gray-9" },
	dl = { class: "rounded-6 border border-outline-gray-2 bg-surface-gray-1/70 p-4 space-y-4" },
	pl = { class: "grid grid-cols-1 sm:grid-cols-2 gap-4" },
	vl = { class: "flex items-center justify-end gap-2 w-full" },
	cl = { class: "grid grid-cols-1 sm:grid-cols-2 gap-4" },
	bl = { class: "sm:col-span-2" },
	yl = { class: "flex items-center justify-end gap-2 w-full" },
	le = "__CREATE_NEW_FAMILY__",
	gl = {
		__name: "AddFamilyRelationDialog",
		props: {
			open: { type: Boolean, default: !1 },
			clientName: { type: String, required: !0 },
			clientDisplayName: { type: String, default: "Client" },
			familyMemberships: { type: Array, default: () => [] },
		},
		emits: ["update:open", "saved"],
		setup(L, { emit: pe }) {
			const ve = [
					{ label: "Existing Client", value: "Client" },
					{ label: "Existing Family Member", value: "Family Member" },
				],
				U = L,
				W = pe,
				{ state: f, loadCrmData: w, handleClientCreated: ce } = Ue(),
				d = C(q()),
				F = C(A()),
				$ = C(!1),
				_ = C(!1),
				R = C(!1),
				P = C(""),
				l = C(!1),
				c = C("");
			function q() {
				return {
					targetFamily: U.familyMemberships?.[0]?.name || le,
					newFamilyName: `${U.clientDisplayName || "Client"} Family`,
					memberSource: "Client",
					memberContact: "",
					relation: "Spouse",
				};
			}
			function A() {
				return { member_name: "", dob: "", pan: "", mobile_no: "", email: "" };
			}
			const j = b(() => {
					const p = new Set((U.familyMemberships || []).map((s) => s.name));
					return [
						...(U.familyMemberships || []).map((s) => ({
							label: `${s.family_name} (Current Family)`,
							value: s.name,
						})),
						...(f.families || [])
							.filter((s) => !p.has(s.name))
							.map((s) => ({
								label: `${s.family_name} (Head: ${
									s.family_head_name || s.family_head
								})`,
								value: s.name,
							})),
						{
							label: `+ Create New Family (${U.clientDisplayName} as Head)`,
							value: le,
						},
					];
				}),
				K = b(
					() =>
						f.identityMasters?.relations || [
							"Spouse",
							"Husband",
							"Wife",
							"Father",
							"Mother",
							"Son",
							"Daughter",
							"Brother",
							"Sister",
						]
				),
				I = b(() => {
					const p =
						(U.familyMemberships || []).find((r) => r.name === d.value.targetFamily) ||
						(f.families || []).find((r) => r.name === d.value.targetFamily);
					return p
						? new Set(
								(p.members || []).map(
									(r) => `${r.member_type}:::${r.member_contact}`
								)
						  )
						: new Set();
				}),
				V = b(() => [
					{ label: "— Select Client —", value: "" },
					...(f.clients || [])
						.filter(
							(p) => p.name !== U.clientName && !I.value.has(`Client:::${p.name}`)
						)
						.map((p) => ({
							label: `${p.client_name} (${p.status || "Active"})`,
							value: p.name,
						})),
					{
						type: "custom",
						key: "add-new-client",
						label: "+ Add New Client...",
						icon: "lucide-user-plus",
						condition: () => !0,
						onClick: ne,
					},
				]),
				z = b(() => [
					{ label: "— Select Family Member —", value: "" },
					...(f.familyMembers || [])
						.filter((p) => !I.value.has(`Family Member:::${p.name}`))
						.map((p) => ({
							label: `${p.member_name} (${p.status || "Not a Client"})`,
							value: p.name,
						})),
					{
						type: "custom",
						key: "create-new-family-member",
						label: "+ Create New Family Member...",
						icon: "lucide-user-plus",
						condition: () => !0,
						onClick: g,
					},
				]);
			H(
				() => U.open,
				(p) => {
					p &&
						((c.value = ""),
						(P.value = ""),
						($.value = !1),
						(_.value = !1),
						(d.value = q()),
						(F.value = A()));
				}
			),
				H(
					() => d.value.memberSource,
					() => {
						(d.value.memberContact = ""), (c.value = "");
					}
				);
			function g() {
				(P.value = ""), ($.value = !0);
			}
			function ne() {
				_.value = !0;
			}
			function X(p) {
				p || (($.value = !1), (P.value = ""), (F.value = A()));
			}
			async function Y(p) {
				if (!p?.name) return;
				const r = Array.isArray(f.clients) ? [...f.clients] : [];
				r.some((s) => s.name === p.name) ||
					(r.unshift({
						name: p.name,
						client_name: p.client_name || p.name,
						status: p.status || "Active",
						classification: p.classification || "Resident",
						type: p.type || "Individual",
					}),
					(f.clients = r)),
					ce(p),
					d.value.memberSource !== "Client" &&
						((d.value.memberSource = "Client"), await te()),
					(d.value.memberContact = p.name),
					(_.value = !1);
			}
			async function oe() {
				P.value = "";
				const p = (F.value.member_name || "").trim();
				if (!p) {
					P.value = "Member Full Name is required.";
					return;
				}
				R.value = !0;
				try {
					const r = await J.createFamilyMember({
							...F.value,
							member_name: p,
							relation: d.value.relation,
						}),
						s = Array.isArray(f.familyMembers) ? [...f.familyMembers] : [];
					s.some((Z) => Z.name === r.name) ||
						(s.unshift({
							name: r.name,
							member_name: r.member_name,
							status: r.status || "Not a Client",
							relation: r.relation || "",
							dob: r.dob || "",
							pan: r.pan || "",
							mobile_no: r.mobile_no || "",
							email: r.email || "",
						}),
						(f.familyMembers = s)),
						d.value.memberSource !== "Family Member" &&
							((d.value.memberSource = "Family Member"), await te()),
						(d.value.memberContact = r.name),
						($.value = !1),
						(F.value = A()),
						ae.success(`Family Member "${r.member_name}" created and selected.`),
						w(!0).catch(() => {});
				} catch (r) {
					P.value = r.message || "Failed to create family member.";
				} finally {
					R.value = !1;
				}
			}
			async function E() {
				if (((c.value = ""), !d.value.relation)) {
					c.value = "Relationship is required.";
					return;
				}
				if (d.value.targetFamily === le && !d.value.newFamilyName.trim()) {
					c.value = "New Family Name is required.";
					return;
				}
				if (!d.value.memberContact) {
					c.value = `Please select a ${d.value.memberSource}.`;
					return;
				}
				l.value = !0;
				try {
					d.value.targetFamily === le
						? (await J.createFamily({
								family_name: d.value.newFamilyName.trim(),
								family_head: U.clientName,
								members: [
									{
										member_type: d.value.memberSource,
										member_contact: d.value.memberContact,
										relation: d.value.relation,
									},
								],
						  }),
						  ae.success(
								`Family "${d.value.newFamilyName.trim()}" created with relationship.`
						  ))
						: (await J.addFamilyMemberEntry({
								family_name: d.value.targetFamily,
								member_type: d.value.memberSource,
								member_contact: d.value.memberContact,
								relation: d.value.relation,
						  }),
						  ae.success("Family relationship added.")),
						await w(!0),
						W("saved", {
							memberType: d.value.memberSource,
							memberContact: d.value.memberContact,
							relation: d.value.relation,
						}),
						W("update:open", !1);
				} catch (p) {
					c.value = p.message || "Failed to save family relationship.";
				} finally {
					l.value = !1;
				}
			}
			return (p, r) => (
				y(),
				N(
					Ve,
					null,
					[
						o(
							n(de),
							{
								open: L.open,
								title: "Add Family Member & Relationship",
								message:
									"Link an existing Client, Family Member, or create a new independent Family Member",
								icon: "lucide-users",
								theme: "blue",
								size: "3xl",
								dismissible: !1,
								"onUpdate:open": r[6] || (r[6] = (s) => W("update:open", s)),
							},
							{
								actions: O(({ close: s }) => [
									m("div", vl, [
										o(
											n(T),
											{
												variant: "outline",
												theme: "gray",
												label: "Cancel",
												disabled: l.value,
												onClick: s,
											},
											null,
											8,
											["disabled", "onClick"]
										),
										o(
											n(T),
											{
												variant: "solid",
												theme: "blue",
												type: "submit",
												form: "add-family-relation-form",
												label: "Save Family Relationship",
												"icon-left": "lucide-check",
												loading: l.value,
											},
											null,
											8,
											["loading"]
										),
									]),
								]),
								default: O(() => [
									m(
										"form",
										{
											id: "add-family-relation-form",
											class: "space-y-4 pt-1",
											onSubmit: me(E, ["prevent"]),
										},
										[
											c.value
												? (y(),
												  M(n(G), { key: 0, message: c.value }, null, 8, [
														"message",
												  ]))
												: k("", !0),
											m("div", ul, [
												o(
													n(i),
													{
														modelValue: d.value.targetFamily,
														"onUpdate:modelValue":
															r[0] ||
															(r[0] = (s) =>
																(d.value.targetFamily = s)),
														type: "combobox",
														trigger: "button",
														label: "Target Family",
														options: j.value,
														required: "",
													},
													null,
													8,
													["modelValue", "options"]
												),
												o(
													n(i),
													{
														modelValue: d.value.relation,
														"onUpdate:modelValue":
															r[1] ||
															(r[1] = (s) => (d.value.relation = s)),
														type: "combobox",
														trigger: "button",
														label: "Relationship",
														options: K.value,
														required: "",
													},
													null,
													8,
													["modelValue", "options"]
												),
											]),
											d.value.targetFamily === le
												? (y(),
												  N("div", rl, [
														o(
															n(i),
															{
																modelValue: d.value.newFamilyName,
																"onUpdate:modelValue":
																	r[2] ||
																	(r[2] = (s) =>
																		(d.value.newFamilyName =
																			s)),
																label: "New Family Name",
																placeholder: `${L.clientDisplayName} Family`,
																required: "",
															},
															null,
															8,
															["modelValue", "placeholder"]
														),
														m("div", null, [
															r[13] ||
																(r[13] = m(
																	"span",
																	{
																		class: "text-[11px] font-bold uppercase text-ink-gray-5 block",
																	},
																	" Family Head (Primary Client) ",
																	-1
																)),
															m("div", sl, [
																m(
																	"span",
																	ml,
																	Ie(L.clientDisplayName),
																	1
																),
																o(n(Q), {
																	label: "Head of Family",
																	theme: "blue",
																	variant: "subtle",
																	size: "sm",
																}),
															]),
														]),
												  ]))
												: k("", !0),
											m("div", dl, [
												m("div", pl, [
													o(
														n(i),
														{
															modelValue: d.value.memberSource,
															"onUpdate:modelValue":
																r[3] ||
																(r[3] = (s) =>
																	(d.value.memberSource = s)),
															type: "combobox",
															trigger: "button",
															label: "Member Source",
															options: ve,
														},
														null,
														8,
														["modelValue"]
													),
													d.value.memberSource === "Client"
														? (y(),
														  M(
																n(i),
																{
																	key: 0,
																	modelValue:
																		d.value.memberContact,
																	"onUpdate:modelValue":
																		r[4] ||
																		(r[4] = (s) =>
																			(d.value.memberContact =
																				s)),
																	type: "combobox",
																	trigger: "button",
																	label: "Select Client",
																	options: V.value,
																	placeholder:
																		"— Select Client —",
																	required: "",
																},
																null,
																8,
																["modelValue", "options"]
														  ))
														: (y(),
														  M(
																n(i),
																{
																	key: 1,
																	modelValue:
																		d.value.memberContact,
																	"onUpdate:modelValue":
																		r[5] ||
																		(r[5] = (s) =>
																			(d.value.memberContact =
																				s)),
																	type: "combobox",
																	trigger: "button",
																	label: "Select Family Member",
																	options: z.value,
																	placeholder:
																		"— Select Family Member —",
																	required: "",
																},
																null,
																8,
																["modelValue", "options"]
														  )),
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
						o(
							n(de),
							{
								open: $.value,
								title: "Create New Family Member",
								message:
									"Creates an independent Family Member (auto-links if PAN/contact matches an existing Client) and selects them",
								icon: "lucide-user-plus",
								theme: "blue",
								size: "2xl",
								dismissible: !1,
								"onUpdate:open": X,
							},
							{
								actions: O(() => [
									m("div", yl, [
										o(
											n(T),
											{
												type: "button",
												variant: "solid",
												theme: "blue",
												"icon-left": "lucide-check",
												label: "Create & Select Member",
												loading: R.value,
												onClick: oe,
											},
											null,
											8,
											["loading"]
										),
									]),
								]),
								default: O(() => [
									m(
										"form",
										{
											id: "quick-new-family-member-form",
											class: "space-y-4 pt-1",
											onSubmit: me(oe, ["prevent"]),
										},
										[
											P.value
												? (y(),
												  M(n(G), { key: 0, message: P.value }, null, 8, [
														"message",
												  ]))
												: k("", !0),
											m("div", cl, [
												o(
													n(i),
													{
														modelValue: F.value.member_name,
														"onUpdate:modelValue":
															r[7] ||
															(r[7] = (s) =>
																(F.value.member_name = s)),
														label: "Member Full Name",
														placeholder: "e.g. Anshika Bajpai",
														required: "",
													},
													null,
													8,
													["modelValue"]
												),
												o(
													n(i),
													{
														modelValue: F.value.dob,
														"onUpdate:modelValue":
															r[8] ||
															(r[8] = (s) => (F.value.dob = s)),
														type: "date",
														label: "Date of Birth",
													},
													null,
													8,
													["modelValue"]
												),
												o(
													n(i),
													{
														modelValue: F.value.pan,
														"onUpdate:modelValue":
															r[9] ||
															(r[9] = (s) => (F.value.pan = s)),
														label: "PAN (Optional)",
														placeholder: "ABCDE1234F",
														maxlength: "10",
													},
													null,
													8,
													["modelValue"]
												),
												o(
													n(i),
													{
														modelValue: F.value.mobile_no,
														"onUpdate:modelValue":
															r[10] ||
															(r[10] = (s) =>
																(F.value.mobile_no = s)),
														type: "tel",
														label: "Mobile Number",
														placeholder: "10-digit mobile",
													},
													null,
													8,
													["modelValue"]
												),
												m("div", bl, [
													o(
														n(i),
														{
															modelValue: F.value.email,
															"onUpdate:modelValue":
																r[11] ||
																(r[11] = (s) =>
																	(F.value.email = s)),
															type: "email",
															label: "Email Address",
															placeholder: "name@example.com",
														},
														null,
														8,
														["modelValue"]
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
						o(
							al,
							{
								open: _.value,
								"onUpdate:open": r[12] || (r[12] = (s) => (_.value = s)),
								dismissible: !1,
								onCreated: Y,
							},
							null,
							8,
							["open"]
						),
					],
					64
				)
			);
		},
	},
	fl = { class: "grid grid-cols-1 sm:grid-cols-2 gap-4" },
	_l = { key: 1, class: "space-y-4" },
	Vl = { class: "grid grid-cols-1 sm:grid-cols-4 gap-4" },
	hl = { class: "sm:col-span-2" },
	Nl = { class: "grid grid-cols-1 sm:grid-cols-3 gap-4 items-center" },
	Cl = { class: "pt-4" },
	Fl = { class: "pt-4" },
	Sl = { key: 2, class: "grid grid-cols-1 sm:grid-cols-3 gap-4" },
	kl = { key: 3, class: "grid grid-cols-1 sm:grid-cols-3 gap-4" },
	Ml = { key: 4, class: "grid grid-cols-1 sm:grid-cols-3 gap-4" },
	xl = { key: 5, class: "grid grid-cols-1 sm:grid-cols-3 gap-4" },
	Il = { key: 6, class: "grid grid-cols-1 sm:grid-cols-3 gap-4" },
	Ul = { key: 7, class: "grid grid-cols-1 sm:grid-cols-3 gap-4" },
	Al = { key: 8, class: "grid grid-cols-1 sm:grid-cols-3 gap-4" },
	Pl = { key: 9, class: "space-y-4" },
	wl = { class: "grid grid-cols-1 sm:grid-cols-3 gap-4" },
	$l = { class: "flex items-center gap-4" },
	ql = { key: 0, class: "grid grid-cols-1 sm:grid-cols-3 gap-4" },
	Dl = { key: 1, class: "grid grid-cols-1 sm:grid-cols-2 gap-4" },
	Tl = { key: 2, class: "grid grid-cols-1 sm:grid-cols-2 gap-4" },
	Ol = { key: 3 },
	Ll = {
		key: 10,
		class: "rounded-6 border border-outline-amber-2 bg-surface-amber-1/50 p-4 space-y-3",
	},
	El = { class: "flex items-center justify-between gap-2" },
	Bl = {
		key: 11,
		class: "rounded-6 border border-outline-blue-2 bg-surface-blue-1/40 p-4 space-y-3",
	},
	Hl = { class: "flex items-center justify-between gap-2" },
	Rl = { class: "text-xs text-ink-gray-6 mt-0.5" },
	jl = { class: "grid grid-cols-1 sm:grid-cols-2 gap-4" },
	zl = { class: "rounded-6 border border-outline-gray-2 bg-surface-gray-1/70 p-4 space-y-4" },
	Yl = { class: "flex items-center justify-between gap-2 flex-wrap" },
	Ql = { class: "flex items-center gap-2 flex-wrap" },
	Gl = { class: "space-y-3" },
	Jl = { class: "grid grid-cols-1 sm:grid-cols-12 gap-3 items-start" },
	Wl = { class: "sm:col-span-3" },
	Kl = { class: "sm:col-span-4" },
	Xl = { class: "sm:col-span-3" },
	Zl = { class: "mt-1" },
	ea = { class: "sm:col-span-2" },
	la = { class: "flex items-end gap-1" },
	aa = { class: "flex-1 min-w-0" },
	ta = { key: 0, class: "text-[11px] text-ink-gray-5 mt-1" },
	na = { class: "flex items-center justify-end gap-2 w-full" },
	oa = { class: "grid grid-cols-1 sm:grid-cols-2 gap-4" },
	ia = { class: "flex items-center justify-end gap-2 w-full" },
	sa = {
		__name: "NewInvestmentDialog",
		props: {
			open: { type: Boolean, default: !1 },
			defaultClient: { type: String, default: "" },
			defaultClientLabel: { type: String, default: "" },
			defaultDoctype: { type: String, default: "MF Folio" },
			mode: { type: String, default: "" },
			lockClient: { type: Boolean, default: !1 },
		},
		emits: ["update:open", "created"],
		setup(L, { emit: pe }) {
			const ve = [
					"MF Folio",
					"Fixed Investment",
					"Post Office Investment",
					"Demat Account",
					"SIF Folio",
					"PMS Investment",
					"NPS Account",
					"AIF Investment",
				],
				U = ["MF Folio", "Fixed Investment", "Post Office Investment"],
				W = [
					"MF Folio",
					"Fixed Investment",
					"Post Office Investment",
					"Demat Account",
					"SIF Folio",
					"PMS Investment",
					"AIF Investment",
				],
				f = L,
				w = b(() => f.mode === "insurance" || f.defaultDoctype === "Insurance Policy"),
				ce = b(() => (w.value ? ["Insurance Policy"] : ve)),
				d = b(() => (w.value ? "Add Insurance Policy" : "Add Investment")),
				F = b(() =>
					w.value
						? "Create insurance policy with automatic Family relationship resolution, self-nomination guard, and nominee share validation"
						: "Create investment holding with automatic Family relationship resolution, self-nomination guard, and nominee share validation"
				),
				$ = pe,
				{ state: _, loadCrmData: R } = Ue();
			let P = 1;
			const l = C(ne()),
				c = C([X(100)]),
				q = C(0),
				A = C(!1),
				j = C(!1),
				K = C(!1),
				I = C(""),
				V = C(Y()),
				z = C(!1),
				g = C("");
			function ne() {
				return {
					investment_doctype: w.value
						? "Insurance Policy"
						: f.defaultDoctype && f.defaultDoctype !== "Insurance Policy"
						? f.defaultDoctype
						: "MF Folio",
					client: f.defaultClient || "",
					provider: "",
					holding_type: "Single",
					folio_number: "",
					folio_check_digits: "",
					through_us: !0,
					is_existing_folio: !1,
					guardian: "",
					joint_holder_1: "",
					joint_holder_2: "",
					investment_type: "FD",
					investment_mode: "Cumulative",
					amount: "",
					period: 36,
					roi: "",
					scheme_name: "",
					submit_branch: "",
					account_number: "",
					dp_type: "CDSL",
					dp_id: "",
					client_id: "",
					insurance_type: "Life Insurance",
					sum_assured: "",
					premium: "",
					policy_number: "",
					is_existing_policy: !1,
					life_plan_name: "",
					ppt: "",
					premium_mode: "Yearly",
					health_plan_name: "",
					health_type: "Individual",
					vehicle_number: "",
					vehicle_type: "Private Car",
					desciption: "",
				};
			}
			function X(t = "") {
				return {
					_key: P++,
					nominee_type: "Family Member",
					nominee_name: "",
					relation: "",
					share_percent: t,
					relationAutoLocked: !1,
					selfNominationError: "",
					checkingNominee: !1,
				};
			}
			function Y() {
				return {
					nominee_name: "",
					relation: "",
					dob: "",
					pan: "",
					mobile_no: "",
					email: "",
				};
			}
			const oe = b(() => [
					{ label: "— Select Client —", value: "" },
					...(_.clients || []).map((t) => ({
						label: `${t.client_name} (${t.status || "Active"})`,
						value: t.name,
					})),
				]),
				E = b(() => (_.clients || []).find((t) => t.name === l.value.client)),
				p = b(() => f.lockClient && !!l.value.client),
				r = b(() =>
					E.value
						? `${E.value.client_name} (${E.value.status || "Active"})`
						: f.defaultClientLabel || l.value.client || ""
				),
				s = b(() => E.value?.classification === "Minor"),
				Z = b(() => s.value && U.includes(l.value.investment_doctype)),
				be = b(
					() =>
						!s.value &&
						l.value.holding_type !== "Single" &&
						W.includes(l.value.investment_doctype)
				),
				he = b(
					() =>
						be.value &&
						l.value.investment_doctype === "MF Folio" &&
						l.value.through_us &&
						!l.value.is_existing_folio
				),
				ye = b(() =>
					(_.clients || []).filter(
						(t) =>
							t.name !== l.value.client &&
							(!t.type || t.type === "Individual") &&
							!["Minor", "Sole Proprietor"].includes(t.classification)
					)
				),
				Ae = b(() => [
					{ label: "— Select Adult Guardian —", value: "" },
					...ye.value.map((t) => ({
						label: `${t.client_name} (${t.classification || "Individual"})`,
						value: t.name,
					})),
				]),
				Pe = b(() => [
					{ label: "— Select Second Holder —", value: "" },
					...ye.value.map((t) => ({
						label: `${t.client_name} (${t.status || "Active"})`,
						value: t.name,
					})),
				]),
				we = b(() => [
					{ label: "— None (Optional) —", value: "" },
					...ye.value
						.filter((t) => t.name !== l.value.joint_holder_1)
						.map((t) => ({
							label: `${t.client_name} (${t.status || "Active"})`,
							value: t.name,
						})),
				]),
				$e = b(() => {
					switch (l.value.investment_doctype) {
						case "MF Folio":
							return ["Mutual Fund"];
						case "Fixed Investment":
							return l.value.investment_type === "FD"
								? ["Fixed Income"]
								: ["Fixed Income", "54EC BONDS"];
						case "Demat Account":
							return ["DEMAT"];
						case "Insurance Policy":
							return ["Insurance"];
						default:
							return [];
					}
				}),
				qe = b(() => {
					switch (l.value.investment_doctype) {
						case "MF Folio":
							return "— Select AMC —";
						case "Fixed Investment":
							return "— Select Issuer —";
						case "Demat Account":
							return "— Select Depository Participant —";
						case "Insurance Policy":
							return "— Select Insurer —";
						default:
							return "— Select Provider —";
					}
				}),
				ie = b(() => ol(c.value)),
				De = b(() => {
					const t = ie.value;
					return Math.round(t * 1e4) === 1e6 ? "green" : "red";
				}),
				Te = b(() => c.value.some((t) => !!t.nominee_name));
			function ue(t) {
				const a = t?.nominee_type || "Family Member",
					e = String(t?.nominee_name || "");
				if (a === "Family Member" && e.includes(":::")) {
					const [u, v] = e.split(":::", 2);
					return [u || "Family Member", v || ""];
				}
				return [a, e];
			}
			const Oe = b(() =>
					c.value.map((t) => {
						const [a, e] = ue(t);
						return { ...t, nominee_type: a, nominee_name: e };
					})
				),
				Ne = b(() => il(Oe.value, { requireAtLeastOne: !0 })),
				Ce = b(() =>
					Te.value && Math.round(ie.value * 1e4) !== 1e6
						? `Total nominee share must equal 100% (currently ${xe(ie.value)}%).`
						: ""
				),
				Fe = b(() => c.value.some((t) => !!t.selfNominationError)),
				Le = b(() => c.value.some((t) => !!t.checkingNominee)),
				Se = b(() => {
					const t = l.value.client;
					return t
						? (_.families || []).filter(
								(a) =>
									a.family_head === t ||
									(a.members || []).some(
										(e) =>
											(e.member_type === "Client" &&
												e.member_contact === t) ||
											e.linked_client === t
									)
						  )
						: [];
				}),
				ge = b(() => {
					const t = l.value.client;
					if (!t) return [];
					const a = new Set(
							[
								t,
								s.value ? l.value.guardian : "",
								l.value.joint_holder_1,
								l.value.joint_holder_2,
							].filter(Boolean)
						),
						e = new Set(),
						u = [],
						v = new Map((_.clients || []).map((S) => [S.name, S]));
					for (const S of Se.value) {
						if (S.family_head && !a.has(S.family_head)) {
							const h = `Client:::${S.family_head}`;
							if (!e.has(h)) {
								e.add(h);
								const x = v.get(S.family_head),
									fe = x?.client_name || S.family_head_name || S.family_head,
									ee = x?.status || S.family_head_status || "Active";
								u.push({
									key: h,
									value: h,
									linkedClientId: S.family_head,
									fmName: "",
									label: `${fe} (Family Head · ${ee})`,
								});
							}
						}
						for (const h of S.members || []) {
							const x =
								h.member_type === "Client"
									? h.member_contact
									: h.linked_client || "";
							if (x && a.has(x)) continue;
							const fe = x ? "Client" : "Family Member",
								ee = x || h.member_contact;
							if (!ee) continue;
							const se = `${fe}:::${ee}`;
							if (e.has(se)) continue;
							e.add(se);
							const Ze = h.display_name || h.linked_client_name || ee,
								el = x ? h.client_status || "Active" : "Not a Client",
								ll = [h.relation, el].filter(Boolean);
							u.push({
								key: se,
								value: se,
								linkedClientId: x,
								fmName: h.member_type === "Family Member" ? h.member_contact : "",
								label: `${Ze} (${ll.join(" · ")})`,
							});
						}
					}
					return u;
				});
			function Ee(t) {
				const a = c.value[t],
					e = new Set(
						c.value
							.filter((u, v) => v !== t && u.nominee_name)
							.map((u) => {
								const [v, S] = ue(u);
								return `${v}:::${S}`;
							})
					);
				return a?.nominee_type === "Nominee"
					? [
							{ label: "— None / Select Nominee —", value: "" },
							...(_.nominees || [])
								.filter((u) => !e.has(`Nominee:::${u.name}`))
								.map((u) => {
									const v = [u.pan, u.mobile_no].filter(Boolean).join(" · ");
									return {
										label: v
											? `${u.nominee_name} (${v})`
											: `${u.nominee_name} (${u.status || "Not a Client"})`,
										value: u.name,
									};
								}),
							{
								type: "custom",
								key: `add-new-nominee-${t}`,
								label: "+ Add New Nominee...",
								icon: "lucide-user-plus",
								condition: () => !0,
								onClick: () => Qe(t),
							},
					  ]
					: l.value.client
					? [
							{ label: "— None / Select Family Member —", value: "" },
							...ge.value
								.filter((u) => !e.has(u.key))
								.map((u) => ({ label: u.label, value: u.value })),
							{
								type: "custom",
								key: `add-family-member-${t}`,
								label: "+ Add Family Member...",
								icon: "lucide-user-plus",
								condition: () => !!l.value.client,
								onClick: () => Ge(t),
							},
					  ]
					: [{ label: "— Select Investor Client first —", value: "" }];
			}
			const D = b(() => {
					const t = _.identityMasters?.providers || [],
						a = $e.value,
						e = t
							.map((u) =>
								typeof u == "string"
									? { name: u, provider_name: u, product: "" }
									: u
							)
							.filter((u) => (a.length && u.product ? a.includes(u.product) : !0))
							.sort((u, v) =>
								String(u.provider_name || u.name).localeCompare(
									String(v.provider_name || v.name)
								)
							);
					return [
						{ label: qe.value, value: "" },
						...e.map((u) => ({ label: u.provider_name || u.name, value: u.name })),
					];
				}),
				Be = b(() => {
					const t = _.identityMasters?.po_schemes || [];
					return [
						{ label: "— Select PO Scheme —", value: "" },
						...t.map((a) => ({
							label: a.scheme_name
								? `${a.scheme_name} (${a.scheme_code || a.name})`
								: a.name,
							value: a.name,
						})),
					];
				}),
				B = b(
					() =>
						_.identityMasters?.holding_types || [
							"Single",
							"Joint",
							"Anyone or Survivor",
						]
				),
				He = b(
					() =>
						_.identityMasters?.insurance_types || [
							"Life Insurance",
							"Health Insurance",
							"Vehicle Insurance",
						]
				),
				ke = b(() => {
					const t = _.identityMasters?.relations || [
							"Spouse",
							"Son",
							"Daughter",
							"Father",
							"Mother",
							"Brother",
							"Sister",
						],
						a = [
							...t.filter((e) => e !== "Other"),
							...(t.includes("Other") ? ["Other"] : []),
						];
					return [
						{ label: "— Select Relation —", value: "" },
						...a.map((e) => ({ label: e, value: e })),
					];
				});
			H(
				() => f.open,
				(t) => {
					t &&
						((g.value = ""),
						(I.value = ""),
						(A.value = !1),
						(j.value = !1),
						(V.value = Y()),
						(l.value = ne()),
						(c.value = [X(100)]),
						(q.value = 0));
				}
			),
				H(
					() => [l.value.investment_doctype, l.value.investment_type],
					() => {
						const t = new Set(D.value.map((a) => a.value).filter(Boolean));
						l.value.provider && !t.has(l.value.provider) && (l.value.provider = "");
					}
				),
				H(
					() => l.value.client,
					() => {
						s.value
							? ((l.value.holding_type = "Single"),
							  (l.value.joint_holder_1 = ""),
							  (l.value.joint_holder_2 = ""))
							: (l.value.guardian = ""),
							c.value.forEach((t, a) => {
								if (
									t.nominee_type === "Family Member" &&
									t.nominee_name &&
									!new Set(ge.value.map((u) => u.value).filter(Boolean)).has(
										t.nominee_name
									)
								) {
									(t.nominee_name = ""),
										(t.relation = ""),
										(t.relationAutoLocked = !1),
										(t.selfNominationError = "");
									return;
								}
								re(a);
							});
					}
				),
				H(
					() => l.value.holding_type,
					(t) => {
						t === "Single" &&
							((l.value.joint_holder_1 = ""), (l.value.joint_holder_2 = ""));
					}
				),
				H(
					() => l.value.scheme_name,
					(t) => {
						if (l.value.investment_doctype !== "Post Office Investment" || !t) return;
						const a = (_.identityMasters?.po_schemes || []).find((e) => e.name === t);
						a &&
							(a.period && (l.value.period = a.period),
							a.roi && (l.value.roi = a.roi));
					}
				);
			function Re() {
				c.value.push(X(""));
			}
			function je(t) {
				c.value.length <= 1 ||
					(c.value.splice(t, 1),
					c.value.length === 1 &&
						!c.value[0].nominee_name &&
						(c.value[0].share_percent === "" || c.value[0].share_percent === null) &&
						(c.value[0].share_percent = 100));
			}
			function ze(t) {
				const a = c.value[t];
				a &&
					((a.nominee_name = ""),
					(a.relation = ""),
					(a.relationAutoLocked = !1),
					(a.selfNominationError = ""));
			}
			function Ye(t) {
				re(t);
			}
			async function re(t) {
				const a = c.value[t];
				if (a) {
					if (((a.selfNominationError = ""), !a.nominee_name)) {
						(a.relation = ""), (a.relationAutoLocked = !1);
						return;
					}
					a.checkingNominee = !0;
					try {
						const [e, u] = ue(a),
							v = await J.checkNomineeSelection(l.value.client, e, u);
						if (v.is_self) {
							(a.selfNominationError =
								v.message ||
								"An investor cannot be their own nominee. Please select another person."),
								(a.nominee_name = ""),
								(a.relation = ""),
								(a.relationAutoLocked = !1);
							return;
						}
						v.found && v.relation
							? ((a.relation = v.relation), (a.relationAutoLocked = !0))
							: (a.relationAutoLocked = !1),
							(a.relationships = Array.isArray(v.relationships)
								? v.relationships
								: []);
					} catch (e) {
						console.warn("Nominee check failed:", e), (a.relationAutoLocked = !1);
					} finally {
						a.checkingNominee = !1;
					}
				}
			}
			function Qe(t = 0) {
				(q.value = typeof t == "number" ? t : 0), (I.value = ""), (A.value = !0);
			}
			function Ge(t = 0) {
				l.value.client && ((q.value = typeof t == "number" ? t : 0), (j.value = !0));
			}
			async function Je(t) {
				const a = q.value,
					e = c.value[a] || c.value[0];
				if (!e || !t?.memberContact) return;
				await te();
				const u = ge.value.find(
					(v) =>
						v.value === `${t.memberType}:::${t.memberContact}` ||
						v.linkedClientId === t.memberContact ||
						v.fmName === t.memberContact
				);
				u &&
					(e.nominee_type !== "Family Member" &&
						((e.nominee_type = "Family Member"), await te()),
					(e.nominee_name = u.value),
					await re(a));
			}
			function We(t) {
				t ? ((I.value = ""), (A.value = !0)) : Ke();
			}
			function Ke() {
				(A.value = !1), (I.value = ""), (V.value = Y());
			}
			async function Me() {
				I.value = "";
				const t = (V.value.nominee_name || "").trim();
				if (!t) {
					I.value = "Nominee Full Name is required.";
					return;
				}
				K.value = !0;
				try {
					let a = (V.value.mobile_no || "").trim();
					if (a && !a.startsWith("+")) {
						const x = a.replace(/\D/g, "");
						x.length === 10 && (a = `+91-${x}`);
					}
					const e = await J.createNominee({
							...V.value,
							nominee_name: t,
							mobile_no: a,
							client: l.value.client || void 0,
						}),
						u = Array.isArray(_.nominees) ? [..._.nominees] : [];
					u.some((x) => x.name === e.name) ||
						(u.unshift({
							name: e.name,
							nominee_name: e.nominee_name,
							status: e.status || "Not a Client",
							relationships: e.relationships || [],
							dob: e.dob || "",
							pan: e.pan || "",
							mobile_no: e.mobile_no || "",
							email: e.email || "",
						}),
						(_.nominees = u));
					const S = q.value,
						h = c.value[S] || c.value[0];
					h &&
						(h.nominee_type !== "Nominee" &&
							((h.nominee_type = "Nominee"), await te()),
						(h.relation = e.relation || V.value.relation || ""),
						(h.nominee_name = e.name),
						await re(S)),
						(A.value = !1),
						(V.value = Y()),
						ae.success(`Nominee "${e.nominee_name}" created and selected.`),
						R(!0).catch(() => {});
				} catch (a) {
					I.value = a.message || "Failed to create nominee.";
				} finally {
					K.value = !1;
				}
			}
			async function Xe() {
				if (((g.value = ""), !l.value.client)) {
					g.value = "Investor Client is required.";
					return;
				}
				if (l.value.investment_doctype === "Post Office Investment") {
					if (!l.value.scheme_name) {
						g.value = "Please select a PO Scheme.";
						return;
					}
				} else if (!l.value.provider) {
					g.value = "Please select an AMC / Issuer / Provider.";
					return;
				}
				if (Fe.value) {
					g.value =
						c.value.find((e) => e.selfNominationError)?.selfNominationError ||
						"Self-nomination is not allowed.";
					return;
				}
				if (Z.value && !l.value.guardian) {
					g.value =
						"A registered Adult Client Guardian is required for Minor investors.";
					return;
				}
				if (l.value.investment_doctype === "MF Folio") {
					const e = String(l.value.folio_number || "").trim();
					if (l.value.is_existing_folio && !e) {
						g.value = "Folio Number is required for existing MF Folios.";
						return;
					}
					if (e && !/^\d+$/.test(e)) {
						g.value =
							"Folio Number must contain digits only. Put check digits in Folio Check Digits.";
						return;
					}
					if (he.value && !l.value.joint_holder_1) {
						g.value =
							"Please select a Second Holder for Joint / Anyone or Survivor holding.";
						return;
					}
				}
				if (l.value.investment_doctype === "Insurance Policy") {
					if (!l.value.insurance_type) {
						g.value = "Please select an Insurance Type.";
						return;
					}
					if (!l.value.is_existing_policy) {
						if (l.value.insurance_type === "Life Insurance") {
							if (!String(l.value.life_plan_name || "").trim()) {
								g.value =
									"Life Plan Name is required for Life Insurance policies.";
								return;
							}
							if (!l.value.ppt || Number(l.value.ppt) <= 0) {
								g.value =
									"Premium Payment Term (PPT) is required for Life Insurance policies.";
								return;
							}
							if (!l.value.premium_mode) {
								g.value = "Premium Mode is required for Life Insurance policies.";
								return;
							}
						} else if (l.value.insurance_type === "Health Insurance") {
							if (!String(l.value.health_plan_name || "").trim()) {
								g.value = "Plan Name is required for Health Insurance policies.";
								return;
							}
							if (!l.value.health_type) {
								g.value = "Health Type is required for Health Insurance policies.";
								return;
							}
						} else if (l.value.insurance_type === "Vehicle Insurance") {
							if (!String(l.value.vehicle_number || "").trim()) {
								g.value =
									"Vehicle Number is required for Vehicle Insurance policies.";
								return;
							}
							if (!l.value.vehicle_type) {
								g.value =
									"Vehicle Type is required for Vehicle Insurance policies.";
								return;
							}
						}
					}
					if (
						!["Life Insurance", "Health Insurance", "Vehicle Insurance"].includes(
							l.value.insurance_type
						) &&
						!String(l.value.desciption || "").trim()
					) {
						g.value = "Description is required for other types of insurance policies.";
						return;
					}
				}
				if (!Ne.value.valid) {
					g.value = Ne.value.error;
					return;
				}
				const t = { ...l.value };
				if (s.value && Z.value) (t.holding_type = "Single"), delete t.holders;
				else {
					delete t.guardian;
					const e = [l.value.joint_holder_1, l.value.joint_holder_2]
						.filter(Boolean)
						.map((u) => ({ holder: u }));
					be.value && e.length && (t.holders = e);
				}
				delete t.joint_holder_1, delete t.joint_holder_2;
				const a = c.value.filter((e) => !!e.nominee_name);
				a.length &&
					(t.nominees = a.map((e) => {
						const [u, v] = ue(e);
						return {
							nominee_type: u,
							nominee_name: v,
							relation: e.relation,
							share_percent: Number(e.share_percent),
						};
					})),
					(z.value = !0);
				try {
					const e = await J.createInvestment(l.value.investment_doctype, t);
					ae.success(`${l.value.investment_doctype} "${e.name}" created.`),
						R(!0).catch(() => {}),
						$("created", e),
						$("update:open", !1);
				} catch (e) {
					g.value = e.message || "Failed to save investment record.";
				} finally {
					z.value = !1;
				}
			}
			return (t, a) => (
				y(),
				N(
					Ve,
					null,
					[
						o(
							n(de),
							{
								open: L.open,
								title: d.value,
								message: F.value,
								icon: w.value ? "lucide-shield" : "lucide-briefcase",
								theme: "blue",
								size: "4xl",
								dismissible: !1,
								"onUpdate:open": a[66] || (a[66] = (e) => $("update:open", e)),
							},
							{
								actions: O(({ close: e }) => [
									m("div", na, [
										o(
											n(T),
											{
												variant: "outline",
												theme: "gray",
												label: "Cancel",
												disabled: z.value,
												onClick: e,
											},
											null,
											8,
											["disabled", "onClick"]
										),
										o(
											n(T),
											{
												variant: "solid",
												theme: "blue",
												type: "submit",
												form: "new-investment-form",
												label: w.value ? "Save Policy" : "Save Investment",
												"icon-left": "lucide-check",
												loading: z.value,
												disabled: Fe.value || Le.value,
											},
											null,
											8,
											["label", "loading", "disabled"]
										),
									]),
								]),
								default: O(() => [
									m(
										"form",
										{
											id: "new-investment-form",
											class: "space-y-5 pt-1",
											onSubmit: me(Xe, ["prevent"]),
										},
										[
											g.value
												? (y(),
												  M(n(G), { key: 0, message: g.value }, null, 8, [
														"message",
												  ]))
												: k("", !0),
											m("div", fl, [
												o(
													n(i),
													{
														modelValue: l.value.investment_doctype,
														"onUpdate:modelValue":
															a[0] ||
															(a[0] = (e) =>
																(l.value.investment_doctype = e)),
														type: "combobox",
														trigger: "button",
														label: "Product Category",
														options: ce.value,
														required: "",
													},
													null,
													8,
													["modelValue", "options"]
												),
												p.value
													? (y(),
													  M(
															n(i),
															{
																key: 0,
																"model-value": r.value,
																label: "Investor (Primary Client)",
																disabled: "",
																readonly: "",
																required: "",
															},
															null,
															8,
															["model-value"]
													  ))
													: (y(),
													  M(
															n(i),
															{
																key: 1,
																modelValue: l.value.client,
																"onUpdate:modelValue":
																	a[1] ||
																	(a[1] = (e) =>
																		(l.value.client = e)),
																type: "combobox",
																trigger: "button",
																label: "Investor (Primary Client)",
																options: oe.value,
																required: "",
															},
															null,
															8,
															["modelValue", "options"]
													  )),
											]),
											l.value.investment_doctype === "MF Folio"
												? (y(),
												  N("div", _l, [
														m("div", Vl, [
															m("div", hl, [
																o(
																	n(i),
																	{
																		modelValue:
																			l.value.provider,
																		"onUpdate:modelValue":
																			a[2] ||
																			(a[2] = (e) =>
																				(l.value.provider =
																					e)),
																		type: "combobox",
																		trigger: "button",
																		label: "AMC / Fund House",
																		options: D.value,
																		required: "",
																	},
																	null,
																	8,
																	["modelValue", "options"]
																),
															]),
															o(
																n(i),
																{
																	modelValue:
																		l.value.holding_type,
																	"onUpdate:modelValue":
																		a[3] ||
																		(a[3] = (e) =>
																			(l.value.holding_type =
																				e)),
																	type: "combobox",
																	trigger: "button",
																	label: "Holding Type",
																	options: B.value,
																	disabled: s.value,
																},
																null,
																8,
																[
																	"modelValue",
																	"options",
																	"disabled",
																]
															),
															o(
																n(i),
																{
																	modelValue:
																		l.value.folio_number,
																	"onUpdate:modelValue":
																		a[4] ||
																		(a[4] = (e) =>
																			(l.value.folio_number =
																				e)),
																	label: "Folio Number (Digits)",
																	placeholder: "e.g. 91028374",
																	required:
																		l.value.is_existing_folio,
																},
																null,
																8,
																["modelValue", "required"]
															),
														]),
														m("div", Nl, [
															o(
																n(i),
																{
																	modelValue:
																		l.value.folio_check_digits,
																	"onUpdate:modelValue":
																		a[5] ||
																		(a[5] = (e) =>
																			(l.value.folio_check_digits =
																				e)),
																	type: "number",
																	label: "Folio Check Digits (Optional)",
																	placeholder:
																		"2 digits after /",
																},
																null,
																8,
																["modelValue"]
															),
															m("div", Cl, [
																o(
																	n(_e),
																	{
																		modelValue:
																			l.value.through_us,
																		"onUpdate:modelValue":
																			a[6] ||
																			(a[6] = (e) =>
																				(l.value.through_us =
																					e)),
																		label: "Through Us (MFD)",
																	},
																	null,
																	8,
																	["modelValue"]
																),
															]),
															m("div", Fl, [
																o(
																	n(_e),
																	{
																		modelValue:
																			l.value
																				.is_existing_folio,
																		"onUpdate:modelValue":
																			a[7] ||
																			(a[7] = (e) =>
																				(l.value.is_existing_folio =
																					e)),
																		label: "Existing Folio (Transfer / Track)",
																	},
																	null,
																	8,
																	["modelValue"]
																),
															]),
														]),
												  ]))
												: l.value.investment_doctype === "SIF Folio"
												? (y(),
												  N("div", Sl, [
														o(
															n(i),
															{
																modelValue: l.value.provider,
																"onUpdate:modelValue":
																	a[8] ||
																	(a[8] = (e) =>
																		(l.value.provider = e)),
																type: "combobox",
																trigger: "button",
																label: "AMC / Fund House",
																options: D.value,
															},
															null,
															8,
															["modelValue", "options"]
														),
														o(
															n(i),
															{
																modelValue: l.value.folio_number,
																"onUpdate:modelValue":
																	a[9] ||
																	(a[9] = (e) =>
																		(l.value.folio_number =
																			e)),
																label: "Folio Number",
																placeholder: "e.g. 91028374",
															},
															null,
															8,
															["modelValue"]
														),
														o(
															n(i),
															{
																modelValue: l.value.holding_type,
																"onUpdate:modelValue":
																	a[10] ||
																	(a[10] = (e) =>
																		(l.value.holding_type =
																			e)),
																type: "combobox",
																trigger: "button",
																label: "Holding Type",
																options: B.value,
															},
															null,
															8,
															["modelValue", "options"]
														),
												  ]))
												: l.value.investment_doctype === "PMS Investment"
												? (y(),
												  N("div", kl, [
														o(
															n(i),
															{
																modelValue: l.value.provider,
																"onUpdate:modelValue":
																	a[11] ||
																	(a[11] = (e) =>
																		(l.value.provider = e)),
																type: "combobox",
																trigger: "button",
																label: "Portfolio Manager",
																options: D.value,
															},
															null,
															8,
															["modelValue", "options"]
														),
														o(
															n(i),
															{
																modelValue: l.value.strategy_name,
																"onUpdate:modelValue":
																	a[12] ||
																	(a[12] = (e) =>
																		(l.value.strategy_name =
																			e)),
																label: "Strategy Name",
																required: "",
															},
															null,
															8,
															["modelValue"]
														),
														o(
															n(i),
															{
																modelValue: l.value.account_number,
																"onUpdate:modelValue":
																	a[13] ||
																	(a[13] = (e) =>
																		(l.value.account_number =
																			e)),
																label: "PMS Account Number",
															},
															null,
															8,
															["modelValue"]
														),
														o(
															n(i),
															{
																modelValue:
																	l.value.investment_amount,
																"onUpdate:modelValue":
																	a[14] ||
																	(a[14] = (e) =>
																		(l.value.investment_amount =
																			e)),
																type: "number",
																label: "Initial Corpus",
																placeholder: "5000000",
															},
															null,
															8,
															["modelValue"]
														),
														o(
															n(i),
															{
																modelValue: l.value.holding_type,
																"onUpdate:modelValue":
																	a[15] ||
																	(a[15] = (e) =>
																		(l.value.holding_type =
																			e)),
																type: "combobox",
																trigger: "button",
																label: "Holding Type",
																options: B.value,
															},
															null,
															8,
															["modelValue", "options"]
														),
												  ]))
												: l.value.investment_doctype === "NPS Account"
												? (y(),
												  N("div", Ml, [
														o(
															n(i),
															{
																modelValue: l.value.pran,
																"onUpdate:modelValue":
																	a[16] ||
																	(a[16] = (e) =>
																		(l.value.pran = e)),
																label: "PRAN",
																placeholder: "12-digit PRAN",
															},
															null,
															8,
															["modelValue"]
														),
														o(
															n(i),
															{
																modelValue: l.value.tier,
																"onUpdate:modelValue":
																	a[17] ||
																	(a[17] = (e) =>
																		(l.value.tier = e)),
																type: "combobox",
																trigger: "button",
																label: "Tier",
																options: [
																	"Tier I",
																	"Tier II",
																	"Both",
																],
															},
															null,
															8,
															["modelValue"]
														),
														o(
															n(i),
															{
																modelValue: l.value.pfm,
																"onUpdate:modelValue":
																	a[18] ||
																	(a[18] = (e) =>
																		(l.value.pfm = e)),
																label: "Pension Fund Manager (PFM)",
															},
															null,
															8,
															["modelValue"]
														),
														o(
															n(i),
															{
																modelValue:
																	l.value.investment_choice,
																"onUpdate:modelValue":
																	a[19] ||
																	(a[19] = (e) =>
																		(l.value.investment_choice =
																			e)),
																type: "combobox",
																trigger: "button",
																label: "Investment Choice",
																options: [
																	"Auto Choice",
																	"Active Choice",
																],
															},
															null,
															8,
															["modelValue"]
														),
														l.value.investment_choice === "Auto Choice"
															? (y(),
															  M(
																	n(i),
																	{
																		key: 0,
																		modelValue:
																			l.value
																				.auto_choice_lifecycle,
																		"onUpdate:modelValue":
																			a[20] ||
																			(a[20] = (e) =>
																				(l.value.auto_choice_lifecycle =
																					e)),
																		type: "combobox",
																		trigger: "button",
																		label: "Auto Choice Lifecycle",
																		options: [
																			"LC75",
																			"LC50",
																			"LC25",
																		],
																	},
																	null,
																	8,
																	["modelValue"]
															  ))
															: k("", !0),
														o(
															n(i),
															{
																modelValue:
																	l.value.contribution_amount,
																"onUpdate:modelValue":
																	a[21] ||
																	(a[21] = (e) =>
																		(l.value.contribution_amount =
																			e)),
																type: "number",
																label: "Contribution Amount",
																placeholder: "50000",
															},
															null,
															8,
															["modelValue"]
														),
												  ]))
												: l.value.investment_doctype === "AIF Investment"
												? (y(),
												  N("div", xl, [
														o(
															n(i),
															{
																modelValue: l.value.provider,
																"onUpdate:modelValue":
																	a[22] ||
																	(a[22] = (e) =>
																		(l.value.provider = e)),
																type: "combobox",
																trigger: "button",
																label: "Fund Manager / Provider",
																options: D.value,
															},
															null,
															8,
															["modelValue", "options"]
														),
														o(
															n(i),
															{
																modelValue: l.value.fund_name,
																"onUpdate:modelValue":
																	a[23] ||
																	(a[23] = (e) =>
																		(l.value.fund_name = e)),
																label: "AIF Fund / Scheme Name",
																required: "",
															},
															null,
															8,
															["modelValue"]
														),
														o(
															n(i),
															{
																modelValue: l.value.aif_category,
																"onUpdate:modelValue":
																	a[24] ||
																	(a[24] = (e) =>
																		(l.value.aif_category =
																			e)),
																type: "combobox",
																trigger: "button",
																label: "AIF Category",
																options: [
																	"Category I",
																	"Category II",
																	"Category III",
																],
															},
															null,
															8,
															["modelValue"]
														),
														o(
															n(i),
															{
																modelValue:
																	l.value.commitment_amount,
																"onUpdate:modelValue":
																	a[25] ||
																	(a[25] = (e) =>
																		(l.value.commitment_amount =
																			e)),
																type: "number",
																label: "Commitment Amount",
																placeholder: "10000000",
															},
															null,
															8,
															["modelValue"]
														),
														o(
															n(i),
															{
																modelValue: l.value.holding_type,
																"onUpdate:modelValue":
																	a[26] ||
																	(a[26] = (e) =>
																		(l.value.holding_type =
																			e)),
																type: "combobox",
																trigger: "button",
																label: "Holding Type",
																options: B.value,
															},
															null,
															8,
															["modelValue", "options"]
														),
												  ]))
												: l.value.investment_doctype === "Fixed Investment"
												? (y(),
												  N("div", Il, [
														o(
															n(i),
															{
																modelValue:
																	l.value.investment_type,
																"onUpdate:modelValue":
																	a[27] ||
																	(a[27] = (e) =>
																		(l.value.investment_type =
																			e)),
																type: "combobox",
																trigger: "button",
																label: "Instrument Type",
																options: ["FD", "BOND", "NCD"],
																required: "",
															},
															null,
															8,
															["modelValue"]
														),
														o(
															n(i),
															{
																modelValue: l.value.provider,
																"onUpdate:modelValue":
																	a[28] ||
																	(a[28] = (e) =>
																		(l.value.provider = e)),
																type: "combobox",
																trigger: "button",
																label: "Issuer / Provider",
																options: D.value,
																required: "",
															},
															null,
															8,
															["modelValue", "options"]
														),
														o(
															n(i),
															{
																modelValue:
																	l.value.investment_mode,
																"onUpdate:modelValue":
																	a[29] ||
																	(a[29] = (e) =>
																		(l.value.investment_mode =
																			e)),
																type: "combobox",
																trigger: "button",
																label: "Payout / Mode",
																options: [
																	"Cumulative",
																	"Monthly",
																	"Quarterly",
																	"Half Yearly",
																	"Yearly",
																],
																required: "",
															},
															null,
															8,
															["modelValue"]
														),
														o(
															n(i),
															{
																modelValue: l.value.scheme_name,
																"onUpdate:modelValue":
																	a[30] ||
																	(a[30] = (e) =>
																		(l.value.scheme_name = e)),
																label: "Scheme / Series (Optional)",
																placeholder:
																	"e.g. Corporate FD / 54EC Bond",
															},
															null,
															8,
															["modelValue"]
														),
														o(
															n(i),
															{
																modelValue: l.value.holding_type,
																"onUpdate:modelValue":
																	a[31] ||
																	(a[31] = (e) =>
																		(l.value.holding_type =
																			e)),
																type: "combobox",
																trigger: "button",
																label: "Holding Type",
																options: B.value,
																disabled: s.value,
															},
															null,
															8,
															["modelValue", "options", "disabled"]
														),
														o(
															n(i),
															{
																modelValue: l.value.amount,
																"onUpdate:modelValue":
																	a[32] ||
																	(a[32] = (e) =>
																		(l.value.amount = e)),
																type: "number",
																label: "Principal Amount (₹)",
																placeholder: "e.g. 500000",
																required: "",
															},
															null,
															8,
															["modelValue"]
														),
														o(
															n(i),
															{
																modelValue: l.value.period,
																"onUpdate:modelValue":
																	a[33] ||
																	(a[33] = (e) =>
																		(l.value.period = e)),
																type: "number",
																label: "Tenure (Months)",
																placeholder: "e.g. 36",
																required: "",
															},
															null,
															8,
															["modelValue"]
														),
														o(
															n(i),
															{
																modelValue: l.value.roi,
																"onUpdate:modelValue":
																	a[34] ||
																	(a[34] = (e) =>
																		(l.value.roi = e)),
																type: "number",
																step: "0.01",
																label: "ROI (% p.a.)",
																placeholder: "e.g. 7.75",
															},
															null,
															8,
															["modelValue"]
														),
														o(
															n(i),
															{
																modelValue: l.value.account_number,
																"onUpdate:modelValue":
																	a[35] ||
																	(a[35] = (e) =>
																		(l.value.account_number =
																			e)),
																label: "Certificate / FD No.",
																placeholder: "Optional reference",
															},
															null,
															8,
															["modelValue"]
														),
												  ]))
												: l.value.investment_doctype ===
												  "Post Office Investment"
												? (y(),
												  N("div", Ul, [
														o(
															n(i),
															{
																modelValue: l.value.scheme_name,
																"onUpdate:modelValue":
																	a[36] ||
																	(a[36] = (e) =>
																		(l.value.scheme_name = e)),
																type: "combobox",
																trigger: "button",
																label: "Scheme Name",
																options: Be.value,
																required: "",
															},
															null,
															8,
															["modelValue", "options"]
														),
														o(
															n(i),
															{
																modelValue: l.value.submit_branch,
																"onUpdate:modelValue":
																	a[37] ||
																	(a[37] = (e) =>
																		(l.value.submit_branch =
																			e)),
																label: "Submit Branch",
																placeholder:
																	"e.g. GPO / Post Office branch",
															},
															null,
															8,
															["modelValue"]
														),
														o(
															n(i),
															{
																modelValue: l.value.amount,
																"onUpdate:modelValue":
																	a[38] ||
																	(a[38] = (e) =>
																		(l.value.amount = e)),
																type: "number",
																label: "Amount (₹)",
																placeholder: "e.g. 200000",
																required: "",
															},
															null,
															8,
															["modelValue"]
														),
														o(
															n(i),
															{
																modelValue: l.value.holding_type,
																"onUpdate:modelValue":
																	a[39] ||
																	(a[39] = (e) =>
																		(l.value.holding_type =
																			e)),
																type: "combobox",
																trigger: "button",
																label: "Holding Type",
																options: B.value,
																disabled: s.value,
															},
															null,
															8,
															["modelValue", "options", "disabled"]
														),
														o(
															n(i),
															{
																modelValue: l.value.period,
																"onUpdate:modelValue":
																	a[40] ||
																	(a[40] = (e) =>
																		(l.value.period = e)),
																type: "number",
																label: "Period (Months)",
																required: "",
															},
															null,
															8,
															["modelValue"]
														),
														o(
															n(i),
															{
																modelValue: l.value.roi,
																"onUpdate:modelValue":
																	a[41] ||
																	(a[41] = (e) =>
																		(l.value.roi = e)),
																type: "number",
																step: "0.01",
																label: "ROI (% p.a.)",
															},
															null,
															8,
															["modelValue"]
														),
														o(
															n(i),
															{
																modelValue: l.value.account_number,
																"onUpdate:modelValue":
																	a[42] ||
																	(a[42] = (e) =>
																		(l.value.account_number =
																			e)),
																label: "Account Number",
																placeholder:
																	"Optional PO account no.",
															},
															null,
															8,
															["modelValue"]
														),
												  ]))
												: l.value.investment_doctype === "Demat Account"
												? (y(),
												  N("div", Al, [
														o(
															n(i),
															{
																modelValue: l.value.provider,
																"onUpdate:modelValue":
																	a[43] ||
																	(a[43] = (e) =>
																		(l.value.provider = e)),
																type: "combobox",
																trigger: "button",
																label: "Depository Participant",
																options: D.value,
																required: "",
															},
															null,
															8,
															["modelValue", "options"]
														),
														o(
															n(i),
															{
																modelValue: l.value.dp_type,
																"onUpdate:modelValue":
																	a[44] ||
																	(a[44] = (e) =>
																		(l.value.dp_type = e)),
																type: "combobox",
																trigger: "button",
																label: "DP Type",
																options: ["CDSL", "NSDL"],
																required: "",
															},
															null,
															8,
															["modelValue"]
														),
														o(
															n(i),
															{
																modelValue: l.value.dp_id,
																"onUpdate:modelValue":
																	a[45] ||
																	(a[45] = (e) =>
																		(l.value.dp_id = e)),
																label: "DP ID",
																placeholder: "e.g. 12081600",
																required: "",
															},
															null,
															8,
															["modelValue"]
														),
														o(
															n(i),
															{
																modelValue: l.value.client_id,
																"onUpdate:modelValue":
																	a[46] ||
																	(a[46] = (e) =>
																		(l.value.client_id = e)),
																label: "Client ID",
																placeholder: "8-digit Client ID",
															},
															null,
															8,
															["modelValue"]
														),
														o(
															n(i),
															{
																modelValue: l.value.holding_type,
																"onUpdate:modelValue":
																	a[47] ||
																	(a[47] = (e) =>
																		(l.value.holding_type =
																			e)),
																type: "combobox",
																trigger: "button",
																label: "Holding Type",
																options: B.value,
															},
															null,
															8,
															["modelValue", "options"]
														),
												  ]))
												: l.value.investment_doctype === "Insurance Policy"
												? (y(),
												  N("div", Pl, [
														m("div", wl, [
															o(
																n(i),
																{
																	modelValue:
																		l.value.insurance_type,
																	"onUpdate:modelValue":
																		a[48] ||
																		(a[48] = (e) =>
																			(l.value.insurance_type =
																				e)),
																	type: "combobox",
																	trigger: "button",
																	label: "Insurance Type",
																	options: He.value,
																	required: "",
																},
																null,
																8,
																["modelValue", "options"]
															),
															o(
																n(i),
																{
																	modelValue: l.value.provider,
																	"onUpdate:modelValue":
																		a[49] ||
																		(a[49] = (e) =>
																			(l.value.provider =
																				e)),
																	type: "combobox",
																	trigger: "button",
																	label: "Insurer",
																	options: D.value,
																	required: "",
																},
																null,
																8,
																["modelValue", "options"]
															),
															o(
																n(i),
																{
																	modelValue: l.value.period,
																	"onUpdate:modelValue":
																		a[50] ||
																		(a[50] = (e) =>
																			(l.value.period = e)),
																	type: "number",
																	label: "Policy Term (Years)",
																	required: "",
																},
																null,
																8,
																["modelValue"]
															),
															o(
																n(i),
																{
																	modelValue:
																		l.value.sum_assured,
																	"onUpdate:modelValue":
																		a[51] ||
																		(a[51] = (e) =>
																			(l.value.sum_assured =
																				e)),
																	type: "number",
																	label: "Sum Assured (₹)",
																	placeholder: "e.g. 10000000",
																	required: "",
																},
																null,
																8,
																["modelValue"]
															),
															o(
																n(i),
																{
																	modelValue: l.value.premium,
																	"onUpdate:modelValue":
																		a[52] ||
																		(a[52] = (e) =>
																			(l.value.premium = e)),
																	type: "number",
																	label: "Premium (₹)",
																	placeholder: "e.g. 24000",
																	required: "",
																},
																null,
																8,
																["modelValue"]
															),
															o(
																n(i),
																{
																	modelValue:
																		l.value.policy_number,
																	"onUpdate:modelValue":
																		a[53] ||
																		(a[53] = (e) =>
																			(l.value.policy_number =
																				e)),
																	label: "Policy Number (Optional)",
																	placeholder: "e.g. POL123456",
																},
																null,
																8,
																["modelValue"]
															),
														]),
														m("div", $l, [
															o(
																n(_e),
																{
																	modelValue:
																		l.value.is_existing_policy,
																	"onUpdate:modelValue":
																		a[54] ||
																		(a[54] = (e) =>
																			(l.value.is_existing_policy =
																				e)),
																	label: "Existing Policy (Already Issued)",
																},
																null,
																8,
																["modelValue"]
															),
														]),
														l.value.insurance_type ===
															"Life Insurance" &&
														!l.value.is_existing_policy
															? (y(),
															  N("div", ql, [
																	o(
																		n(i),
																		{
																			modelValue:
																				l.value
																					.life_plan_name,
																			"onUpdate:modelValue":
																				a[55] ||
																				(a[55] = (e) =>
																					(l.value.life_plan_name =
																						e)),
																			label: "Life Plan Name",
																			placeholder:
																				"e.g. Tech Term / Jeevan Anand",
																			required: "",
																		},
																		null,
																		8,
																		["modelValue"]
																	),
																	o(
																		n(i),
																		{
																			modelValue:
																				l.value.ppt,
																			"onUpdate:modelValue":
																				a[56] ||
																				(a[56] = (e) =>
																					(l.value.ppt =
																						e)),
																			type: "number",
																			label: "Premium Payment Term (Years)",
																			placeholder: "e.g. 15",
																			required: "",
																		},
																		null,
																		8,
																		["modelValue"]
																	),
																	o(
																		n(i),
																		{
																			modelValue:
																				l.value
																					.premium_mode,
																			"onUpdate:modelValue":
																				a[57] ||
																				(a[57] = (e) =>
																					(l.value.premium_mode =
																						e)),
																			type: "combobox",
																			trigger: "button",
																			label: "Premium Mode",
																			options: [
																				"Monthly",
																				"Quarterly",
																				"Half Yearly",
																				"Yearly",
																				"Single",
																			],
																			required: "",
																		},
																		null,
																		8,
																		["modelValue"]
																	),
															  ]))
															: l.value.insurance_type ===
																	"Health Insurance" &&
															  !l.value.is_existing_policy
															? (y(),
															  N("div", Dl, [
																	o(
																		n(i),
																		{
																			modelValue:
																				l.value
																					.health_plan_name,
																			"onUpdate:modelValue":
																				a[58] ||
																				(a[58] = (e) =>
																					(l.value.health_plan_name =
																						e)),
																			label: "Plan Name",
																			placeholder:
																				"e.g. Optima Secure",
																			required: "",
																		},
																		null,
																		8,
																		["modelValue"]
																	),
																	o(
																		n(i),
																		{
																			modelValue:
																				l.value
																					.health_type,
																			"onUpdate:modelValue":
																				a[59] ||
																				(a[59] = (e) =>
																					(l.value.health_type =
																						e)),
																			type: "combobox",
																			trigger: "button",
																			label: "Health Type",
																			options: [
																				"Individual",
																				"Floater",
																				"Multi-Individual",
																				"Top Up",
																				"Super Top Up",
																			],
																			required: "",
																		},
																		null,
																		8,
																		["modelValue"]
																	),
															  ]))
															: l.value.insurance_type ===
																	"Vehicle Insurance" &&
															  !l.value.is_existing_policy
															? (y(),
															  N("div", Tl, [
																	o(
																		n(i),
																		{
																			modelValue:
																				l.value
																					.vehicle_number,
																			"onUpdate:modelValue":
																				a[60] ||
																				(a[60] = (e) =>
																					(l.value.vehicle_number =
																						e)),
																			label: "Vehicle Number",
																			placeholder:
																				"e.g. DL01AB1234",
																			required: "",
																		},
																		null,
																		8,
																		["modelValue"]
																	),
																	o(
																		n(i),
																		{
																			modelValue:
																				l.value
																					.vehicle_type,
																			"onUpdate:modelValue":
																				a[61] ||
																				(a[61] = (e) =>
																					(l.value.vehicle_type =
																						e)),
																			type: "combobox",
																			trigger: "button",
																			label: "Vehicle Type",
																			options: [
																				"Private Car",
																				"Two Wheeler",
																				"Commercial",
																			],
																			required: "",
																		},
																		null,
																		8,
																		["modelValue"]
																	),
															  ]))
															: l.value.insurance_type &&
															  ![
																	"Life Insurance",
																	"Health Insurance",
																	"Vehicle Insurance",
															  ].includes(l.value.insurance_type)
															? (y(),
															  N("div", Ol, [
																	o(
																		n(i),
																		{
																			modelValue:
																				l.value.desciption,
																			"onUpdate:modelValue":
																				a[62] ||
																				(a[62] = (e) =>
																					(l.value.desciption =
																						e)),
																			type: "textarea",
																			label: "Policy Description",
																			placeholder:
																				"Describe the coverage and policy details...",
																			required: "",
																		},
																		null,
																		8,
																		["modelValue"]
																	),
															  ]))
															: k("", !0),
												  ]))
												: k("", !0),
											Z.value
												? (y(),
												  N("div", Ll, [
														m("div", El, [
															a[74] ||
																(a[74] = m(
																	"div",
																	null,
																	[
																		m(
																			"h4",
																			{
																				class: "text-xs font-bold uppercase tracking-wider text-ink-amber-9",
																			},
																			" Minor Investor — Guardian Required "
																		),
																		m(
																			"p",
																			{
																				class: "text-xs text-ink-amber-8 mt-0.5",
																			},
																			" Minor investors require Single holding mode and a registered Adult Client as Guardian. "
																		),
																	],
																	-1
																)),
															o(n(Q), {
																label: "Minor Account",
																variant: "subtle",
																theme: "orange",
																size: "sm",
															}),
														]),
														o(
															n(i),
															{
																modelValue: l.value.guardian,
																"onUpdate:modelValue":
																	a[63] ||
																	(a[63] = (e) =>
																		(l.value.guardian = e)),
																type: "combobox",
																trigger: "button",
																label: "Guardian (Adult Client)",
																options: Ae.value,
																required: "",
															},
															null,
															8,
															["modelValue", "options"]
														),
												  ]))
												: k("", !0),
											be.value
												? (y(),
												  N("div", Bl, [
														m("div", Hl, [
															m("div", null, [
																a[75] ||
																	(a[75] = m(
																		"h4",
																		{
																			class: "text-xs font-bold uppercase tracking-wider text-ink-blue-9",
																		},
																		" Joint Account Holders ",
																		-1
																	)),
																m(
																	"p",
																	Rl,
																	" Select co-holders for " +
																		Ie(l.value.holding_type) +
																		" mode (distinct from primary investor & nominee). ",
																	1
																),
															]),
															o(
																n(Q),
																{
																	label: l.value.holding_type,
																	variant: "subtle",
																	theme: "blue",
																	size: "sm",
																},
																null,
																8,
																["label"]
															),
														]),
														m("div", jl, [
															o(
																n(i),
																{
																	modelValue:
																		l.value.joint_holder_1,
																	"onUpdate:modelValue":
																		a[64] ||
																		(a[64] = (e) =>
																			(l.value.joint_holder_1 =
																				e)),
																	type: "combobox",
																	trigger: "button",
																	label: "Second Holder",
																	options: Pe.value,
																	required: he.value,
																},
																null,
																8,
																[
																	"modelValue",
																	"options",
																	"required",
																]
															),
															o(
																n(i),
																{
																	modelValue:
																		l.value.joint_holder_2,
																	"onUpdate:modelValue":
																		a[65] ||
																		(a[65] = (e) =>
																			(l.value.joint_holder_2 =
																				e)),
																	type: "combobox",
																	trigger: "button",
																	label: "Third Holder (Optional)",
																	options: we.value,
																},
																null,
																8,
																["modelValue", "options"]
															),
														]),
												  ]))
												: k("", !0),
											m("div", zl, [
												m("div", Yl, [
													a[76] ||
														(a[76] = m(
															"div",
															null,
															[
																m(
																	"h4",
																	{
																		class: "text-xs font-bold uppercase tracking-wider text-ink-gray-9",
																	},
																	" Nominee & Relationship Resolution "
																),
																m(
																	"p",
																	{
																		class: "text-xs text-ink-gray-6 mt-0.5",
																	},
																	" Relationship auto-populates from Family records. Combined share across all nominees must equal 100%. "
																),
															],
															-1
														)),
													m("div", Ql, [
														o(
															n(Q),
															{
																label: `Total Share: ${n(xe)(
																	ie.value
																)}% / 100%`,
																theme: De.value,
																variant: "subtle",
																size: "sm",
															},
															null,
															8,
															["label", "theme"]
														),
														o(n(T), {
															type: "button",
															size: "sm",
															variant: "outline",
															theme: "blue",
															"icon-left": "lucide-plus",
															label: "Add Nominee",
															onClick: Re,
														}),
													]),
												]),
												m("div", Gl, [
													(y(!0),
													N(
														Ve,
														null,
														tl(
															c.value,
															(e, u) => (
																y(),
																N(
																	"div",
																	{
																		key: e._key,
																		class: nl([
																			"space-y-2",
																			u > 0
																				? "pt-3 border-t border-outline-gray-2"
																				: "",
																		]),
																	},
																	[
																		e.selfNominationError
																			? (y(),
																			  M(
																					n(G),
																					{
																						key: 0,
																						message:
																							e.selfNominationError,
																					},
																					null,
																					8,
																					["message"]
																			  ))
																			: k("", !0),
																		m("div", Jl, [
																			m("div", Wl, [
																				o(
																					n(i),
																					{
																						modelValue:
																							e.nominee_type,
																						"onUpdate:modelValue":
																							[
																								(
																									v
																								) =>
																									(e.nominee_type =
																										v),
																								(
																									v
																								) =>
																									ze(
																										u
																									),
																							],
																						type: "combobox",
																						trigger:
																							"button",
																						label: "Nominee Source",
																						options: [
																							"Family Member",
																							"Nominee",
																						],
																					},
																					null,
																					8,
																					[
																						"modelValue",
																						"onUpdate:modelValue",
																					]
																				),
																			]),
																			m("div", Kl, [
																				o(
																					n(i),
																					{
																						modelValue:
																							e.nominee_name,
																						"onUpdate:modelValue":
																							[
																								(
																									v
																								) =>
																									(e.nominee_name =
																										v),
																								(
																									v
																								) =>
																									Ye(
																										u
																									),
																							],
																						type: "combobox",
																						trigger:
																							"button",
																						label: "Select Person",
																						options:
																							Ee(u),
																						placeholder:
																							e.nominee_type ===
																							"Nominee"
																								? "— None / Select Nominee —"
																								: "— None / Select Family Member —",
																						required:
																							"",
																					},
																					null,
																					8,
																					[
																						"modelValue",
																						"onUpdate:modelValue",
																						"options",
																						"placeholder",
																					]
																				),
																			]),
																			m("div", Xl, [
																				o(
																					n(i),
																					{
																						modelValue:
																							e.relation,
																						"onUpdate:modelValue":
																							(v) =>
																								(e.relation =
																									v),
																						type: "combobox",
																						trigger:
																							"button",
																						label: "Relationship",
																						options:
																							ke.value,
																						disabled:
																							e.relationAutoLocked,
																						required:
																							"",
																					},
																					null,
																					8,
																					[
																						"modelValue",
																						"onUpdate:modelValue",
																						"options",
																						"disabled",
																					]
																				),
																				m("div", Zl, [
																					e.nominee_name &&
																					e.relationAutoLocked
																						? (y(),
																						  M(n(Q), {
																								key: 0,
																								label: "Auto-resolved (Locked)",
																								theme: "green",
																								variant:
																									"subtle",
																								size: "sm",
																						  }))
																						: e.nominee_name
																						? (y(),
																						  M(n(Q), {
																								key: 1,
																								label: "Manual Selection",
																								theme: "gray",
																								variant:
																									"subtle",
																								size: "sm",
																						  }))
																						: k(
																								"",
																								!0
																						  ),
																				]),
																			]),
																			m("div", ea, [
																				m("div", la, [
																					m("div", aa, [
																						o(
																							n(i),
																							{
																								modelValue:
																									e.share_percent,
																								"onUpdate:modelValue":
																									(
																										v
																									) =>
																										(e.share_percent =
																											v),
																								type: "number",
																								step: "0.01",
																								min: "0",
																								max: "100",
																								label: "Share %",
																								placeholder:
																									"e.g. 50",
																								required:
																									"",
																							},
																							null,
																							8,
																							[
																								"modelValue",
																								"onUpdate:modelValue",
																							]
																						),
																					]),
																					c.value
																						.length > 1
																						? (y(),
																						  M(
																								n(
																									T
																								),
																								{
																									key: 0,
																									type: "button",
																									variant:
																										"ghost",
																									theme: "red",
																									size: "sm",
																									icon: "lucide-trash-2",
																									"aria-label":
																										"Remove nominee",
																									onClick:
																										(
																											v
																										) =>
																											je(
																												u
																											),
																								},
																								null,
																								8,
																								[
																									"onClick",
																								]
																						  ))
																						: k(
																								"",
																								!0
																						  ),
																				]),
																				c.value.length ===
																				1
																					? (y(),
																					  N(
																							"p",
																							ta,
																							" Default 100% for single nominee "
																					  ))
																					: k("", !0),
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
												Ce.value
													? (y(),
													  M(
															n(G),
															{ key: 0, message: Ce.value },
															null,
															8,
															["message"]
													  ))
													: k("", !0),
											]),
										],
										32
									),
								]),
								_: 1,
							},
							8,
							["open", "title", "message", "icon"]
						),
						o(
							n(de),
							{
								open: A.value,
								title: "Quick Add New Nominee",
								message:
									"Creates a standalone Nominee (auto-links if PAN/contact matches an existing Client) and selects them in the investment form",
								icon: "lucide-user-plus",
								theme: "blue",
								size: "2xl",
								dismissible: !1,
								"onUpdate:open": We,
							},
							{
								actions: O(() => [
									m("div", ia, [
										o(
											n(T),
											{
												type: "button",
												variant: "solid",
												theme: "blue",
												"icon-left": "lucide-check",
												label: "Create & Select Nominee",
												loading: K.value,
												onClick: Me,
											},
											null,
											8,
											["loading"]
										),
									]),
								]),
								default: O(() => [
									m(
										"form",
										{
											id: "quick-new-nominee-form",
											class: "space-y-4 pt-1",
											onSubmit: me(Me, ["prevent"]),
										},
										[
											I.value
												? (y(),
												  M(n(G), { key: 0, message: I.value }, null, 8, [
														"message",
												  ]))
												: k("", !0),
											m("div", oa, [
												o(
													n(i),
													{
														modelValue: V.value.nominee_name,
														"onUpdate:modelValue":
															a[67] ||
															(a[67] = (e) =>
																(V.value.nominee_name = e)),
														label: "Nominee Full Name *",
														placeholder: "e.g. Anshika Bajpai",
														required: "",
													},
													null,
													8,
													["modelValue"]
												),
												o(
													n(i),
													{
														modelValue: V.value.relation,
														"onUpdate:modelValue":
															a[68] ||
															(a[68] = (e) =>
																(V.value.relation = e)),
														type: "combobox",
														trigger: "button",
														label: "Default Relationship",
														options: ke.value,
													},
													null,
													8,
													["modelValue", "options"]
												),
												o(
													n(i),
													{
														modelValue: V.value.dob,
														"onUpdate:modelValue":
															a[69] ||
															(a[69] = (e) => (V.value.dob = e)),
														type: "date",
														label: "Date of Birth",
													},
													null,
													8,
													["modelValue"]
												),
												o(
													n(i),
													{
														modelValue: V.value.pan,
														"onUpdate:modelValue":
															a[70] ||
															(a[70] = (e) => (V.value.pan = e)),
														label: "PAN (Optional)",
														placeholder: "ABCDE1234F",
														maxlength: "10",
													},
													null,
													8,
													["modelValue"]
												),
												o(
													n(i),
													{
														modelValue: V.value.mobile_no,
														"onUpdate:modelValue":
															a[71] ||
															(a[71] = (e) =>
																(V.value.mobile_no = e)),
														type: "tel",
														label: "Mobile Number",
														placeholder: "10-digit mobile",
													},
													null,
													8,
													["modelValue"]
												),
												o(
													n(i),
													{
														modelValue: V.value.email,
														"onUpdate:modelValue":
															a[72] ||
															(a[72] = (e) => (V.value.email = e)),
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
						l.value.client
							? (y(),
							  M(
									gl,
									{
										key: 0,
										open: j.value,
										"onUpdate:open": a[73] || (a[73] = (e) => (j.value = e)),
										"client-name": l.value.client,
										"client-display-name":
											E.value?.client_name || l.value.client,
										"family-memberships": Se.value,
										onSaved: Je,
									},
									null,
									8,
									[
										"open",
										"client-name",
										"client-display-name",
										"family-memberships",
									]
							  ))
							: k("", !0),
					],
					64
				)
			);
		},
	};
export { sa as _, gl as a };
