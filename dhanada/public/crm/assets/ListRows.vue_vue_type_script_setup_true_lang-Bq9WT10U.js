import {
	ar as Q,
	aE as U,
	R as _,
	au as j,
	c as b,
	q as P,
	Z as w,
	aD as J,
	y as L,
	g as u,
	aI as Y,
	o as h,
	aJ as Z,
	l as E,
	u as f,
	n as G,
	w as S,
	b as V,
	aK as F,
	aH as R,
	k as C,
	Q as z,
	e as K,
	aL as W,
	aM as X,
	aN as ee,
	aO as q,
	a as D,
	aP as te,
	aa as ae,
	ae as le,
	aQ as x,
	H as se,
	F as I,
	r as N,
	$ as ne,
} from "./index-C0vapaIV.js";
const O = Symbol("frappe-ui:list");
function oe(s) {
	U(O, s);
}
function M() {
	return Q(O, null);
}
const re = ["role"],
	be = _({
		__name: "List",
		props: J(
			{ columns: {}, divider: {}, selectable: { type: Boolean }, rowHeight: {} },
			{
				selection: { default: () => [] },
				selectionModifiers: {},
				active: {},
				activeModifiers: {},
			}
		),
		emits: ["update:selection", "update:active"],
		setup(s) {
			const e = s,
				a = j(s, "selection"),
				r = j(s, "active"),
				n = Z(),
				o = u(() => "onUpdate:active" in (n?.vnode.props ?? {})),
				p = L(!1),
				d = u(() => {
					const t = {},
						i = e.columns;
					if (Array.isArray(i)) t["--_list-columns-base"] = i.join(" ");
					else if (i)
						for (const [A, B] of Object.entries(i))
							B?.length && (t[`--_list-columns-${A}`] = B.join(" "));
					return (
						e.selectable && (t["--_list-checkbox-width"] = "32px"),
						e.rowHeight && (t["--_list-row-height"] = `${e.rowHeight}px`),
						t
					);
				});
			Y("root");
			const y = u(() => new Set(a.value));
			function v(t) {
				return y.value.has(t);
			}
			function c(t) {
				a.value = v(t) ? a.value.filter((i) => i !== t) : [...a.value, t];
			}
			function m(t) {
				return r.value === t;
			}
			function H(t) {
				r.value = t;
			}
			const k = L([]);
			function $(t) {
				k.value = t;
			}
			const l = u(() => {
				const t = k.value;
				if (!t.length) return "none";
				const i = y.value;
				let A = 0;
				for (const B of t) i.has(B) && A++;
				return A === 0 ? "none" : A === t.length ? "all" : "some";
			});
			function g() {
				if (l.value === "all") {
					const t = new Set(k.value);
					a.value = a.value.filter((i) => !t.has(i));
				} else a.value = [...new Set([...a.value, ...k.value])];
			}
			return (
				oe({
					divider: u(() => e.divider ?? (e.columns ? "full" : "inset")),
					selectable: u(() => !!e.selectable),
					rowHeight: u(() => e.rowHeight),
					hasHeader: p,
					isSelected: v,
					toggleSelection: c,
					activatable: o,
					isActive: m,
					activate: H,
					setAllValues: $,
					selectAllState: l,
					toggleSelectAll: g,
				}),
				(t, i) => (
					h(),
					b(
						"div",
						{
							ref: "root",
							"data-slot": "list",
							role: p.value ? "table" : "list",
							style: P(d.value),
						},
						[w(t.$slots, "default")],
						12,
						re
					)
				)
			);
		},
	}),
	ie = ["aria-checked", "onKeydown"],
	T = _({
		__name: "ListRowBase",
		props: { tag: {}, value: {} },
		setup(s) {
			const e = _({
					props: { tag: { type: String, required: !0 } },
					setup(c, { slots: m }) {
						return () => W(c.tag, null, m.default?.());
					},
				}),
				a = s,
				r = M(),
				n = u(() => r?.divider.value ?? "inset"),
				o = u(() => !!r?.selectable.value && a.value !== void 0),
				p = u(() => o.value && !!r?.isSelected(a.value)),
				d = u(
					() => !!r?.activatable.value && a.value !== void 0 && !!r?.isActive(a.value)
				),
				y = u(() => a.tag !== "div" || o.value || d.value);
			function v() {
				a.value !== void 0 && r?.toggleSelection(a.value);
			}
			return (c, m) => (
				h(),
				E(
					f(e),
					{
						tag: s.tag,
						"data-slot": "list-row",
						role: f(r)?.hasHeader.value ? "row" : "listitem",
						"data-interactive": y.value || void 0,
						"data-selected": p.value || void 0,
						"data-state": d.value ? "active" : "inactive",
						"aria-current": d.value || void 0,
						type: s.tag === "button" ? "button" : void 0,
						class: G([
							y.value && "cursor-pointer select-none sm:rounded-[10px]",
							d.value
								? "bg-surface-gray-3"
								: y.value && "active:bg-surface-gray-2 sm:hover:bg-surface-gray-1",
						]),
					},
					{
						default: S(() => [
							w(c.$slots, "default"),
							V(
								F,
								{
									"enter-active-class":
										"transition-transform duration-75 ease-out",
									"leave-active-class":
										"transition-transform duration-75 ease-out",
									"enter-from-class": "scale-0",
									"leave-to-class": "scale-0",
								},
								{
									default: S(() => [
										o.value
											? (h(),
											  b(
													"div",
													{
														key: 0,
														"data-slot": "list-row-checkbox",
														role: "checkbox",
														"aria-checked": p.value,
														tabindex: "0",
														onClick: C(v, ["stop", "prevent"]),
														onKeydown: [
															R(C(v, ["prevent"]), ["enter"]),
															R(C(v, ["prevent"]), ["space"]),
														],
													},
													[
														V(
															z,
															{
																modelValue: p.value,
																tabindex: "-1",
																"aria-hidden": "true",
																class: "pointer-events-none",
															},
															null,
															8,
															["modelValue"]
														),
													],
													40,
													ie
											  ))
											: K("", !0),
									]),
									_: 1,
								}
							),
							n.value !== "none"
								? (h(),
								  b(
										"div",
										{
											key: 0,
											"data-slot": "list-divider",
											"aria-hidden": "true",
											class: "border-t border-outline-gray-1 transition-opacity",
											style: P({
												gridColumn:
													n.value === "inset" ? "2 / -1" : "1 / -1",
											}),
										},
										null,
										4
								  ))
								: K("", !0),
						]),
						_: 3,
					},
					8,
					[
						"tag",
						"role",
						"data-interactive",
						"data-selected",
						"data-state",
						"aria-current",
						"type",
						"class",
					]
				)
			);
		},
	}),
	we = _({
		__name: "ListRow",
		props: { route: {}, href: {}, value: {}, onClick: { type: Function } },
		setup(s) {
			const e = s,
				a = M();
			function r() {
				return !!e.onClick || !!a?.activatable.value;
			}
			function n(o, p) {
				if (a?.selectable.value && e.value !== void 0) {
					o.preventDefault(), a.toggleSelection(e.value);
					return;
				}
				a?.activatable.value && e.value !== void 0 && a.activate(e.value),
					e.onClick?.(o),
					p?.(o);
			}
			return (o, p) =>
				s.route
					? (h(),
					  E(
							f(X),
							{ key: 0, to: s.route, custom: "" },
							{
								default: S(({ href: d, navigate: y }) => [
									V(
										T,
										{
											tag: "a",
											href: d,
											value: s.value,
											onClick: (v) => n(v, y),
										},
										{ default: S(() => [w(o.$slots, "default")]), _: 3 },
										8,
										["href", "value", "onClick"]
									),
								]),
								_: 3,
							},
							8,
							["to"]
					  ))
					: s.href
					? (h(),
					  E(
							T,
							{ key: 1, tag: "a", href: f(ee)(s.href), value: s.value, onClick: n },
							{ default: S(() => [w(o.$slots, "default")]), _: 3 },
							8,
							["href", "value"]
					  ))
					: (h(),
					  E(
							T,
							{ key: 2, tag: r() ? "button" : "div", value: s.value, onClick: n },
							{ default: S(() => [w(o.$slots, "default")]), _: 3 },
							8,
							["tag", "value"]
					  ));
		},
	}),
	ue = ["role"],
	ke = _({
		__name: "ListCell",
		setup(s) {
			const e = M();
			return (a, r) => (
				h(),
				b(
					"div",
					{
						"data-slot": "list-cell",
						role: f(e)?.hasHeader.value ? "cell" : void 0,
						class: "flex min-w-0 items-center",
					},
					[w(a.$slots, "default")],
					8,
					ue
				)
			);
		},
	}),
	ce = {
		"data-slot": "list-header",
		role: "row",
		class: "h-8 text-sm leading-tighter text-ink-gray-5",
	},
	ve = ["aria-checked"],
	_e = _({
		__name: "ListHeader",
		setup(s) {
			const e = M(),
				a = u(() => {
					const r = e?.selectAllState.value;
					return r === "all" ? "true" : r === "some" ? "mixed" : "false";
				});
			return (
				e &&
					((e.hasHeader.value = !0),
					q(() => {
						e.hasHeader.value = !1;
					})),
				(r, n) => (
					h(),
					b("div", ce, [
						w(r.$slots, "default"),
						V(
							F,
							{
								"enter-active-class": "transition-transform duration-75 ease-out",
								"leave-active-class": "transition-transform duration-75 ease-out",
								"enter-from-class": "scale-0",
								"leave-to-class": "scale-0",
							},
							{
								default: S(() => [
									f(e)?.selectable.value
										? (h(),
										  b(
												"div",
												{
													key: 0,
													"data-slot": "list-header-checkbox",
													role: "checkbox",
													"aria-checked": a.value,
													"aria-label": "Select all",
													tabindex: "0",
													onClick:
														n[0] ||
														(n[0] = C(
															(...o) =>
																f(e).toggleSelectAll &&
																f(e).toggleSelectAll(...o),
															["stop", "prevent"]
														)),
													onKeydown: [
														n[1] ||
															(n[1] = R(
																C(
																	(...o) =>
																		f(e).toggleSelectAll &&
																		f(e).toggleSelectAll(...o),
																	["prevent"]
																),
																["enter"]
															)),
														n[2] ||
															(n[2] = R(
																C(
																	(...o) =>
																		f(e).toggleSelectAll &&
																		f(e).toggleSelectAll(...o),
																	["prevent"]
																),
																["space"]
															)),
													],
												},
												[
													V(
														z,
														{
															modelValue:
																f(e).selectAllState.value ===
																"all",
															indeterminate:
																f(e).selectAllState.value ===
																"some",
															tabindex: "-1",
															"aria-hidden": "true",
															class: "pointer-events-none",
														},
														null,
														8,
														["modelValue", "indeterminate"]
													),
												],
												40,
												ve
										  ))
										: K("", !0),
								]),
								_: 1,
							}
						),
						n[3] ||
							(n[3] = D(
								"div",
								{
									"data-slot": "list-header-border",
									"aria-hidden": "true",
									class: "border-b border-outline-gray-1",
								},
								null,
								-1
							)),
					])
				)
			);
		},
	}),
	de = {
		"data-slot": "list-header-cell",
		role: "columnheader",
		class: "flex min-w-0 items-center gap-1",
	},
	fe = { key: 0, class: "shrink-0" },
	he = { class: "truncate leading-tighter" },
	ge = { key: 1, class: "shrink-0" },
	Se = _({
		__name: "ListHeaderCell",
		setup(s) {
			return (e, a) => (
				h(),
				b("div", de, [
					e.$slots.prefix ? (h(), b("span", fe, [w(e.$slots, "prefix")])) : K("", !0),
					D("span", he, [w(e.$slots, "default")]),
					e.$slots.suffix ? (h(), b("span", ge, [w(e.$slots, "suffix")])) : K("", !0),
				])
			);
		},
	});
