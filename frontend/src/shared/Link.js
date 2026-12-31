import { defineComponent, h } from "vue";
import { RouterLink } from "vue-router";

export default defineComponent({
  name: "SiteLink",
  props: ["to"],
  setup(props, { slots }) {
    return () => typeof props.to === "string" && /^(?:[a-z][\w+.-]*:|\/\/)/i.test(props.to)
      ? h("a", { href: props.to }, slots.default?.())
      : h(RouterLink, { to: props.to, activeClass: "", exactActiveClass: "" }, slots);
  },
});
