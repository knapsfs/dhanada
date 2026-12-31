<script lang="jsx">
import { computed, defineComponent } from "vue";
import { motion, AnimatePresence } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faCheckCircle, faTimesCircle, faArrowRight } from "@fortawesome/free-solid-svg-icons";
const QuizQuestion = defineComponent({
	name: "QuizQuestion",
	inheritAttrs: false,
	props: [
		"question",
		"currentIdx",
		"total",
		"onAnswer",
		"selectedAnswer",
		"showFeedback",
		"onNext",
		"isModal",
	],
	setup(props) {
		const question = computed(() => props.question);
		const currentIdx = computed(() => props.currentIdx);
		const total = computed(() => props.total);
		const onAnswer = computed(() => props.onAnswer);
		const selectedAnswer = computed(() => props.selectedAnswer);
		const showFeedback = computed(() => props.showFeedback);
		const onNext = computed(() => props.onNext);
		const isModal = computed(() => (props.isModal === undefined ? false : props.isModal));
		return () => {
			const isAnswered = selectedAnswer.value !== null;
			const normalizedSelected = (selectedAnswer.value || "").trim().toUpperCase();
			const normalizedAnswer = (question.value.answer || "").trim().toUpperCase();
			const isCorrect = isAnswered && normalizedSelected === normalizedAnswer;
			const getButtonClass = (answerType) => {
				const typeUpper = answerType.toUpperCase();
				const base = `w-full rounded-xl border-2 font-bold transition-all duration-200 cursor-pointer ${
					isModal.value
						? "py-3 sm:py-3.5 px-4 text-base sm:text-lg"
						: "py-6 px-4 rounded-2xl text-xl"
				} `;
				if (!isAnswered) {
					return (
						base +
						"bg-white border-gray-100 text-[#0a192f] hover:border-[#032e92] hover:bg-blue-50/50 hover:shadow-md"
					);
				}
				if (typeUpper === normalizedSelected) {
					return (
						base +
						(isCorrect
							? "bg-[#eef5ff] border-[#032e92] text-[#032e92] shadow-sm"
							: "bg-red-50 border-red-200 text-[#c10000]")
					);
				}

				// Highlight the actual correct answer if user got it wrong
				if (typeUpper === normalizedAnswer && !isCorrect) {
					return base + "bg-emerald-50 border-emerald-400 text-emerald-700 shadow-sm";
				}

				// Other unselected button after answering
				return (
					base + "bg-white border-gray-100 text-gray-600 opacity-50 cursor-not-allowed"
				);
			};
			return (
				<motion.div
					key={question.value.id}
					initial={{
						opacity: 0,
						y: 15,
					}}
					animate={{
						opacity: 1,
						y: 0,
					}}
					exit={{
						opacity: 0,
						y: -15,
					}}
					transition={{
						duration: 0.3,
					}}
					class={`w-full mx-auto ${isModal.value ? "max-w-2xl py-1" : "max-w-3xl"}`}
				>
					{/* Progress and Category */}
					<div
						class={`flex justify-between items-center ${
							isModal.value ? "gap-3 mb-4" : "flex-col md:flex-row gap-4 mb-10"
						}`}
					>
						<div class="flex-1 max-w-xs">
							<div class="text-gray-600 font-bold text-xs tracking-widest uppercase mb-1.5">
								Question{" "}
								{currentIdx.value + 1 > 9
									? currentIdx.value + 1
									: `0${currentIdx.value + 1}`}{" "}
								/ {total.value}
							</div>
							<div class="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
								<motion.div
									initial={{
										width: `${(currentIdx.value / total.value) * 100}%`,
									}}
									animate={{
										width: `${((currentIdx.value + 1) / total.value) * 100}%`,
									}}
									transition={{
										duration: 0.4,
									}}
									class="h-full bg-[#032e92]"
								></motion.div>
							</div>
						</div>
					</div>

					{/* Question */}
					<h3
						class={`font-bold text-[#0a192f] leading-snug ${
							isModal.value
								? "text-base sm:text-lg mb-4"
								: "text-2xl md:text-3xl mb-12 leading-tight"
						}`}
					>
						{question.value.question}
					</h3>

					{/* Answer Buttons */}
					<div class={`grid grid-cols-2 gap-3 ${isModal.value ? "mb-3" : "mb-8"}`}>
						<button
							type="button"
							onClick={() => !isAnswered && onAnswer.value("MYTH")}
							disabled={isAnswered}
							class={getButtonClass("MYTH")}
						>
							MYTH
						</button>
						<button
							type="button"
							onClick={() => !isAnswered && onAnswer.value("FACT")}
							disabled={isAnswered}
							class={getButtonClass("FACT")}
						>
							FACT
						</button>
					</div>

					{/* Feedback Panel */}
					<AnimatePresence>
						{showFeedback.value && (
							<motion.div
								initial={{
									opacity: 0,
									height: 0,
								}}
								animate={{
									opacity: 1,
									height: "auto",
								}}
								transition={{
									duration: 0.3,
								}}
								class="overflow-hidden"
								aria-live="polite"
							>
								<div
									class={`bg-[#f8fafc] border border-gray-200 rounded-xl ${
										isModal.value ? "p-3.5 sm:p-4 mt-2" : "p-6 md:p-8 mt-2"
									}`}
								>
									<div class="flex items-center gap-2 mb-2">
										{isCorrect ? (
											<>
												<FontAwesomeIcon
													icon={faCheckCircle}
													class="text-[#007a55] text-base"
												/>
												<span class="font-bold text-[#007a55] text-sm sm:text-base">
													Correct!
												</span>
											</>
										) : (
											<>
												<FontAwesomeIcon
													icon={faTimesCircle}
													class="text-[#c10000] text-base"
												/>
												<span class="font-bold text-[#c10000] text-sm sm:text-base">
													Incorrect
												</span>
											</>
										)}
									</div>

									<div class="mb-1.5 text-xs">
										<span class="font-black text-gray-600 uppercase">
											Correct Answer:
										</span>
										<span class={`ml-1.5 font-black text-gray-600 uppercase`}>
											{normalizedAnswer}
										</span>
									</div>

									<p
										class={`text-gray-600 leading-relaxed ${
											isModal.value ? "text-sm mb-3" : "text-sm mb-8"
										}`}
									>
										{question.value.explanation}
									</p>

									<div class="flex justify-end">
										<button
											type="button"
											onClick={onNext.value}
											class={`inline-flex items-center gap-1.5 rounded-xl font-bold bg-[#0a192f] text-white hover:bg-[#032e92] transition-colors cursor-pointer ${
												isModal.value
													? "px-5 py-2 text-xs sm:text-sm"
													: "px-6 py-3 text-base"
											}`}
										>
											<span>
												{currentIdx.value === total.value - 1
													? "See Results"
													: "Next Question"}
											</span>
											<FontAwesomeIcon icon={faArrowRight} class="text-xs" />
										</button>
									</div>
								</div>
							</motion.div>
						)}
					</AnimatePresence>
				</motion.div>
			);
		};
	},
});
export default QuizQuestion;
</script>
