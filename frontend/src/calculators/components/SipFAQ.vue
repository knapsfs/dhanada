<script lang="jsx">
import { shallowRef, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import { motion, AnimatePresence } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faPlus, faMinus } from "@fortawesome/free-solid-svg-icons";
const faqs = [
	{
		question: "What is a SIP (Systematic Investment Plan)?",
		answer: "A SIP is a disciplined way to invest a fixed amount of money in mutual funds at regular intervals (monthly, quarterly, etc.). It enables investors to participate in market growth through rupee cost averaging, reducing the impact of market volatility over time.",
	},
	{
		question: "How is SIP return calculated?",
		answer: "SIP returns use the compound interest formula: FV = P × [((1 + r)ⁿ - 1) / r] × (1 + r), where P = monthly investment, r = effective monthly interest rate based on annual compounding ((1 + annualReturn)¹/¹² - 1), and n = total months. This calculator applies this formula to give you instant projections.",
	},
	{
		question: "What is the 'Expected Return' in this calculator?",
		answer: "Expected Return is the assumed annual rate of return on your investment. Historically, large-cap equity funds have delivered 12–15% annually, small-cap funds 15–20%, and debt funds 6–8%. Use conservative estimates for realistic planning.",
	},
	{
		question: "Can SIP returns be guaranteed?",
		answer: "No. Mutual fund SIP returns are market-linked and not guaranteed. Past performance does not guarantee future returns. The returns shown in this calculator are illustrative projections based on assumed constant rates of return.",
	},
	{
		question: "Should I increase my SIP amount yearly?",
		answer: "Yes! A Step-up SIP (increasing your investment by 5–10% annually) dramatically accelerates wealth creation. Even a 10% annual step-up can nearly double your corpus compared to a fixed SIP over 15–20 years.",
	},
	{
		question: "What is a Step-up SIP?",
		answer: "A Step-up SIP allows you to automatically increase your monthly SIP amount by a fixed percentage each year. For example, if you invest ₹5,000/month and opt for a 10% step-up, your SIP becomes ₹5,500/month next year, ₹6,050/month the year after, and so on.",
	},
];
const SipFAQ = defineComponent({
	name: "SipFAQ",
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
export default SipFAQ;
</script>
