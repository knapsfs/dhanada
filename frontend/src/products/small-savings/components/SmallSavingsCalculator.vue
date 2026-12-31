<script setup>
import { shallowRef, computed } from "vue";
import { updater } from "@site/shared/state.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faCoins } from "@fortawesome/free-solid-svg-icons";
import { SMALL_SAVINGS_SCHEMES } from "@site/data/smallSavingsData.js";
import { useLeadModal } from "@site/context/LeadModalContext.js";

defineOptions({ name: "SmallSavingsCalculator", inheritAttrs: false });
const selectedSchemeId = shallowRef("potd");
const setSelectedSchemeId = updater(selectedSchemeId);
const depositAmount = shallowRef(500000);
const setDepositAmount = updater(depositAmount);
const potdTenure = shallowRef(5);
const setPotdTenure = updater(potdTenure);
const { openLeadModal } = useLeadModal();
const currentScheme = computed(() => {
	return (
		SMALL_SAVINGS_SCHEMES.find((s) => s.id === selectedSchemeId.value) ||
		SMALL_SAVINGS_SCHEMES[0]
	);
});
const handleSchemeChange = (id) => {
	setSelectedSchemeId(id);
	if (id === "pord") {
		setDepositAmount(5000); // 5k monthly
	} else {
		setDepositAmount(500000); // 5L lump sum
	}
};
const results = computed(() => {
	const P = parseFloat(depositAmount.value) || 0;
	const type = currentScheme.value.calculatorType;
	let totalInvested = 0;
	let totalInterest = 0;
	let maturityValue = 0;
	let tenureLabel = currentScheme.value.tenure;
	if (type === "time_deposit") {
		// POTD: 1, 2, 3, or 5 years
		const rate = currentScheme.value.ratesByTenure[potdTenure.value] || 7.5;
		const r = rate / 100;
		totalInvested = P;
		// Quarterly compounded, paid annually or cumulative
		maturityValue = P * Math.pow(1 + r / 4, 4 * potdTenure.value);
		totalInterest = Math.max(0, maturityValue - totalInvested);
		tenureLabel = `${potdTenure.value} Year${potdTenure.value > 1 ? "s" : ""} (${rate}% p.a.)`;
	} else if (type === "doubling_lump_sum") {
		// KVP: 115 months to double
		totalInvested = P;
		maturityValue = P * 2;
		totalInterest = P;
		tenureLabel = "115 Months (9Y 7M)";
	} else if (type === "lump_sum_cumulative") {
		// NSC: 5 years, 7.7% annual compounding
		const r = 0.077;
		totalInvested = P;
		maturityValue = P * Math.pow(1 + r, 5);
		totalInterest = Math.max(0, maturityValue - totalInvested);
		tenureLabel = "5 Years (7.7% p.a.)";
	} else if (type === "monthly_rd") {
		// PORD: 5 years (60 months) quarterly compounded RD
		const r = 0.067;
		const n = 60;
		totalInvested = P * n;
		let mat = 0;
		for (let k = 1; k <= n; k++) {
			const remainingYears = (n - k + 1) / 12;
			mat += P * Math.pow(1 + r / 4, 4 * remainingYears);
		}
		maturityValue = mat;
		totalInterest = Math.max(0, maturityValue - totalInvested);
		tenureLabel = "5 Years (60 Installments)";
	}
	const investedPct =
		totalInvested + totalInterest > 0
			? (totalInvested / (totalInvested + totalInterest)) * 100
			: 0;
	const interestPct =
		totalInvested + totalInterest > 0
			? (totalInterest / (totalInvested + totalInterest)) * 100
			: 0;
	return {
		totalInvested: Math.round(totalInvested),
		totalInterest: Math.round(totalInterest),
		maturityValue: Math.round(maturityValue),
		tenureLabel,
		investedPct: Math.round(investedPct),
		interestPct: Math.round(interestPct),
	};
});
const formatINR = (val) => {
	return new Intl.NumberFormat("en-IN", {
		maximumFractionDigits: 0,
	}).format(val || 0);
};
</script>

