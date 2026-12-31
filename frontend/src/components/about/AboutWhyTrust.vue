<script setup>
import { motion } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faShieldHalved,
	faBullseye,
	faChartLine,
	faAward,
} from "@fortawesome/free-solid-svg-icons";

defineOptions({ name: "AboutWhyTrust", inheritAttrs: false });
const trustPillars = [
	{
		icon: faShieldHalved,
		title: "Confidentiality",
		description: "Your personal and financial information stays private.",
		// tag: "Data Privacy"
	},
	{
		icon: faBullseye,
		title: "Right Recommendation",
		description: "We don’t have sales targets! We suggest what’s best for you.",
		// tag: "Goal Aligned"
	},
	{
		icon: faChartLine,
		title: "100% Support",
		description:
			"When markets fall, we help you stay rational and avoid sentiment-driven decisions.",
		// tag: "Continuous Support"
	},
	{
		icon: faAward,
		title: "30+ Years of Experience",
		description:
			"Leverage decades of experience to make informed decisions across market cycles.",
		// tag: "Since 1996"
	},
];
</script>

<template>
	<section class="py-14 sm:py-20 bg-white relative overflow-hidden border-t border-gray-100">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
			<div class="text-center max-w-3xl mx-auto mb-14 sm:mb-16">
				<motion.h2
					:initial="{ opacity: 0, y: 15 }"
					:whileInView="{ opacity: 1, y: 0 }"
					:viewport="{ once: true }"
					:transition="{ duration: 0.5, delay: 0.1 }"
					class="text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold text-black tracking-tight leading-tight max-w-4xl mx-auto mb-3"
					>Why Thousands of Investors
					<span class="text-[#032e92]">Trust Us </span></motion.h2
				>
			</div>
			<div
				class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 lg:gap-0 lg:divide-x lg:divide-gray-200"
			>
				<motion.div
					v-for="(pillar, idx) in trustPillars"
					:key="idx"
					:initial="{ opacity: 0, y: 20 }"
					:whileInView="{ opacity: 1, y: 0 }"
					:viewport="{ once: true }"
					:transition="{ delay: idx * 0.1, duration: 0.5 }"
					class="lg:px-8 first:lg:pl-0 last:lg:pr-0 flex flex-col justify-between group"
				>
					<div>
						<div class="flex items-center justify-between mb-5">
							<div
								class="w-12 h-12 rounded-xl bg-[#eef5ff] text-[#032e92] group-hover:bg-[#032e92] group-hover:text-white transition-all duration-300 flex items-center justify-center text-lg shadow-sm"
							>
								<FontAwesomeIcon :icon="pillar.icon" />
							</div>
							<span
								class="text-xs font-bold text-gray-300 group-hover:text-[#032e92] font-mono tracking-widest transition-colors"
								>0{{ idx + 1 }}</span
							>
						</div>
						<h3
							class="text-lg sm:text-xl font-bold text-black tracking-tight leading-snug mb-2 group-hover:text-[#032e92] transition-colors"
						>
							{{ pillar.title }}
						</h3>
						<p class="text-sm text-gray-600 font-normal leading-relaxed">
							{{ pillar.description }}
						</p>
					</div>
				</motion.div>
			</div>
		</div>
	</section>
</template>
