<script lang="jsx">
import { shallowRef, computed, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import Navbar from "@site/components/Navbar.vue";
import Footer from "@site/components/Footer.vue";
import SEO from "@site/components/seo/SEO.vue";
import { PAGE_SEO } from "@site/components/seo/seoConfig.js";
import FutureValueHero from "@site/calculators/components/FutureValueHero.vue";
import FutureValueCalculatorForm from "@site/calculators/components/FutureValueCalculatorForm.vue";
import FutureValueSummaryCards from "@site/calculators/components/FutureValueSummaryCards.vue";
import FutureValueGrowthChart from "@site/calculators/components/FutureValueGrowthChart.vue";
import FutureValueProjectionTable from "@site/calculators/components/FutureValueProjectionTable.vue";
import InvestmentInsights from "@site/components/InvestmentInsights.vue";
import FutureValueFAQ from "@site/calculators/components/FutureValueFAQ.vue";

import { calculateRequiredInvestment, calculateRequiredLumpsum, generateChartData } from "@site/calculators/components/FutureValueCalculator/calculatorUtils.js";
const DEFAULT_INPUTS = {
  goal: 'Retirement',
  targetFutureValue: 10000000,
  annualReturn: 12,
  years: 15
};

// Disclaimer matching other calculators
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
});
const FutureValueCalculatorPage = defineComponent({
  name: "FutureValueCalculatorPage",
  inheritAttrs: false,
  setup() {
    const inputs = shallowRef(DEFAULT_INPUTS);
    const setInputs = updater(inputs);
    const frequency = 'monthly';
    const paymentTiming = 'end';
    onDependencies(() => {
      window.scrollTo(0, 0);
      document.title = "Goal Based Calculator | KNAPS Wealth";
    }, () => []);
    const resetDefaults = () => {
      setInputs(DEFAULT_INPUTS);
    };
    const numTarget = computed(() => inputs.value.targetFutureValue === '' ? 0 : Number(inputs.value.targetFutureValue));
    const numAnnual = computed(() => inputs.value.annualReturn === '' ? 0 : Number(inputs.value.annualReturn));
    const numYears = computed(() => inputs.value.years === '' ? 0 : Number(inputs.value.years));
    const results = computed(() => {
      return calculateRequiredInvestment({
        targetFv: numTarget.value,
        pv: 0,
        annualRate: numAnnual.value,
        years: numYears.value,
        frequency,
        timing: paymentTiming,
        isInflationAdjusted: false,
        inflationRate: 0
      });
    });
    const requiredLumpsum = computed(() => {
      return calculateRequiredLumpsum({
        targetFv: numTarget.value,
        annualRate: numAnnual.value,
        years: numYears.value
      });
    });
    const chartData = computed(() => {
      return generateChartData({
        calcMode: 'pmt',
        targetFv: numTarget.value,
        pv: 0,
        pmt: 0,
        annualRate: numAnnual.value,
        years: numYears.value,
        frequency,
        timing: paymentTiming,
        isInflationAdjusted: false,
        inflationRate: 0
      });
    });
    const yearlyData = computed(() => {
      const labels = chartData.value.labels || [];
      return labels.slice(1).map((lbl, idx) => {
        const year = idx + 1;
        const invested = chartData.value.investedData ? chartData.value.investedData[idx + 1] : 0;
        const value = chartData.value.growthData ? chartData.value.growthData[idx + 1] : 0;
        const gain = Math.max(0, value - invested);
        const returnPct = invested > 0 ? gain / invested * 100 : 0;
        return {
          year,
          invested: Math.round(invested),
          value: Math.round(value),
          gain: Math.round(gain),
          returnPct
        };
      });
    });
    const insightsInputs = computed(() => ({
      sipAmount: results.value.requiredPmt || 0,
      annualReturn: numAnnual.value,
      duration: numYears.value
    }));
    const insightsResults = computed(() => ({
      totalInvested: results.value.totalInvested || 0,
      wealthGained: results.value.potentialGrowth || 0,
      futureValue: results.value.futureValue || 0,
      absoluteReturn: results.value.totalInvested > 0 ? (results.value.potentialGrowth || 0) / results.value.totalInvested * 100 : 0
    }));
    return () => {
      return <div class="min-h-screen bg-[#f7f9fc]">
      <SEO {...PAGE_SEO.futureValueCalculator} breadcrumbs={[{
          name: "Home",
          url: "/"
        }, {
          name: "Calculators",
          url: "/calculators/sip"
        }, {
          name: "Future Value & Goal Calculator",
          url: "/calculators/future-value"
        }]} />
      <Navbar />

      <main class="pt-2">
        {/* Hero */}
        <FutureValueHero />

        {/* Calculator Form with Goal Selection */}
        <FutureValueCalculatorForm inputs={inputs.value} setInputs={setInputs} resetDefaults={resetDefaults} />

        {/* Two-Card Output: Monthly Investment Needed OR Lump Sum Investment Needed */}
        <FutureValueSummaryCards results={results.value} requiredLumpsum={requiredLumpsum.value} targetFutureValue={numTarget.value} selectedGoal={inputs.value.goal} years={numYears.value} annualReturn={numAnnual.value} />

        {/* Growth Chart */}
        <FutureValueGrowthChart chartData={chartData.value} />

        {/* Projection Table */}
        <FutureValueProjectionTable yearlyData={yearlyData.value} />

        {/* Insights */}
        <div class="pt-6">
          <InvestmentInsights inputs={insightsInputs.value} results={insightsResults.value} yearlyData={yearlyData.value} />
        </div>

        {/* Disclaimer */}
        <Disclaimer />

        {/* FAQ */}
        <FutureValueFAQ />
      </main>

      <Footer />
    </div>;
    };
  }
});
export default FutureValueCalculatorPage;
</script>
