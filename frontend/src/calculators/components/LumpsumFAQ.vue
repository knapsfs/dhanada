<script lang="jsx">
import { shallowRef, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import { motion, AnimatePresence } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faPlus, faMinus } from "@fortawesome/free-solid-svg-icons";
const faqs = [
	{
		question: "What is a Lumpsum Investment?",
		answer: "A lumpsum investment is a method where you invest a single, substantial amount of money in a mutual fund or other financial instrument all at once, rather than in smaller regular installments (like in a SIP).",
	},
	{
		question: "How does this calculator work?",
		answer: "This calculator uses the standard compound interest formula: FV = P × (1 + r/100)ⁿ. It takes your initial investment amount, expected annual return rate, and the duration to show you the estimated future value of your investment due to compounding.",
	},
	{
		question: "Lumpsum vs SIP: Which is better?",
		answer: "It depends on the market conditions and your financial situation. If you have a large amount of cash and believe the market is undervalued, lumpsum can yield higher returns. SIP is better for regular income earners and helps reduce risk through rupee cost averaging.",
	},
	{
		question: "Are returns guaranteed?",
		answer: "No. The returns shown in this calculator are purely illustrative and based on the expected return rate you provide. Mutual fund returns are subject to market risks and past performance does not guarantee future results.",
	},
	{
		question: "What is the ideal time horizon for lumpsum investments?",
		answer: "For equity mutual funds, a longer time horizon (typically 5 to 7+ years) is recommended to ride out market volatility and benefit fully from the power of compounding.",
	},
];
const LumpsumFAQ = defineComponent({
	name: "LumpsumFAQ",
	inheritAttrs: false,
	setup() {
		const openIndex = shallowRef(0);
		const setOpenIndex = updater(openIndex);
		return () => {
			const toggleAccordion = (index) => {
				setOpenIndex(openIndex.value === index ? null : index);
			};
			const renderFaqColumn = (faqsList, startIndex) => (
				<div class="flex flex-col space-y-4">
					{faqsList.map((faq, localIndex) => {
						const index = startIndex + localIndex;
						return (
							<div
								key={index}
								class={`rounded-2xl border transition-all duration-300 ${
									openIndex.value === index
										? "border-[#032e92] bg-white shadow-lg shadow-blue-900/5"
										: "border-gray-100 bg-gray-50 hover:bg-white hover:border-gray-200"
								}`}
							>
								<button
									type="button"
									class="w-full text-left px-6 py-5 flex items-center justify-between gap-4 focus:outline-none cursor-pointer"
									onClick={() => toggleAccordion(index)}
								>
									<span
										class={`text-md font-bold transition-colors duration-300 ${
											openIndex.value === index
												? "text-[#032e92]"
												: "text-gray-900"
										}`}
									>
										{faq.question}
									</span>
									<div
										class={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors duration-300 ${
											openIndex.value === index
												? "bg-[#032e92] text-white"
												: "bg-white text-gray-600 border border-gray-200"
										}`}
									>
										<FontAwesomeIcon
											icon={openIndex.value === index ? faMinus : faPlus}
											class="text-sm"
										/>
									</div>
								</button>

								<AnimatePresence>
									{openIndex.value === index && (
										<motion.div
											initial={{
												height: 0,
												opacity: 0,
											}}
											animate={{
												height: "auto",
												opacity: 1,
											}}
											exit={{
												height: 0,
												opacity: 0,
											}}
											transition={{
												duration: 0.3,
												ease: "easeInOut",
											}}
											class="overflow-hidden"
										>
											<div class="px-6 pb-6 pt-2 text-[14px] md:text-md text-gray-600 leading-relaxed border-t border-gray-100/50 mt-2">
												{faq.answer}
											</div>
										</motion.div>
									)}
								</AnimatePresence>
							</div>
						);
					})}
				</div>
			);
			const mid = Math.ceil(faqs.length / 2);
			return (
				<section class="py-12 sm:py-16 bg-white relative">
					<div class="max-w-7xl mx-auto px-6 lg:px-8">
						<div class="text-center mb-10 sm:mb-12 max-w-3xl mx-auto">
							<motion.h2
								initial={{
									opacity: 0,
									y: 20,
								}}
								whileInView={{
									opacity: 1,
									y: 0,
								}}
								viewport={{
									once: true,
								}}
								transition={{
									delay: 0.1,
								}}
								class="text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold text-black tracking-tight leading-tight max-w-4xl mx-auto"
							>
								Frequently Asked <span class="text-[#032e92]">Questions</span>
							</motion.h2>
						</div>

						<motion.div
							initial={{
								opacity: 0,
								y: 30,
							}}
							whileInView={{
								opacity: 1,
								y: 0,
							}}
							viewport={{
								once: true,
							}}
							transition={{
								duration: 0.5,
							}}
							class="grid md:grid-cols-2 gap-6 lg:gap-8 items-start"
						>
							{/* Left Column */}
							{renderFaqColumn(faqs.slice(0, mid), 0)}

							{/* Right Column */}
							{renderFaqColumn(faqs.slice(mid), mid)}
						</motion.div>
					</div>
				</section>
			);
		};
	},
});
export default LumpsumFAQ;
</script>
