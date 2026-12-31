<script setup>
import { shallowRef, computed } from "vue";
import { updater } from "@site/shared/state.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faCoins,
	faCalendarDays,
	faPercent,
	faUserClock,
} from "@fortawesome/free-solid-svg-icons";
import { useLeadModal } from "@site/context/LeadModalContext.js";

defineOptions({ name: "NpsCalculator", inheritAttrs: false });
const { openLeadModal } = useLeadModal();
const currentAge = shallowRef(30);
const setCurrentAge = updater(currentAge);
const retirementAge = shallowRef(60);
const setRetirementAge = updater(retirementAge);
const monthlyContribution = shallowRef(10000);
const setMonthlyContribution = updater(monthlyContribution);
const expectedReturn = shallowRef(10.0);
const setExpectedReturn = updater(expectedReturn);
const annuityPercentage = shallowRef(40);
const setAnnuityPercentage = updater(annuityPercentage);
const expectedAnnuityRate = shallowRef(6.0);
const setExpectedAnnuityRate = updater(expectedAnnuityRate);
const investmentYears = computed(() => Math.max(1, retirementAge.value - currentAge.value));
const totalMonths = computed(() => investmentYears.value * 12);
const results = computed(() => {
	const P = parseFloat(monthlyContribution.value) || 0;
	const annualR = parseFloat(expectedReturn.value) || 0;
	const r = annualR > 0 ? Math.pow(1 + annualR / 100, 1 / 12) - 1 : 0;
	const n = totalMonths.value;
	let totalCorpus = 0;
	if (r > 0) {
		totalCorpus = P * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
	} else {
		totalCorpus = P * n;
	}
	const totalInvested = P * n;
	const totalGrowth = Math.max(0, totalCorpus - totalInvested);
	const annuityShare = parseFloat(annuityPercentage.value) / 100;
	const annuityAmount = totalCorpus * annuityShare;
	const lumpSumAmount = totalCorpus * (1 - annuityShare);
	const monthlyPension = (annuityAmount * (expectedAnnuityRate.value / 100)) / 12;
	const investedPct = totalCorpus > 0 ? (totalInvested / totalCorpus) * 100 : 0;
	const growthPct = totalCorpus > 0 ? (totalGrowth / totalCorpus) * 100 : 0;
	return {
		totalInvested: Math.round(totalInvested),
		totalGrowth: Math.round(totalGrowth),
		totalCorpus: Math.round(totalCorpus),
		lumpSumAmount: Math.round(lumpSumAmount),
		annuityAmount: Math.round(annuityAmount),
		monthlyPension: Math.round(monthlyPension),
		investedPct: Math.round(investedPct),
		growthPct: Math.round(growthPct),
	};
});
const formatINR = (val) => {
	return new Intl.NumberFormat("en-IN", {
		maximumFractionDigits: 0,
	}).format(val || 0);
};
</script>

