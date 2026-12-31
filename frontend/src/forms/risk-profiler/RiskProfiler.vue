<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import { AnimatePresence, motion } from "@site/shared/motion.js";
import { riskQuestions } from "@site/forms/risk-profiler/riskQuestions.js";
import { calculateRiskProfile } from "@site/forms/risk-profiler/riskScoring.js";
import RiskQuestion from "@site/forms/risk-profiler/RiskQuestion.vue";
import LeadCapture from "@site/forms/risk-profiler/LeadCapture.vue";
import RiskResult from "@site/forms/risk-profiler/RiskResult.vue";
const RiskProfiler = defineComponent({
	name: "RiskProfiler",
	inheritAttrs: false,
	props: ["isModal", "onClose"],
	setup(props) {
		const isModal = computed(() => (props.isModal === undefined ? false : props.isModal));
		const onClose = computed(() => props.onClose);
		const phase = shallowRef("intro");
		const setPhase = updater(phase);
		const currentQuestion = shallowRef(0);
		const setCurrentQuestion = updater(currentQuestion);
		const answers = shallowRef([]);
		const setAnswers = updater(answers);
		const result = shallowRef(null);
		const setResult = updater(result);
		const submittedUser = shallowRef(null);
		const setSubmittedUser = updater(submittedUser);
		const currentScoreSelection = shallowRef(null);
		const setCurrentScoreSelection = updater(currentScoreSelection);
		return () => {
			const handleStart = () => {
				setPhase("questions");
			};
			const handleAnswerSelect = (score) => {
				setCurrentScoreSelection(score);

				// Auto-advance logic
				setTimeout(() => {
					const newAnswers = [...answers.value];
					const q = riskQuestions[currentQuestion.value];
					const qId = q.id;
					const selectedOption = q.options.find((opt) => opt.score === score);
					const existingIndex = newAnswers.findIndex((a) => a.questionId === qId);
					const entry = {
						questionId: qId,
						score,
						questionTitle: q.title,
						selectedOptionText: selectedOption
							? selectedOption.text
							: `Score ${score}`,
					};
					if (existingIndex >= 0) {
						newAnswers[existingIndex] = entry;
					} else {
						newAnswers.push(entry);
					}
					setAnswers(newAnswers);
					if (currentQuestion.value < riskQuestions.length - 1) {
						setCurrentQuestion((prev) => prev + 1);
						const nextQId = riskQuestions[currentQuestion.value + 1].id;
						const nextAnswer = newAnswers.find((a) => a.questionId === nextQId);
						setCurrentScoreSelection(nextAnswer ? nextAnswer.score : null);
					} else {
						// Calculate profile once all questions are answered
						const computed = calculateRiskProfile(newAnswers);
						setResult(computed);
						setPhase("lead");
					}
				}, 400);
			};
			const handleBack = () => {
				if (currentQuestion.value > 0) {
					const prevQ = currentQuestion.value - 1;
					setCurrentQuestion(prevQ);
					const prevQId = riskQuestions[prevQ].id;
					const prevAnswer = answers.value.find((a) => a.questionId === prevQId);
					setCurrentScoreSelection(prevAnswer ? prevAnswer.score : null);
				}
			};
			const handleLeadSuccess = (userData) => {
				setSubmittedUser(userData);
				// In-place thank you is rendered directly inside LeadCapture
			};
			const handleViewResult = () => {
				setPhase("result");
			};
			const handleRetake = () => {
				setPhase("intro");
				setCurrentQuestion(0);
				setAnswers([]);
				setResult(null);
				setSubmittedUser(null);
				setCurrentScoreSelection(null);
			};
			const waText = result.value?.profile
				? `Hi KNAPS Team, I completed my Investor Risk Profiler assessment. My profile is ${result.value.profile}. I would like to connect with an investment specialist regarding my investments.`
				: `Hi KNAPS Team, I would like to consult regarding my investment portfolio.`;
			const waUrl = `https://wa.me/+919990243143?text=${encodeURIComponent(waText)}`;
			const content = (
				<div
					class={`w-full max-w-4xl mx-auto ${
						isModal.value ? "py-1" : "max-w-7xl px-6 lg:px-8 relative z-10"
					}`}
				>
					{phase.value === "intro" && (
						<div class="text-center max-w-xl mx-auto">
							<p
								class={`inline-block rounded-full border border-[#032e92]/20 text-[#032e92] bg-[#eef5ff] font-semibold tracking-wide ${
									isModal.value
										? "px-3 py-1 text-xs mb-3"
										: "px-4 py-2 text-sm mb-6"
								}`}
							>
								Understand Your Investor Profile
							</p>
							<h2
								class={`font-bold text-[#0a192f] ${
									isModal.value
										? "text-2xl sm:text-3xl mb-3"
										: "text-3xl md:text-4xl lg:text-5xl mb-6"
								}`}
							>
								Risk Profiler
							</h2>
							<p
								class={`text-gray-600 leading-relaxed font-medium ${
									isModal.value
										? "text-xs sm:text-sm mb-5 max-w-md mx-auto"
										: "text-lg mb-10"
								}`}
							>
								Understanding your comfort with market fluctuations is an important
								part of informed investing. Answer a few simple questions to
								discover your indicative risk profile.
							</p>

							<div
								class={`bg-white rounded-2xl shadow-md shadow-blue-900/5 border border-gray-100 ${
									isModal.value ? "p-5 mb-4" : "p-8 rounded-3xl shadow-xl mb-10"
								}`}
							>
								<div
									class={`flex justify-center items-center gap-6 ${
										isModal.value ? "mb-4" : "mb-8"
									}`}
								>
									<div class="flex items-center gap-2 text-gray-600 font-bold uppercase text-xs">
										<span class="w-2 h-2 rounded-full bg-[#032e92]"></span>5
										Questions
									</div>
									<div class="w-1 h-1 rounded-full bg-gray-300"></div>
									<div class="flex items-center gap-2 text-gray-600 font-bold uppercase text-xs">
										<span class="w-2 h-2 rounded-full bg-[#c10000]"></span>
										Takes ~1 Minute
									</div>
								</div>

								<button
									onClick={handleStart}
									class={`btn-ripple rounded-xl font-semibold bg-gradient-to-r from-[#032e92] to-[#021d63] text-white hover:shadow-lg hover:shadow-[#032e92]/30 transition-all duration-300 cursor-pointer ${
										isModal.value
											? "w-full sm:w-auto px-6 py-3 text-[14px]"
											: "w-full md:w-auto px-8 py-3.5 text-md"
									}`}
								>
									Start Risk Assessment
								</button>
							</div>
						</div>
					)}

					{phase.value === "questions" && (
						<AnimatePresence mode="wait">
							<RiskQuestion
								key={currentQuestion.value}
								question={riskQuestions[currentQuestion.value]}
								currentIdx={currentQuestion.value}
								total={riskQuestions.length}
								onAnswer={handleAnswerSelect}
								selectedScore={currentScoreSelection.value}
								onBack={handleBack}
								isModal={isModal.value}
							/>
						</AnimatePresence>
					)}

					{phase.value === "lead" && (
						<LeadCapture
							result={result.value}
							answers={answers.value}
							onRetake={handleRetake}
							onClose={onClose.value}
							onSubmitSuccess={handleLeadSuccess}
							isModal={isModal.value}
						/>
					)}

					{phase.value === "success" && (
						<motion.div
							initial={{
								opacity: 0,
								scale: 0.95,
							}}
							animate={{
								opacity: 1,
								scale: 1,
							}}
							transition={{
								duration: 0.4,
							}}
							class={`max-w-xl mx-auto text-center bg-white rounded-2xl shadow-xl shadow-blue-900/5 border border-gray-100 ${
								isModal.value ? "p-6 sm:p-8" : "p-10 rounded-3xl shadow-2xl"
							}`}
						>
							<div class="w-16 h-16 sm:w-20 sm:h-20 bg-emerald-50 border-2 border-emerald-200 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-5 shadow-sm">
								<svg
									class="w-8 h-8 sm:w-10 sm:h-10"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2.5"
										d="M5 13l4 4L19 7"
									></path>
								</svg>
							</div>

							<h3 class="font-black text-[#0a192f] text-xl sm:text-2xl mb-2">
								Enquiry Received!
							</h3>

							<p class="text-gray-600 leading-relaxed text-xs sm:text-sm mb-5 max-w-md mx-auto">
								Thank you,{" "}
								<span class="font-bold text-[#032e92]">
									{submittedUser.value?.name || "Investor"}
								</span>
								! Our Team will connect with you shortly with suitable investment
								strategies for your{" "}
								<span class="font-bold text-[#032e92]">
									{result.value?.profile || ""}
								</span>{" "}
								risk profile.
							</p>

							<div class="flex flex-col sm:flex-row items-center justify-center gap-3.5 mb-2">
								<a
									href={waUrl}
									target="_blank"
									rel="noreferrer"
									class="btn-ripple px-6 py-3 rounded-xl font-bold bg-[#25D366] text-white hover:bg-[#20ba59] transition-all text-xs sm:text-sm shadow-md shadow-emerald-900/10 inline-flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto"
								>
									<span>Chat on WhatsApp</span>
								</a>
								<button
									type="button"
									onClick={handleRetake}
									class="btn-ripple px-6 py-3 rounded-xl font-bold bg-white text-[#0a192f] border border-gray-300 hover:border-[#032e92] hover:text-[#032e92] hover:bg-gray-50 transition-all text-xs sm:text-sm shadow-xs inline-flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto"
								>
									<span>Take Assessment Again</span>
								</button>
							</div>
						</motion.div>
					)}

					{phase.value === "result" && result.value && (
						<RiskResult
							result={result.value}
							onRetake={handleRetake}
							isModal={isModal.value}
						/>
					)}
				</div>
			);
			if (isModal.value) {
				return content;
			}
			return (
				<section class="py-12 sm:py-16 bg-[#f8fafc] relative overflow-hidden border-t border-gray-100">
					<div
						class="absolute inset-0 opacity-[0.02] pointer-events-none"
						style={{
							backgroundImage:
								"radial-gradient(circle at 2px 2px, #032e92 1px, transparent 0)",
							backgroundSize: "40px 40px",
						}}
					></div>
					{content}
				</section>
			);
		};
	},
});
export default RiskProfiler;
</script>
