<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import { motion } from "@site/shared/motion.js";
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler } from "chart.js";
import { Line } from "@site/shared/charts.js";
import { fetchComparisonData } from "@site/api/funds.js";
import { cleanNavHistory, getAvailableGraphPeriods, getTargetDateForPeriod } from "@site/utils/performance.js";
import { getRiskLevelConfig } from "@site/utils/risk.js";
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

// Deterministic slot colors: Slot 0 (Fund 1), Slot 1 (Fund 2), Slot 2 (Fund 3)
const SLOT_COLORS = [{
  border: '#8B5CF6',
  bg: 'rgba(3, 46, 146, 0.08)',
  text: 'text-[#8B5CF6]',
  badge: 'bg-violet-50 text-[#8B5CF6] border-[#8B5CF6]'
}, {
  border: '#F97316',
  bg: 'rgba(193, 0, 0, 0.08)',
  text: 'text-[#F97316]',
  badge: 'bg-orange-50 text-[#F97316] border-[#F97316]'
}, {
  border: '#EC4899',
  bg: 'rgba(5, 150, 105, 0.08)',
  text: 'text-[#EC4899]',
  badge: 'bg-pink-50 text-[#EC4899] border-[#EC4899]'
}];
const InlineComparison = defineComponent({
  name: "InlineComparison",
  inheritAttrs: false,
  props: ["selectedFunds", "isVisible", "elementRef"],
  setup(props) {
    const selectedFunds = computed(() => props.selectedFunds === undefined ? [null, null, null] : props.selectedFunds);
    const isVisible = computed(() => props.isVisible === undefined ? false : props.isVisible);
    const elementRef = computed(() => props.elementRef);
    const detailsCache = shallowRef({});
    const setDetailsCache = updater(detailsCache);
    const loading = shallowRef(false);
    const setLoading = updater(loading);
    const activeMode = shallowRef('performance');
    const setActiveMode = updater(activeMode);
    const selectedTimeframe = shallowRef('');
    const setSelectedTimeframe = updater(selectedTimeframe);
    const activeFundSlots = computed(() => {
      return selectedFunds.value.map((fund, slotIndex) => ({
        fund,
        slotIndex
      })).filter(({
        fund
      }) => fund !== null);
    });
    onDependencies(() => {
      if (!isVisible.value || activeFundSlots.value.length < 2) {
        setActiveMode('performance');
      }
    }, () => [isVisible.value, activeFundSlots.value.length]);
    onDependencies(() => {
      if (!isVisible.value || activeFundSlots.value.length < 2) return;
      const idsToFetch = activeFundSlots.value.map(({
        fund
      }) => String(fund.id || fund.sebi_code)).filter(id => id && !detailsCache.value[id]);
      if (idsToFetch.length === 0) return;
      let isMounted = true;
      async function loadComparison() {
        try {
          setLoading(true);
          const results = await fetchComparisonData(idsToFetch);
          if (isMounted && Array.isArray(results)) {
            const newEntries = {};
            results.forEach(item => {
              if (item.id) newEntries[String(item.id)] = item;
              if (item.sebi_code) newEntries[String(item.sebi_code)] = item;
            });
            setDetailsCache(prev => ({
              ...prev,
              ...newEntries
            }));
          }
        } catch (err) {
          console.error('Failed to fetch comparison data for funds:', idsToFetch, err);
        } finally {
          if (isMounted) setLoading(false);
        }
      }
      loadComparison();
      return () => {
        isMounted = false;
      };
    }, () => [isVisible.value, activeFundSlots.value, detailsCache.value]);
    const enrichedActiveFunds = computed(() => {
      return activeFundSlots.value.map(({
        fund,
        slotIndex
      }) => {
        const fundId = fund.id || fund.sebi_code;
        const details = detailsCache.value[fundId] || null;
        const historicalNavRaw = details?.historicalNav || details?.historical_nav || fund.historicalNav || [];
        const cleanHistory = cleanNavHistory(historicalNavRaw);
        const perfData = details?.performance_data || fund.performanceData || fund.performance_data || {};

        // AUM formatting
        const rawAum = details?.aum != null ? details.aum : fund.aum;
        let formattedAum = 'N/A';
        if (rawAum != null && rawAum !== '' && rawAum !== 'N/A') {
          const num = typeof rawAum === 'number' ? rawAum : parseFloat(String(rawAum).replace(/[₹,Cr\s]/gi, ''));
          if (!isNaN(num) && num > 0) {
            formattedAum = `₹${num.toLocaleString('en-IN', {
              maximumFractionDigits: 2
            })} Cr`;
          } else {
            formattedAum = 'N/A';
          }
        }

        // NAV formatting
        const rawNav = details?.nav != null ? details.nav : fund.nav;
        let formattedNav = 'N/A';
        if (rawNav != null && rawNav !== '' && rawNav !== 'N/A') {
          const navNum = typeof rawNav === 'number' ? rawNav : parseFloat(String(rawNav).replace(/[₹,\s]/g, ''));
          formattedNav = !isNaN(navNum) ? `₹${navNum.toFixed(2)}` : String(rawNav);
        }

        // Risk level
        const rawRisk = details?.riskLevel !== 'N/A' && details?.riskLevel != null ? details.riskLevel : fund.riskLevel !== 'N/A' && fund.riskLevel != null ? fund.riskLevel : fund.risk || details?.risk || 5;
        const riskConfig = getRiskLevelConfig(rawRisk);
        const riskLevel = riskConfig.level !== 'N/A' ? riskConfig.level : 5;

        // Expense ratio
        const rawExpense = details?.expenseRatio != null ? details.expenseRatio : fund.expenseRatio;
        const expenseRatio = rawExpense != null && rawExpense !== 'N/A' && rawExpense !== '' ? `${rawExpense}%` : 'N/A';

        // Benchmark
        const benchmark = details?.benchmarkTier1 || details?.benchmark || fund.benchmarkTier1 || fund.benchmark || 'N/A';

        // Investment Strategy & Subcategory (explicit, canonical fields only)
        const investmentStrategy = details?.investment_strategy || details?.investmentStrategy || details?.strategy || fund.investment_strategy || fund.investmentStrategy || fund.strategy || '';
        const subcategory = details?.scheme_subcategory || details?.schemeSubcategory || details?.subcategory || fund.scheme_subcategory || fund.schemeSubcategory || fund.subcategory || '';
        return {
          fund,
          slotIndex,
          details,
          name: details?.name || fund.name,
          investmentStrategy,
          subcategory,
          category: investmentStrategy,
          nav: formattedNav,
          aum: formattedAum,
          riskLevel,
          riskConfig,
          expenseRatio,
          benchmark,
          cleanHistory,
          perfData
        };
      });
    });
    const availablePeriods = computed(() => {
      const periodOrder = ['1W', '1M', '3M', '6M', '1Y', 'Since Inception'];
      const validPeriods = new Set();
      enrichedActiveFunds.value.forEach(f => {
        const fundPeriods = getAvailableGraphPeriods(f.cleanHistory, f.perfData);
        fundPeriods.forEach(p => validPeriods.add(p));
      });
      const result = periodOrder.filter(p => validPeriods.has(p));
      return result.length > 0 ? result : ['1M', '3M', '6M', '1Y', 'Since Inception'];
    });
    onDependencies(() => {
      if (availablePeriods.value.length > 0) {
        if (!selectedTimeframe.value || !availablePeriods.value.includes(selectedTimeframe.value)) {
          if (availablePeriods.value.includes('1Y')) {
            setSelectedTimeframe('1Y');
          } else {
            setSelectedTimeframe(availablePeriods.value[availablePeriods.value.length - 1]);
          }
        }
      }
    }, () => [availablePeriods.value, selectedTimeframe.value]);
    const chartData = computed(() => {
      if (enrichedActiveFunds.value.length < 2 || !selectedTimeframe.value) return null;

      // Filter points for each fund based on the selected timeframe
      const fundSeries = enrichedActiveFunds.value.map(fundItem => {
        const {
          cleanHistory
        } = fundItem;
        if (!cleanHistory || cleanHistory.length === 0) {
          return {
            fundItem,
            points: []
          };
        }
        const maxDate = cleanHistory[cleanHistory.length - 1].date;
        const cutoffDate = selectedTimeframe.value === 'Since Inception' || selectedTimeframe.value === 'Since Launch' ? cleanHistory[0].date : getTargetDateForPeriod(selectedTimeframe.value, maxDate) || cleanHistory[0].date;
        const points = cleanHistory.filter(p => p.date >= cutoffDate);
        return {
          fundItem,
          points
        };
      });
      const hasAnyPoints = fundSeries.some(s => s.points.length > 0);
      if (!hasAnyPoints) return null;

      // Collect all unique date timestamps across all series and sort ascending
      const timestampMap = new Map();
      fundSeries.forEach(s => {
        s.points.forEach(p => {
          const ts = p.date.getTime();
          if (!timestampMap.has(ts)) {
            timestampMap.set(ts, p.date);
          }
        });
      });
      const sortedTimestamps = Array.from(timestampMap.keys()).sort((a, b) => a - b);
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const labels = sortedTimestamps.map(ts => {
        const d = timestampMap.get(ts);
        const day = d.getUTCDate();
        const m = months[d.getUTCMonth()];
        const y = d.getUTCFullYear();
        if (selectedTimeframe.value === '1W' || selectedTimeframe.value === '1M') {
          return `${day} ${m}`;
        }
        return `${day} ${m} ${y}`;
      });

      // Datasets with deterministic colors by slot
      const datasets = fundSeries.map(({
        fundItem,
        points
      }) => {
        const pointMap = new Map();
        points.forEach(p => {
          pointMap.set(p.date.getTime(), p.nav);
        });
        const seriesNavs = sortedTimestamps.map(ts => pointMap.get(ts) ?? null);
        const color = SLOT_COLORS[fundItem.slotIndex % 3];
        return {
          label: fundItem.name,
          data: seriesNavs,
          borderColor: color.border,
          backgroundColor: color.bg,
          borderWidth: 2.5,
          tension: 0.3,
          fill: false,
          spanGaps: true,
          pointRadius: selectedTimeframe.value === '1W' ? 3 : 0,
          pointHoverRadius: 5,
          pointHoverBackgroundColor: color.border
        };
      });
      return {
        labels,
        datasets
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
                family: 'Inter, system-ui, sans-serif',
                size: 12,
                weight: '600'
              },
              padding: 20,
              color: '#1e293b'
            }
          },
          tooltip: {
            backgroundColor: '#fff',
            borderColor: '#e8edf7',
            borderWidth: 1,
            titleColor: '#1e293b',
            bodyColor: '#64748b',
            bodyFont: {
              family: 'Inter, system-ui, sans-serif',
              size: 12
            },
            titleFont: {
              family: 'Inter, system-ui, sans-serif',
              size: 12,
              weight: '700'
            },
            padding: 12,
            callbacks: {
              label: ctx => ` ${ctx.dataset.label}: ₹${typeof ctx.raw === 'number' ? ctx.raw.toFixed(4) : ctx.raw || 'N/A'}`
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
                family: 'Inter, system-ui, sans-serif',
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
                family: 'Inter, system-ui, sans-serif',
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

      // Only render when isVisible is true AND at least TWO funds are selected
      if (!isVisible.value || activeFundSlots.value.length < 2) {
        return null;
      }
      const parameters = [{
        label: 'Investment Strategy',
        key: 'investmentStrategy'
      }, {
        label: 'Subcategory',
        key: 'subcategory'
      }, {
        label: 'Current NAV',
        key: 'nav'
      }, {
        label: 'AUM (Cr)',
        key: 'aum'
      }, {
        label: 'Risk Band',
        key: 'riskLevel',
        isRiskBand: true
      }, {
        label: 'Expense Ratio',
        key: 'expenseRatio'
      }, {
        label: 'Benchmark',
        key: 'benchmark'
      }];
      return <motion.div elementRef={elementRef.value} id="inline-comparison" initial={{
        opacity: 0,
        y: 20
      }} animate={{
        opacity: 1,
        y: 0
      }} transition={{
        duration: 0.5
      }} class="scroll-mt-28 bg-white rounded-3xl border border-[#e8edf7] shadow-xl shadow-blue-900/5 mb-12 overflow-hidden animate-in fade-in duration-500">
      {/* 1. Unified Container Header with Dynamic Count & Mode Toggle */}
      <div class="p-6 lg:p-8 border-b border-[#e8edf7] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 class="text-xl lg:text-2xl font-bold text-[#1e293b] font-serif mb-1">
            Fund Comparison ({enrichedActiveFunds.value.length} funds)
          </h3>
          <p class="text-[#64748b] text-xs font-medium">
            Side-by-side {activeMode.value === 'performance' ? 'historical NAV performance curves' : 'key parameter screening'} for selected SIF schemes.
          </p>
        </div>

        {/* Two-option Toggle: [ Performance ] [ Parameters ] */}
        <div class="flex items-center gap-1 bg-[#f7f9fc] p-1.5 rounded-2xl border border-[#e8edf7] self-start sm:self-auto shadow-sm">
          <button onClick={() => setActiveMode('performance')} class={`px-4 py-2 rounded-xl text-[1rem] font-bold transition-all duration-200 cursor-pointer ${activeMode.value === 'performance' ? 'bg-[#032e92] text-white shadow-md shadow-blue-900/20' : 'text-gray-600 hover:text-[#032e92]'}`}>
            Performance
          </button>
          <button onClick={() => setActiveMode('parameters')} class={`px-4 py-2 rounded-xl text-[1rem] font-bold transition-all duration-200 cursor-pointer ${activeMode.value === 'parameters' ? 'bg-[#032e92] text-white shadow-md shadow-blue-900/20' : 'text-gray-600 hover:text-[#032e92]'}`}>
            Parameters
          </button>
        </div>
      </div>

      {/* 2. Container Content: Performance or Parameters */}
      {activeMode.value === 'performance' ? <div class="p-6 lg:p-8">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <h4 class="text-base font-bold text-[#1e293b]">
              NAV Performance Trajectory
            </h4>

            {/* Timeframe selector tabs */}
            {availablePeriods.value.length > 0 && <div class="flex items-center gap-1.5 flex-wrap bg-[#f7f9fc] p-1.5 rounded-2xl border border-[#e8edf7]">
                {availablePeriods.value.map(p => <button key={p} onClick={() => setSelectedTimeframe(p)} class={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${selectedTimeframe.value === p ? 'bg-[#032e92] text-white shadow-md shadow-blue-900/20' : 'text-gray-600 hover:text-[#032e92]'}`}>
                    {p}
                  </button>)}
              </div>}
          </div>

          {/* Chart View */}
          {chartData.value ? <div class="h-72 md:h-80 w-full mb-2">
              <Line data={chartData.value} options={chartOptions} />
            </div> : <div class="h-64 md:h-72 flex flex-col items-center justify-center bg-gray-50 rounded-2xl border border-gray-100 p-6 text-center">
              <p class="text-gray-600 font-semibold text-sm">
                Historical NAV chart data is currently loading or unavailable for the selected range.
              </p>
            </div>}
        </div> : <div class="overflow-x-auto w-full">
          <table class="w-full text-left min-w-[600px]">
            <thead>
              <tr class="bg-[#f7f9fc]">
                <th class="p-4 lg:p-5 text-xs font-bold text-[#64748b] uppercase w-1/4">
                  Parameter
                </th>
                {enrichedActiveFunds.value.map((item, idx) => {
                  const color = SLOT_COLORS[item.slotIndex % 3];
                  return <th key={idx} class="p-4 lg:p-5 text-xs font-bold text-[#1e293b] uppercase border-l border-[#e8edf7]">
                      <div class="flex flex-col gap-1">
                        <span class={`inline-block text-[10px] font-extrabold px-2 py-0.5 rounded-md border w-fit ${color.badge}`}>
                          Fund {item.slotIndex + 1}
                        </span>
                        <span class="text-sm font-bold text-[#1e293b] normal-case truncate max-w-[240px]">
                          {item.name}
                        </span>
                      </div>
                    </th>;
                })}
              </tr>
            </thead>
            <tbody class="divide-y divide-[#e8edf7]">
              {parameters.map((param, pIdx) => <tr key={pIdx} class="hover:bg-[#f7f9fc]/60 transition-colors">
                  <td class="p-4 lg:p-5 text-xs lg:text-sm font-semibold text-[#64748b]">
                    {param.label}
                  </td>
                  {enrichedActiveFunds.value.map((item, fIdx) => <td key={fIdx} class="p-4 lg:p-5 border-l border-[#e8edf7] text-xs lg:text-sm font-medium text-[#1e293b]">
                      {param.isRiskBand ? <span class={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold border shadow-sm ${item.riskConfig.bg} ${item.riskConfig.text} ${item.riskConfig.border}`}>
                          <span class="w-1.5 h-1.5 rounded-full bg-current"></span>
                          Risk Band: {item.riskLevel}
                        </span> : <span class="font-semibold text-gray-900">
                          {!item[param.key] || item[param.key] === '₹0 Cr' || item[param.key] === '₹0.00 Cr' || item[param.key] === '0' ? 'N/A' : item[param.key]}
                        </span>}
                    </td>)}
                </tr>)}
            </tbody>
          </table>
        </div>}
    </motion.div>;
    };
  }
});
export default InlineComparison;
</script>
