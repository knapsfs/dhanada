<script setup>
import { motion } from "@site/shared/motion.js";

import { faUsers, faChartColumn, faCube } from "@fortawesome/free-solid-svg-icons";
import Stats from "@site/components/Stats.vue";
const metrics = [
	{
		icon: faUsers,
		label: "Investors",
		value: "1000+",
	},
	{
		icon: faChartColumn,
		label: "AUM",
		value: "200CR +",
	},
	{
		icon: faCube,
		label: "Products",
		value: "49",
	},
];

defineOptions({ name: "WhyInvestWithUs", inheritAttrs: false });
</script>

<template>
	<section class="py-12 sm:py-16 bg-white relative overflow-hidden">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
			<motion.h2
				:initial="{ opacity: 0, y: 15 }"
				:whileInView="{ opacity: 1, y: 0 }"
				:viewport="{ once: true }"
				:transition="{ duration: 0.5, delay: 0.1 }"
				class="text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold text-black tracking-tight leading-tight max-w-4xl mx-auto"
				>Build, protect, and grow your
				<span class="text-[#032e92] block sm:inline"
					>wealth with confidence</span
				></motion.h2
			>
			<Stats className="pt-8 sm:pt-10" />
		</div>
	</section>
</template>
