<script lang="jsx">
import { computed, defineComponent, shallowRef } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import { motion } from "@site/shared/motion.js";
import { useInView } from "@site/shared/viewport.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faWallet, faArrowRightFromBracket, faChartLine } from "@fortawesome/free-solid-svg-icons";
const CountUpNumber = defineComponent({
	name: "CountUpNumber",
	inheritAttrs: false,
	props: ["target", "prefix", "suffix", "inView", "decimals"],
	setup(props) {
		const target = computed(() => props.target);
		const prefix = computed(() => (props.prefix === undefined ? "" : props.prefix));
		const suffix = computed(() => (props.suffix === undefined ? "" : props.suffix));
		const inView = computed(() => props.inView);
		const decimals = computed(() => (props.decimals === undefined ? 0 : props.decimals));
		const count = shallowRef(0);
		const setCount = updater(count);
		onDependencies(
			() => {
				if (!inView.value) return;
				const duration = 100;
				const steps = 60;
				const increment = target.value / steps;
				let current = 0;
				let step = 0;
				const timer = setInterval(() => {
					step++;
					current = Math.min(increment * step, target.value);
					setCount(current);
					if (step >= steps) clearInterval(timer);
				}, duration / steps);
				return () => clearInterval(timer);
			},
			() => [inView.value, target.value]
		);
		return () => {
			const formatted =
				decimals.value > 0
					? count.value.toFixed(decimals.value)
					: Math.round(count.value).toLocaleString("en-IN");
			return (
				<span>
					{prefix.value}
					{formatted}
					{suffix.value}
				</span>
			);
		};
	},
});
const SwpSummaryCards = defineComponent({
	name: "SwpSummaryCards",
	inheritAttrs: false,
	props: ["results"],
	setup(props) {
		const results = computed(() => props.results);
		const { ref, inView } = useInView({
			triggerOnce: false,
			threshold: 0.2,
		});
		return () => {
			return (
				<section ref={ref} class="bg-[#f7f9fc] pb-6">
					<div class="max-w-7xl mx-auto px-6 lg:px-8">
						<div class="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
							{/* 1. Total Investment (Left) */}
							<motion.div
								initial={{
									opacity: 0,
									y: 24,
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
									delay: 0.05,
									duration: 0.5,
								}}
								class="bg-white rounded-3xl border border-[#e8edf7] shadow-lg shadow-blue-900/5 p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between"
							>
								<div class="w-12 h-12 rounded-2xl bg-[#eef4ff] flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
									<FontAwesomeIcon
										icon={faWallet}
										class="text-[#032e92] text-lg"
									/>
								</div>
								<div>
									<p class="text-xs font-bold text-gray-600 uppercase mb-1.5">
										Total Investment
									</p>
									<p class="text-2xl lg:text-3xl font-bold text-[#032e92] leading-tight">
										<CountUpNumber
											target={results.value.totalInvestment || 0}
											prefix="₹"
											inView={inView.value}
										/>
									</p>
								</div>
							</motion.div>

							{/* 2. Total Withdrawal (Middle) */}
							<motion.div
								initial={{
									opacity: 0,
									y: 24,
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
									delay: 0.12,
									duration: 0.5,
								}}
								class="bg-white rounded-3xl border border-purple-100 shadow-lg shadow-blue-900/5 p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between"
							>
								<div class="w-12 h-12 rounded-2xl bg-purple-50 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
									<FontAwesomeIcon
										icon={faArrowRightFromBracket}
										class="text-purple-600 text-lg"
									/>
								</div>
								<div>
									<p class="text-xs font-bold text-gray-600 uppercase mb-1.5">
										Total Withdrawal
									</p>
									<p class="text-2xl lg:text-3xl font-bold text-purple-600 leading-tight">
										<CountUpNumber
											target={results.value.totalWithdrawal || 0}
											prefix="₹"
											inView={inView.value}
										/>
									</p>
								</div>
							</motion.div>

							{/* 3. Final Value (Right - Highlighted Hero Card) */}
							<motion.div
								initial={{
									opacity: 0,
									y: 24,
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
									delay: 0.2,
									duration: 0.5,
								}}
								class="bg-gradient-to-br from-[#032e92] via-[#0948cd] to-[#021d63] text-white rounded-3xl p-6 lg:p-7 shadow-xl shadow-blue-900/20 border border-blue-400/30 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 group relative overflow-hidden flex flex-col justify-between"
							>
								<div class="absolute top-0 right-0 w-36 h-36 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>

								<div class="w-11 h-11 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center mb-5 group-hover:scale-110 transition-transform flex-shrink-0 relative z-10">
									<FontAwesomeIcon
										icon={faChartLine}
										class="text-white text-base"
									/>
								</div>

								<div class="relative z-10">
									<p class="text-xs font-bold text-blue-200 uppercase mb-1.5">
										Remaining Corpus (Funds left after withdrawals)
									</p>
									<p class="text-3xl lg:text-4xl font-extrabold text-white tracking-tight leading-tight">
										<CountUpNumber
											target={results.value.finalValue || 0}
											prefix="₹"
											inView={inView.value}
										/>
									</p>
								</div>
							</motion.div>
						</div>
					</div>
				</section>
			);
		};
	},
});
export default SwpSummaryCards;
</script>
