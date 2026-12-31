<script setup>
import { computed } from "vue";
import SelectionSectionCard from "@site/calculators/components/SipCorpusGame/SelectionSectionCard.vue";

defineOptions({ name: "SIPAmountSelection", inheritAttrs: false });
const props = defineProps(["options", "selectedIndex", "shuffleKey", "onSelectIndex"]);
const options = computed(() => props.options);
const selectedIndex = computed(() => props.selectedIndex);
const shuffleKey = computed(() => props.shuffleKey);
const onSelectIndex = computed(() => props.onSelectIndex);
</script>

<template>
	<SelectionSectionCard
		title="Pick Your Monthly SIP Amount"
		subtitle="Now tap one card in this fresh deck to reveal your monthly SIP amount"
		:options="options"
		:selectedIndex="selectedIndex"
		:shuffleKey="shuffleKey"
		deckAccent="indigo"
		:getLabel="(opt) => opt.label"
		:onSelectIndex="onSelectIndex"
	/>
</template>
