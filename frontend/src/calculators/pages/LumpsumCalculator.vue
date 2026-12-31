<script lang="jsx">
import { shallowRef, computed, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import Navbar from "@site/components/Navbar.vue";
import Footer from "@site/components/Footer.vue";
import SEO from "@site/components/seo/SEO.vue";
import { PAGE_SEO } from "@site/components/seo/seoConfig.js";
import LumpsumHero from "@site/calculators/components/LumpsumHero.vue";
import LumpsumCalculatorForm from "@site/calculators/components/LumpsumCalculatorForm.vue";
import LumpsumSummaryCards from "@site/calculators/components/LumpsumSummaryCards.vue";
import LumpsumGrowthChart from "@site/calculators/components/LumpsumGrowthChart.vue";
import LumpsumProjectionTable from "@site/calculators/components/LumpsumProjectionTable.vue";
import LumpsumFAQ from "@site/calculators/components/LumpsumFAQ.vue";

// Lumpsum Calculation
function calculateLumpsum(
	totalInvestment,
	annualReturn,
	duration,
	isInflationAdjusted = false,
	inflationRate = 5
) {
	const r = annualReturn / 100;
	const n = duration;
	const infRate = Number(inflationRate) / 100;
	const nominalFutureValue = totalInvestment * Math.pow(1 + r, n);

	// Real Rate of Return for Lumpsum (Fisher equation):
	// Real return = (1 + r) / (1 + infRate) - 1
	const rReal = (1 + r) / (1 + infRate) - 1;
	let inflationAdjustedValue = nominalFutureValue;
	if (duration > 0) {
		inflationAdjustedValue = totalInvestment * Math.pow(1 + rReal, duration);
	}

	// Gains should NOT change as per inflation
	const wealthGained = Math.max(0, nominalFutureValue - totalInvestment);
	return {
		totalInvested: Math.round(totalInvestment),
		wealthGained: Math.round(wealthGained),
		futureValue: Math.round(nominalFutureValue),
		nominalFutureValue: Math.round(nominalFutureValue),
		inflationAdjustedValue: Math.round(inflationAdjustedValue),
	};
}

// Gains and graph do not change as per inflation
function calculateYearlyData(totalInvestment, annualReturn, duration) {
	const r = annualReturn / 100;
	return Array.from(
		{
			length: duration,
		},
		(_, i) => {
			const year = i + 1;
			const value = totalInvestment * Math.pow(1 + r, year);
			const gain = Math.max(0, value - totalInvestment);
			return {
				year,
				invested: Math.round(totalInvestment),
				value: Math.round(value),
				gain: Math.round(gain),
			};
		}
	);
}
const DEFAULT_INPUTS = {
	totalInvestment: 25000,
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
const LumpsumCalculator = defineComponent({
	name: "LumpsumCalculator",
	inheritAttrs: false,
	setup() {
		const inputs = shallowRef(DEFAULT_INPUTS);
		const setInputs = updater(inputs);
		const isInflationAdjusted = shallowRef(false);
		const setIsInflationAdjusted = updater(isInflationAdjusted);
		const inflationRate = shallowRef(5);
		const setInflationRate = updater(inflationRate);
		const numInvestment = computed(() =>
			inputs.value.totalInvestment === "" ? 0 : Number(inputs.value.totalInvestment)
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
			calculateLumpsum(
				numInvestment.value,
				numReturn.value,
				numDuration.value,
				isInflationAdjusted.value,
				numInflation.value
			)
		);
		const yearlyData = computed(() =>
			calculateYearlyData(numInvestment.value, numReturn.value, numDuration.value)
		);
		return () => {
			return (
				<div class="min-h-screen bg-[#f7f9fc]">
					<SEO
						{...PAGE_SEO.lumpsumCalculator}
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
								name: "Lumpsum Calculator",
								url: "/calculators/lumpsum",
							},
						]}
					/>
					<Navbar />

					<main class="pt-2">
						{/* Hero */}
						<LumpsumHero />

						{/* Calculator Form */}
						<LumpsumCalculatorForm inputs={inputs.value} setInputs={setInputs} />

						{/* Summary Cards with Inflation Control in Estimated Value card */}
						<LumpsumSummaryCards
							results={results.value}
							isInflationAdjusted={isInflationAdjusted.value}
							setIsInflationAdjusted={setIsInflationAdjusted}
							inflationRate={inflationRate.value}
							setInflationRate={setInflationRate}
						/>

						{/* Growth Chart */}
						<LumpsumGrowthChart
							yearlyData={yearlyData.value}
							results={results.value}
						/>

						{/* Projection Table */}
						<LumpsumProjectionTable yearlyData={yearlyData.value} />

						{/* Disclaimer */}
						<Disclaimer />

						{/* FAQ */}
						<LumpsumFAQ />
					</main>

					<Footer />
				</div>
			);
		};
	},
});
export default LumpsumCalculator;
</script>
