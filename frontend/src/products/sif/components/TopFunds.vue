<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import { motion } from "@site/shared/motion.js";
import { useInView } from "@site/shared/viewport.js";
import FundSelector from "@site/products/sif/components/FundSelector.vue";
import InlineComparison from "@site/products/sif/components/InlineComparison.vue";
import { fetchFundsSelectorList } from "@site/api/funds.js";
const tabs = ['All', 'Equity', 'Debt', 'Hybrid'];
const TopFunds = defineComponent({
  name: "TopFunds",
  inheritAttrs: false,
  props: ["fundsData", "selectedFunds", "onFundSelect", "onReset"],
  setup(props) {
    const fundsData = computed(() => props.fundsData);
    const selectedFunds = computed(() => props.selectedFunds === undefined ? [null, null, null] : props.selectedFunds);
    const onFundSelect = computed(() => props.onFundSelect);
    const onReset = computed(() => props.onReset);
    const activeTab = shallowRef('All');
    const setActiveTab = updater(activeTab);
    const isComparisonVisible = shallowRef(false);
    const setIsComparisonVisible = updater(isComparisonVisible);
    const selectorFunds = shallowRef(fundsData.value || []);
    const setSelectorFunds = updater(selectorFunds);
    const comparisonRef = shallowRef(null);
    const {
      ref,
      inView
    } = useInView({
      triggerOnce: true,
      threshold: 0.1
    });
    onDependencies(() => {
      let isMounted = true;
      async function loadSelector() {
        try {
          const list = await fetchFundsSelectorList();
          if (isMounted && Array.isArray(list)) {
            setSelectorFunds(list);
          }
        } catch (e) {
          console.error('Failed to load selector funds:', e);
        }
      }
      if (!fundsData.value || fundsData.value.length === 0) {
        loadSelector();
      }
      return () => {
        isMounted = false;
      };
    }, () => []);
    const activeCount = computed(() => {
      return selectedFunds.value.filter(f => f !== null).length;
    });
    onDependencies(() => {
      if (activeCount.value < 2 && isComparisonVisible.value) {
        setIsComparisonVisible(false);
      }
    }, () => [activeCount.value, isComparisonVisible.value]);
    const availableFundsForSelector = computed(() => {
      const source = selectorFunds.value.length > 0 ? selectorFunds.value : fundsData.value;
      if (activeTab.value === 'All') return source;
      return source.filter(f => {
        const strat = f.investment_strategy || f.investmentStrategy || f.strategy || '';
        const sub = f.scheme_subcategory || f.schemeSubcategory || f.subcategory || '';
        const textToSearch = `${f.schemeType || ''} ${strat} ${sub}`.toLowerCase();
        return textToSearch.includes(activeTab.value.toLowerCase());
      });
    });
    return () => {
      const handleCompare = () => {
        if (activeCount.value >= 2) {
          setIsComparisonVisible(true);
          setTimeout(() => {
            if (comparisonRef.value) {
              comparisonRef.value.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
              });
            }
          }, 100);
        }
      };
      const handleReset = () => {
        setIsComparisonVisible(false);
        if (onReset.value) {
          onReset.value();
        }
      };
      return <section id="top-funds" class="py-12 sm:py-16 bg-white relative">
      <div class="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <motion.div elementRef={ref} initial={{
            opacity: 0,
            y: 30
          }} animate={inView.value ? {
            opacity: 1,
            y: 0
          } : {}} transition={{
            duration: 0.7
          }} class="text-center mb-12">
          {/* <span className="inline-block px-4 py-1.5 rounded-full bg-[#eef4ff] text-[#032e92] text-sm font-semibold mb-4">
            📈 Top Performing Funds
           </span> */}
          <h2 class="text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold text-gray-900 mb-4">
            Compare Top <span class="gradient-text">SIF Schemes</span>
          </h2>
          <p class="text-sm sm:text-base text-gray-600 font-normal max-w-2xl sm:max-w-3xl mx-auto leading-relaxed">
            Compare India’s leading SIF schemes across investment strategy, portfolio construction, risk management and performance.
          </p>
        </motion.div>

        {/* Tabs */}
        {/* <div className="flex items-center justify-center gap-2 mb-8 flex-wrap">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2 rounded-full text-sm font-semibold transition-all duration-200 cursor-pointer ${activeTab === tab
                ? 'bg-[#032e92] text-white shadow-lg shadow-blue-900/20'
                : 'bg-[#f7f9fc] text-gray-600 hover:bg-[#eef4ff] hover:text-[#032e92] border border-[#e8edf7]'
                }`}>
              {tab}
            </button>
          ))}
         </div> */}

        {/* 3-Slot Fund Selector placed directly below tabs */}
        <FundSelector selectedFunds={selectedFunds.value} onFundSelect={onFundSelect.value} onReset={handleReset} onCompare={handleCompare} availableFunds={availableFundsForSelector.value} />

        {/* Unified Inline Comparison Container (rendered only when user clicks Compare) */}
        <InlineComparison elementRef={comparisonRef} selectedFunds={selectedFunds.value} isVisible={isComparisonVisible.value} />
      </div>
    </section>;
    };
  }
});
export default TopFunds;
</script>
