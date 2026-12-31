<script lang="jsx">
import { shallowRef, computed, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import Navbar from "@site/components/Navbar.vue";
import Footer from "@site/components/Footer.vue";
import SEO from "@site/components/seo/SEO.vue";
import { PAGE_SEO } from "@site/components/seo/seoConfig.js";
import SipHero from "@site/calculators/components/SipHero.vue";
import SipCalculatorForm from "@site/calculators/components/SipCalculatorForm.vue";
import SipSummaryCards from "@site/calculators/components/SipSummaryCards.vue";
import SipGrowthChart from "@site/calculators/components/SipGrowthChart.vue";
import SipProjectionTable from "@site/calculators/components/SipProjectionTable.vue";
import InvestmentInsights from "@site/components/InvestmentInsights.vue";
import SipFAQ from "@site/calculators/components/SipFAQ.vue";

// Standard Monthly SIP Calculation
// i = annual_rate / 12 / 100
// FV = P * [ (1 + i)^n - 1 ] / i
function calculateSIP(
	sipAmount,
	annualReturn,
	duration,
	isInflationAdjusted = false,
	inflationRate = 5
) {
	const nomRate = (Number(annualReturn) || 0) / 100;
	const i = nomRate > 0 ? Math.pow(1 + nomRate, 1 / 12) - 1 : 0;
	const n = duration * 12;
	const totalInvested = sipAmount * n;
	let nominalFutureValue = 0;
	if (i === 0) {
		nominalFutureValue = totalInvested;
	} else {
		nominalFutureValue = sipAmount * ((Math.pow(1 + i, n) - 1) / i);
	}

	// Real Rate of Return for SIP (Fisher equation):
	// Real return = (1 + r_nominal) / (1 + r_inflation) - 1
	const infRate = Number(inflationRate) / 100;
	const rReal = (1 + nomRate) / (1 + infRate) - 1;
	let inflationAdjustedValue = nominalFutureValue;
	if (duration > 0) {
		if (rReal === 0) {
			inflationAdjustedValue = totalInvested;
		} else {
			const iReal = Math.pow(1 + rReal, 1 / 12) - 1;
			inflationAdjustedValue = sipAmount * ((Math.pow(1 + iReal, n) - 1) / iReal);
		}
	}

	// Gains should NOT change as per inflation
	const wealthGained = Math.max(0, nominalFutureValue - totalInvested);
	const absoluteReturn = totalInvested > 0 ? (wealthGained / totalInvested) * 100 : 0;
	const expectedReturn = annualReturn;
	return {
		futureValue: Math.round(nominalFutureValue),
		nominalFutureValue: Math.round(nominalFutureValue),
		inflationAdjustedValue: Math.round(inflationAdjustedValue),
		totalInvested: Math.round(totalInvested),
		wealthGained: Math.round(wealthGained),
		absoluteReturn,
		expectedReturn,
		cagr: expectedReturn,
	};
}

// Gains and graph do not change as per inflation
function calculateYearlyData(sipAmount, annualReturn, duration) {
	const nomRate = (Number(annualReturn) || 0) / 100;
	const i = nomRate > 0 ? Math.pow(1 + nomRate, 1 / 12) - 1 : 0;
	return Array.from(
		{
			length: duration,
		},
		(_, idx) => {
			const year = idx + 1;
			const n = year * 12;
			const invested = sipAmount * n;
			let fv = 0;
			if (i === 0) {
				fv = invested;
			} else {
				fv = sipAmount * ((Math.pow(1 + i, n) - 1) / i);
			}
			const gain = Math.max(0, fv - invested);
			const returnPct = invested > 0 ? (gain / invested) * 100 : 0;
			return {
				year,
				invested: Math.round(invested),
				value: Math.round(fv),
				gain: Math.round(gain),
				returnPct,
			};
		}
	);
}
const DEFAULT_INPUTS = {
	sipAmount: 25000,
	annualReturn: 12,
	duration: 10,
};

// Disclaimer
const Disclaimer = defineComponent({
	name: "Disclaimer",
	inheritAttrs: false,
	setup() {
		return () => {
			return (
				<section class="bg-[#f7f9fc] pb-8">
					<div class="max-w-7xl mx-auto px-6 lg:px-8">
						<div class="bg-gray-50 border border-gray-200 rounded-2xl p-5 flex gap-3">
							<div>
								<p class="text-md font-bold text-gray-900 mb-1.5 uppercase">
									Disclaimer
								</p>
								<p class="text-sm text-gray-600 font-normal leading-relaxed">
									The calculations provided are illustrative in nature and based
									on mathematical compounding and your inputs. Actual investment
									returns are subject to market risks and will depend on fund
									performance, asset allocation, and market conditions. Please
									consult a qualified financial advisor before making investment
									decisions.
								</p>
							</div>
						</div>
					</div>
				</section>
			);
		};
	},
}); // Main Page
const SipCalculator = defineComponent({
	name: "SipCalculator",
	inheritAttrs: false,
	setup() {
		const inputs = shallowRef(DEFAULT_INPUTS);
		const setInputs = updater(inputs);
		const isInflationAdjusted = shallowRef(false);
		const setIsInflationAdjusted = updater(isInflationAdjusted);
		const inflationRate = shallowRef(5);
		const setInflationRate = updater(inflationRate);
		const numSip = computed(() =>
			inputs.value.sipAmount === "" ? 0 : Number(inputs.value.sipAmount)
		);
		const numReturn = computed(() =>
			inputs.value.annualReturn === "" ? 0 : Number(inputs.value.annualReturn)
		);
		const numDuration = computed(() =>
			inputs.value.duration === "" ? 0 : Number(inputs.value.duration)
		);
		const numInflation = computed(() =>
			inflationRate.value === "" ? 0 : Number(inflationRate.value)
		);
		const results = computed(() =>
			calculateSIP(
				numSip.value,
				numReturn.value,
				numDuration.value,
				isInflationAdjusted.value,
				numInflation.value
			)
		);
		const yearlyData = computed(() =>
			calculateYearlyData(numSip.value, numReturn.value, numDuration.value)
		);
		return () => {
			return (
				<div class="min-h-screen bg-[#f7f9fc]">
					<SEO
						{...PAGE_SEO.sipCalculator}
						breadcrumbs={[
							{
								name: "Home",
								url: "/",
							},
							{
								name: "Calculators",
								url: "/calculators/sip",
							},
							{
								name: "SIP Calculator",
								url: "/calculators/sip",
							},
						]}
					/>
					<Navbar />

					<main class="pt-2">
						{/* Hero */}
						<SipHero />

						{/* Calculator Form */}
						<SipCalculatorForm inputs={inputs.value} setInputs={setInputs} />

						{/* Summary Cards with Inflation Control in Estimated Value card */}
						<SipSummaryCards
							results={results.value}
							isInflationAdjusted={isInflationAdjusted.value}
							setIsInflationAdjusted={setIsInflationAdjusted}
							inflationRate={inflationRate.value}
							setInflationRate={setInflationRate}
						/>

						{/* Growth Chart */}
						<SipGrowthChart
							yearlyData={yearlyData.value}
							inputs={inputs.value}
							results={results.value}
						/>

						{/* Projection Table - full width */}
						<SipProjectionTable yearlyData={yearlyData.value} />

						{/* Insights */}
						<div class="pt-6">
							<InvestmentInsights
								inputs={inputs.value}
								results={results.value}
								yearlyData={yearlyData.value}
							/>
						</div>

						{/* Disclaimer */}
						<Disclaimer />

						{/* FAQ */}
						<SipFAQ />
					</main>

					<Footer />
				</div>
			);
		};
	},
});
export default SipCalculator;
</script>
