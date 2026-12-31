<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import { motion, AnimatePresence } from "@site/shared/motion.js";
import { useInView } from "@site/shared/viewport.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faChevronDown, faCircleInfo } from "@fortawesome/free-solid-svg-icons";
const FAQItem = defineComponent({
	name: "FAQItem",
	inheritAttrs: false,
	props: ["item", "index", "isOpen", "onToggle"],
	setup(props) {
		const item = computed(() => props.item);
		const index = computed(() => props.index);
		const isOpen = computed(() => props.isOpen);
		const onToggle = computed(() => props.onToggle);
		return () => {
			return (
				<div
					class={`border rounded-2xl overflow-hidden transition-all duration-200 ${
						isOpen.value
							? "border-[#032e92]/30 shadow-md shadow-blue-900/5"
							: "border-[#e8edf7]"
					}`}
				>
					<button
						onClick={onToggle.value}
						class="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-[#f7f9fc] transition-colors"
					>
						<div class="flex items-start gap-3 flex-1">
							<div
								class={`w-6 h-6 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-bold transition-colors ${
									isOpen.value
										? "bg-[#032e92] text-white"
										: "bg-[#eef4ff] text-[#032e92]"
								}`}
							>
								{index.value + 1}
							</div>
							<span
								class={`text-sm font-semibold transition-colors ${
									isOpen.value ? "text-[#032e92]" : "text-gray-900"
								}`}
							>
								{item.value.q}
							</span>
						</div>
						<motion.div
							animate={{
								rotate: isOpen.value ? 180 : 0,
							}}
							transition={{
								duration: 0.2,
							}}
						>
							<FontAwesomeIcon
								icon={faChevronDown}
								class={`text-xs flex-shrink-0 ml-3 transition-colors ${
									isOpen.value ? "text-[#032e92]" : "text-gray-600"
								}`}
							/>
						</motion.div>
					</button>
					<AnimatePresence initial={false}>
						{isOpen.value && (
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
							>
								<div class="px-5 pb-4 pt-1">
									<div class="ml-9 bg-[#f7f9fc] rounded-xl px-4 py-3">
										<p class="text-sm text-gray-600 font-medium leading-relaxed">
											{item.value.a}
										</p>
									</div>
								</div>
							</motion.div>
						)}
					</AnimatePresence>
				</div>
			);
		};
	},
});
const FundFAQ = defineComponent({
	name: "FundFAQ",
	inheritAttrs: false,
	props: ["fund"],
	setup(props) {
		const fund = computed(() => props.fund);
		const openIndex = shallowRef(0);
		const setOpenIndex = updater(openIndex);
		const { ref, inView } = useInView({
			triggerOnce: true,
		});
		return () => {
			return (
				<section ref={ref} class="py-12 sm:py-16 bg-[#f7f9fc] relative overflow-hidden">
					<div class="max-w-7xl mx-auto px-6 lg:px-8">
						<motion.div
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
								duration: 0.6,
							}}
							class="bg-white rounded-3xl border border-[#e8edf7] shadow-lg shadow-blue-900/5 p-6 lg:p-8"
						>
							<div class="flex items-center gap-2 mb-6">
								<div class="w-8 h-8 rounded-xl bg-[#eef4ff] flex items-center justify-center">
									<FontAwesomeIcon
										icon={faCircleInfo}
										class="text-[#032e92] text-sm"
									/>
								</div>
								<div>
									<h2 class="text-xl font-bold text-gray-900">
										Frequently Asked Questions
									</h2>
									<p class="text-xs text-gray-600 font-medium">
										Common questions about this fund
									</p>
								</div>
							</div>

							<div class="space-y-3">
								{fund.value.faqs.map((item, i) => (
									<motion.div
										key={i}
										initial={{
											opacity: 0,
											y: 10,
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
											delay: i * 0.07,
											duration: 0.4,
										}}
									>
										<FAQItem
											item={item}
											index={i}
											isOpen={openIndex.value === i}
											onToggle={() =>
												setOpenIndex(openIndex.value === i ? -1 : i)
											}
										/>
									</motion.div>
								))}
							</div>
						</motion.div>
					</div>
				</section>
			);
		};
	},
});
export default FundFAQ;
</script>
