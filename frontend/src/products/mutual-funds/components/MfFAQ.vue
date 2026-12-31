<script lang="jsx">
import { shallowRef, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import { motion, AnimatePresence } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faPlus, faMinus } from "@fortawesome/free-solid-svg-icons";
import { MF_FAQS } from "@site/data/mutualFundsData.js";
import { useLeadModal } from "@site/context/LeadModalContext.js";
const MfFAQ = defineComponent({
	name: "MfFAQ",
	inheritAttrs: false,
	setup() {
		const openIndex = shallowRef(0);
		const setOpenIndex = updater(openIndex);
		const { openLeadModal } = useLeadModal();
		return () => {
			const toggleIndex = (idx) => {
				setOpenIndex(openIndex.value === idx ? null : idx);
			};
			const mid = Math.ceil(MF_FAQS.length / 2);
			const leftFaqs = MF_FAQS.slice(0, mid);
			const rightFaqs = MF_FAQS.slice(mid);
			const renderFaqItem = (faq, index) => {
				const isOpen = openIndex.value === index;
				return (
					<div
						key={index}
						class={`rounded-2xl border transition-all duration-300 overflow-hidden ${
							isOpen
								? "border-[#032e92] bg-white shadow-lg shadow-blue-900/5"
								: "border-slate-100 bg-[#f8fafc] hover:bg-white hover:border-slate-200"
						}`}
					>
						<button
							type="button"
							onClick={() => toggleIndex(index)}
							class="w-full text-left px-6 py-5 flex items-center justify-between gap-4 focus:outline-none cursor-pointer"
							aria-expanded={isOpen}
						>
							<span
								class={`text-md font-bold transition-colors duration-300 ${
									isOpen ? "text-[#032e92]" : "text-slate-900"
								}`}
							>
								{faq.q}
							</span>
							<div
								class={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors duration-300 ${
									isOpen
										? "bg-[#032e92] text-white"
										: "border border-slate-200 bg-white text-gray-600"
								}`}
							>
								<FontAwesomeIcon
									icon={isOpen ? faMinus : faPlus}
									class="text-xs"
								/>
							</div>
						</button>

						<AnimatePresence initial={false}>
							{isOpen && (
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
									<div class="px-6 pb-6 pt-2 text-[14px] md:text-md text-gray-600 leading-relaxed border-t border-slate-100/70 mt-1 whitespace-pre-line">
										{faq.a}
									</div>
								</motion.div>
							)}
						</AnimatePresence>
					</div>
				);
			};
			return (
				<section id="mf-faq" class="py-12 sm:py-16 bg-white relative overflow-hidden">
					<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
						{/* Section Header */}
						<div class="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
							<h2 class="text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold tracking-tight text-slate-900">
								Frequently Asked <span class="text-[#032e92]">Questions</span>
							</h2>
							<p class="text-sm sm:text-base text-gray-600 font-normal max-w-2xl sm:max-w-3xl mx-auto leading-relaxed mt-3.5">
								Everything you need to know about starting, managing, and
								optimizing your mutual fund investments.
							</p>
						</div>

						{/* 2-Column Split FAQ Grid */}
						<div class="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-5 items-start">
							{/* Left Column */}
							<div class="space-y-4">
								{leftFaqs.map((faq, idx) => renderFaqItem(faq, idx))}
							</div>

							{/* Right Column */}
							<div class="space-y-4">
								{rightFaqs.map((faq, idx) => renderFaqItem(faq, idx + mid))}
							</div>
						</div>
					</div>
				</section>
			);
		};
	},
});
export default MfFAQ;
</script>
