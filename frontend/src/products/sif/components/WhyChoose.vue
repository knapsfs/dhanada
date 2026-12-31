<script lang="jsx">
import { defineComponent } from "vue";
import { motion } from "@site/shared/motion.js";
import { useInView } from "@site/shared/viewport.js";
import SifSuitabilityQuiz from "@site/products/sif/components/SifSuitabilityQuiz.vue";
const WhyChoose = defineComponent({
	name: "WhyChoose",
	inheritAttrs: false,
	setup() {
		const { ref, inView } = useInView({
			triggerOnce: true,
			threshold: 0.1,
		});
		return () => {
			return (
				<section id="why-choose" class="py-12 sm:py-16 bg-white relative overflow-hidden">
					<div class="max-w-5xl mx-auto px-6 lg:px-8">
						{/* Header */}
						<motion.div
							elementRef={ref}
							initial={{
								opacity: 0,
								y: 30,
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
								duration: 0.7,
							}}
							class="text-center mb-14"
						>
							<span class="inline-block px-4 py-1.5 rounded-full bg-[#eef4ff] text-[#032e92] text-sm font-semibold mb-4">
								🧠 Know Before You Invest
							</span>
							<h2 class="text-4xl font-bold text-gray-900 mb-4">
								Is SIF the{" "}
								<span class="gradient-text">right investment for you?</span>
							</h2>
							<p class="text-gray-600 font-medium max-w-xl mx-auto">
								Thinking about SIF? Before making a decision, see if SIF matches
								your investment goals.
							</p>
						</motion.div>

						{/* Reusable SIF Suitability Quiz */}
						<SifSuitabilityQuiz />
					</div>
				</section>
			);
		};
	},
});
export default WhyChoose;
</script>
