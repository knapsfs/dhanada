import {
	W as P,
	X as B,
	Y as C,
	I as u,
	Z as S,
	$ as w,
	a0 as O,
	g as b,
	a1 as d,
	o as k,
	k as F,
	w as h,
	a2 as E,
	a3 as _,
	j as x,
	u as s,
	x as D,
} from "./index-CCWvChXv.js";
import { P as A } from "./PopoverContentImpl-gtKM2yL0.js";
var L = P({
		__name: "PopoverContentModal",
		props: {
			memoDependencies: { type: Array, required: !1 },
			side: { type: null, required: !1 },
			sideOffset: { type: Number, required: !1 },
			sideFlip: { type: Boolean, required: !1 },
			fallbackAxisSideDirection: { type: String, required: !1 },
			align: { type: null, required: !1 },
			alignOffset: { type: Number, required: !1 },
			alignFlip: { type: Boolean, required: !1 },
			avoidCollisions: { type: Boolean, required: !1 },
			collisionBoundary: { type: null, required: !1 },
			collisionPadding: { type: [Number, Object], required: !1 },
			arrowPadding: { type: Number, required: !1 },
			hideShiftedArrow: { type: Boolean, required: !1 },
			sticky: { type: String, required: !1 },
			hideWhenDetached: { type: Boolean, required: !1 },
			positionStrategy: { type: String, required: !1 },
			updatePositionStrategy: { type: String, required: !1 },
			disableUpdateOnLayoutShift: { type: Boolean, required: !1 },
			prioritizePosition: { type: Boolean, required: !1 },
			reference: { type: null, required: !1 },
			dir: { type: String, required: !1 },
			asChild: { type: Boolean, required: !1 },
			as: { type: [String, Object, Function], required: !1 },
			disableOutsidePointerEvents: { type: Boolean, required: !1 },
			present: { type: Boolean, required: !1, default: !0 },
		},
		emits: [
			"escapeKeyDown",
			"pointerDownOutside",
			"focusOutside",
			"interactOutside",
			"openAutoFocus",
			"closeAutoFocus",
		],
		setup(p, { emit: f }) {
			const t = p,
				c = f,
				a = B(),
				i = D(!1),
				y = C(t.present);
			u(
				() => t.present,
				(r) => {
					y.value = r;
				}
			);
			const v = S(t, c),
				{ forwardRef: g, currentElement: n } = w();
			return (
				O(b(() => (a.open.value && t.present ? n.value : void 0))),
				u(
					() => t.present,
					(r, e) => {
						!r &&
							e &&
							(!i.value && !d(n.value ?? null) && a.triggerElement.value?.focus(),
							(i.value = !1));
					}
				),
				(r, e) => (
					k(),
					F(
						A,
						_(s(v), {
							ref: s(g),
							"trap-focus": s(a).open.value,
							"disable-outside-pointer-events": "",
							onCloseAutoFocus:
								e[0] ||
								(e[0] = (o) => {
									o.defaultPrevented ||
										(o.preventDefault(),
										!i.value &&
											!s(d)(o.target) &&
											s(a).triggerElement.value?.focus());
								}),
							onPointerDownOutside:
								e[1] ||
								(e[1] = (o) => {
									const l = o.detail.originalEvent,
										q = l.button === 0 && l.ctrlKey === !0,
										m = l.button === 2 || q;
									i.value = m;
								}),
							onFocusOutside: e[2] || (e[2] = x(() => {}, ["prevent"])),
						}),
						{ default: h(() => [E(r.$slots, "default")]), _: 3 },
						16,
						["trap-focus"]
					)
				)
			);
		},
	}),
	M = L;
export { M as default };
