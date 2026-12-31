<script lang="jsx">
import { shallowRef, computed, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faArrowRight, faChartLine } from "@fortawesome/free-solid-svg-icons";
import {
	Chart as ChartJS,
	CategoryScale,
	LinearScale,
	PointElement,
	LineElement,
	Filler,
	Tooltip,
	Legend,
} from "chart.js";
import { Line } from "@site/shared/charts.js";
import { useLeadModal } from "@site/context/LeadModalContext.js";
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend);
const formatINR = (val) => {
	return `₹${Math.round(val || 0).toLocaleString("en-IN")}`;
};
const formatCompactINR = (val) => {
	if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
	if (val >= 100000) return `₹${(val / 100000).toFixed(2)} L`;
	return `₹${Math.round(val || 0).toLocaleString("en-IN")}`;
};
const MfCalculator = defineComponent({
	name: "MfCalculator",
	inheritAttrs: false,
	setup() {
		const calcMode = shallowRef("sip");
		const setCalcMode = updater(calcMode);
		const amount = shallowRef(10000);
		const setAmount = updater(amount);
		const years = shallowRef(10);
		const setYears = updater(years);
		const returnRate = shallowRef(12);
		const setReturnRate = updater(returnRate);
		const { openLeadModal } = useLeadModal();
		const handleModeSwitch = (mode) => {
			setCalcMode(mode);
			if (mode === "sip") {
				setAmount(10000);
			} else {
				setAmount(200000);
			}
		};
		const derived6 = computed(() => {
			const P = Number(amount.value) || 0;
			const y = Number(years.value) || 1;
			const r = (Number(returnRate.value) || 0) / 100;
			const n = y * 12;
			const i = r > 0 ? Math.pow(1 + r, 1 / 12) - 1 : 0;
			let invested = 0;
			let finalVal = 0;
			const dataPoints = [];
			if (calcMode.value === "sip") {
				invested = P * n;
				if (i > 0) {
					finalVal = P * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
				} else {
					finalVal = invested;
				}

				// Generate yearly data
				for (let yr = 1; yr <= y; yr++) {
					const months = yr * 12;
					const curInvested = P * months;
					let curVal = curInvested;
					if (i > 0) {
						curVal = P * ((Math.pow(1 + i, months) - 1) / i) * (1 + i);
					}
					dataPoints.push({
						year: yr,
						invested: Math.round(curInvested),
						value: Math.round(curVal),
					});
				}
			} else {
				// Lumpsum mode
				invested = P;
				finalVal = P * Math.pow(1 + r, y);
				for (let yr = 1; yr <= y; yr++) {
					const curVal = P * Math.pow(1 + r, yr);
					dataPoints.push({
						year: yr,
						invested: Math.round(invested),
						value: Math.round(curVal),
					});
				}
			}
			const returns = Math.max(0, finalVal - invested);
			return {
				totalInvested: Math.round(invested),
				estimatedReturns: Math.round(returns),
				totalValue: Math.round(finalVal),
				yearlyData: dataPoints,
			};
		});
		const totalInvested = computed(() => derived6.value.totalInvested);
		const estimatedReturns = computed(() => derived6.value.estimatedReturns);
		const totalValue = computed(() => derived6.value.totalValue);
		const yearlyData = computed(() => derived6.value.yearlyData);
		return () => {
			// ChartJS data preparation
			const chartLabels = yearlyData.value.map((d) => `Year ${d.year}`);
			const chartData = {
				labels: chartLabels,
				datasets: [
					{
						label: "Invested Amount",
						data: yearlyData.value.map((d) => d.invested),
						borderColor: "#94a3b8",
						backgroundColor: "rgba(148, 163, 184, 0.08)",
						borderWidth: 2,
						borderDash: [5, 5],
						fill: true,
						tension: 0.35,
						pointRadius: () => (years.value > 15 ? 0 : 3),
						pointBackgroundColor: "#94a3b8",
					},
					{
						label: "Estimated Wealth Value",
						data: yearlyData.value.map((d) => d.value),
						borderColor: "#032e92",
						backgroundColor: (context) => {
							const chart = context.chart;
							const { ctx, chartArea } = chart;
							if (!chartArea) return "rgba(3, 46, 146, 0.1)";
							const gradient = ctx.createLinearGradient(
								0,
								chartArea.top,
								0,
								chartArea.bottom
							);
							gradient.addColorStop(0, "rgba(3, 46, 146, 0.25)");
							gradient.addColorStop(1, "rgba(3, 46, 146, 0.01)");
							return gradient;
						},
						borderWidth: 2.5,
						fill: true,
						tension: 0.35,
						pointRadius: () => (years.value > 15 ? 0 : 3),
						pointBackgroundColor: "#032e92",
					},
				],
			};
			const chartOptions = {
				responsive: true,
				maintainAspectRatio: false,
				interaction: {
					mode: "index",
					intersect: false,
				},
				plugins: {
					legend: {
						display: false,
					},
					tooltip: {
						backgroundColor: "#ffffff",
						titleColor: "#0f172a",
						bodyColor: "#334155",
						borderColor: "#e2e8f0",
						borderWidth: 1,
						padding: 12,
						boxPadding: 6,
						usePointStyle: true,
						callbacks: {
							label: (item) =>
								` ${item.dataset.label}: ${formatCompactINR(item.raw)}`,
						},
					},
				},
				scales: {
					x: {
						grid: {
							display: false,
						},
						ticks: {
							font: {
								size: 11,
							},
							color: "#94a3b8",
							maxTicksLimit: 8,
						},
					},
					y: {
						grid: {
							color: "#f1f5f9",
						},
						ticks: {
							callback: (v) => formatCompactINR(v),
							font: {
								size: 11,
							},
							color: "#94a3b8",
							maxTicksLimit: 6,
						},
					},
				},
			};
			return (
				<section id="mf-calculator" class="py-12 sm:py-16 bg-white relative">
					<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
						{/* Header */}
						<div class="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
							<h2 class="text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold tracking-tight text-slate-900">
								Mutual Fund{" "}
								<span class="text-[#032e92]">SIP & Lumpsum Calculator</span>
							</h2>
							<p class="text-sm sm:text-base text-gray-600 font-normal max-w-2xl sm:max-w-3xl mx-auto leading-relaxed mt-3.5">
								Simulate the long-term compounding growth of your systematic
								investments or one-time lump sum corpus with realistic returns.
							</p>
						</div>

						{/* Dual Mode Switcher */}
						<div class="flex justify-center mb-10">
							<div class="p-1.5 rounded-2xl bg-slate-100 border border-slate-200 flex items-center gap-1 shadow-inner">
								<button
									type="button"
									onClick={() => handleModeSwitch("sip")}
									class={`px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
										calcMode.value === "sip"
											? "bg-[#032e92] text-white shadow-md"
											: "text-gray-600 hover:text-slate-900"
									}`}
								>
									Systematic Investment Plan (SIP)
								</button>
								<button
									type="button"
									onClick={() => handleModeSwitch("lumpsum")}
									class={`px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
										calcMode.value === "lumpsum"
											? "bg-[#032e92] text-white shadow-md"
											: "text-gray-600 hover:text-slate-900"
									}`}
								>
									One-Time Lumpsum
								</button>
							</div>
						</div>

						{/* Calculator Main Box */}
						<div class="bg-[#f8fbff] rounded-3xl border border-blue-100 shadow-xl shadow-blue-900/5 p-6 sm:p-8 lg:p-10">
							<div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
								{/* Left Column: Sliders and Inputs */}
								<div class="lg:col-span-5 space-y-7">
									{/* Input 1: Amount */}
									<div class="space-y-3">
										<div class="flex items-center justify-between">
											<label class="text-xs sm:text-sm font-bold text-gray-900">
												{calcMode.value === "sip"
													? "Monthly SIP Amount"
													: "Lumpsum Investment Amount"}
											</label>
											<div class="flex items-center px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-sm font-bold text-[#032e92] shadow-xs">
												<span class="text-gray-600 mr-1">₹</span>
												<input
													type="number"
													value={amount.value}
													onInput={(e) =>
														setAmount(Number(e.target.value) || 0)
													}
													step={calcMode.value === "sip" ? 500 : 5000}
													class="w-24 text-right font-extrabold focus:outline-none"
												/>
											</div>
										</div>

										<input
											type="range"
											min={calcMode.value === "sip" ? 500 : 5000}
											max={calcMode.value === "sip" ? 150000 : 3000000}
											step={calcMode.value === "sip" ? 500 : 5000}
											value={amount.value}
											onInput={(e) => setAmount(Number(e.target.value))}
											class="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#032e92]"
										/>

										<div class="flex justify-between text-xs text-gray-600 font-semibold">
											<span>
												{calcMode.value === "sip" ? "₹500" : "₹5,000"}
											</span>
											<span>
												{calcMode.value === "sip"
													? "₹75,000"
													: "₹15 Lakhs"}
											</span>
											<span>
												{calcMode.value === "sip"
													? "₹1.5 Lakhs"
													: "₹30 Lakhs"}
											</span>
										</div>
									</div>

									{/* Input 2: Investment Duration */}
									<div class="space-y-3">
										<div class="flex items-center justify-between">
											<label class="text-xs sm:text-sm font-bold text-gray-900">
												Investment Duration
											</label>
											<div class="flex items-center px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-sm font-bold text-[#032e92] shadow-xs">
												<input
													type="number"
													value={years.value}
													min={1}
													max={30}
													onInput={(e) =>
														setYears(
															Math.min(
																30,
																Math.max(
																	1,
																	Number(e.target.value) || 1
																)
															)
														)
													}
													class="w-12 text-right font-extrabold focus:outline-none"
												/>
												<span class="text-gray-600 ml-1 text-xs">
													Years
												</span>
											</div>
										</div>

										<input
											type="range"
											min={1}
											max={30}
											step={1}
											value={years.value}
											onInput={(e) => setYears(Number(e.target.value))}
											class="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#032e92]"
										/>

										<div class="flex justify-between text-xs text-gray-600 font-semibold">
											<span>1 Year</span>
											<span>10 Years</span>
											<span>20 Years</span>
											<span>30 Years</span>
										</div>
									</div>

									{/* Input 3: Expected Annual Return Rate */}
									<div class="space-y-3">
										<div class="flex items-center justify-between">
											<label class="text-xs sm:text-sm font-bold text-gray-900">
												Expected Return Rate (p.a.)
											</label>
											<div class="flex items-center px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-sm font-bold text-[#032e92] shadow-xs">
												<input
													type="number"
													value={returnRate.value}
													min={4}
													max={25}
													step={0.5}
													onInput={(e) =>
														setReturnRate(Number(e.target.value) || 0)
													}
													class="w-12 text-right font-extrabold focus:outline-none"
												/>
												<span class="text-gray-600 ml-1 text-xs">%</span>
											</div>
										</div>

										<input
											type="range"
											min={5}
											max={20}
											step={0.5}
											value={returnRate.value}
											onInput={(e) => setReturnRate(Number(e.target.value))}
											class="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#032e92]"
										/>
									</div>

									{/* Start Plan CTA */}
									<button
										type="button"
										onClick={() =>
											openLeadModal(
												`Mutual Funds: Plan ${calcMode.value.toUpperCase()} ₹${amount.value.toLocaleString(
													"en-IN"
												)} for ${years.value}Y`
											)
										}
										class="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-[#032e92] to-[#021d63] text-white font-bold text-sm sm:text-base shadow-lg shadow-[#032e92]/20 hover:shadow-xl hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
									>
										<span>Start This Investment Plan</span>
										<FontAwesomeIcon icon={faArrowRight} class="text-xs" />
									</button>
								</div>

								{/* Right Column: Output Summary Cards & Growth Chart */}
								<div class="lg:col-span-7 space-y-6">
									{/* 3 Summary Metric Cards */}
									<div class="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
										<div class="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
											<div class="text-xs text-gray-600 font-semibold mb-1">
												Total Amount Invested
											</div>
											<div class="text-lg sm:text-xl font-extrabold text-gray-900">
												{formatINR(totalInvested.value)}
											</div>
											<div class="text-xs text-gray-600 mt-0.5">
												{calcMode.value === "sip"
													? `${years.value * 12} monthly installments`
													: "One-time investment"}
											</div>
										</div>

										<div class="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
											<div class="text-xs text-gray-600 font-semibold mb-1">
												Estimated Wealth Gained
											</div>
											<div class="text-lg sm:text-xl font-extrabold text-emerald-600">
												{formatINR(estimatedReturns.value)}
											</div>
											<div class="text-xs text-gray-600 mt-0.5">
												Compounded earnings
											</div>
										</div>

										<div class="p-4 rounded-2xl bg-gradient-to-br from-blue-50 to-white border-2 border-[#032e92]/20 shadow-xs">
											<div class="text-xs text-[#032e92] font-semibold mb-1">
												Total Estimated Value
											</div>
											<div class="text-lg sm:text-xl font-extrabold text-[#032e92]">
												{formatINR(totalValue.value)}
											</div>
											<div class="text-xs text-blue-500 mt-0.5 font-medium">
												At end of {years.value} Years
											</div>
										</div>
									</div>

									{/* Chart Container */}
									<div class="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-xs">
										<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-100">
											<div class="flex items-center gap-2">
												<FontAwesomeIcon
													icon={faChartLine}
													class="text-[#032e92]"
												/>
												<span class="text-sm font-bold text-gray-900">
													Year-on-Year Wealth Trajectory
												</span>
											</div>
											{/* Legend */}
											<div class="flex items-center gap-4 text-xs font-semibold">
												<span class="flex items-center gap-1.5 text-gray-600">
													<span class="w-2.5 h-2.5 rounded-full bg-slate-400 inline-block"></span>
													Invested
												</span>
												<span class="flex items-center gap-1.5 text-[#032e92]">
													<span class="w-2.5 h-2.5 rounded-full bg-[#032e92] inline-block"></span>
													Projected Value
												</span>
											</div>
										</div>

										<div class="h-64 sm:h-72 w-full">
											<Line data={chartData} options={chartOptions} />
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>
				</section>
			);
		};
	},
});
export default MfCalculator;
</script>
