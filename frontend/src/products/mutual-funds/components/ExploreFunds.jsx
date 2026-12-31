import { shallowRef, computed, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import { motion, AnimatePresence } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faMagnifyingGlass, faArrowRight, faCalculator, faRotateLeft, faShieldHalved, faClock, faCheck } from "@fortawesome/free-solid-svg-icons";
import { EXPLORE_FUNDS_DATA } from "@site/data/mutualFundsData.js";
import { useLeadModal } from "@site/context/LeadModalContext.jsx";
const ExploreFunds = defineComponent({
  name: "ExploreFunds",
  inheritAttrs: false,
  setup() {
    const selectedType = shallowRef('All');
    const setSelectedType = updater(selectedType);
    const selectedRisk = shallowRef('All');
    const setSelectedRisk = updater(selectedRisk);
    const selectedHorizon = shallowRef('All');
    const setSelectedHorizon = updater(selectedHorizon);
    const searchQuery = shallowRef('');
    const setSearchQuery = updater(searchQuery);
    const {
      openLeadModal
    } = useLeadModal();
    const typeOptions = computed(() => ['All', 'Equity', 'Debt', 'Hybrid', 'Index', 'ELSS', 'Liquid']);
    const riskOptions = computed(() => ['All', 'Low', 'Moderate', 'Moderately High', 'Very High']);
    const horizonOptions = computed(() => ['All', 'Ultra Short (<1Y)', 'Medium Term (1-3Y)', 'Long Term (3-5Y)', 'Wealth Creation (5Y+)']);
    const filteredFunds = computed(() => {
      return EXPLORE_FUNDS_DATA.filter(fund => {
        // Type match
        if (selectedType.value !== 'All' && fund.category !== selectedType.value) return false;
        // Risk match
        if (selectedRisk.value !== 'All' && fund.risk !== selectedRisk.value) return false;
        // Horizon match
        if (selectedHorizon.value !== 'All' && fund.horizon !== selectedHorizon.value) return false;
        // Search match
        if (searchQuery.value.trim() !== '') {
          const query = searchQuery.value.toLowerCase();
          const matchesName = fund.name.toLowerCase().includes(query);
          const matchesDesc = fund.idealFor.toLowerCase().includes(query);
          const matchesCat = fund.category.toLowerCase().includes(query);
          const matchesMix = fund.assetMix.toLowerCase().includes(query);
          if (!matchesName && !matchesDesc && !matchesCat && !matchesMix) return false;
        }
        return true;
      });
    });
    return () => {
      const resetFilters = () => {
        setSelectedType('All');
        setSelectedRisk('All');
        setSelectedHorizon('All');
        setSearchQuery('');
      };
      const scrollToCalculator = () => {
        const el = document.getElementById('mf-calculator');
        if (el) {
          el.scrollIntoView({
            behavior: 'smooth'
          });
        }
      };
      const getRiskBadgeColor = risk => {
        switch (risk) {
          case 'Low':
            return 'bg-emerald-50 text-emerald-700 border-emerald-200';
          case 'Moderate':
            return 'bg-sky-50 text-sky-700 border-sky-200';
          case 'Moderately High':
            return 'bg-amber-50 text-amber-700 border-amber-200';
          case 'High':
          case 'Very High':
            return 'bg-rose-50 text-rose-700 border-rose-200';
          default:
            return 'bg-slate-50 text-gray-900 border-slate-200';
        }
      };
      return <section id="explore-funds" class="py-12 sm:py-16 bg-[#f7f9fc] relative">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div class="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
          <h2 class="text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold tracking-tight text-slate-900">
            Explore <span class="text-[#032e92]">Mutual Fund Categories</span>
          </h2>
          <p class="text-sm sm:text-base text-gray-600 font-normal max-w-2xl sm:max-w-3xl mx-auto leading-relaxed mt-3.5">
            Filter mutual fund strategies across risk appetite, investment time horizon, and asset type to construct your tailored portfolio.
          </p>
        </div>

        {/* Filter Control Box */}
        <div class="bg-white rounded-3xl p-6 sm:p-8 border border-blue-100 shadow-md shadow-blue-900/5 mb-10 space-y-6">
          {/* Top row: Search input and Reset */}
          <div class="flex flex-col sm:flex-row gap-4 items-center justify-between pb-6 border-b border-slate-100">
            <div class="relative w-full sm:w-80">
              <FontAwesomeIcon icon={faMagnifyingGlass} class="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 text-sm" />
              <input type="text" value={searchQuery.value} onInput={e => setSearchQuery(e.target.value)} placeholder="Search strategies (e.g. Large Cap, Nifty)..." class="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-gray-900 placeholder-slate-400 focus:outline-none focus:border-[#032e92] focus:bg-white transition-colors" />
            </div>

            <div class="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
              <span class="text-xs sm:text-sm font-semibold text-gray-600">
                Showing <strong class="text-[#032e92]">{filteredFunds.value.length}</strong> of {EXPLORE_FUNDS_DATA.length} Strategies
              </span>
              {(selectedType.value !== 'All' || selectedRisk.value !== 'All' || selectedHorizon.value !== 'All' || searchQuery.value !== '') && <button type="button" onClick={resetFilters} class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 transition-colors cursor-pointer">
                  <FontAwesomeIcon icon={faRotateLeft} class="text-xs" />
                  <span>Reset</span>
                </button>}
            </div>
          </div>

          {/* Filter 1: Fund Type */}
          <div>
            <div class="flex items-center gap-2 text-xs font-bold text-gray-600 uppercase mb-2.5">
              <span>Fund Type:</span>
            </div>
            <div class="flex flex-wrap gap-2">
              {typeOptions.value.map(type => <button key={type} type="button" onClick={() => setSelectedType(type)} class={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${selectedType.value === type ? 'bg-[#032e92] text-white shadow-xs' : 'bg-slate-100 text-gray-600 hover:bg-slate-200'}`}>
                  {type}
                </button>)}
            </div>
          </div>

          {/* Filter 2: Risk Profile */}
          <div>
            <div class="flex items-center gap-2 text-xs font-bold text-gray-600 uppercase mb-2.5">
              <span>Risk Tolerance:</span>
            </div>
            <div class="flex flex-wrap gap-2">
              {riskOptions.value.map(risk => <button key={risk} type="button" onClick={() => setSelectedRisk(risk)} class={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${selectedRisk.value === risk ? 'bg-[#032e92] text-white shadow-xs' : 'bg-slate-100 text-gray-600 hover:bg-slate-200'}`}>
                  {risk}
                </button>)}
            </div>
          </div>

          {/* Filter 3: Horizon */}
          <div>
            <div class="flex items-center gap-2 text-xs font-bold text-gray-600 uppercase mb-2.5">
              <span>Time Horizon:</span>
            </div>
            <div class="flex flex-wrap gap-2">
              {horizonOptions.value.map(h => <button key={h} type="button" onClick={() => setSelectedHorizon(h)} class={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${selectedHorizon.value === h ? 'bg-[#032e92] text-white shadow-xs' : 'bg-slate-100 text-gray-600 hover:bg-slate-200'}`}>
                  {h}
                </button>)}
            </div>
          </div>
        </div>

        {/* Funds Grid */}
        {filteredFunds.value.length === 0 ? <div class="bg-white rounded-3xl p-12 text-center border border-slate-200">
            <p class="text-base text-gray-600 font-medium">No mutual fund strategies match your selected combination of filters.</p>
            <button type="button" onClick={resetFilters} class="mt-4 px-5 py-2.5 rounded-xl bg-[#032e92] text-white text-sm font-bold cursor-pointer">
              Reset Filters
            </button>
          </div> : <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {filteredFunds.value.map(fund => <motion.div layout key={fund.id} initial={{
                opacity: 0,
                scale: 0.96
              }} animate={{
                opacity: 1,
                scale: 1
              }} exit={{
                opacity: 0,
                scale: 0.96
              }} transition={{
                duration: 0.2
              }} class="bg-white rounded-3xl border border-blue-100/90 shadow-xs hover:shadow-lg hover:border-blue-300 transition-all duration-300 p-6 flex flex-col justify-between">
                  <div>
                    {/* Header: Title and Badge */}
                    <div class="flex items-start justify-between gap-2 mb-3">
                      <div>
                        <span class="text-xs font-bold uppercase text-blue-600">
                          {fund.category} Mutual Fund
                        </span>
                        <h3 class="text-lg font-bold text-slate-900 mt-0.5">{fund.name}</h3>
                      </div>
                      <span class="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-50 text-[#032e92] border border-blue-100 flex-shrink-0">
                        {fund.badge}
                      </span>
                    </div>

                    {/* Risk & Horizon Badges */}
                    <div class="flex flex-wrap gap-2 mb-4">
                      <span class={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border ${getRiskBadgeColor(fund.risk)}`}>
                        <FontAwesomeIcon icon={faShieldHalved} class="text-[10px]" />
                        <span>{fund.risk} Risk</span>
                      </span>
                      <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-gray-900 border border-slate-200">
                        <FontAwesomeIcon icon={faClock} class="text-[10px] text-gray-600" />
                        <span>{fund.horizon}</span>
                      </span>
                    </div>

                    <p class="text-xs text-gray-600 leading-relaxed font-normal mb-4">
                      {fund.idealFor}
                    </p>

                    {/* Metrics Box */}
                    <div class="p-3.5 rounded-2xl bg-[#f8fbff] border border-blue-100/70 space-y-2 mb-4 text-xs">
                      <div class="flex justify-between items-center">
                        <span class="text-gray-600 font-medium">Asset Allocation:</span>
                        <span class="font-semibold text-gray-900">{fund.assetMix}</span>
                      </div>
                      <div class="flex justify-between items-center">
                        <span class="text-gray-600 font-medium">Min. SIP:</span>
                        <span class="font-bold text-[#032e92]">₹{fund.minSip.toLocaleString('en-IN')} / mo</span>
                      </div>
                      <div class="flex justify-between items-center">
                        <span class="text-gray-600 font-medium">Min. Lumpsum:</span>
                        <span class="font-bold text-gray-900">₹{fund.minLumpsum.toLocaleString('en-IN')}</span>
                      </div>
                    </div>

                    {/* Features list */}
                    <div class="space-y-1.5 mb-5">
                      {fund.features.map((feat, idx) => <div key={idx} class="flex items-center gap-2 text-xs text-gray-600">
                          <FontAwesomeIcon icon={faCheck} class="text-emerald-500 text-[10px]" />
                          <span>{feat}</span>
                        </div>)}
                    </div>
                  </div>

                  {/* Actions */}
                  <div class="pt-4 border-t border-slate-100 flex items-center gap-2">
                    <button type="button" onClick={() => openLeadModal(`Mutual Funds: Invest in ${fund.name}`)} class="flex-1 py-2.5 px-3 rounded-xl bg-[#032e92] text-white text-xs font-bold hover:bg-[#021d63] transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs">
                      <span>Invest via SIP</span>
                      <FontAwesomeIcon icon={faArrowRight} class="text-[10px]" />
                    </button>
                    <button type="button" onClick={scrollToCalculator} class="p-2.5 rounded-xl bg-slate-100 text-gray-900 hover:bg-blue-50 hover:text-[#032e92] text-xs font-semibold transition-colors cursor-pointer" title="Calculate SIP">
                      <FontAwesomeIcon icon={faCalculator} />
                    </button>
                  </div>
                </motion.div>)}
            </AnimatePresence>
          </div>}
      </div>
    </section>;
    };
  }
});
export default ExploreFunds;