<template>
	<section id="nps-calculator" class="py-12 sm:py-16 bg-[#f7f9fc] relative overflow-hidden">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
			<div class="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
				<h2
					class="text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold text-slate-900 tracking-tight mb-4"
				>
					Interactive NPS <span class="text-[#032e92]">Retirement Calculator</span>
				</h2>
			</div>
			<div
				class="bg-white rounded-3xl border border-slate-200/80 shadow-xl overflow-hidden p-6 sm:p-10"
			>
				<div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
					<div class="lg:col-span-7 space-y-6">
						<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<div
								class="bg-[#f7f9fc] p-5 rounded-2xl border border-slate-200/80 space-y-3"
							>
								<div class="flex justify-between items-center">
									<label
										class="text-sm font-bold text-slate-700 flex items-center gap-1.5"
									>
										<FontAwesomeIcon
											:icon="faUserClock"
											class="text-[#032e92]"
										/>
										<span>Current Age</span>
									</label>
									<span
										class="text-sm font-bold text-[#032e92] bg-white px-2.5 py-0.5 rounded-lg border border-slate-200"
										>{{ currentAge }} Years</span
									>
								</div>
								<input
									type="range"
									min="18"
									max="65"
									:value="currentAge"
									@input="
										(e) => {
											const val = Number(e.target.value);
											setCurrentAge(val);
											if (val >= retirementAge) setRetirementAge(val + 5);
										}
									"
									class="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#032e92]"
								/>
								<div class="flex justify-between text-xs text-slate-400">
									<span>18 Yrs</span>
									<span>65 Yrs</span>
								</div>
							</div>
							<div
								class="bg-[#f7f9fc] p-5 rounded-2xl border border-slate-200/80 space-y-3"
							>
								<div class="flex justify-between items-center">
									<label
										class="text-sm font-bold text-slate-700 flex items-center gap-1.5"
									>
										<FontAwesomeIcon
											:icon="faCalendarDays"
											class="text-[#032e92]"
										/>
										<span>Retirement Age</span>
									</label>
									<span
										class="text-sm font-bold text-[#032e92] bg-white px-2.5 py-0.5 rounded-lg border border-slate-200"
										>{{ retirementAge }} Years</span
									>
								</div>
								<input
									type="range"
									:min="Math.max(currentAge + 1, 55)"
									max="75"
									:value="retirementAge"
									@input="(e) => setRetirementAge(Number(e.target.value))"
									class="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#032e92]"
								/>
								<div class="flex justify-between text-xs text-slate-400">
									<span>55 Yrs</span>
									<span>75 Yrs</span>
								</div>
							</div>
						</div>
						<div
							class="bg-[#f7f9fc] p-5 rounded-2xl border border-slate-200/80 space-y-3"
						>
							<div class="flex justify-between items-center">
								<label
									class="text-sm font-bold text-slate-700 flex items-center gap-2"
								>
									<FontAwesomeIcon :icon="faCoins" class="text-[#032e92]" />
									<span>Monthly NPS Contribution</span>
								</label>
								<div class="relative">
									<span
										class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm"
										>₹</span
									>
									<input
										type="number"
										min="1000"
										max="150000"
										step="500"
										:value="monthlyContribution"
										@input="
											(e) =>
												setMonthlyContribution(
													Math.max(0, Number(e.target.value))
												)
										"
										class="w-36 pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 text-right font-bold text-[#032e92] text-sm focus:ring-2 focus:ring-[#032e92] outline-none bg-white"
									/>
								</div>
							</div>
							<input
								type="range"
								min="1000"
								max="150000"
								step="500"
								:value="monthlyContribution"
								@input="(e) => setMonthlyContribution(Number(e.target.value))"
								class="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#032e92]"
							/>
							<div class="flex justify-between text-xs text-slate-400">
								<span>₹1,000</span>
								<span>₹1,50,000</span>
							</div>
						</div>
						<div
							class="bg-[#f7f9fc] p-5 rounded-2xl border border-slate-200/80 space-y-3"
						>
							<div class="flex justify-between items-center">
								<label
									class="text-sm font-bold text-slate-700 flex items-center gap-2"
								>
									<FontAwesomeIcon :icon="faPercent" class="text-[#032e92]" />
									<span>Expected Annual Return Rate (CAGR)</span>
								</label>
								<div class="relative">
									<input
										type="number"
										min="6.0"
										max="15.0"
										step="0.5"
										:value="expectedReturn"
										@input="(e) => setExpectedReturn(Number(e.target.value))"
										class="w-24 pr-7 pl-3 py-1.5 rounded-xl border border-slate-300 text-right font-bold text-[#032e92] text-sm focus:ring-2 focus:ring-[#032e92] outline-none bg-white"
									/>
									<span
										class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm"
										>%</span
									>
								</div>
							</div>
							<input
								type="range"
								min="6.0"
								max="15.0"
								step="0.5"
								:value="expectedReturn"
								@input="(e) => setExpectedReturn(Number(e.target.value))"
								class="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#032e92]"
							/>
							<div class="flex justify-between text-xs text-slate-400">
								<span>6.0% (Conservative)</span>
								<span>15.0% (Aggressive)</span>
							</div>
						</div>
						<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<div
								class="bg-[#f7f9fc] p-4 rounded-2xl border border-slate-200/80 space-y-2"
							>
								<div class="flex justify-between items-center">
									<span class="text-sm font-bold text-slate-700"
										>Annuity Allocation</span
									>
									<span
										class="text-xs font-bold text-[#032e92] bg-white px-2 py-0.5 rounded border"
										>{{ annuityPercentage }}% (Min 40%)</span
									>
								</div>
								<input
									type="range"
									min="40"
									max="100"
									step="5"
									:value="annuityPercentage"
									@input="(e) => setAnnuityPercentage(Number(e.target.value))"
									class="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#032e92]"
								/>
								<div class="flex justify-between text-[10px] text-slate-400">
									<span>40% (Min)</span>
									<span>100%</span>
								</div>
							</div>
							<div
								class="bg-[#f7f9fc] p-4 rounded-2xl border border-slate-200/80 space-y-2"
							>
								<div class="flex justify-between items-center">
									<span class="text-sm font-bold text-slate-700"
										>Expected Annuity Rate</span
									>
									<span
										class="text-xs font-bold text-[#032e92] bg-white px-2 py-0.5 rounded border"
										>{{ expectedAnnuityRate }}% p.a.</span
									>
								</div>
								<input
									type="range"
									min="5.0"
									max="8.0"
									step="0.25"
									:value="expectedAnnuityRate"
									@input="(e) => setExpectedAnnuityRate(Number(e.target.value))"
									class="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#032e92]"
								/>
								<div class="flex justify-between text-[10px] text-slate-400">
									<span>5.0%</span>
									<span>8.0%</span>
								</div>
							</div>
						</div>
					</div>
					<div class="lg:col-span-5 flex flex-col justify-between">
						<div
							class="bg-gradient-to-br from-[#032e92] via-[#021d63] to-[#0a192f] text-white rounded-3xl p-7 sm:p-8 shadow-2xl border border-blue-900/50 space-y-6"
						>
							<div>
								<div class="text-xs text-blue-200 uppercase font-semibold mb-1">
									Total Estimated Corpus at Age {{ retirementAge }}
								</div>
								<div
									class="text-3xl sm:text-4xl font-black tracking-tight text-white"
								>
									₹{{ formatINR(results.totalCorpus) }}
								</div>
								<div class="text-xs text-blue-200/80 mt-1">
									Over {{ investmentYears }} years of compounding ({{
										totalMonths
									}}
									monthly contributions)
								</div>
							</div>
							<div class="space-y-2">
								<div class="flex justify-between text-xs font-semibold">
									<span class="text-blue-200"
										>Invested: {{ results.investedPct }}%</span
									>
									<span class="text-emerald-300"
										>Growth: {{ results.growthPct }}%</span
									>
								</div>
								<div
									class="w-full bg-white/10 rounded-full h-3 overflow-hidden flex"
								>
									<div
										:style="{ width: `${results.investedPct}%` }"
										class="bg-blue-400 h-full transition-all duration-500"
									/>
									<div
										:style="{ width: `${results.growthPct}%` }"
										class="bg-emerald-400 h-full transition-all duration-500"
									/>
								</div>
							</div>
							<div
								class="space-y-3 pt-2 border-t border-white/15 text-xs sm:text-sm"
							>
								<div class="flex justify-between">
									<span class="text-blue-200">Total Contributions:</span>
									<span class="font-bold text-white"
										>₹{{ formatINR(results.totalInvested) }}</span
									>
								</div>
								<div class="flex justify-between">
									<span class="text-blue-200">Estimated Investment Growth:</span>
									<span class="font-bold text-emerald-300"
										>+₹{{ formatINR(results.totalGrowth) }}</span
									>
								</div>
								<div class="flex justify-between py-1 border-t border-white/10">
									<span class="text-blue-100"
										>Tax-Free Lump Sum ({{ 100 - annuityPercentage }}%):</span
									>
									<span class="font-bold text-white"
										>₹{{ formatINR(results.lumpSumAmount) }}</span
									>
								</div>
								<div class="flex justify-between">
									<span class="text-blue-100"
										>Annuity Value ({{ annuityPercentage }}%):</span
									>
									<span class="font-bold text-white"
										>₹{{ formatINR(results.annuityAmount) }}</span
									>
								</div>
							</div>
							<div
								class="p-4 rounded-2xl bg-blue-950/70 border border-emerald-500/30 text-center"
							>
								<span
									class="text-xs font-semibold text-emerald-300 uppercase block mb-0.5"
									>Estimated Monthly Pension for Life</span
								>
								<div class="text-2xl sm:text-3xl font-black text-emerald-400">
									₹{{ formatINR(results.monthlyPension) }} / month*
								</div>
								<span class="text-xs text-blue-200/70 block mt-1"
									>Based on {{ expectedAnnuityRate }}% indicative annuity
									purchase yield</span
								>
							</div>
							<button
								@click="
									() =>
										openLeadModal({
											title: `NPS Retirement Plan (₹${formatINR(
												monthlyContribution
											)}/mo for ${investmentYears}y)`,
											defaultService: 'National Pension System (NPS)',
										})
								"
								class="w-full py-3.5 rounded-xl text-sm font-semibold bg-white text-[#032e92] hover:bg-blue-50 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
							>
								<span>Explore NPS Strategy for This Plan</span>
							</button>
						</div>
					</div>
				</div>
			</div>
		</div>
	</section>
</template>
