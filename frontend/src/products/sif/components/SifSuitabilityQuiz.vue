<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import { motion, AnimatePresence } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faCircleCheck,
	faArrowLeft,
	faRotateRight,
	faClock,
	faPhone,
	faCircleInfo,
} from "@fortawesome/free-solid-svg-icons";
export const quizQuestions = [
	{
		id: 1,
		question: "What matters most to you when you invest?",
		options: [
			{
				key: "A",
				text: "Keeping my money safe",
				score: 1,
			},
			{
				key: "B",
				text: "Regular income",
				score: 2,
			},
			{
				key: "C",
				text: "Growing my money over time",
				score: 3,
			},
			{
				key: "D",
				text: "I’m not sure",
				score: 1,
			},
		],
	},
	{
		id: 2,
		question: "Do you already invest in mutual funds?",
		options: [
			{
				key: "A",
				text: "No, not yet",
				score: 1,
			},
			{
				key: "B",
				text: "Yes, through SIPs",
				score: 2,
			},
			{
				key: "C",
				text: "Yes, through lump-sum investments",
				score: 3,
			},
			{
				key: "D",
				text: "Yes, through both SIPs and lump sums",
				score: 3,
			},
		],
	},
	{
		id: 3,
		question: "How do you balance risk and return?",
		options: [
			{
				key: "A",
				text: "I prefer lower risk, even if returns may be lower",
				score: 1,
			},
			{
				key: "B",
				text: "I want a balance between risk and return",
				score: 2,
			},
			{
				key: "C",
				text: "I’m willing to take more risk for higher return potential",
				score: 3,
			},
			{
				key: "D",
				text: "I’m not sure",
				score: 1,
			},
		],
	},
	{
		id: 4,
		question: "What size of investment are you considering?",
		options: [
			{
				key: "A",
				text: "Less than ₹10 lakh",
				score: 1,
				ticketWarning: true,
			},
			{
				key: "B",
				text: "₹10 - 25 lakh",
				score: 3,
			},
			{
				key: "C",
				text: "₹25 lakh or more",
				score: 3,
			},
			{
				key: "D",
				text: "I haven’t decided yet",
				score: 2,
			},
		],
	},
	{
		id: 5,
		question: "What is your investment time frame?",
		options: [
			{
				key: "A",
				text: "1 - 3 years",
				score: 1,
			},
			{
				key: "B",
				text: "3 - 5 years",
				score: 2,
			},
			{
				key: "C",
				text: "5 - 10 years",
				score: 3,
			},
			{
				key: "D",
				text: "10+ years",
				score: 3,
			},
		],
	},
];
const SifSuitabilityQuiz = defineComponent({
	name: "SifSuitabilityQuiz",
	inheritAttrs: false,
	props: ["isModal", "onClose"],
	setup(props) {
		const isModal = computed(() => (props.isModal === undefined ? false : props.isModal));
		const onClose = computed(() => props.onClose);
		const quizState = shallowRef("intro");
		const setQuizState = updater(quizState);
		const currentIdx = shallowRef(0);
		const setCurrentIdx = updater(currentIdx);
		const answers = shallowRef({});
		const setAnswers = updater(answers);
		return () => {
			const handleSelectOption = (qId, opt) => {
				setAnswers((prev) => ({
					...prev,
					[qId]: opt,
				}));
				setTimeout(() => {
					if (currentIdx.value < quizQuestions.length - 1) {
						setCurrentIdx((prev) => prev + 1);
					} else {
						setQuizState("result");
					}
				}, 280);
			};
			const handleBack = () => {
				if (currentIdx.value > 0) {
					setCurrentIdx((prev) => prev - 1);
				} else {
					setQuizState("intro");
				}
			};
			const handleRestart = () => {
				setAnswers({});
				setCurrentIdx(0);
				setQuizState("intro");
			};
			const currentQ = quizQuestions[currentIdx.value];
			const progressPct = ((currentIdx.value + 1) / quizQuestions.length) * 100;
			const isLessThan10L = answers.value[4]?.key === "A";
			const isHighMatch = !isLessThan10L;
			return (
				<div class={`w-full ${isModal.value ? "p-0" : ""}`}>
					<div
						class={`bg-[#f8faff] border border-[#e2e8f5] ${
							isModal.value
								? "rounded-2xl p-4 sm:p-6 shadow-sm"
								: "rounded-3xl p-6 sm:p-10 lg:p-12 shadow-xl shadow-blue-900/5"
						} relative`}
					>
						<AnimatePresence mode="wait">
							{/* 1. INTRO SCREEN */}
							{quizState.value === "intro" && (
								<motion.div
									key="intro"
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
									class={`text-center ${
										isModal.value ? "py-1 sm:py-2" : "py-4 sm:py-6"
									}`}
								>
									<h3
										class={`font-bold text-gray-900 ${
											isModal.value
												? "text-xl sm:text-2xl mb-2"
												: "text-2xl sm:text-3xl mb-3"
										}`}
									>
										Find Out if SIF Fits Your Portfolio
									</h3>

									<p
										class={`text-gray-600 font-medium max-w-xl mx-auto ${
											isModal.value
												? "text-xs sm:text-sm mb-4 leading-relaxed"
												: "text-sm sm:text-base mb-8"
										}`}
									>
										Specialized Investment Funds (SIF) offer structured,
										goal-oriented wealth strategies for high-conviction
										portfolios. Take this quick 1-minute suitability check.
									</p>

									<div
										class={`flex items-center justify-center gap-4 ${
											isModal.value ? "mb-4 text-xs" : "mb-8"
										}`}
									>
										<div class="flex items-center gap-1.5 text-gray-900 font-semibold text-xs">
											<FontAwesomeIcon
												icon={faCircleCheck}
												class="text-[#032e92]"
											/>
											<span>5 Quick Questions</span>
										</div>
										<span class="w-1 h-1 rounded-full bg-gray-300" />
										<div class="flex items-center gap-1.5 text-gray-900 font-semibold text-xs">
											<FontAwesomeIcon
												icon={faClock}
												class="text-[#c10000]"
											/>
											<span>1 Minute</span>
										</div>
									</div>

									<button
										type="button"
										onClick={() => setQuizState("question")}
										class={`rounded-xl bg-[#032e92] hover:bg-[#022169] text-white font-bold shadow-lg shadow-blue-900/20 inline-flex items-center justify-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer ${
											isModal.value
												? "px-8 py-3 text-xs sm:text-sm"
												: "px-10 py-4 text-base"
										}`}
									>
										<span>Start Assessment</span>
										{/* <FontAwesomeIcon icon={faArrowRight} className="text-xs" /> */}
									</button>
								</motion.div>
							)}

							{/* 2. QUESTION SCREEN */}
							{quizState.value === "question" && (
								<motion.div
									key={`q-${currentIdx.value}`}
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
										duration: 0.25,
									}}
									class={`max-w-2xl mx-auto ${isModal.value ? "py-1" : "py-2"}`}
								>
									<div class="flex items-center justify-between mb-1.5 text-xs">
										<span class="font-bold text-[#032e92]">
											Question {currentIdx.value + 1} of{" "}
											{quizQuestions.length}
										</span>
										<span class="text-xs font-semibold text-gray-600">
											{Math.round(progressPct)}% Completed
										</span>
									</div>

									<div class="w-full h-1.5 bg-gray-200/80 rounded-full overflow-hidden mb-4">
										<motion.div
											class="h-full bg-gradient-to-r from-[#032e92] to-[#0a4fd4] rounded-full"
											initial={{
												width: `${
													(currentIdx.value / quizQuestions.length) * 100
												}%`,
											}}
											animate={{
												width: `${progressPct}%`,
											}}
											transition={{
												duration: 0.3,
											}}
										/>
									</div>

									<h3
										class={`font-bold text-gray-900 leading-snug ${
											isModal.value
												? "text-base sm:text-lg mb-3.5"
												: "text-lg sm:text-xl lg:text-2xl mb-6"
										}`}
									>
										{currentQ.question}
									</h3>

									<div
										class={`grid grid-cols-1 sm:grid-cols-2 gap-2.5 ${
											isModal.value ? "mb-4" : "mb-8"
										}`}
									>
										{currentQ.options.map((opt) => {
											const isSelected =
												answers.value[currentQ.id]?.key === opt.key;
											return (
												<button
													key={opt.key}
													type="button"
													onClick={() =>
														handleSelectOption(currentQ.id, opt)
													}
													class={`rounded-xl border text-left transition-all duration-200 flex items-center justify-between gap-2.5 group cursor-pointer ${
														isModal.value
															? "p-3"
															: "p-4 sm:p-5 rounded-2xl"
													} ${
														isSelected
															? "bg-[#032e92] border-[#032e92] text-white shadow-md shadow-blue-900/15 ring-2 ring-[#032e92]/30 scale-[1.01]"
															: "bg-white border-gray-200 hover:border-[#032e92]/50 hover:bg-blue-50/40 text-gray-900 shadow-sm"
													}`}
												>
													<div class="flex items-center gap-2.5">
														<span
															class={`w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center transition-colors ${
																isSelected
																	? "bg-white/20 text-white"
																	: "bg-gray-100 text-gray-600 group-hover:bg-[#eef4ff] group-hover:text-[#032e92]"
															}`}
														>
															{opt.key}
														</span>
														<span
															class={`text-xs sm:text-sm font-semibold ${
																isSelected
																	? "text-white"
																	: "text-gray-900"
															}`}
														>
															{opt.text}
														</span>
													</div>

													{isSelected && (
														<FontAwesomeIcon
															icon={faCircleCheck}
															class="text-white text-sm flex-shrink-0"
														/>
													)}
												</button>
											);
										})}
									</div>

									<div class="flex items-center justify-between pt-3 border-t border-gray-200/80">
										<button
											type="button"
											onClick={handleBack}
											class="px-4 py-1.5 rounded-xl border border-gray-300 text-gray-900 font-semibold text-xs hover:bg-gray-100 flex items-center gap-1.5 transition-colors cursor-pointer"
										>
											<FontAwesomeIcon icon={faArrowLeft} />
											<span>Back</span>
										</button>
									</div>
								</motion.div>
							)}

							{/* 3. RESULT SCREEN */}
							{quizState.value === "result" && (
								<motion.div
									key="result"
									initial={{
										opacity: 0,
										scale: 0.95,
									}}
									animate={{
										opacity: 1,
										scale: 1,
									}}
									exit={{
										opacity: 0,
										scale: 0.95,
									}}
									transition={{
										duration: 0.3,
									}}
									class={`text-center max-w-xl mx-auto ${
										isModal.value ? "py-1" : "py-2 sm:py-4"
									}`}
								>
									<div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-50 border border-green-200 text-green-700 text-xs font-bold mb-3">
										<FontAwesomeIcon
											icon={faCircleCheck}
											class="text-green-600"
										/>
										Assessment Complete
									</div>

									<h3
										class={`font-extrabold text-gray-900 tracking-tight mb-3 ${
											isModal.value
												? "text-lg sm:text-xl"
												: "text-2xl sm:text-3xl mb-4"
										}`}
									>
										{isHighMatch ? (
											<span>
												SIF could be a{" "}
												<span class="text-[#032e92]">
													good investment option
												</span>{" "}
												for you
											</span>
										) : (
											<span>
												Explore SIF for your{" "}
												<span class="text-[#032e92]">
													future wealth goals
												</span>
											</span>
										)}
									</h3>

									<div
										class={`bg-white rounded-xl border border-blue-100 shadow-sm text-left ${
											isModal.value ? "p-3.5 mb-4" : "p-5 mb-6"
										}`}
									>
										<div class="flex items-start gap-2.5">
											<div class="w-8 h-8 rounded-lg bg-[#eef4ff] text-[#032e92] flex items-center justify-center text-sm flex-shrink-0 mt-0.5">
												<FontAwesomeIcon icon={faCircleInfo} />
											</div>
											<div>
												<p class="text-xs sm:text-sm font-bold text-[#032e92] mb-0.5">
													SIF requires a minimum investment of ₹10 lakh.
												</p>
												<p class="text-xs sm:text-xs text-gray-600 leading-relaxed font-medium">
													Based on your answers, SIF is a strong match.
													SIF offers regulated schemes designed for
													investors seeking structured, high-conviction
													wealth strategies.
												</p>
											</div>
										</div>
									</div>

									<div class="flex flex-col sm:flex-row items-center justify-center gap-3 mb-3">
										<button
											type="button"
											onClick={handleRestart}
											class={`rounded-xl bg-white hover:bg-blue-50/50 border-2 border-[#032e92] text-[#032e92] font-bold shadow-sm flex items-center justify-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer ${
												isModal.value
													? "px-5 py-2.5 text-xs sm:text-sm"
													: "px-7 py-3 text-sm sm:text-base"
											}`}
										>
											<FontAwesomeIcon
												icon={faRotateRight}
												class="text-xs"
											/>
											<span>Retake Quiz</span>
										</button>

										<a
											href="tel:+919990243143"
											class={`rounded-xl bg-[#032e92] hover:bg-[#022169] text-white font-bold shadow-md flex items-center justify-center gap-2 transition-all hover:scale-105 active:scale-95 cursor-pointer ${
												isModal.value
													? "px-5 py-2.5 text-xs sm:text-sm"
													: "px-7 py-3 text-sm sm:text-base"
											}`}
										>
											<FontAwesomeIcon icon={faPhone} class="text-xs" />
											<span>Talk to Us</span>
										</a>
									</div>
								</motion.div>
							)}
						</AnimatePresence>
					</div>
				</div>
			);
		};
	},
});
export default SifSuitabilityQuiz;
</script>
