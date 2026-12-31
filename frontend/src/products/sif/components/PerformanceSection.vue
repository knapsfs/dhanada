<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import { motion } from "@site/shared/motion.js";
import { useInView } from "@site/shared/viewport.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faChartLine } from "@fortawesome/free-solid-svg-icons";
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend } from "chart.js";
import { Line } from "@site/shared/charts.js";
import PlanSelector from "@site/products/sif/components/PlanSelector.vue";
import { cleanNavHistory, getAvailableGraphPeriods, getTargetDateForPeriod } from "@site/utils/performance.js";
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend);
const PerformanceSection = defineComponent({
  name: "PerformanceSection",
  inheritAttrs: false,
  props: ["fund", "planSelectorProps"],
  setup(props) {
    const fund = computed(() => props.fund);
    const planSelectorProps = computed(() => props.planSelectorProps);
    const activePeriod = shallowRef('');
    const setActivePeriod = updater(activePeriod);
    const {
      ref,
      inView
    } = useInView({
      triggerOnce: true
    });
    const cleanHistory = computed(() => {
      const rawList = Array.isArray(fund.value?.historicalNav) ? fund.value.historicalNav : Array.isArray(fund.value?.historical_nav) ? fund.value.historical_nav : [];
      return cleanNavHistory(rawList);
    });
    const availablePeriods = computed(() => {
      return getAvailableGraphPeriods(cleanHistory.value, fund.value?.performanceData);
    });
    onDependencies(() => {
      if (availablePeriods.value.length > 0) {
        if (!activePeriod.value || !availablePeriods.value.includes(activePeriod.value)) {
          // Select the longest sensible/default period currently available
          setActivePeriod(availablePeriods.value[availablePeriods.value.length - 1]);
        }
      } else {
        setActivePeriod('');
      }
    }, () => [availablePeriods.value, activePeriod.value]);
    const activeReturnInfo = computed(() => {
      if (!activePeriod.value || !fund.value?.performanceData) {
        return {
          periodLabel: activePeriod.value ? `${activePeriod.value} Return` : 'Return',
          formatted: 'N/A',
          isPositive: true,
          hasValue: false
        };
      }
      const perf = fund.value.performanceData;
      let rawVal = null;
      let periodLabel = `${activePeriod.value} Return`;
      switch (activePeriod.value) {
        case '1W':
          rawVal = perf['1_week'];
          periodLabel = '1W Return';
          break;
        case '1M':
          rawVal = perf['1_month'];
          periodLabel = '1M Return';
          break;
        case '3M':
          rawVal = perf['3_months'] ?? perf['3_month'];
          periodLabel = '3M Return';
          break;
        case '6M':
          rawVal = perf['6_months'] ?? perf['6_month'];
          periodLabel = '6M Return';
          break;
        case '1Y':
          rawVal = perf['1_year'];
          periodLabel = '1Y Return';
          break;
        case '3Y':
          rawVal = perf['3_years'] ?? perf['3_year'];
          periodLabel = '3Y Return';
          break;
        case '5Y':
          rawVal = perf['5_years'] ?? perf['5_year'];
          periodLabel = '5Y Return';
          break;
        case 'Since Inception':
        case 'Since Launch':
          rawVal = perf['since_inception'] ?? perf['since_launch'];
          if ((rawVal == null || rawVal === 'N/A' || isNaN(Number(rawVal))) && cleanHistory.value && cleanHistory.value.length >= 2) {
            const firstNav = cleanHistory.value[0].nav;
            const latestNav = cleanHistory.value[cleanHistory.value.length - 1].nav;
            if (firstNav > 0 && latestNav > 0) {
              rawVal = (latestNav - firstNav) / firstNav * 100;
            }
          }
          periodLabel = 'Since Inception';
          break;
        default:
          rawVal = null;
      }

      // Match exact format with performance table if available
      if (Array.isArray(fund.value?.performanceTable)) {
        const tablePeriodMap = {
          '1W': '1 Week',
          '1M': '1 Month',
          '3M': '3 Months',
          '6M': '6 Months',
          '1Y': '1 Year',
          '3Y': '3 Years',
          '5Y': '5 Years',
          'Since Inception': 'Since Inception',
          'Since Launch': 'Since Inception'
        };
        const targetTableLabel = tablePeriodMap[activePeriod.value];
        const tableRow = fund.value.performanceTable.find(r => r.period === targetTableLabel);
        if (tableRow && tableRow.fund && tableRow.fund !== 'N/A') {
          const parsedNum = parseFloat(String(tableRow.fund).replace('%', ''));
          if (!isNaN(parsedNum)) {
            rawVal = parsedNum;
          }
        }
      }
      if (rawVal == null || rawVal === 'N/A' || isNaN(Number(rawVal))) {
        return {
          periodLabel,
          formatted: 'N/A',
          isPositive: true,
          hasValue: false
        };
      }
      const num = Number(rawVal);
      const formatted = `${num > 0 ? '+' : ''}${num.toFixed(2)}%`;
      return {
        periodLabel,
        formatted,
        isPositive: num >= 0,
        hasValue: true
      };
    });
    const currentChartPoints = computed(() => {
      if (!cleanHistory.value || cleanHistory.value.length === 0 || !activePeriod.value) {
        return [];
      }
      const maxDate = cleanHistory.value[cleanHistory.value.length - 1].date;
      const cutoffDate = activePeriod.value === 'Since Inception' || activePeriod.value === 'Since Launch' ? cleanHistory.value[0].date : getTargetDateForPeriod(activePeriod.value, maxDate) || cleanHistory.value[0].date;
      return cleanHistory.value.filter(p => p.date >= cutoffDate);
    });
    const hasChartData = computed(() => currentChartPoints.value && currentChartPoints.value.length > 0);
    const chartData = computed(() => {
      if (!hasChartData.value) return null;
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const labels = currentChartPoints.value.map(p => {
        const day = p.date.getUTCDate();
        const m = months[p.date.getUTCMonth()];
        const y = p.date.getUTCFullYear();
        if (activePeriod.value === '1W' || activePeriod.value === '1M') {
          return `${day} ${m}`;
        }
        return `${day} ${m} ${y}`;
      });
      const navs = currentChartPoints.value.map(p => p.nav);
      return {
        labels,
        datasets: [{
          label: fund.value?.name || 'NAV',
          data: navs,
          borderColor: '#032e92',
          backgroundColor: 'rgba(3, 46, 146, 0.08)',
          borderWidth: 2.5,
          fill: true,
          tension: 0.3,
          pointRadius: activePeriod.value === '1W' ? 3 : 0,
          pointHoverRadius: 5,
          pointHoverBackgroundColor: '#032e92'
        }]
      };
    });
    return () => {
      const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false
        },
        plugins: {
          legend: {
            position: 'top',
            labels: {
              usePointStyle: true,
              pointStyle: 'circle',
              font: {
                family: 'Poppins',
                size: 12,
                weight: '600'
              },
              padding: 20,
              color: '#64748b'
            }
          },
          tooltip: {
            backgroundColor: '#fff',
            borderColor: '#e8edf7',
            borderWidth: 1,
            titleColor: '#1e293b',
            bodyColor: '#64748b',
            bodyFont: {
              family: 'Poppins',
              size: 12
            },
            titleFont: {
              family: 'Poppins',
              size: 12,
              weight: '700'
            },
            padding: 12,
            callbacks: {
              label: ctx => ` NAV: ₹${typeof ctx.raw === 'number' ? ctx.raw.toFixed(4) : ctx.raw}`
            }
          }
        },
        scales: {
          x: {
            grid: {
              display: false
            },
            ticks: {
              font: {
                family: 'Poppins',
                size: 11
              },
              color: '#94a3b8',
              maxTicksLimit: 8
            },
            border: {
              display: false
            }
          },
          y: {
            grid: {
              color: '#f1f5f9',
              drawBorder: false
            },
            ticks: {
              font: {
                family: 'Poppins',
                size: 11
              },
              color: '#94a3b8',
              callback: val => `₹${typeof val === 'number' ? val.toFixed(2) : val}`
            },
            border: {
              display: false,
              dash: [4, 4]
            }
          }
        }
      };
      return <section id="performance" class="scroll-mt-32">
      <motion.div elementRef={ref} initial={{
          opacity: 0,
          y: 24
        }} animate={inView.value ? {
          opacity: 1,
          y: 0
        } : {}} transition={{
          duration: 0.6
        }} class="bg-white rounded-3xl border border-[#e8edf7] shadow-lg shadow-blue-900/5 p-6 lg:p-8">

        {/* Section Header with Title & Top-Right Return Display */}
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 rounded-xl bg-green-50 flex items-center justify-center">
              <FontAwesomeIcon icon={faChartLine} class="text-green-600 text-sm" />
            </div>
            <h2 class="text-xl font-bold text-gray-900">Performance</h2>
          </div>

          {activeReturnInfo.value && activeReturnInfo.value.hasValue && <div class="flex items-center gap-2.5 bg-[#f7f9fc] border border-[#e8edf7] px-4 py-2 rounded-2xl self-start sm:self-auto shadow-sm">
              <span class="text-xs font-bold text-gray-600 uppercase">
                {activeReturnInfo.value.periodLabel}
              </span>
              <span class={`text-base font-bold font-mono ${activeReturnInfo.value.isPositive ? 'text-emerald-600' : 'text-red-600'}`}>
                {activeReturnInfo.value.formatted}
              </span>
            </div>}
        </div>

        {planSelectorProps.value && <PlanSelector {...planSelectorProps.value} fund={fund.value} className="mb-6 bg-gray-50" />}

        {/* Dynamic Period Tabs */}
        {availablePeriods.value.length > 0 && <div class="flex items-center gap-1.5 flex-wrap mb-6">
            {availablePeriods.value.map(p => <button key={p} onClick={() => setActivePeriod(p)} class={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all duration-200 ${activePeriod.value === p ? 'bg-[#032e92] text-white shadow-md shadow-blue-900/20' : 'bg-[#f7f9fc] text-gray-600 border border-[#e8edf7] hover:border-[#032e92]/40 hover:text-[#032e92]'}`}>
                {p}
              </button>)}
          </div>}

        {/* Chart */}
        {hasChartData.value ? <div class="h-64 md:h-80 mb-8">
            <Line data={chartData.value} options={chartOptions} />
          </div> : <div class="h-64 md:h-80 mb-8 flex items-center justify-center bg-gray-50 rounded-xl border border-gray-100">
            <p class="text-gray-600 font-medium text-sm">Time-series chart data is currently unavailable.</p>
          </div>}

        {/* Performance Table */}
        <div class="overflow-x-auto rounded-2xl border border-[#e8edf7] mb-6">
          <table class="w-full text-sm">
            <thead>
              <tr class="bg-[#f7f9fc]">
                {['Period', 'Fund Return', 'Benchmark', 'Category Avg.', 'Difference'].map(h => <th key={h} class="px-4 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wide whitespace-nowrap">{h}</th>)}
              </tr>
            </thead>
            <tbody class="divide-y divide-[#e8edf7]">
              {(fund.value?.performanceTable || []).map((row, i) => <tr key={i} class="hover:bg-[#f7f9fc] transition-colors">
                  <td class="px-4 py-3 font-semibold text-gray-900 whitespace-nowrap">{row.period}</td>
                  <td class="px-4 py-3 font-bold text-green-600 whitespace-nowrap">{row.fund}</td>
                  <td class="px-4 py-3 font-medium text-gray-600 whitespace-nowrap">{row.benchmark}</td>
                  <td class="px-4 py-3 font-medium text-gray-600 whitespace-nowrap">{row.category}</td>
                  <td class="px-4 py-3 whitespace-nowrap">
                    <span class={`px-2.5 py-1 rounded-full text-xs font-bold ${row.positive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{row.diff}</span>
                  </td>
                </tr>)}
            </tbody>
          </table>
        </div>
      </motion.div>
    </section>;
    };
  }
});
export default PerformanceSection;
</script>
