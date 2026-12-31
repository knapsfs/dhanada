<script lang="jsx">
import { shallowRef, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faTimeline } from "@fortawesome/free-solid-svg-icons";
const growthHorizons = {
	10: {
		label: "10 Years Horizon",
		invested: "₹12,00,000",
		growth: "₹8,48,000",
		total: "₹20,48,000",
		investedRatio: "59%",
		growthRatio: "41%",
		stageDescription:
			"The Foundation Phase: Your contributions form the bulk of the portfolio as asset accumulation begins.",
	},
	20: {
		label: "20 Years Horizon",
		invested: "₹24,00,000",
		growth: "₹51,94,000",
		total: "₹75,94,000",
		investedRatio: "32%",
		growthRatio: "68%",
		stageDescription:
			"The Compounding Surge: Investment gains now comfortably exceed total principal contributions.",
	},
	30: {
		label: "30 Years Horizon",
		invested: "₹36,00,000",
		growth: "₹1,90,50,000",
		total: "₹2,26,50,000",
		investedRatio: "16%",
		growthRatio: "84%",
		stageDescription:
			"The Snowball Phase: Massive compounding effect where growth accounts for more than 84% of your total corpus.",
	},
};
const RetirementCorpusGrowth = defineComponent({
	name: "RetirementCorpusGrowth",
	inheritAttrs: false,
	setup() {
		const selectedHorizon = shallowRef(30);
		const setSelectedHorizon = updater(selectedHorizon);
		return () => {
			const data = growthHorizons[selectedHorizon.value];
			return (
				<section class="py-12 sm:py-16 bg-white relative overflow-hidden">
					<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
						{/* Section Header */}
						<div class="text-center max-w-3xl mx-auto mb-14">
							<div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#032e92]/10 border border-[#032e92]/20 text-[#032e92] text-xs font-semibold uppercase mb-4">
								<FontAwesomeIcon icon={faTimeline} />
								<span>Compounding Horizon</span>
							</div>
							<h2 class="text-3xl sm:text-4xl font-extrabold text-[#032e92] tracking-tight mb-4">
								Retirement Corpus Growth Over Time
							</h2>
							<p class="text-base sm:text-lg text-gray-600 leading-relaxed">
								Witness the multi-decade power of compound growth. Assuming a
								disciplined ₹10,000 monthly contribution at an illustrative 10%
								CAGR.
							</p>
						</div>

						{/* Horizon Tabs */}
						<div class="flex justify-center mb-10">
							<div class="inline-flex p-1.5 rounded-2xl bg-[#f7f9fc] border border-slate-200 shadow-sm">
								{[10, 20, 30].map((h) => (
									<button
										key={h}
										onClick={() => setSelectedHorizon(h)}
										class={`px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
											selectedHorizon.value === h
												? "bg-[#032e92] text-white shadow-md"
												: "text-gray-600 hover:text-slate-900"
										}`}
									>
										{growthHorizons[h].label}
									</button>
								))}
							</div>
						</div>

						{/* Main Interactive Horizon Card */}
						<div class="bg-[#f7f9fc] rounded-3xl border border-slate-200/80 p-8 sm:p-12 shadow-sm mb-10">
							<div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
								<div class="lg:col-span-5 space-y-4">
									<span class="text-xs font-bold text-blue-600 uppercase">
										Multi-Decade Timeline
									</span>
									<h3 class="text-2xl sm:text-3xl font-extrabold text-slate-900">
										{data.label}
									</h3>
									<p class="text-sm text-gray-600 leading-relaxed">
										{data.stageDescription}
									</p>

									<div class="space-y-3 pt-2 text-sm">
										<div class="flex justify-between p-3 rounded-xl bg-white border border-slate-200">
											<span class="text-slate-500 font-medium">
												Total Invested Capital:
											</span>
											<span class="font-bold text-slate-900">
												{data.invested}
											</span>
										</div>
										<div class="flex justify-between p-3 rounded-xl bg-white border border-slate-200">
											<span class="text-slate-500 font-medium">
												Estimated Growth / Profits:
											</span>
											<span class="font-bold text-emerald-600">
												+{data.growth}
											</span>
										</div>
										<div class="flex justify-between p-3.5 rounded-xl bg-blue-50 border border-blue-200 font-extrabold text-[#032e92]">
											<span>Total Accumulated Corpus:</span>
											<span>{data.total}*</span>
										</div>
									</div>
								</div>

								{/* Visual Breakdown Bar & Stat Pillars */}
								<div class="lg:col-span-7 space-y-6">
									<div class="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
										<div>
											<div class="flex justify-between text-xs font-bold text-slate-700 mb-2">
												<span class="text-[#032e92]">
													Principal Share: {data.investedRatio}
												</span>
												<span class="text-emerald-600">
													Growth Share: {data.growthRatio}
												</span>
											</div>
											<div class="w-full bg-slate-100 rounded-full h-4 overflow-hidden flex">
												<div
													style={{
														width: data.investedRatio,
													}}
													class="bg-[#032e92] h-full transition-all duration-500"
													title="Invested Principal"
												/>
												<div
													style={{
														width: data.growthRatio,
													}}
													class="bg-emerald-500 h-full transition-all duration-500"
													title="Compound Growth"
												/>
											</div>
										</div>

										<div class="grid grid-cols-2 gap-4 pt-2">
											<div class="p-4 rounded-xl bg-slate-50 border border-slate-100 text-center">
												<span class="text-xs text-slate-500 block mb-1">
													Time Horizon
												</span>
												<span class="text-xl font-black text-slate-900">
													{selectedHorizon.value} Years
												</span>
											</div>
											<div class="p-4 rounded-xl bg-emerald-50 border border-emerald-100 text-center">
												<span class="text-xs text-emerald-700 block mb-1">
													Wealth Multiple
												</span>
												<span class="text-xl font-black text-emerald-700">
													{selectedHorizon.value === 10
														? "1.7x"
														: selectedHorizon.value === 20
														? "3.2x"
														: "6.3x"}
												</span>
											</div>
										</div>

										<p class="text-xs text-slate-400 text-center leading-relaxed">
											* Note: Figures assume ₹10,000 monthly contributions
											compounding at an illustrative 10% annual rate. Market
											returns will fluctuate over real market cycles.
										</p>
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
export default RetirementCorpusGrowth;
</script>
