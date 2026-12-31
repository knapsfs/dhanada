<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import { AnimatePresence, motion } from "@site/shared/motion.js";
import QuizIntro from "@site/components/MythOrFactQuiz/QuizIntro.vue";
import QuizQuestion from "@site/components/MythOrFactQuiz/QuizQuestion.vue";
import QuizResults from "@site/components/MythOrFactQuiz/QuizResults.vue";
const FinanceMythQuiz = defineComponent({
	name: "FinanceMythQuiz",
	inheritAttrs: false,
	props: ["isModal", "onClose"],
	setup(props) {
		const isModal = computed(() => (props.isModal === undefined ? false : props.isModal));
		const onClose = computed(() => props.onClose);
		const quizQuestions = shallowRef([]);
		const setQuizQuestions = updater(quizQuestions);
		const loading = shallowRef(true);
		const setLoading = updater(loading);
		const error = shallowRef(null);
		const setError = updater(error);
		const quizStarted = shallowRef(false);
		const setQuizStarted = updater(quizStarted);
		const currentQuestion = shallowRef(0);
		const setCurrentQuestion = updater(currentQuestion);
		const score = shallowRef(0);
		const setScore = updater(score);
		const selectedAnswer = shallowRef(null);
		const setSelectedAnswer = updater(selectedAnswer);
		const showFeedback = shallowRef(false);
		const setShowFeedback = updater(showFeedback);
		const quizFinished = shallowRef(false);
		const setQuizFinished = updater(quizFinished);
		onDependencies(
			() => {
				const fetchQuestions = async () => {
					try {
						const response = await fetch(
							'/api/resource/Myth Fact?fields=["*"]&order_by=creation asc&limit_page_length=100'
						);
						if (!response.ok) {
							throw new Error("Network response was not ok");
						}
						const data = await response.json();
						if (data && Array.isArray(data.data) && data.data.length > 0) {
							const formatted = data.data.map((item, index) => {
								const rawOpt = (item.correct_option || "")
									.toString()
									.trim()
									.toUpperCase();
								const isFact =
									rawOpt === "FACT" || rawOpt === "1" || rawOpt === "TRUE";
								return {
									id: item.name || index + 1,
									category: (item.category || "Finance").trim(),
									question: (item.question || "").trim(),
									answer: isFact ? "FACT" : "MYTH",
									explanation: (item.reason || item.explanation || "").trim(),
								};
							});
							// Only show 5 questions for now
							setQuizQuestions(formatted.slice(0, 5));
						} else {
							setQuizQuestions([]);
						}
					} catch (err) {
						console.error("Failed to fetch questions from Myth Fact DocType:", err);
						setError("Failed to load quiz questions.");
					} finally {
						setLoading(false);
					}
				};
				fetchQuestions();
			},
			() => []
		);
		return () => {
			const handleStart = () => {
				if (quizQuestions.value.length > 0) {
					setQuizStarted(true);
				}
			};
			const handleAnswer = (answerType) => {
				if (selectedAnswer.value) return;
				setSelectedAnswer(answerType);
				setShowFeedback(true);
				const question = quizQuestions.value[currentQuestion.value];
				if (question && answerType.toUpperCase() === question.answer.toUpperCase()) {
					setScore((prev) => prev + 1);
				}
			};
			const handleNext = () => {
				if (currentQuestion.value < quizQuestions.value.length - 1) {
					setCurrentQuestion((prev) => prev + 1);
					setSelectedAnswer(null);
					setShowFeedback(false);
				} else {
					setQuizFinished(true);
				}
			};
			const handleRetake = () => {
				setQuizStarted(false);
				setCurrentQuestion(0);
				setScore(0);
				setSelectedAnswer(null);
				setShowFeedback(false);
				setQuizFinished(false);
			};
			if (loading.value) {
				return (
					<div
						class={`flex justify-center items-center ${
							isModal.value ? "py-12" : "py-24 bg-[#f8fafc] min-h-[400px]"
						}`}
					>
						<div class="w-10 h-10 border-4 border-[#032e92]/30 border-t-[#032e92] rounded-full animate-spin"></div>
					</div>
				);
			}
			if (error.value || quizQuestions.value.length === 0) {
				return (
					<div
						class={`flex justify-center items-center text-center ${
							isModal.value ? "py-8" : "py-24 bg-[#f8fafc] min-h-[400px]"
						}`}
					>
						<p class="text-gray-600 font-medium text-sm">
							Please add questions to the Myth Fact DocType in the backend to start
							the quiz.
						</p>
					</div>
				);
			}
			const content = (
				<div
					class={`w-full max-w-4xl mx-auto ${
						isModal.value ? "py-1" : "max-w-7xl px-6 lg:px-8 relative z-10"
					}`}
				>
					<AnimatePresence mode="wait">
						{!quizStarted.value && !quizFinished.value && (
							<motion.div key="intro" class="w-full">
								<QuizIntro
									onStart={handleStart}
									isModal={isModal.value}
									totalQuestions={quizQuestions.value.length || 5}
								/>
							</motion.div>
						)}

						{quizStarted.value &&
							!quizFinished.value &&
							quizQuestions.value.length > 0 && (
								<motion.div key="question" class="w-full">
									<QuizQuestion
										question={quizQuestions.value[currentQuestion.value]}
										currentIdx={currentQuestion.value}
										total={quizQuestions.value.length}
										onAnswer={handleAnswer}
										selectedAnswer={selectedAnswer.value}
										showFeedback={showFeedback.value}
										onNext={handleNext}
										isModal={isModal.value}
									/>
								</motion.div>
							)}

						{quizFinished.value && (
							<motion.div key="results" class="w-full">
								<QuizResults
									score={score.value}
									total={quizQuestions.value.length}
									onRetake={handleRetake}
									isModal={isModal.value}
									onClose={onClose.value}
								/>
							</motion.div>
						)}
					</AnimatePresence>
				</div>
			);
			if (isModal.value) {
				return content;
			}
			return (
				<section class="py-12 sm:py-16 bg-[#f8fafc] relative overflow-hidden border-t border-b border-gray-100">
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
export default FinanceMythQuiz;
</script>
