<script setup>
import "./fund-select.css";
import { computed, nextTick, ref, useId, watch } from "vue";

defineOptions({ inheritAttrs: false });
const props = defineProps([
	"value",
	"onChange",
	"options",
	"placeholder",
	"styles",
	"noOptionsMessage",
	"formatOptionLabel",
	"maxMenuHeight",
	"menuPortalTarget",
	"menuPlacement",
	"isClearable",
]);
const id = useId();
const input = ref(null);
const control = ref(null);
const open = ref(false);
const query = ref("");
const active = ref(0);
const menuStyle = ref({});
const maxHeight = ref(280);
const matches = computed(() => {
	const search = query.value.trim().toLocaleLowerCase();
	return props.options.filter((option) =>
		(option.label + " " + option.value).toLocaleLowerCase().includes(search)
	);
});
const OptionLabel = ({ option, context = "menu" }) =>
	props.formatOptionLabel(option, {
		context,
		selectValue: props.value ? [props.value] : [],
	});
function reposition() {
	if (!control.value) return;
	const rect = control.value.getBoundingClientRect();
	const below = window.innerHeight - rect.bottom - 16;
	const above = rect.top - 16;
	const upwards = props.menuPlacement === "auto" && below < 140 && above > below;
	maxHeight.value = Math.min(props.maxMenuHeight || 280, Math.max(40, upwards ? above : below));
	const edge = upwards
		? { bottom: window.innerHeight - rect.top + 8 + "px" }
		: { top: rect.bottom + 8 + "px" };
	menuStyle.value = props.styles.menu({
		position: "fixed",
		left: rect.left + "px",
		width: rect.width + "px",
		background: "white",
		...edge,
	});
}
watch(
	open,
	(visible, _, cleanup) => {
		if (!visible) return;
		reposition();
		window.addEventListener("resize", reposition);
		window.addEventListener("scroll", reposition, true);
		cleanup(() => {
			window.removeEventListener("resize", reposition);
			window.removeEventListener("scroll", reposition, true);
		});
	},
	{ flush: "post" }
);

function close() {
	open.value = false;
	query.value = "";
	active.value = 0;
}
function choose(option) {
	props.onChange(option);
	close();
}
function show() {
	active.value = Math.max(
		0,
		matches.value.findIndex((o) => o.value === props.value?.value)
	);
	open.value = true;
}
function keydown(event) {
	if (event.isComposing) return;
	const key = event.key;
	if (key === "Escape") return close();
	if (key === "Backspace" && !query.value && props.isClearable && props.value)
		return choose(null);
	if (key === "Tab") {
		if (open.value && !event.shiftKey && matches.value[active.value])
			choose(matches.value[active.value]);
		return;
	}
	if (!["ArrowUp", "ArrowDown", "Enter", "Home", "End"].includes(key)) return;
	if (!open.value && key !== "ArrowUp" && key !== "ArrowDown") return;
	event.preventDefault();
	if (key === "Enter") {
		if (matches.value[active.value]) choose(matches.value[active.value]);
		return;
	}
	const length = matches.value.length;
	if (!open.value) {
		show();
		if (key === "ArrowUp" && length) active.value = length - 1;
	} else if (length) {
		if (key === "Home") active.value = 0;
		else if (key === "End") active.value = length - 1;
		else active.value = (active.value + (key === "ArrowDown" ? 1 : -1) + length) % length;
	}
	nextTick(() =>
		document.getElementById(id + "-" + active.value)?.scrollIntoView({ block: "nearest" })
	);
}
function focusInput(event) {
	if (event.target !== input.value) {
		event.preventDefault();
		input.value.focus();
	}
}
</script>

<template>
	<div class="fund-select">
		<span class="fund-sr" :id="id + '-status'" />
		<span
			class="fund-sr"
			aria-live="polite"
			aria-atomic="false"
			aria-relevant="additions text"
			role="log"
			>{{ open ? matches.length + " options" : "" }}</span
		>
		<div ref="control" class="fund-control" @mousedown="focusInput">
			<div class="fund-value" @click="show">
				<div
					v-if="!query"
					class="fund-label"
					:style="value ? styles.singleValue({}) : styles.placeholder({})"
				>
					<OptionLabel v-if="value" :option="value" context="value" />
					<template v-else>{{ placeholder }}</template>
				</div>
				<div class="fund-input" :data-value="query">
					<input
						ref="input"
						type="text"
						role="combobox"
						:aria-expanded="open"
						:aria-controls="id"
						:aria-label="placeholder"
						autocomplete="off"
						spellcheck="false"
						aria-autocomplete="list"
						:aria-activedescendant="
							open && matches.length ? id + '-' + active : undefined
						"
						:value="query"
						@keydown="keydown"
						@blur="close"
						@input="
							query = $event.target.value;
							active = 0;
							open = true;
						"
					/>
				</div>
			</div>
			<div class="fund-actions">
				<button
					v-if="value && isClearable"
					type="button"
					aria-label="Clear fund"
					class="fund-arrow"
					@click="choose(null)"
				>
					<svg
						width="20"
						height="20"
						viewBox="0 0 20 20"
						class="fund-chevron"
						aria-hidden="true"
					>
						<path d="M5.5 5.5l9 9m0-9-9 9" stroke-width="2" stroke-linecap="round" />
					</svg>
				</button>
				<span class="fund-divider" />
				<div class="fund-arrow" aria-hidden="true" @click="open ? close() : show()">
					<svg width="20" height="20" viewBox="0 0 20 20" class="fund-chevron">
						<path
							d="M4.516 7.548c0.436-0.446 1.043-0.481 1.576 0l3.908 3.747 3.908-3.747c0.533-0.481 1.141-0.446 1.574 0 0.436 0.445 0.408 1.197 0 1.615-0.406 0.418-4.695 4.502-4.695 4.502-0.217 0.223-0.502 0.335-0.787 0.335s-0.57-0.112-0.789-0.335c0 0-4.287-4.084-4.695-4.502s-0.436-1.17 0-1.615z"
						/>
					</svg>
				</div>
			</div>
		</div>
		<Teleport :to="menuPortalTarget || 'body'">
			<div v-if="open" :style="menuStyle" @mousedown.prevent>
				<div
					:id="id"
					role="listbox"
					:style="styles.menuList({ maxHeight: maxHeight + 'px', overflowY: 'auto' })"
				>
					<div
						v-for="(option, i) in matches"
						:key="option.value"
						role="option"
						:aria-selected="value?.value === option.value"
						:id="id + '-' + i"
						@mouseenter="active = i"
						@click="choose(option)"
						:style="
							styles.option(
								{ padding: '8px 12px' },
								{
									isSelected: value?.value === option.value,
									isFocused: i === active,
								}
							)
						"
					>
						<OptionLabel :option="option" />
					</div>
					<div v-if="!matches.length" class="text-center p-2">
						{{ noOptionsMessage() }}
					</div>
				</div>
			</div>
		</Teleport>
	</div>
</template>
