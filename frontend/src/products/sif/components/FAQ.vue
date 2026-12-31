<script lang="jsx">
import { shallowRef, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import { motion, AnimatePresence } from "@site/shared/motion.js";
import { useInView } from "@site/shared/viewport.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faChevronDown } from "@fortawesome/free-solid-svg-icons";
import { faqs } from "@site/data/data.js";
const FAQ = defineComponent({
	name: "FAQ",
	inheritAttrs: false,
	setup() {
		const openId = shallowRef(null);
		const setOpenId = updater(openId);
		const { ref, inView } = useInView({
			triggerOnce: true,
			threshold: 0.1,
		});
		return () => {
			const toggle = (id) => setOpenId(openId.value === id ? null : id);
			return (
				<section id="faq" class="py-12 sm:py-16 bg-white relative overflow-hidden">
					<div class="max-w-7xl mx-auto px-6 lg:px-8">
						<div class="grid lg:grid-cols-2 gap-16 items-start">
							{/* Left */}
							<motion.div
								elementRef={ref}
								initial={{
									opacity: 0,
									x: -30,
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
									duration: 0.8,
								}}
								class="lg:sticky lg:top-32"
							>
								{/* <span className="inline-block px-4 py-1.5 rounded-full bg-[#eef4ff] text-[#032e92] text-sm font-semibold mb-4">
              ❓ FAQs
             </span> */}
								<h2 class="text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold text-gray-900 mb-5">
									Frequently Asked
									<br />
									<span class="gradient-text">Questions</span>
								</h2>
								<p class="text-sm sm:text-base text-gray-600 font-normal max-w-2xl sm:max-w-3xl mx-auto leading-relaxed mb-8">
									Everything you need to know about investing with SIF. Can't
									find an answer? Our team is available 24/7.
								</p>

								{/* Support Card */}
								<div class="bg-gradient-to-br from-[#032e92] to-[#0a4fd4] rounded-3xl p-7 text-white">
									<p class="text-2xl font-bold mb-2">
										You might have questions about SIF?
									</p>
									<p class="text-blue-200 font-medium mb-5 text-sm">
										{" "}
										Here are the answers to the questions you may have before
										you invest in an SIF.
									</p>
									<div class="flex gap-3">
										<a
											href="tel:+919990243143"
											class="flex-1 btn-ripple text-center px-6 py-3 rounded-xl bg-white text-[#032e92] text-md font-semibold hover:bg-blue-50 shadow-md hover:shadow-lg transition-all duration-300 inline-flex items-center justify-center cursor-pointer"
										>
											Talk to Us
										</a>
									</div>
								</div>
							</motion.div>

							{/* Right - Accordion */}
							<motion.div
								initial={{
									opacity: 0,
									x: 30,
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
									duration: 0.8,
									delay: 0.2,
								}}
								class="space-y-3"
							>
								{faqs.map((faq, i) => (
									<motion.div
										key={faq.id}
										initial={{
											opacity: 0,
											y: 20,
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
											delay: 0.1 * i,
											duration: 0.5,
										}}
										class={`rounded-2xl border transition-all duration-300 overflow-hidden ${
											openId.value === faq.id
												? "border-[#032e92]/30 shadow-lg shadow-blue-900/10 bg-[#eef4ff]/50"
												: "border-[#e8edf7] bg-white hover:border-[#032e92]/20 hover:shadow-md"
										}`}
									>
										<button
											onClick={() => toggle(faq.id)}
											class="w-full flex items-center justify-between px-6 py-5 text-left gap-4"
										>
											<span
												class={`font-bold text-md flex-1 ${
													openId.value === faq.id
														? "text-[#032e92]"
														: "text-gray-900"
												}`}
											>
												{faq.question}
											</span>
											<div
												class={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-300 ${
													openId.value === faq.id
														? "bg-[#032e92] text-white"
														: "bg-[#f7f9fc] text-gray-600"
												}`}
											>
												<FontAwesomeIcon
													icon={faChevronDown}
													class={`text-xs transition-transform duration-300 ${
														openId.value === faq.id ? "rotate-180" : ""
													}`}
												/>
											</div>
										</button>

										<AnimatePresence>
											{openId.value === faq.id && (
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
													}}
												>
													<div class="px-6 pb-5">
														<div class="h-px bg-[#e8edf7] mb-4" />
														<p class="text-[14px] md:text-md text-gray-600 leading-relaxed">
															{faq.answer}
														</p>
													</div>
												</motion.div>
											)}
										</AnimatePresence>
									</motion.div>
								))}
							</motion.div>
						</div>
					</div>
				</section>
			);
		};
	},
});
export default FAQ;
</script>
