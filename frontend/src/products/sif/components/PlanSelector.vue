<script setup>
import { computed } from "vue";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faFilter } from "@fortawesome/free-solid-svg-icons";

defineOptions({ name: "PlanSelector", inheritAttrs: false });
const props = defineProps([
	"availableTypes",
	"availableOptions",
	"availableSubOptions",
	"availablePeriods",
	"selectedType",
	"selectedOption",
	"selectedSubOption",
	"selectedPeriod",
	"setSelectedType",
	"setSelectedOption",
	"setSelectedSubOption",
	"setSelectedPeriod",
	"fund",
	"className",
]);
const availableTypes = computed(() => props.availableTypes);
const availableOptions = computed(() => props.availableOptions);
const availableSubOptions = computed(() => props.availableSubOptions);
const availablePeriods = computed(() => props.availablePeriods);
const selectedType = computed(() => props.selectedType);
const selectedOption = computed(() => props.selectedOption);
const selectedSubOption = computed(() => props.selectedSubOption);
const selectedPeriod = computed(() => props.selectedPeriod);
const setSelectedType = computed(() => props.setSelectedType);
const setSelectedOption = computed(() => props.setSelectedOption);
const setSelectedSubOption = computed(() => props.setSelectedSubOption);
const setSelectedPeriod = computed(() => props.setSelectedPeriod);
const fund = computed(() => props.fund);
const className = computed(() => (props.className === undefined ? "" : props.className));
</script>

<template>
	<div
		:class="`bg-white rounded-2xl border border-[#e8edf7] shadow-sm p-4 flex flex-wrap items-center gap-4 ${className}`"
	>
		<div class="flex items-center gap-2 text-gray-600 font-semibold text-sm w-full md:w-auto">
			<FontAwesomeIcon :icon="faFilter" />
			<span>Select Plan:</span>
		</div>
		<template v-if="availableTypes &amp;&amp; availableTypes.length > 0"
			><select
				:value="selectedType"
				@change="(e) => setSelectedType(e.target.value)"
				class="bg-[#f7f9fc] border border-[#e8edf7] text-gray-900 text-sm rounded-lg px-3 py-2 outline-none focus:border-[#032e92]"
			>
				<option v-for="t in availableTypes" :key="t" :value="t">{{ t }} Plan</option>
			</select></template
		>
		<template v-if="availableOptions &amp;&amp; availableOptions.length > 0"
			><select
				:value="selectedOption"
				@change="(e) => setSelectedOption(e.target.value)"
				class="bg-[#f7f9fc] border border-[#e8edf7] text-gray-900 text-sm rounded-lg px-3 py-2 outline-none focus:border-[#032e92]"
			>
				<option v-for="o in availableOptions" :key="o" :value="o">{{ o }} Option</option>
			</select></template
		>
		<template v-if="availableSubOptions &amp;&amp; availableSubOptions.length > 0"
			><select
				:value="selectedSubOption"
				@change="(e) => setSelectedSubOption(e.target.value)"
				class="bg-[#f7f9fc] border border-[#e8edf7] text-gray-900 text-sm rounded-lg px-3 py-2 outline-none focus:border-[#032e92]"
			>
				<option value="">No Sub Option</option>
				<option v-for="o in availableSubOptions" :key="o" :value="o">{{ o }}</option>
			</select></template
		>
		<template v-if="availablePeriods &amp;&amp; availablePeriods.length > 0"
			><select
				:value="selectedPeriod"
				@change="(e) => setSelectedPeriod(e.target.value)"
				class="bg-[#f7f9fc] border border-[#e8edf7] text-gray-900 text-sm rounded-lg px-3 py-2 outline-none focus:border-[#032e92]"
			>
				<option value="">No Period</option>
				<option v-for="p in availablePeriods" :key="p" :value="p">{{ p }}</option>
			</select></template
		>
	</div>
</template>
