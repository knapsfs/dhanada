<script lang="jsx">
import { computed, defineComponent } from "vue";

const InvestmentBreakdown = defineComponent({
  name: "InvestmentBreakdown",
  inheritAttrs: false,
  props: ["totalInvestment", "wealthGained", "futureValue"],
  setup(props) {
    const totalInvestment = computed(() => props.totalInvestment);
    const wealthGained = computed(() => props.wealthGained);
    const futureValue = computed(() => props.futureValue);
    return () => {
      const safeTotal = Math.max(1, Number(futureValue.value) || 1);
      const investedPct = Math.round(totalInvestment.value / safeTotal * 100);
      const gainedPct = Math.max(0, 100 - investedPct);
      const wealthMultiple = totalInvestment.value > 0 ? (futureValue.value / totalInvestment.value).toFixed(2) : '0.00';
      return <div class="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 shadow-xs space-y-3">
      {/* <div className="flex items-center justify-between gap-2 flex-wrap">
        <h4 className="text-xs sm:text-sm font-bold text-gray-900">
          Investment vs. Compounding Gains Breakdown
        </h4>
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
          {wealthMultiple}x Wealth Multiplier
        </span>
       </div> */}

      {/* Segmented Visual Bar */}
      {/* <div className="w-full h-3.5 rounded-full bg-gray-100 overflow-hidden flex">
        <div
          className="h-full bg-[#032e92] transition-all duration-500"
          style={{ width: `${investedPct}%` }}
          title={`Total Investment: ${investedPct}%`}
        />
        <div
          className="h-full bg-emerald-500 transition-all duration-500"
          style={{ width: `${gainedPct}%` }}
          title={`Estimated Wealth Gained: ${gainedPct}%`}
        />
       </div> */}

      {/* Clear Distinction Legend */}
      {/* <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm bg-[#032e92] shrink-0" />
          <span className="text-gray-600 font-medium">
            Total Invested ({investedPct}%):
          </span>
          <strong className="text-gray-900 tabular-nums">
            {formatIndianCurrency(totalInvestment)}
          </strong>
        </div>
         <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm bg-emerald-500 shrink-0" />
          <span className="text-gray-600 font-medium">
            Estimated Wealth Gained ({gainedPct}%):
          </span>
          <strong className="text-emerald-700 tabular-nums">
            {formatIndianCurrency(wealthGained)}
          </strong>
        </div>
       </div> */}
    </div>;
    };
  }
});
export default InvestmentBreakdown;
</script>
