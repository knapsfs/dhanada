<script lang="jsx">
import { computed, defineComponent, shallowRef } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import { motion, AnimatePresence } from "@site/shared/motion.js";
import { useInView } from "@site/shared/viewport.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faWallet, faChartLine, faArrowTrendUp } from "@fortawesome/free-solid-svg-icons";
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
const LumpsumSummaryCards = defineComponent({
	name: "LumpsumSummaryCards",
	inheritAttrs: false,
	props: [
		"results",
		"isInflationAdjusted",
		"setIsInflationAdjusted",
		"inflationRate",
		"setInflationRate",
	],
	setup(props) {
		const results = computed(() => props.results);
		const isInflationAdjusted = computed(() => props.isInflationAdjusted);
		const setIsInflationAdjusted = computed(() => props.setIsInflationAdjusted);
		const inflationRate = computed(() => props.inflationRate);
		const setInflationRate = computed(() => props.setInflationRate);
		const { ref, inView } = useInView({
			triggerOnce: false,
			threshold: 0.2,
		});
		return () => {
			const handleStepUp = (e) => {
				e.stopPropagation();
				if (setInflationRate.value) {
					setInflationRate.value((prev) => {
						const current = prev === "" ? 0 : Number(prev);
						return Math.min(30, +(current + 0.5).toFixed(1));
					});
				}
			};
			const handleStepDown = (e) => {
				e.stopPropagation();
				if (setInflationRate.value) {
					setInflationRate.value((prev) => {
						const current = prev === "" ? 0 : Number(prev);
						return Math.max(0, +(current - 0.5).toFixed(1));
					});
				}
			};
			const nominalValue =
				results.value.nominalFutureValue || results.value.futureValue || 0;
			const inflationValue =
				results.value.inflationAdjustedValue || results.value.futureValue || 0;
			return (
				<section ref={ref} class="bg-[#f7f9fc] pb-6">
					<div class="max-w-7xl mx-auto px-6 lg:px-8">
						<div class="grid grid-cols-1 md:grid-cols-12 gap-4 lg:gap-5 items-stretch">
							{/* 1. Invested Amount (Compact Left Card - 3 cols) */}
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
									delay: 0.05,
									duration: 0.4,
								}}
								class="md:col-span-3 bg-white rounded-2xl lg:rounded-3xl border border-[#e8edf7] shadow-md shadow-blue-900/5 p-5 lg:p-6 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 group flex flex-col justify-between"
							>
								<div class="w-10 h-10 rounded-xl bg-[#eef4ff] flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
									<FontAwesomeIcon
										icon={faWallet}
										class="text-[#032e92] text-base"
									/>
								</div>
								<div>
									<p class="text-xs font-bold text-gray-600 uppercase mb-1">
										Invested Amount
									</p>
									<p class="text-2xl lg:text-3xl xl:text-4xl font-extrabold text-[#032e92] leading-tight">
										<CountUpNumber
											target={results.value.totalInvested || 0}
											prefix="₹"
											inView={inView.value}
										/>
									</p>
								</div>
							</motion.div>

							{/* 2. Estimated Gain (Compact Middle Card - 3 cols) */}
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
									delay: 0.1,
									duration: 0.4,
								}}
								class="md:col-span-3 bg-white rounded-2xl lg:rounded-3xl border border-green-100 shadow-md shadow-blue-900/5 p-5 lg:p-6 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 group flex flex-col justify-between"
							>
								<div class="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
									<FontAwesomeIcon
										icon={faArrowTrendUp}
										class="text-green-600 text-base"
									/>
								</div>
								<div>
									<p class="text-xs font-bold text-gray-600 uppercase mb-1">
										Estimated Gain
									</p>
									<p class="text-2xl lg:text-3xl xl:text-4xl font-extrabold text-green-600 leading-tight">
										<CountUpNumber
											target={results.value.wealthGained || 0}
											prefix="₹"
											inView={inView.value}
										/>
									</p>
								</div>
							</motion.div>

							{/* 3. Estimated Value (Expanded Wide Card - 6 cols with Adjacent Values) */}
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
									delay: 0.15,
									duration: 0.4,
								}}
								class="md:col-span-6 bg-gradient-to-br from-[#032e92] via-[#0948cd] to-[#021d63] text-white rounded-2xl lg:rounded-3xl p-5 lg:p-6 shadow-xl shadow-blue-900/20 border border-blue-400/30 hover:shadow-2xl hover:-translate-y-0.5 transition-all duration-300 group relative overflow-hidden flex flex-col justify-between"
							>
								{/* Soft background glow */}
								<div class="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-2xl -mr-12 -mt-12 pointer-events-none"></div>

								{/* Card Header: Icon + Inflation Switch */}
								<div class="flex items-center justify-between gap-2 mb-3 relative z-10">
									<div class="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center group-hover:scale-105 transition-transform flex-shrink-0">
										<FontAwesomeIcon
											icon={faChartLine}
											class="text-white text-sm"
										/>
									</div>

									{/* Inline Inflation Toggle & Rate Editor */}
									{setIsInflationAdjusted.value && (
										<div class="flex items-center gap-2 text-white text-xs font-medium">
											<span class="font-semibold">Inflation</span>

											{isInflationAdjusted.value && (
												<div class="flex items-center gap-1 animate-fadeIn">
													<span>@</span>
													<div class="inline-flex items-center bg-white/20 hover:bg-white/25 focus-within:bg-white/30 border border-white/30 rounded-md px-1.5 py-0.5 transition-all">
														<input
															type="number"
															value={
																inflationRate.value === ""
																	? ""
																	: inflationRate.value
															}
															min={0}
															max={30}
															step={0.5}
															onInput={(e) => {
																const val = e.target.value;
																if (val === "") {
																	setInflationRate.value("");
																} else {
																	setInflationRate.value(
																		Math.max(
																			0,
																			Math.min(
																				30,
																				Number(val)
																			)
																		)
																	);
																}
															}}
															class="w-6 bg-transparent text-white font-bold text-center text-xs focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none p-0"
															title="Click to type custom inflation rate"
														/>
														<span class="text-blue-100 text-[10px] font-bold mr-1">
															%
														</span>
														<div class="flex flex-col justify-center -space-y-1 text-[7px] text-blue-200">
															<button
																type="button"
																onClick={handleStepUp}
																class="hover:text-white transition-colors leading-none p-0.5 cursor-pointer active:scale-125"
																title="Increase inflation rate by 0.5%"
															>
																▲
															</button>
															<button
																type="button"
																onClick={handleStepDown}
																class="hover:text-white transition-colors leading-none p-0.5 cursor-pointer active:scale-125"
																title="Decrease inflation rate by 0.5%"
															>
																▼
															</button>
														</div>
													</div>
													<span>p.a.</span>
												</div>
											)}

											{/* Switch button */}
											<button
												type="button"
												role="switch"
												aria-checked={isInflationAdjusted.value}
												onClick={() =>
													setIsInflationAdjusted.value(
														!isInflationAdjusted.value
													)
												}
												class={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors duration-200 focus:outline-none cursor-pointer flex-shrink-0 ${
													isInflationAdjusted.value
														? "bg-[#ff5722]"
														: "bg-white/20 hover:bg-white/30"
												}`}
											>
												<span
													class={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform duration-200 shadow-md ${
														isInflationAdjusted.value
															? "translate-x-4"
															: "translate-x-0.5"
													}`}
												/>
											</button>
										</div>
									)}
								</div>

								{/* Values Area */}
								<div class="relative z-10">
									<AnimatePresence mode="wait">
										{isInflationAdjusted.value ? (
											<motion.div
												key="inflation-on"
												initial={{
													opacity: 0,
													y: 4,
												}}
												animate={{
													opacity: 1,
													y: 0,
												}}
												exit={{
													opacity: 0,
													y: -4,
												}}
												transition={{
													duration: 0.2,
												}}
												class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1"
											>
												{/* Left: Without Inflation */}
												<div class="bg-white/10 rounded-2xl p-3 border border-white/15 backdrop-blur-sm flex flex-col justify-between">
													<p class="text-xs font-bold text-blue-200 uppercase mb-1">
														Estimated Value
													</p>
													<p class="text-2xl lg:text-3xl xl:text-4xl font-extrabold text-white tracking-tight leading-tight">
														<CountUpNumber
															target={nominalValue}
															prefix="₹"
															inView={inView.value}
														/>
													</p>
												</div>

												{/* Right: With Inflation */}
												<div class="bg-white/20 rounded-2xl p-3 border border-white/25 backdrop-blur-md flex flex-col justify-between shadow-inner">
													<p class="text-xs font-bold text-blue-100 uppercase mb-1">
														Inflation Adjusted Value (
														{inflationRate.value}%)
													</p>
													<p class="text-2xl lg:text-3xl xl:text-4xl font-extrabold text-white tracking-tight leading-tight">
														<CountUpNumber
															target={inflationValue}
															prefix="₹"
															inView={inView.value}
														/>
													</p>
												</div>
											</motion.div>
										) : (
											<motion.div
												key="inflation-off"
												initial={{
													opacity: 0,
													y: 4,
												}}
												animate={{
													opacity: 1,
													y: 0,
												}}
												exit={{
													opacity: 0,
													y: -4,
												}}
												transition={{
													duration: 0.2,
												}}
											>
												<p class="text-xs font-bold text-blue-200 uppercase mb-1">
													Estimated Value
												</p>
												<p class="text-2xl lg:text-3xl xl:text-4xl font-extrabold text-white tracking-tight leading-tight">
													<CountUpNumber
														target={nominalValue}
														prefix="₹"
														inView={inView.value}
													/>
												</p>
											</motion.div>
										)}
									</AnimatePresence>
								</div>
							</motion.div>
						</div>
					</div>
				</section>
			);
		};
	},
});
export default LumpsumSummaryCards;
</script>
