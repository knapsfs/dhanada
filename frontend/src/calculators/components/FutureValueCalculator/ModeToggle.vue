<script setup>
import { computed } from "vue";

defineOptions({ name: "ModeToggle", inheritAttrs: false });
const props = defineProps(["calcMode", "setCalcMode"]);
const calcMode = computed(() => props.calcMode);
const setCalcMode = computed(() => props.setCalcMode);
const handleToggle = (mode) => {
	if (mode === calcMode.value) return;
	setCalcMode.value(mode);
};
</script>

<template>
	<div
		class="flex bg-[#f7f9fc] p-1.5 rounded-full border border-[#e8edf7] w-full max-w-lg mx-auto mb-8 relative"
	>
		<div
			:class="`absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] rounded-full bg-white shadow-sm transition-all duration-300 ease-in-out border border-[#e8edf7] ${
				calcMode === 'fv' ? 'left-1.5' : 'left-[calc(50%+4px)]'
			}`"
		/>
		<button
			@click="() => handleToggle('fv')"
			:class="`flex-1 py-2.5 text-sm font-bold text-center z-10 transition-colors rounded-full ${
				calcMode === 'fv' ? 'text-[#032e92]' : 'text-gray-600 hover:text-gray-900'
			}`"
		>
			Calculate your Future Wealth
		</button>
		<button
			@click="() => handleToggle('pmt')"
			:class="`flex-1 py-2.5 text-sm font-bold text-center z-10 transition-colors rounded-full ${
				calcMode === 'pmt' ? 'text-[#032e92]' : 'text-gray-600 hover:text-gray-900'
			}`"
		>
			Find Your Monthly Investment
		</button>
	</div>
</template>