function pe(s, e) {
	const a = u(() => x(s)),
		r = L(null),
		n = L(null),
		o = L(0),
		{ height: p } = te(n);
	ae(() => {
		if (!x(e.enabled ?? !0)) {
			(n.value = null), (o.value = 0);
			return;
		}
		const c = x(e.scrollContainer);
		(n.value = c ?? me(r.value)), (o.value = n.value?.scrollTop ?? 0);
	}),
		le(
			() => (x(e.enabled ?? !0) ? n.value : null),
			"scroll",
			() => (o.value = n.value?.scrollTop ?? 0)
		);
	const d = u(() => {
			const c = Math.max(1, x(e.rowHeight)),
				m = Math.max(0, Math.floor(x(e.overscan ?? 6))),
				H = Math.floor(o.value / c),
				k = Math.ceil((o.value + p.value) / c),
				$ = Math.max(0, H - m),
				l = Math.min(a.value.length, k + m);
			return { start: $, end: l, rowHeight: c };
		}),
		y = u(() =>
			a.value
				.slice(d.value.start, d.value.end)
				.map((c, m) => ({ data: c, index: m + d.value.start }))
		),
		v = u(() => {
			const c = d.value.start * d.value.rowHeight;
			return {
				style: {
					width: "100%",
					height: `${a.value.length * d.value.rowHeight - c}px`,
					marginTop: `${c}px`,
				},
			};
		});
	return { rows: y, wrapperProps: v, anchor: r };
}
function me(s) {
	let e = s?.parentElement ?? null;
	for (; e; ) {
		if (e.dataset.slot === "scroll-area-viewport") return e;
		const { overflowY: a } = getComputedStyle(e);
		if (a === "auto" || a === "scroll" || a === "overlay") return e;
		e = e.parentElement;
	}
	return null;
}
const $e = _({
	__name: "ListRows",
	props: {
		items: {},
		rowKey: { type: [String, Function] },
		virtual: { type: Boolean },
		overscan: {},
	},
	setup(s) {
		const e = s,
			a = M(),
			r = u(() => a?.rowHeight.value),
			n = u(() =>
				e.virtual
					? r.value
						? !0
						: (console.warn(
								"[frappe-ui] <ListRows virtual> needs a row height. Set `rowHeight` on <List>."
						  ),
						  !1)
					: !1
			),
			{
				rows: o,
				wrapperProps: p,
				anchor: d,
			} = pe(() => (n.value ? e.items : []), {
				enabled: () => n.value,
				rowHeight: () => r.value ?? 0,
				overscan: () => e.overscan ?? 6,
			}),
			y = u(() => e.items.map((l, g) => v(l, g)));
		se(y, (l) => a?.setAllValues(l), { immediate: !0 }), q(() => a?.setAllValues([]));
		function v(l, g) {
			return String(H(l, g));
		}
		function c(l, g) {
			return !!(a?.selectable.value && a.isSelected(v(l, g)));
		}
		function m(l, g) {
			return !!(a?.activatable.value && a.isActive(v(l, g)));
		}
		function H(l, g) {
			if (e.rowKey !== void 0) {
				const i =
					typeof e.rowKey == "function" ? e.rowKey(l, g) : k(l) ? l[e.rowKey] : void 0;
				return $(i) ? i : g;
			}
			if (!k(l)) return g;
			const t = l.name ?? l.id;
			return $(t) ? t : g;
		}
		function k(l) {
			return l !== null && typeof l == "object";
		}
		function $(l) {
			return typeof l == "string" || typeof l == "number" || typeof l == "symbol";
		}
		return (l, g) =>
			n.value
				? (h(),
				  b(
						"div",
						ne({ key: 1, ref_key: "anchor", ref: d }, f(p), { role: "presentation" }),
						[
							(h(!0),
							b(
								I,
								null,
								N(f(o), (t) =>
									w(
										l.$slots,
										"default",
										{
											item: t.data,
											index: t.index,
											value: v(t.data, t.index),
											selected: c(t.data, t.index),
											active: m(t.data, t.index),
										},
										void 0,
										void 0,
										v(t.data, t.index)
									)
								),
								128
							)),
						],
						16
				  ))
				: (h(!0),
				  b(
						I,
						{ key: 0 },
						N(s.items, (t, i) =>
							w(
								l.$slots,
								"default",
								{
									item: t,
									index: i,
									value: v(t, i),
									selected: c(t, i),
									active: m(t, i),
								},
								void 0,
								void 0,
								v(t, i)
							)
						),
						128
				  ));
	},
});
export { _e as _, Se as a, we as b, ke as c, $e as d, be as e };
