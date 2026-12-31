import "./fund-select.css";
import { defineComponent, ref, computed, useId } from "vue";

export default defineComponent({
  name: "FundSelect",
  inheritAttrs: false,
  props: ["value", "onChange", "options", "placeholder", "styles", "noOptionsMessage", "formatOptionLabel", "maxMenuHeight"],
  setup(props) {
    const id = useId();
    const open = ref(false);
    const query = ref("");
    const active = ref(0);
    const matches = computed(() => props.options.filter(option =>
      option.label.toLowerCase().includes(query.value.trim().toLowerCase())));
    function close() { open.value = false; query.value = ""; active.value = 0; }
    function choose(option) { props.onChange(option); close(); }
    function keydown(event) {
      if (event.key === "Escape") return close();
      if (!["ArrowUp", "ArrowDown", "Enter"].includes(event.key)) return;
      event.preventDefault();
      if (event.key === "Enter" && open.value && matches.value[active.value]) return choose(matches.value[active.value]);
      open.value = true;
      active.value = Math.max(0, Math.min(matches.value.length - 1, active.value + (event.key === "ArrowDown" ? 1 : -1)));
      requestAnimationFrame(() => document.getElementById(id + "-" + active.value)?.scrollIntoView({block: "nearest"}));
    }
    const input = ref(null);
    return () => <div class="fund-select" onFocusout={e => { if (!e.currentTarget.contains(e.relatedTarget)) close(); }}>
      <span class="fund-sr" id={id + "-status"} />
      <span class="fund-sr" aria-live="polite" aria-atomic="false" aria-relevant="additions text" role="log">{open.value ? matches.value.length + " options" : ""}</span>
      <div class="fund-control" onMousedown={e => { if (e.target !== input.value) { e.preventDefault(); input.value?.focus(); } }}>
        <div class="fund-value">
          {!query.value && <div class="fund-label" style={props.value ? props.styles.singleValue({}) : props.styles.placeholder({})}>{props.value?.label || props.placeholder}</div>}
          <div class="fund-input" data-value={query.value}>
            <input role="combobox" aria-expanded={open.value} aria-controls={id} aria-label={props.placeholder}
              ref={input} type="text" autocomplete="off" spellcheck="false" aria-autocomplete="list"
              aria-activedescendant={open.value ? id + "-" + active.value : undefined} value={query.value} onKeydown={keydown}
              onClick={() => open.value = true} onFocus={() => open.value = true}
              onInput={e => { query.value = e.target.value; active.value = 0; open.value = true; }} />
          </div>
        </div>
        <div class="fund-actions">
          {props.value && <button type="button" aria-label="Clear fund" class="px-2 text-gray-400" onClick={() => choose(null)}>×</button>}
          <span class="fund-divider" />
          <div class="fund-arrow" aria-hidden="true" onClick={() => open.value = true}>
            <svg width="20" height="20" viewBox="0 0 20 20" class="fund-chevron"><path d="M4.516 7.548c0.436-0.446 1.043-0.481 1.576 0l3.908 3.747 3.908-3.747c0.533-0.481 1.141-0.446 1.574 0 0.436 0.445 0.408 1.197 0 1.615-0.406 0.418-4.695 4.502-4.695 4.502-0.217 0.223-0.502 0.335-0.787 0.335s-0.57-0.112-0.789-0.335c0 0-4.287-4.084-4.695-4.502s-0.436-1.17 0-1.615z" /></svg>
          </div>
        </div>
      </div>
      {open.value && <div style={props.styles.menu({ position: "absolute", width: "100%", background: "white", marginTop: "8px" })}>
        <div id={id} role="listbox" style={props.styles.menuList({ maxHeight: props.maxMenuHeight + "px", overflowY: "auto" })}>
          {matches.value.map((option, i) => <div key={option.value} role="option" aria-selected={props.value?.value === option.value}
            id={id + "-" + i} onMouseenter={() => active.value = i} onMousedown={e => e.preventDefault()} onClick={() => choose(option)}
            style={props.styles.option({padding:"8px 12px"}, { isSelected: props.value?.value === option.value, isFocused: i === active.value })}>
            {props.formatOptionLabel(option, {context:"menu", selectValue: [props.value].filter(Boolean)})}
          </div>)}
          {!matches.value.length && <div class="text-center p-2">{props.noOptionsMessage()}</div>}
        </div>
      </div>}
    </div>;
  },
});