<template>
	<section
		id="small-savings-calculator"
		class="py-12 sm:py-16 bg-[#f7f9fc] relative overflow-hidden"
	>
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
			<div class="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
				<h2
					class="text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold tracking-tight text-slate-900"
				>
					Post Office <span class="text-[#032e92]">Savings Calculator</span>
				</h2>
				<p
					class="text-sm sm:text-base text-gray-600 font-normal max-w-2xl sm:max-w-3xl mx-auto leading-relaxed mt-3.5"
				>
					Simulate your guaranteed returns, maturity value, and interest growth across
					our 4 Post Office savings instruments.
				</p>
			</div>
			<div
				class="bg-white rounded-3xl border border-slate-200/80 shadow-xl overflow-hidden p-6 sm:p-10"
			>
				<div class="mb-8 pb-6 border-b border-slate-200">
					<label class="text-xs font-bold text-gray-600 uppercase block mb-3"
						>Select Post Office Scheme to Simulate:</label
					>
					<div class="flex flex-wrap gap-2.5">
						<button
							v-for="scheme in SMALL_SAVINGS_SCHEMES"
							type="button"
							:key="scheme.id"
							@click="() => handleSchemeChange(scheme.id)"
							:class="`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
								selectedSchemeId === scheme.id
									? 'bg-[#032e92] text-white shadow-md'
									: 'bg-slate-100 text-gray-900 hover:bg-slate-200'
							}`"
						>
							{{ scheme.shortName }}
						</button>
					</div>
				</div>
				<div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
					<div class="lg:col-span-7 space-y-6">
						<div
							class="p-4 rounded-2xl bg-blue-50/70 border border-blue-100 flex items-center justify-between"
						>
							<div>
								<h4 class="text-base font-extrabold text-[#032e92]">
									{{ currentScheme.name }}
								</h4>
								<span class="text-xs text-gray-600"
									>Notified Rate:
									<strong class="text-[#032e92]"
										>{{ currentScheme.interestRate }}% p.a.</strong
									>
									• {{ currentScheme.compounding }}</span
								>
							</div>
							<span
								:class="`text-xs font-bold px-3 py-1 rounded-full ${currentScheme.badgeColor}`"
								>{{ currentScheme.taxSection }}</span
							>
						</div>
						<template v-if="currentScheme.id === 'potd'"
							><div
								class="bg-[#f7f9fc] p-4 rounded-2xl border border-slate-200 space-y-2"
							>
								<label class="text-xs font-bold text-gray-900 block"
									>Choose Time Deposit Tenure:</label
								>
								<div class="grid grid-cols-4 gap-2">
									<button
										v-for="yr in [1, 2, 3, 5]"
										type="button"
										:key="yr"
										@click="() => setPotdTenure(yr)"
										:class="`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer text-center ${
											potdTenure === yr
												? 'bg-[#032e92] text-white shadow-xs'
												: 'bg-white text-gray-900 border border-slate-200 hover:bg-slate-100'
										}`"
									>
										<div>{{ yr }} Year{{ yr > 1 ? "s" : "" }}</div>
										<div
											:class="`text-[10px] ${
												potdTenure === yr
													? 'text-blue-200'
													: 'text-gray-600'
											}`"
										>
											{{ currentScheme.ratesByTenure[yr] }}%
										</div>
									</button>
								</div>
								<template v-if="potdTenure === 5"
									><p class="text-xs text-emerald-700 font-medium pt-1">
										✓ 5-Year Time Deposit qualifies for Section 80C tax
										deduction up to ₹1.5 Lakh.
									</p></template
								>
							</div></template
						>
						<div
							class="bg-[#f7f9fc] p-6 rounded-2xl border border-slate-200 space-y-4"
						>
							<div class="flex items-center justify-between">
								<label
									class="text-sm font-bold text-gray-900 flex items-center gap-2"
								>
									<FontAwesomeIcon :icon="faCoins" class="text-[#032e92]" />
									<span>{{
										currentScheme.id === "pord"
											? "Monthly RD Installment Amount"
											: "Lump-Sum Investment Deposit"
									}}</span>
								</label>
								<div class="relative">
									<span
										class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600 font-bold text-sm"
										>₹</span
									>
									<input
										type="number"
										:value="depositAmount"
										@input="
											(e) =>
												setDepositAmount(
													Math.max(0, Number(e.target.value))
												)
										"
										class="w-40 pl-8 pr-3 py-2 rounded-xl border border-slate-300 text-right font-bold text-[#032e92] text-sm focus:ring-2 focus:ring-[#032e92] outline-none bg-white"
									/>
								</div>
							</div>
							<input
								type="range"
								:min="currentScheme.id === 'pord' ? 100 : 1000"
								:max="currentScheme.id === 'pord' ? 100000 : 2500000"
								:step="currentScheme.id === 'pord' ? 100 : 5000"
								:value="depositAmount"
								@input="(e) => setDepositAmount(Number(e.target.value))"
								class="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#032e92]"
							/>
							<div class="flex justify-between text-xs text-gray-600 font-medium">
								<span>₹{{ currentScheme.id === "pord" ? "100" : "1,000" }}</span>
								<span
									>₹{{
										currentScheme.id === "pord" ? "1 Lakh" : "25 Lakh"
									}}</span
								>
							</div>
						</div>
						<button
							type="button"
							@click="
								() =>
									openLeadModal({
										title: `Apply for ${currentScheme.name}`,
										defaultService: currentScheme.name,
									})
							"
							class="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#032e92] to-[#021d63] text-white font-bold text-sm shadow-md hover:shadow-lg hover:shadow-[#032e92]/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
						>
							<span>Apply for {{ currentScheme.shortName }}</span>
						</button>
					</div>
					<div class="lg:col-span-5 flex flex-col justify-between space-y-6">
						<div class="space-y-4">
							<div class="p-5 rounded-2xl bg-[#f7f9fc] border border-slate-200">
								<span class="text-xs text-gray-600 font-semibold block mb-1">{{
									currentScheme.id === "pord"
										? "Total Deposits Over 5 Years (60 Mo)"
										: "Total Principal Invested"
								}}</span>
								<div class="text-2xl font-extrabold text-gray-900">
									₹{{ formatINR(results.totalInvested) }}
								</div>
							</div>
							<div
								class="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200"
							>
								<span class="text-xs text-emerald-800 font-semibold block mb-1"
									>Total Guaranteed Interest Earned</span
								>
								<div class="text-2xl font-extrabold text-emerald-700">
									₹{{ formatINR(results.totalInterest) }}
								</div>
							</div>
							<div
								class="p-6 rounded-2xl bg-gradient-to-br from-[#032e92] to-[#021d63] text-white shadow-lg space-y-2"
							>
								<span class="text-xs text-blue-200 font-semibold block"
									>Estimated Maturity Corpus</span
								>
								<div class="text-3xl font-black text-white">
									₹{{ formatINR(results.maturityValue) }}
								</div>
								<div
									class="text-xs text-blue-200 pt-1 border-t border-white/10 flex justify-between"
								>
									<span>Tenure: {{ results.tenureLabel }}</span>
								</div>
							</div>
							<p
								class="text-xs sm:text-sm text-gray-600 text-center leading-relaxed"
							>
								Calculations are based on currently notified Ministry of Finance
								interest rates. Post office rules, compounding conventions, and tax
								laws apply as notified by the Government of India.
							</p>
						</div>
					</div>
				</div>
			</div>
		</div>
	</section>
</template>
