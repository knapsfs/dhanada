<script setup>
import { computed } from "vue";
import { motion } from "@site/shared/motion.js";

defineOptions({ name: "SubCategoryTabs", inheritAttrs: false });
const props = defineProps([
	"subCategories",
	"activeSubCategoryId",
	"setActiveSubCategoryId",
	"parentCategoryLabel",
]);
const subCategories = computed(() => props.subCategories);
const activeSubCategoryId = computed(() => props.activeSubCategoryId);
const setActiveSubCategoryId = computed(() => props.setActiveSubCategoryId);
const parentCategoryLabel = computed(() => props.parentCategoryLabel);
</script>

<template>
	<div class="flex flex-col gap-2 w-full">
		<h3 class="text-xs font-bold text-gray-900 tracking-wide px-1">
			{{ parentCategoryLabel }} Sub-Categories
		</h3>
		<div class="flex flex-row flex-wrap gap-2">
			<button
				v-for="sub in subCategories"
				:key="sub.id"
				@click="() => setActiveSubCategoryId(sub.id)"
				:class="`relative px-4 py-2 rounded-full text-xs font-medium transition-all duration-300 border ${
					activeSubCategoryId === sub.id
						? 'text-white border-transparent'
						: 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50 hover:border-gray-300'
				}`"
			>
				<template v-if="activeSubCategoryId === sub.id"
					><motion.div
						layoutId="activeSubCategoryBg"
						class="absolute inset-0 bg-[#032e92] rounded-full shadow-sm"
						:initial="false"
						:transition="{ type: 'spring', stiffness: 400, damping: 30 }"
				/></template>
				<span class="relative z-10">{{ sub.name }}</span>
			</button>
		</div>
	</div>
</template>
