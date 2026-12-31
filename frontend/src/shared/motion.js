import { defineComponent, h, inject, provide, onMounted, onBeforeUnmount, onUpdated, shallowRef, Transition, TransitionGroup } from "vue";
import {
  HTMLVisualElement, SVGVisualElement, createAnimationState, motionValue,
  animateSingleValue, springValue, isMotionValue, hover, press
} from "motion-dom";
import { observe } from "./viewport.js";

export const animate = animateSingleValue;
export const useMotionValue = motionValue;
export const useSpring = springValue;
export function useTransform(source, transform) {
  const value = motionValue(transform(source.get()));
  onBeforeUnmount(source.on("change", next => value.set(transform(next))));
  return value;
}
export function useInView(ref, options) {
  return observe(ref, { triggerOnce: options.once, rootMargin: options.margin });
}
export function useScroll() {
  const scrollYProgress = motionValue(0);
  const update = () => scrollYProgress.set(window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight));
  onMounted(() => {
    update();
    window.addEventListener("scroll", update, { passive: true });
  });
  onBeforeUnmount(() => window.removeEventListener("scroll", update));
  return { scrollYProgress };
}

const parentMotion = Symbol("motion");
const instances = new WeakMap();
const options = ["initial", "animate", "exit", "whileHover", "whileTap", "whileInView",
  "viewport", "variants", "custom", "transition", "layoutId", "layout", "elementRef"];
const layouts = new Map();

function element(tag) {
  return defineComponent({
    name: "Motion" + tag,
    inheritAttrs: false,
    props: options,
    setup(props, { slots, attrs }) {
      const parent = inject(parentMotion, null);
      const el = shallowRef(null);
      const disposers = [];
      const read = () => ({ ...props, style: attrs.style || {} });
      const inherited = typeof parent?.props.initial === "string" ? parent.props.initial : undefined;
      const initial = props.initial === false ? props.animate : props.initial ?? inherited;
      const from = typeof initial === "string" ? props.variants?.[initial] : initial;
      const latestValues = {};
      for (const [k, v] of Object.entries(from || {})) {
        if (k !== "transition" && k !== "transitionEnd") latestValues[k] = Array.isArray(v) ? v[0] : v;
      }
      for (const [k, v] of Object.entries(attrs.style || {})) {
        if (isMotionValue(v)) latestValues[k] = v.get();
      }
      const Visual = ["path", "circle"].includes(tag) ? SVGVisualElement : HTMLVisualElement;
      const visual = new Visual({
        parent, props: read(), reducedMotionConfig: "never",
        visualState: { latestValues, renderState: { style: {}, vars: {}, transform: {}, transformOrigin: {}, attrs: {} } }
      });
      provide(parentMotion, visual);
      const active = (key, enabled) => visual.animationState.setActive(key, enabled);
      const setRef = value => {
        if (typeof props.elementRef === "function") props.elementRef(value);
        else if (props.elementRef) props.elementRef.value = value;
      };
      onMounted(() => {
        const target = el.value;
        setRef(target);
        instances.set(target, visual);
        visual.mount(target);
        visual.animationState = createAnimationState(visual);
        visual.render();
        visual.animationState.animateChanges();
        if (props.whileHover) disposers.push(hover(target, () => {
          active("whileHover", true);
          return () => active("whileHover", false);
        }));
        if (props.whileTap) disposers.push(press(target, () => {
          active("whileTap", true);
          return () => active("whileTap", false);
        }));
        if (props.whileInView) {
          const { amount, margin, once } = props.viewport || {};
          if (!window.IntersectionObserver) active("whileInView", true);
          else {
            const observer = new IntersectionObserver(([e]) => {
              active("whileInView", e.isIntersecting);
              if (once && e.isIntersecting) observer.disconnect();
            }, { threshold: typeof amount === "number" ? amount : amount === "all" ? 1 : 0, rootMargin: margin || "0px" });
            observer.observe(target);
            disposers.push(() => observer.disconnect());
          }
        }
        const previous = layouts.get(props.layoutId);
        if (previous && target.animate) {
          const rect = target.getBoundingClientRect();
          target.animate([{ transform: 'translate(' + (previous.x - rect.x) + 'px,' + (previous.y - rect.y) + 'px)' }, { transform: "none" }],
            { duration: 300, easing: "ease-out" });
          layouts.delete(props.layoutId);
        }
      });
      onUpdated(() => {
        visual.update(read(), null);
        visual.animationState.animateChanges();
      });
      onBeforeUnmount(() => {
        if (props.layoutId && el.value) layouts.set(props.layoutId, el.value.getBoundingClientRect());
        setRef(null);
        disposers.forEach(dispose => dispose());
        if (!props.exit) visual.unmount();
        else queueMicrotask(() => { if (!visual.leaving) visual.unmount(); });
      });
      return () => {
        const style = Object.fromEntries(Object.entries(attrs.style || {}).filter(([, v]) => !isMotionValue(v)));
        return h(tag, { ...attrs, style, ref: el }, slots.default?.());
      };
    },
  });
}

export const motion = Object.fromEntries(
  "div h1 h2 p button tr span nav path circle ul li img".split(" ").map(tag => [tag, element(tag)])
);

export const AnimatePresence = defineComponent({
  name: "AnimatePresence",
  inheritAttrs: false,
  props: ["mode"],
  setup(props, { slots }) {
    function leave(el, done) {
      const visual = instances.get(el);
      if (!visual?.props.exit) return done();
      visual.leaving = true;
      visual.animationState.setActive("exit", true).finally(() => {
        visual.unmount();
        done();
      });
    }
    if (props.mode === "wait") {
      return () => h(Transition, { mode: "out-in", css: false, onLeave: leave }, slots);
    }
    return () => h(TransitionGroup, { css: false, onLeave: leave }, {
      default: () => (slots.default?.() || []).map((child, i) => {
        if (child.key == null) child.key = "item-" + i;
        return child;
      }),
    });
  },
});
