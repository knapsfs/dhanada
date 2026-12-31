<script lang="jsx">
import { shallowRef, computed, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import Navbar from "@site/components/Navbar.vue";
import Footer from "@site/components/Footer.vue";
import SEO from "@site/components/seo/SEO.vue";
import { PAGE_SEO } from "@site/components/seo/seoConfig.js";
import SwpHero from "@site/calculators/components/SwpHero.vue";
import SwpCalculatorForm from "@site/calculators/components/SwpCalculatorForm.vue";
import SwpSummaryCards from "@site/calculators/components/SwpSummaryCards.vue";
import SwpGrowthChart from "@site/calculators/components/SwpGrowthChart.vue";
import SwpProjectionTable from "@site/calculators/components/SwpProjectionTable.vue";
import SwpFAQ from "@site/calculators/components/SwpFAQ.vue";

// SWP Calculation
// Uses effective monthly rate: (1 + annual_rate)^(1/12) - 1
function getEffectiveMonthlyRate(annualReturn) {
  return annualReturn > 0 ? Math.pow(1 + annualReturn / 100, 1 / 12) - 1 : 0;
}
function simulateSWP(totalInvestment, withdrawalPerMonth, annualReturn, duration) {
  const inv = Math.max(0, Number(totalInvestment) || 0);
  const w = Math.max(0, Number(withdrawalPerMonth) || 0);
  const ret = Math.max(0, Number(annualReturn) || 0);
  const dur = Math.max(0, Number(duration) || 0);
  if (dur <= 0 || inv <= 0) {
    return {
      results: {
        totalInvestment: Math.round(inv),
        totalWithdrawal: 0,
        finalValue: Math.round(inv)
      },
      yearlyData: []
    };
  }
  const r = getEffectiveMonthlyRate(ret);
  const totalMonths = Math.round(dur * 12);
  let balance = inv;
  let totalWithdrawn = 0;
  const yearlyData = [];
  let yearOpeningBalance = balance;
  let currentYearWithdrawals = 0;
  let currentYearInterest = 0;
  for (let m = 1; m <= totalMonths; m++) {
    if ((m - 1) % 12 === 0) {
      yearOpeningBalance = balance;
      currentYearWithdrawals = 0;
      currentYearInterest = 0;
    }
    const interest = balance > 0 && r > 0 ? balance * r : 0;
    currentYearInterest += interest;
    balance += interest;

    // If balance is exhausted, no further withdrawals can occur
    const actualWithdrawal = balance > 0 ? Math.min(balance, w) : 0;
    balance -= actualWithdrawal;
    currentYearWithdrawals += actualWithdrawal;
    totalWithdrawn += actualWithdrawal;
    if (balance < 0.000001) {
      balance = 0;
    }
    if (m % 12 === 0 || m === totalMonths && m % 12 !== 0) {
      const year = m % 12 === 0 ? m / 12 : Number((m / 12).toFixed(1));
      yearlyData.push({
        year,
        openingBalance: Math.round(yearOpeningBalance),
        totalWithdrawals: Math.round(currentYearWithdrawals),
        cumulativeWithdrawals: Math.round(totalWithdrawn),
        interestEarned: Math.round(currentYearInterest),
        closingBalance: Math.round(balance)
      });
    }
  }
  return {
    results: {
      totalInvestment: Math.round(inv),
      totalWithdrawal: Math.round(totalWithdrawn),
      finalValue: Math.round(balance)
    },
    yearlyData
  };
}
const DEFAULT_INPUTS = {
  totalInvestment: 500000,
  withdrawalPerMonth: 10000,
  annualReturn: 8,
  duration: 5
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
            <p class="text-sm text-gray-600 font-normal leading-relaxed">The calculations provided are illustrative in nature and based on mathematical compounding and your inputs. Actual investment returns are subject to market risks and will depend on fund performance, asset allocation, and market conditions. Please consult a qualified financial advisor before making investment decisions.</p>
          </div>
        </div>
      </div>
    </section>;
    };
  }
}); // Main Page
const SwpCalculator = defineComponent({
  name: "SwpCalculator",
  inheritAttrs: false,
  setup() {
    const inputs = shallowRef(DEFAULT_INPUTS);
    const setInputs = updater(inputs);
    const numInvestment = computed(() => inputs.value.totalInvestment === '' ? 0 : Number(inputs.value.totalInvestment));
    const numWithdrawal = computed(() => inputs.value.withdrawalPerMonth === '' ? 0 : Number(inputs.value.withdrawalPerMonth));
    const numReturn = computed(() => inputs.value.annualReturn === '' ? 0 : Number(inputs.value.annualReturn));
    const numDuration = computed(() => inputs.value.duration === '' ? 0 : Number(inputs.value.duration));
    const derived5 = computed(() => simulateSWP(numInvestment.value, numWithdrawal.value, numReturn.value, numDuration.value));
    const results = computed(() => derived5.value.results);
    const yearlyData = computed(() => derived5.value.yearlyData);
    return () => {
      return <div class="min-h-screen bg-[#f7f9fc]">
      <SEO {...PAGE_SEO.swpCalculator} breadcrumbs={[{
          name: "Home",
          url: "/"
        }, {
          name: "Calculators",
          url: "/calculators/sip"
        }, {
          name: "SWP Calculator",
          url: "/calculators/swp"
        }]} />
      <Navbar />

      <main class="pt-2">
        {/* Hero */}
        <SwpHero />

        {/* Calculator Form */}
        <SwpCalculatorForm inputs={inputs.value} setInputs={setInputs} />

        {/* Summary Cards */}
        <SwpSummaryCards results={results.value} />

        {/* Growth Chart */}
        <SwpGrowthChart yearlyData={yearlyData.value} results={results.value} />

        {/* Projection Table - full width */}
        <SwpProjectionTable yearlyData={yearlyData.value} />

        {/* Disclaimer */}
        <Disclaimer />

        {/* FAQ */}
        <SwpFAQ />
      </main>

      <Footer />
    </div>;
    };
  }
});
export default SwpCalculator;
</script>
