<script lang="jsx">
import { computed, defineComponent } from "vue";
import { motion } from "@site/shared/motion.js";
const RiskQuestion = defineComponent({
	name: "RiskQuestion",
	inheritAttrs: false,
	props: ["question", "currentIdx", "total", "onAnswer", "selectedScore", "onBack", "isModal"],
	setup(props) {
		const question = computed(() => props.question);
		const currentIdx = computed(() => props.currentIdx);
		const total = computed(() => props.total);
		const onAnswer = computed(() => props.onAnswer);
		const selectedScore = computed(() => props.selectedScore);
		const onBack = computed(() => props.onBack);
		const isModal = computed(() => (props.isModal === undefined ? false : props.isModal));
		return () => {
			return (
				<motion.div
					key={question.value.id}
					initial={{
						opacity: 0,
						x: 20,
					}}
					animate={{
						opacity: 1,
						x: 0,
					}}
					exit={{
						opacity: 0,
						x: -20,
					}}
					transition={{
						duration: 0.4,
					}}
					class={`w-full mx-auto ${isModal.value ? "max-w-xl py-1" : "max-w-2xl"}`}
				>
					<div class={isModal.value ? "mb-4" : "mb-8"}>
						<div
							class={`flex justify-between items-end ${
								isModal.value ? "mb-2" : "mb-4"
							}`}
						>
							<p class="text-[#032e92] font-bold tracking-widest uppercase text-xs">
								Risk Profiler
							</p>
							<p class="text-gray-600 font-bold tracking-widest uppercase text-xs">
								Question {currentIdx.value + 1} of {total.value}
							</p>
						</div>

						{/* Progress Bar */}
						<div class="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden relative">
							<motion.div
								initial={{
									width: `${(currentIdx.value / total.value) * 100}%`,
								}}
								animate={{
									width: `${((currentIdx.value + 1) / total.value) * 100}%`,
								}}
								transition={{
									duration: 0.5,
								}}
								class="h-full bg-[#032e92] absolute left-0 top-0"
							></motion.div>
						</div>
					</div>

					<h3
						class={`font-bold text-[#0a192f] leading-snug ${
							isModal.value
								? "text-base sm:text-lg mb-4"
								: "text-xl md:text-2xl mb-10 leading-tight"
						}`}
					>
						{question.value.title}
					</h3>

					<div class={`flex flex-col ${isModal.value ? "gap-2 mb-4" : "gap-3 mb-10"}`}>
						{question.value.options.map((option, idx) => {
							const isSelected = selectedScore.value === option.score;
							return (
								<button
									key={idx}
									onClick={() => onAnswer.value(option.score)}
									class={`w-full text-left rounded-xl border-2 transition-all duration-200 flex items-center gap-3.5 cursor-pointer ${
										isModal.value ? "p-3 text-sm" : "p-5"
									} ${
										isSelected
											? "border-[#032e92] bg-blue-50/50 shadow-sm"
											: "border-gray-100 bg-white hover:border-[#032e92] hover:shadow-md"
									}`}
								>
									<div
										class={`w-4 h-4 rounded-full border flex-shrink-0 flex items-center justify-center ${
											isSelected
												? "border-[#032e92] bg-[#032e92]"
												: "border-gray-300"
										}`}
									>
										{isSelected && (
											<div class="w-1.5 h-1.5 rounded-full bg-white"></div>
										)}
									</div>
									<span
										class={`${
											isModal.value ? "text-xs sm:text-sm" : "text-base"
										} ${
											isSelected
												? "font-bold text-[#032e92]"
												: "text-gray-900 font-medium"
										}`}
									>
										{option.text}
									</span>
								</button>
							);
						})}
					</div>

					<div
						class={`flex justify-between items-center border-t border-gray-100 ${
							isModal.value ? "pt-3" : "pt-6"
						}`}
					>
						<button
							onClick={onBack.value}
							disabled={currentIdx.value === 0}
							class={`font-bold transition-colors text-xs sm:text-sm ${
								currentIdx.value === 0
									? "text-gray-300 cursor-not-allowed"
									: "text-gray-600 hover:text-[#032e92] cursor-pointer"
							}`}
						>
							&larr; Back
						</button>
					</div>
				</motion.div>
			);
		};
	},
});
export default RiskQuestion;
</script>
