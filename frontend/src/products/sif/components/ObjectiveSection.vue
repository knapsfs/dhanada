<script lang="jsx">
import { computed, defineComponent } from "vue";
import { motion } from "@site/shared/motion.js";
import { useInView } from "@site/shared/viewport.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faBookOpen,
	faCircleCheck,
	faArrowRight,
	faShieldHalved,
	faArrowTrendUp,
	faChartPie,
	faCoins,
} from "@fortawesome/free-solid-svg-icons";
const iconMap = {
	faShieldHalved,
	faArrowTrendUp,
	faChartPie,
	faCoins,
};
const ObjectiveSection = defineComponent({
	name: "ObjectiveSection",
	inheritAttrs: false,
	props: ["fund"],
	setup(props) {
		const fund = computed(() => props.fund);
		const { ref, inView } = useInView({
			triggerOnce: true,
		});
		return () => {
			return (
				<section id="objective" class="scroll-mt-32">
					<motion.div
						elementRef={ref}
						initial={{
							opacity: 0,
							y: 24,
						}}
						animate={
							inView.value
								? {
										opacity: 1,
										y: 0,
								  }
								: {}
						}
						transition={{
							duration: 0.6,
						}}
						class="bg-white rounded-3xl border border-[#e8edf7] shadow-lg shadow-blue-900/5 p-6 lg:p-8"
					>
						<div class="flex items-center gap-2 mb-6">
							<div class="w-8 h-8 rounded-xl bg-amber-50 flex items-center justify-center">
								<FontAwesomeIcon
									icon={faBookOpen}
									class="text-amber-600 text-sm"
								/>
							</div>
							<h2 class="text-xl font-bold text-gray-900">Fund Objective</h2>
						</div>

						{/* Objective paragraph */}
						<div class="bg-gradient-to-br from-[#eef4ff] to-[#dbeafe] rounded-2xl p-6 mb-6 border border-blue-100">
							<p class="text-gray-900 font-medium leading-relaxed text-sm">
								{fund.value.objective}
							</p>
						</div>

						{/* Investment Strategy */}
						<div class="mb-6">
							<h3 class="font-bold text-gray-900 mb-3 text-base flex items-center gap-2">
								<FontAwesomeIcon
									icon={faArrowTrendUp}
									class="text-[#032e92] text-sm"
								/>
								Investment Strategy
							</h3>
							<div class="space-y-2.5">
								{fund.value.strategy.map((point, i) => (
									<motion.div
										key={i}
										initial={{
											opacity: 0,
											x: -15,
										}}
										animate={
											inView.value
												? {
														opacity: 1,
														x: 0,
												  }
												: {}
										}
										transition={{
											delay: i * 0.08,
											duration: 0.4,
										}}
										class="flex items-start gap-3 bg-[#f7f9fc] rounded-xl px-4 py-3"
									>
										<div class="w-5 h-5 rounded-full bg-[#032e92] flex items-center justify-center flex-shrink-0 mt-0.5">
											<FontAwesomeIcon
												icon={faCircleCheck}
												class="text-white text-[9px]"
											/>
										</div>
										<p class="text-sm text-gray-600 font-medium leading-relaxed">
											{point}
										</p>
									</motion.div>
								))}
							</div>
						</div>

						{/* Suitable For */}
						<div class="mb-6">
							<h3 class="font-bold text-gray-900 mb-3 text-base flex items-center gap-2">
								<FontAwesomeIcon
									icon={faArrowRight}
									class="text-green-600 text-sm"
								/>
								Suitable For
							</h3>
							<div class="grid sm:grid-cols-2 gap-2">
								{fund.value.suitableFor.map((item, i) => (
									<div
										key={i}
										class="flex items-start gap-2.5 bg-green-50 border border-green-100 rounded-xl px-4 py-3"
									>
										<FontAwesomeIcon
											icon={faCircleCheck}
											class="text-green-600 text-sm flex-shrink-0 mt-0.5"
										/>
										<p class="text-sm text-gray-900 font-medium">{item}</p>
									</div>
								))}
							</div>
						</div>

						{/* Key Features */}
						<div>
							<h3 class="font-bold text-gray-900 mb-3 text-base">Key Features</h3>
							<div class="grid sm:grid-cols-2 gap-3">
								{fund.value.keyFeatures.map((feat, i) => (
									<motion.div
										key={i}
										initial={{
											opacity: 0,
											scale: 0.95,
										}}
										animate={
											inView.value
												? {
														opacity: 1,
														scale: 1,
												  }
												: {}
										}
										transition={{
											delay: 0.2 + i * 0.1,
											duration: 0.4,
										}}
										class="flex items-start gap-3 bg-white border border-[#e8edf7] rounded-2xl p-4 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
									>
										<div class="w-9 h-9 rounded-xl bg-[#eef4ff] flex items-center justify-center flex-shrink-0">
											<FontAwesomeIcon
												icon={iconMap[feat.icon] || faChartPie}
												class="text-[#032e92] text-sm"
											/>
										</div>
										<div>
											<p class="text-sm font-bold text-gray-900">
												{feat.label}
											</p>
											<p class="text-xs text-gray-600 font-medium mt-0.5">
												{feat.desc}
											</p>
										</div>
									</motion.div>
								))}
							</div>
						</div>
					</motion.div>
				</section>
			);
		};
	},
});
export default ObjectiveSection;
</script>
