<script lang="jsx">
import { shallowRef, computed, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import Navbar from "@site/components/Navbar.vue";
import Footer from "@site/components/Footer.vue";
import SEO from "@site/components/seo/SEO.vue";
import { PAGE_SEO } from "@site/components/seo/seoConfig.js";
import CTA from "@site/components/CTA.vue";
import SipLumpsumHero from "@site/calculators/components/SipLumpsumHero.vue";
import SipLumpsumCalculatorForm from "@site/calculators/components/SipLumpsumCalculatorForm.vue";
import SipLumpsumSummaryCards from "@site/calculators/components/SipLumpsumSummaryCards.vue";
import SipLumpsumGrowthChart from "@site/calculators/components/SipLumpsumGrowthChart.vue";
import SipLumpsumProjectionTable from "@site/calculators/components/SipLumpsumProjectionTable.vue";
import InvestmentInsights from "@site/components/InvestmentInsights.vue";
import SipLumpsumFAQ from "@site/calculators/components/SipLumpsumFAQ.vue";

function calculateSipLumpsum(
	initialInvestment,
	sipAmount,
	duration,
	annualReturn,
	isInflationAdjusted = false,
	inflationRate = 5
) {
	const pv = Number(initialInvestment) || 0;
	const pmt = Number(sipAmount) || 0;
	const years = Number(duration) || 0;
	const r = (Number(annualReturn) || 0) / 100;
	const n = years * 12;
	const i = r > 0 ? Math.pow(1 + r, 1 / 12) - 1 : 0;
	const totalInvested = pv + pmt * n;

	// Nominal Future Value
	const fvLump = pv * Math.pow(1 + r, years);
	let fvSip = 0;
	if (i === 0) {
		fvSip = pmt * n;
	} else {
		fvSip = pmt * ((Math.pow(1 + i, n) - 1) / i);
	}
	const nominalFutureValue = fvLump + fvSip;

	// Fisher Real Rate of Return for Inflation Adjustment
	const infRate = (Number(inflationRate) || 0) / 100;
	const rReal = (1 + r) / (1 + infRate) - 1;
	const iReal = Math.pow(1 + rReal, 1 / 12) - 1;
	let inflationAdjustedValue = nominalFutureValue;
	if (years > 0) {
		const fvLumpReal = pv * Math.pow(1 + rReal, years);
		let fvSipReal = 0;
		if (iReal === 0) {
			fvSipReal = pmt * n;
		} else {
			fvSipReal = pmt * ((Math.pow(1 + iReal, n) - 1) / iReal);
		}
		inflationAdjustedValue = fvLumpReal + fvSipReal;
	}

	// Gains do NOT change as per inflation
	const wealthGained = Math.max(0, nominalFutureValue - totalInvested);
	const absoluteReturn = totalInvested > 0 ? (wealthGained / totalInvested) * 100 : 0;
	return {
		totalInvested: Math.round(totalInvested),
		futureValue: Math.round(nominalFutureValue),
		nominalFutureValue: Math.round(nominalFutureValue),
		inflationAdjustedValue: Math.round(inflationAdjustedValue),
		wealthGained: Math.round(wealthGained),
		absoluteReturn,
	};
}

// Gains and graph do not change as per inflation
function calculateYearlyData(initialInvestment, sipAmount, duration, annualReturn) {
	const pv = Number(initialInvestment) || 0;
	const pmt = Number(sipAmount) || 0;
	const years = Number(duration) || 0;
	const r = (Number(annualReturn) || 0) / 100;
	const i = r > 0 ? Math.pow(1 + r, 1 / 12) - 1 : 0;
	return Array.from(
		{
			length: years,
		},
		(_, idx) => {
			const year = idx + 1;
			const n = year * 12;
			const invested = pv + pmt * n;
			const fvLump = pv * Math.pow(1 + r, year);
			let fvSip = 0;
			if (i === 0) {
				fvSip = pmt * n;
			} else {
				fvSip = pmt * ((Math.pow(1 + i, n) - 1) / i);
			}
			const fv = fvLump + fvSip;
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
	initialInvestment: 100000,
	sipAmount: 25000,
	duration: 15,
	annualReturn: 12,
};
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
});
const SipLumpsumCalculator = defineComponent({
	name: "SipLumpsumCalculator",
	inheritAttrs: false,
	setup() {
		const inputs = shallowRef(DEFAULT_INPUTS);
		const setInputs = updater(inputs);
		const isInflationAdjusted = shallowRef(false);
		const setIsInflationAdjusted = updater(isInflationAdjusted);
		const inflationRate = shallowRef(5);
		const setInflationRate = updater(inflationRate);
		onDependencies(
			() => {
				window.scrollTo(0, 0);
			},
			() => []
		);
		const results = computed(() =>
			calculateSipLumpsum(
				inputs.value.initialInvestment,
				inputs.value.sipAmount,
				inputs.value.duration,
				inputs.value.annualReturn,
				isInflationAdjusted.value,
				inflationRate.value
			)
		);
		const yearlyData = computed(() =>
			calculateYearlyData(
				inputs.value.initialInvestment,
				inputs.value.sipAmount,
				inputs.value.duration,
				inputs.value.annualReturn
			)
		);
		return () => {
			return (
				<div class="min-h-screen bg-[#f7f9fc]">
					<SEO
						{...PAGE_SEO.sipLumpsumCalculator}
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
								name: "SIP + Lumpsum Calculator",
								url: "/calculators/sip-lumpsum",
							},
						]}
					/>
					<Navbar />

					<main>
						<SipLumpsumHero />

						<SipLumpsumCalculatorForm inputs={inputs.value} setInputs={setInputs} />

						<SipLumpsumSummaryCards
							results={results.value}
							isInflationAdjusted={isInflationAdjusted.value}
							setIsInflationAdjusted={setIsInflationAdjusted}
							inflationRate={inflationRate.value}
							setInflationRate={setInflationRate}
						/>

						<SipLumpsumGrowthChart yearlyData={yearlyData.value} />

						<SipLumpsumProjectionTable yearlyData={yearlyData.value} />

						<div class="pt-6">
							<InvestmentInsights
								inputs={inputs.value}
								results={results.value}
								yearlyData={yearlyData.value}
							/>
						</div>

						<SipLumpsumFAQ />

						<Disclaimer />

						<CTA />
					</main>

					<Footer />
				</div>
			);
		};
	},
});
export default SipLumpsumCalculator;
</script>
