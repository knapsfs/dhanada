<script setup>
import { computed } from "vue";
import SelectionSectionCard from "@site/calculators/components/SipCorpusGame/SelectionSectionCard.vue";

defineOptions({ name: "TenureSelection", inheritAttrs: false });
const props = defineProps(["options", "selectedIndex", "shuffleKey", "onSelectIndex"]);
const options = computed(() => props.options);
const selectedIndex = computed(() => props.selectedIndex);
const shuffleKey = computed(() => props.shuffleKey);
const onSelectIndex = computed(() => props.onSelectIndex);
</script>

<template>
	<SelectionSectionCard
		title="Pick Your Investment Tenure"
		subtitle="Tap any playing card in the fan to flip & reveal your hidden tenure"
		:options="options"
		:selectedIndex="selectedIndex"
		:shuffleKey="shuffleKey"
		deckAccent="blue"
		:getLabel="(opt) => opt.label"
		:onSelectIndex="onSelectIndex"
	/>
</template>
