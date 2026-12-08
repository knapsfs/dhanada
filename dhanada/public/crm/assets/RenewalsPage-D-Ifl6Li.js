import {
	_ as $,
	a as i,
	b as C,
	c as d,
	d as L,
	e as R,
} from "./ListRows.vue_vue_type_script_setup_true_lang-Bq9WT10U.js";
import {
	c as m,
	a as r,
	b as l,
	u as t,
	I as D,
	f as b,
	w as s,
	p as o,
	l as w,
	J as z,
	j as I,
	t as c,
	y as V,
	g as A,
	h as N,
	o as u,
} from "./index-C0vapaIV.js";
const P = { class: "crm-card overflow-hidden flex flex-col" },
	S = {
		class: "p-4 sm:p-5 border-b border-outline-gray-1 flex items-center justify-between gap-4 flex-wrap",
	},
	T = { class: "overflow-x-auto" },
	U = { class: "min-w-[820px]" },
	B = { key: 0, class: "py-12 text-center text-xs text-ink-gray-5 font-medium" },
	M = { key: 1 },
	j = { class: "flex items-center gap-2.5 min-w-0" },
	H = { class: "min-w-0" },
	q = { class: "text-[13px] font-bold text-ink-gray-9 truncate" },
	E = { class: "text-[11px] text-ink-gray-5 font-medium truncate" },
	J = { key: 1, class: "text-ink-gray-4" },
	Q = { class: "inline-flex items-center gap-1.5" },
	F = { class: "truncate" },
	W = {
		__name: "RenewalsPage",
		setup(G) {
			const { state: _ } = N(),
				g = [
					"minmax(190px, 1.5fr)",
					"minmax(160px, 1.4fr)",
					"135px",
					"130px",
					"minmax(145px, 1.2fr)",
					"115px",
				],
				f = V("All"),
				p = A(() => {
					const a = _.searchQuery.trim().toLowerCase();
					return _.renewals.filter((e) =>
						f.value !== "All" && e.status !== f.value
							? !1
							: a
							? (e.client_name && e.client_name.toLowerCase().includes(a)) ||
							  (e.client && e.client.toLowerCase().includes(a)) ||
							  (e.product_name && e.product_name.toLowerCase().includes(a)) ||
							  (e.name && e.name.toLowerCase().includes(a))
							: !0
					);
				});
			function v(a) {
				return a
					? new Date(a).toLocaleDateString("en-IN", {
							day: "numeric",
							month: "short",
							year: "numeric",
					  })
					: "—";
			}
			function x(a) {
				if (!a) return null;
				const e = new Date();
				e.setHours(0, 0, 0, 0);
				const n = new Date(a);
				return n.setHours(0, 0, 0, 0), Math.ceil((n - e) / (1e3 * 60 * 60 * 24));
			}
			function y(a) {
				return a < 0 ? `${Math.abs(a)} days ago` : a === 0 ? "Due Today" : `In ${a} days`;
			}
			function h(a) {
				return a < 0 ? "red" : a === 0 ? "amber" : "blue";
			}
			function k(a) {
				return (
					{
						Upcoming: "amber",
						"In Progress": "blue",
						Renewed: "green",
						Lapsed: "red",
						Cancelled: "gray",
					}[a] || "gray"
				);
			}
			return (a, e) => (
				u(),
				m("div", P, [
					r("div", S, [
						l(
							t(D),
							{
								modelValue: f.value,
								"onUpdate:modelValue": e[0] || (e[0] = (n) => (f.value = n)),
								options: [
									{ value: "All", label: "All" },
									{ value: "Upcoming", label: "Upcoming" },
									{ value: "In Progress", label: "In Progress" },
									{ value: "Renewed", label: "Renewed" },
									{ value: "Lapsed", label: "Lapsed" },
								],
								variant: "subtle",
								size: "sm",
							},
							null,
							8,
							["modelValue"]
						),
						l(
							t(b),
							{
								label: `${p.value.length} Renewals`,
								theme: "blue",
								variant: "subtle",
								size: "md",
							},
							null,
							8,
							["label"]
						),
					]),
					r("div", T, [
						r("div", U, [
							l(
								t(R),
								{ columns: g, divider: "full", class: "list-row-px-5" },
								{
									default: s(() => [
										l(
											t($),
											{
												class: "bg-surface-gray-1 text-xs font-bold text-ink-gray-6 uppercase py-2.5",
											},
											{
												default: s(() => [
													l(t(i), null, {
														default: s(() => [
															...(e[1] ||
																(e[1] = [o("Client", -1)])),
														]),
														_: 1,
													}),
													l(t(i), null, {
														default: s(() => [
															...(e[2] ||
																(e[2] = [
																	o("Product / Mandate", -1),
																])),
														]),
														_: 1,
													}),
													l(t(i), null, {
														default: s(() => [
															...(e[3] ||
																(e[3] = [o("Renewal Date", -1)])),
														]),
														_: 1,
													}),
													l(t(i), null, {
														default: s(() => [
															...(e[4] ||
																(e[4] = [o("Timeline", -1)])),
														]),
														_: 1,
													}),
													l(t(i), null, {
														default: s(() => [
															...(e[5] ||
																(e[5] = [
																	o("Relationship Mgr", -1),
																])),
														]),
														_: 1,
													}),
													l(t(i), null, {
														default: s(() => [
															...(e[6] ||
																(e[6] = [o("Status", -1)])),
														]),
														_: 1,
													}),
												]),
												_: 1,
											}
										),
										p.value.length === 0
											? (u(),
											  m("div", B, [
													t(_).loading
														? (u(),
														  w(t(z), {
																key: 0,
																class: "size-5 text-[#032e92] mx-auto mb-2",
														  }))
														: (u(),
														  m(
																"span",
																M,
																"No renewal records found."
														  )),
											  ]))
											: (u(),
											  w(
													t(L),
													{ key: 1, items: p.value, "row-key": "name" },
													{
														default: s(({ item: n }) => [
															l(
																t(C),
																{
																	value: n.name,
																	route: n.client
																		? `/clients/${encodeURIComponent(
																				n.client
																		  )}`
																		: void 0,
																	class: "py-3 text-xs",
																},
																{
																	default: s(() => [
																		l(
																			t(d),
																			null,
																			{
																				default: s(() => [
																					r("div", j, [
																						l(
																							t(I),
																							{
																								label:
																									n.client_name ||
																									n.client,
																								size: "md",
																								shape: "circle",
																								theme: "blue",
																								class: "shrink-0",
																							},
																							null,
																							8,
																							[
																								"label",
																							]
																						),
																						r(
																							"div",
																							H,
																							[
																								r(
																									"div",
																									q,
																									c(
																										n.client_name ||
																											n.client
																									),
																									1
																								),
																								r(
																									"div",
																									E,
																									c(
																										n.name
																									),
																									1
																								),
																							]
																						),
																					]),
																				]),
																				_: 2,
																			},
																			1024
																		),
																		l(
																			t(d),
																			{
																				class: "font-semibold text-ink-gray-9",
																			},
																			{
																				default: s(() => [
																					o(
																						c(
																							n.product_name ||
																								"—"
																						),
																						1
																					),
																				]),
																				_: 2,
																			},
																			1024
																		),
																		l(
																			t(d),
																			{
																				class: "font-semibold text-ink-gray-9",
																			},
																			{
																				default: s(() => [
																					o(
																						c(
																							v(
																								n.renewal_date
																							)
																						),
																						1
																					),
																				]),
																				_: 2,
																			},
																			1024
																		),
																		l(
																			t(d),
																			null,
																			{
																				default: s(() => [
																					x(
																						n.renewal_date
																					) !== null
																						? (u(),
																						  w(
																								t(
																									b
																								),
																								{
																									key: 0,
																									label: y(
																										x(
																											n.renewal_date
																										)
																									),
																									theme: h(
																										x(
																											n.renewal_date
																										)
																									),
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
																						  ))
																						: (u(),
																						  m(
																								"span",
																								J,
																								"—"
																						  )),
																				]),
																				_: 2,
																			},
																			1024
																		),
																		l(
																			t(d),
																			{
																				class: "text-ink-gray-6 font-medium",
																			},
																			{
																				default: s(() => [
																					r("span", Q, [
																						e[7] ||
																							(e[7] =
																								r(
																									"span",
																									{
																										class: "lucide-user size-3.5",
																										"aria-hidden":
																											"true",
																									},
																									null,
																									-1
																								)),
																						r(
																							"span",
																							F,
																							c(
																								n.relationship_manager ||
																									"Administrator"
																							),
																							1
																						),
																					]),
																				]),
																				_: 2,
																			},
																			1024
																		),
																		l(
																			t(d),
																			null,
																			{
																				default: s(() => [
																					l(
																						t(b),
																						{
																							label: n.status,
																							theme: k(
																								n.status
																							),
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
																				]),
																				_: 2,
																			},
																			1024
																		),
																	]),
																	_: 2,
																},
																1032,
																["value", "route"]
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
				])
			);
		},
	};
export { W as default };
