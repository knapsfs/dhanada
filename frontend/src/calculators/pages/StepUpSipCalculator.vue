<script lang="jsx">
import { shallowRef, computed, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import Navbar from "@site/components/Navbar.vue";
import Footer from "@site/components/Footer.vue";
import SEO from "@site/components/seo/SEO.vue";
import { PAGE_SEO } from "@site/components/seo/seoConfig.js";
import StepUpSipHero from "@site/calculators/components/StepUpSipHero.vue";
import StepUpSipCalculatorForm from "@site/calculators/components/StepUpSipCalculatorForm.vue";
import StepUpSipSummaryCards from "@site/calculators/components/StepUpSipSummaryCards.vue";
import StepUpSipGrowthChart from "@site/calculators/components/StepUpSipGrowthChart.vue";
import StepUpSipProjectionTable from "@site/calculators/components/StepUpSipProjectionTable.vue";
import StepUpSipFAQ from "@site/calculators/components/StepUpSipFAQ.vue";

// Step Up SIP Calculation
function calculateStepUpSip(monthlyInvestment, stepUp, stepUpType = 'percentage', annualReturn, duration, isInflationAdjusted = false, inflationRate = 5) {
  const nomRate = (Number(annualReturn) || 0) / 100;
  const i = nomRate > 0 ? Math.pow(1 + nomRate, 1 / 12) - 1 : 0;
  const infRate = Number(inflationRate) / 100;
  let totalInvested = 0;
  let nominalFutureValue = 0;
  for (let y = 1; y <= duration; y++) {
    // Calculate monthly investment for year y
    let py = monthlyInvestment;
    if (stepUpType === 'amount') {
      py = monthlyInvestment + (y - 1) * stepUp;
    } else {
      py = monthlyInvestment * Math.pow(1 + Math.min(stepUp, 100) / 100, y - 1);
    }
    totalInvested += py * 12;

    // Future value of year y's contributions compounded to duration
    const months_left = 12 * (duration - y);
    let fvy = 0;
    if (i === 0) {
      fvy = py * 12;
    } else {
      fvy = py * ((Math.pow(1 + i, 12) - 1) / i) * Math.pow(1 + i, months_left);
    }
    nominalFutureValue += fvy;
  }

  // Real Rate of Return for Step-Up SIP (Fisher equation):
  // Real return = (1 + r_nominal) / (1 + r_inflation) - 1
  const rReal = (1 + nomRate) / (1 + infRate) - 1;
  let inflationAdjustedValue = 0;
  if (duration > 0) {
    if (rReal === 0) {
      inflationAdjustedValue = totalInvested;
    } else {
      const iReal = Math.pow(1 + rReal, 1 / 12) - 1;
      for (let y = 1; y <= duration; y++) {
        let py = monthlyInvestment;
        if (stepUpType === 'amount') {
          py = monthlyInvestment + (y - 1) * stepUp;
        } else {
          py = monthlyInvestment * Math.pow(1 + Math.min(stepUp, 100) / 100, y - 1);
        }
        const months_left = 12 * (duration - y);
        const fvy = py * ((Math.pow(1 + iReal, 12) - 1) / iReal) * Math.pow(1 + iReal, months_left);
        inflationAdjustedValue += fvy;
      }
    }
  }

  // Gains should NOT change as per inflation
  const wealthGained = Math.max(0, nominalFutureValue - totalInvested);
  return {
    totalInvested: Math.round(totalInvested),
    wealthGained: Math.round(wealthGained),
    futureValue: Math.round(nominalFutureValue),
    nominalFutureValue: Math.round(nominalFutureValue),
    inflationAdjustedValue: Math.round(inflationAdjustedValue)
  };
}
function calculateYearlyData(monthlyInvestment, stepUp, stepUpType = 'percentage', annualReturn, duration) {
  const nomRate = (Number(annualReturn) || 0) / 100;
  const i = nomRate > 0 ? Math.pow(1 + nomRate, 1 / 12) - 1 : 0;
  const yearlyData = [];
  let cumulativeInvested = 0;
  for (let k = 1; k <= duration; k++) {
    // Current year monthly SIP
    let currentYearSip = monthlyInvestment;
    if (stepUpType === 'amount') {
      currentYearSip = monthlyInvestment + (k - 1) * stepUp;
    } else {
      currentYearSip = monthlyInvestment * Math.pow(1 + Math.min(stepUp, 100) / 100, k - 1);
    }
    const currentYearTotal = currentYearSip * 12;
    cumulativeInvested += currentYearTotal;

    // Calculate FV up to year k
    let fv_k = 0;
    for (let y = 1; y <= k; y++) {
      let py = monthlyInvestment;
      if (stepUpType === 'amount') {
        py = monthlyInvestment + (y - 1) * stepUp;
      } else {
        py = monthlyInvestment * Math.pow(1 + Math.min(stepUp, 100) / 100, y - 1);
      }
      const months_left = 12 * (k - y);
      let fvy = 0;
      if (i === 0) {
        fvy = py * 12;
      } else {
        fvy = py * ((Math.pow(1 + i, 12) - 1) / i) * Math.pow(1 + i, months_left);
      }
      fv_k += fvy;
    }

    // Gains and graph do not change as per inflation
    const gain = Math.max(0, fv_k - cumulativeInvested);
    const returnPct = cumulativeInvested > 0 ? gain / cumulativeInvested * 100 : 0;
    yearlyData.push({
      year: k,
      monthlySip: Math.round(currentYearSip),
      monthlyInvestment: Math.round(currentYearSip),
      invested: Math.round(cumulativeInvested),
      value: Math.round(fv_k),
      gain: Math.round(gain),
      returnPct
    });
  }
  return yearlyData;
}
const DEFAULT_INPUTS = {
  monthlyInvestment: 25000,
  stepUp: 10,
  stepUpPct: 10,
  stepUpAmt: 2000,
  stepUpType: 'percentage',
  annualReturn: 12,
  duration: 10
};

// Disclaimer
const Disclaimer = defineComponent({
  name: "Disclaimer",
  inheritAttrs: false,
  setup() {
    return () => {
      return <section class="bg-[#f7f9fc] pb-8">
      <div class="max-w-7xl mx-auto px-6 lg:px-8">
        <div class="bg-gray-50 border border-gray-200 rounded-2xl p-5 flex gap-3">
          <div>
            <p class="text-md font-bold text-gray-900 mb-1.5 uppercase">Disclaimer</p>
            <p class="text-sm text-gray-600 font-normal leading-relaxed">
              The calculations provided are illustrative in nature and based on mathematical compounding and your inputs. Actual investment returns are subject to market risks and will depend on fund performance, asset allocation, and market conditions. Please consult a qualified financial advisor before making investment decisions.
            </p>
          </div>
        </div>
      </div>
    </section>;
    };
  }
}); // Main Page
const StepUpSipCalculator = defineComponent({
  name: "StepUpSipCalculator",
  inheritAttrs: false,
  setup() {
    const inputs = shallowRef(DEFAULT_INPUTS);
    const setInputs = updater(inputs);
    const isInflationAdjusted = shallowRef(false);
    const setIsInflationAdjusted = updater(isInflationAdjusted);
    const inflationRate = shallowRef(5);
    const setInflationRate = updater(inflationRate);
    const numInvestment = computed(() => inputs.value.monthlyInvestment === '' ? 0 : Number(inputs.value.monthlyInvestment));
    const isPct = computed(() => inputs.value.stepUpType !== 'amount');
    const numStepUp = computed(() => isPct.value ? inputs.value.stepUpPct === '' ? 0 : Number(inputs.value.stepUpPct ?? inputs.value.stepUp ?? 10) : inputs.value.stepUpAmt === '' ? 0 : Number(inputs.value.stepUpAmt ?? inputs.value.stepUp ?? 2000));
    const numReturn = computed(() => inputs.value.annualReturn === '' ? 0 : Number(inputs.value.annualReturn));
    const numDuration = computed(() => inputs.value.duration === '' ? 0 : Number(inputs.value.duration));
    const numInflation = computed(() => inflationRate.value === '' ? 0 : Number(inflationRate.value));
    const results = computed(() => calculateStepUpSip(numInvestment.value, numStepUp.value, inputs.value.stepUpType, numReturn.value, numDuration.value, isInflationAdjusted.value, numInflation.value));
    const yearlyData = computed(() => calculateYearlyData(numInvestment.value, numStepUp.value, inputs.value.stepUpType, numReturn.value, numDuration.value));
    return () => {
      return <div class="min-h-screen bg-[#f7f9fc]">
      <SEO {...PAGE_SEO.stepUpSipCalculator} breadcrumbs={[{
          name: "Home",
          url: "/"
        }, {
          name: "Calculators",
          url: "/calculators/sip"
        }, {
          name: "Step-Up SIP Calculator",
          url: "/calculators/step-up-sip"
        }]} />
      <Navbar />

      <main class="pt-2">
        {/* Hero */}
        <StepUpSipHero />

        {/* Calculator Form */}
        <StepUpSipCalculatorForm inputs={inputs.value} setInputs={setInputs} />

        {/* Summary Cards with Inflation Control in Estimated Value card */}
        <StepUpSipSummaryCards results={results.value} isInflationAdjusted={isInflationAdjusted.value} setIsInflationAdjusted={setIsInflationAdjusted} inflationRate={inflationRate.value} setInflationRate={setInflationRate} />

        {/* Growth Chart */}
        <StepUpSipGrowthChart yearlyData={yearlyData.value} results={results.value} />

        {/* Projection Table */}
        <StepUpSipProjectionTable yearlyData={yearlyData.value} />

        {/* Disclaimer */}
        <Disclaimer />

        {/* FAQ */}
        <StepUpSipFAQ />
      </main>

      <Footer />
    </div>;
    };
  }
});
export default StepUpSipCalculator;
</script>
