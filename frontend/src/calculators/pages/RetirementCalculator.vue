<script lang="jsx">
import { shallowRef, computed, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import Navbar from "@site/components/Navbar.vue";
import Footer from "@site/components/Footer.vue";
import SEO from "@site/components/seo/SEO.vue";
import { PAGE_SEO } from "@site/components/seo/seoConfig.js";
import RetirementHero from "@site/calculators/components/RetirementHero.vue";
import RetirementCalculatorForm from "@site/calculators/components/RetirementCalculatorForm.vue";
import RetirementOutput from "@site/calculators/components/RetirementOutput.vue";
import RetirementFAQ from "@site/calculators/components/RetirementFAQ.vue";
import CTA from "@site/components/CTA.vue";

// ─── Retirement Calculation ──────────────────────────────────────────────────
function calculateRetirement(age, retirementAge, monthlySpend, lifestyle, investmentPreference) {
	const currentAge = Number(age) || 25;
	const retAge = Math.max(currentAge + 1, Number(retirementAge) || 60);
	const spend = Number(monthlySpend) || 25000;
	const lifeExpectancy = 85;
	const yearsToRetirement = Math.max(1, retAge - currentAge);
	const yearsInRetirement = Math.max(1, lifeExpectancy - retAge);

	// Assumptions
	const inflation = 0.06; // 6% inflation
	const postRetirementReturn = 0.07; // 7% safe return post-retirement

	// Lifestyle multipliers
	let lifestyleMultiplier = 1.0;
	if (lifestyle === "luxury") {
		lifestyleMultiplier = 1.4;
	} else if (lifestyle === "simple") {
		lifestyleMultiplier = 0.7;
	} else {
		// comfortable
		lifestyleMultiplier = 1.0;
	}

	// Monthly expenses at retirement age adjusted for inflation
	const expensesAtRetirement =
		spend * Math.pow(1 + inflation, yearsToRetirement) * lifestyleMultiplier;

	// Real rate of return post-retirement (annual compounding effective monthly rate)
	const realReturnPostRetirement = (1 + postRetirementReturn) / (1 + inflation) - 1;
	const r_monthly =
		realReturnPostRetirement > 0 ? Math.pow(1 + realReturnPostRetirement, 1 / 12) - 1 : 0;
	const monthsInRetirement = yearsInRetirement * 12;
	let requiredCorpus = 0;
	if (r_monthly === 0) {
		requiredCorpus = expensesAtRetirement * monthsInRetirement;
	} else {
		// PV of growing annuity in advance
		requiredCorpus =
			expensesAtRetirement *
			((1 - Math.pow(1 + r_monthly, -monthsInRetirement)) / r_monthly) *
			(1 + r_monthly);
	}

	// Pre-retirement savings return rate:
	// safe: 7% | growth: 12% | both: 10%
	let preRetirementReturn = 0.1;
	if (investmentPreference === "safe") {
		preRetirementReturn = 0.07;
	} else if (investmentPreference === "growth") {
		preRetirementReturn = 0.12;
	} else if (investmentPreference === "both") {
		preRetirementReturn = 0.1;
	}

	// Monthly compounding rate for pre-retirement SIP
	const r_pre_monthly = Math.pow(1 + preRetirementReturn, 1 / 12) - 1;
	const monthsToSave = yearsToRetirement * 12;

	// Calculate monthly savings needed (PMT)
	let monthlySavingsNeeded = 0;
	if (r_pre_monthly === 0) {
		monthlySavingsNeeded = requiredCorpus / monthsToSave;
	} else {
		monthlySavingsNeeded =
			requiredCorpus /
			(((Math.pow(1 + r_pre_monthly, monthsToSave) - 1) / r_pre_monthly) *
				(1 + r_pre_monthly));
	}
	return {
		requiredCorpus: Math.round(requiredCorpus),
		monthlySavingsNeeded: Math.round(monthlySavingsNeeded),
		retirementAge: retAge,
		yearsToRetirement,
		yearsInRetirement,
	};
}
const DEFAULT_INPUTS = {
	age: 25,
	retirementAge: 60,
	monthlySpend: 25000,
	lifestyle: "comfortable",
	investmentPreference: "both",
};

// ─── Disclaimer ────────────────────────────────────────────────────────────────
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
}); // ─── Main Page ──────────────────────────────────────────────────────────────────
const RetirementCalculator = defineComponent({
	name: "RetirementCalculator",
	inheritAttrs: false,
	setup() {
		const inputs = shallowRef(DEFAULT_INPUTS);
		const setInputs = updater(inputs);
		const results = computed(() =>
			calculateRetirement(
				inputs.value.age,
				inputs.value.retirementAge,
				inputs.value.monthlySpend,
				inputs.value.lifestyle,
				inputs.value.investmentPreference
			)
		);
		return () => {
			return (
				<div class="min-h-screen bg-[#f7f9fc]">
					<SEO
						{...PAGE_SEO.retirementCalculator}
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
								name: "Retirement Calculator",
								url: "/calculators/retirement",
							},
						]}
					/>
					<Navbar />

					<main class="pt-10">
						{/* Hero */}
						<RetirementHero />

						{/* Calculator Form */}
						<RetirementCalculatorForm inputs={inputs.value} setInputs={setInputs} />

						{/* Output Area */}
						<RetirementOutput results={results.value} />

						{/* Disclaimer */}
						<Disclaimer />

						{/* FAQ */}
						<RetirementFAQ />

						{/* CTA */}
						<CTA />
					</main>

					<Footer />
				</div>
			);
		};
	},
});
export default RetirementCalculator;
</script>
