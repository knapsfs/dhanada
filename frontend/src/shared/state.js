import { onMounted, onBeforeUnmount, watch } from "vue";

// Keep functional updates atomic when several inputs change in a single tick.
export function updater(state) {
  return next => {
    state.value = typeof next === "function" ? next(state.value) : next;
  };
}

// DOM-dependent work starts after mount. Dispose listeners and timers before
// the next run and when the containing view is removed.
export function onDependencies(run, sources) {
  let cleanup;
  const dispose = () => {
    if (typeof cleanup === "function") cleanup();
    cleanup = undefined;
  };
  onMounted(() => {
    if (!sources) {
      cleanup = run();
      return;
    }
    watch(sources, (values, previous) => {
      if (previous && values.every((v, i) => Object.is(v, previous[i]))) return;
      dispose();
      cleanup = run();
    }, { immediate: true, flush: "post" });
  });
  onBeforeUnmount(dispose);
}
