import { h, Fragment } from "vue";
export { Fragment };

// Vite's classic JSX transform supplies children as positional arguments.
// Vue components receive a default slot, DOM elements receive VNode arrays.
export function jsx(type, props, ...children) {
  if (typeof type === "string" || type === Fragment) {
    return h(type, props, children);
  }
  return h(type, props, children.length ? { default: () => children } : undefined);
}
