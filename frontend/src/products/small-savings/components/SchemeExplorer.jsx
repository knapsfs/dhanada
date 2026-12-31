import { shallowRef, computed, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";

import { SMALL_SAVINGS_SCHEMES } from "@site/data/smallSavingsData.js";
import { useLeadModal } from "@site/context/LeadModalContext.jsx";
const SchemeExplorer = defineComponent({
  name: "SchemeExplorer",
  inheritAttrs: false,
  setup() {
    const selectedGoal = shallowRef('all');
    const setSelectedGoal = updater(selectedGoal);
    const searchQuery = shallowRef('');
    const setSearchQuery = updater(searchQuery);
    const {
      openLeadModal
    } = useLeadModal();
    const filteredSchemes = computed(() => {
      return SMALL_SAVINGS_SCHEMES.filter(scheme => {
        // Goal Filter
        if (selectedGoal.value === 'tax-saving' && !['nsc', 'potd'].includes(scheme.id)) return false;
        if (selectedGoal.value === 'capital-doubling' && scheme.id !== 'kvp') return false;
        if (selectedGoal.value === 'term-deposit' && scheme.id !== 'potd') return false;
        if (selectedGoal.value === 'monthly-recurring' && scheme.id !== 'pord') return false;

        // Search Query
        if (searchQuery.value.trim()) {
          const query = searchQuery.value.toLowerCase();
          const matches = scheme.name.toLowerCase().includes(query) || scheme.shortName.toLowerCase().includes(query) || scheme.category.toLowerCase().includes(query) || scheme.description.toLowerCase().includes(query);
          if (!matches) return false;
        }
        return true;
      });
    });
    return () => {
      return <section class="py-12 sm:py-16 bg-[#f7f9fc] relative overflow-hidden">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div class="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
          <h2 class="text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold tracking-tight text-gray-900">
            Explore <span class="text-[#032e92]">Post Office Small Savings Schemes</span>
          </h2>

        </div>

        {/* Results Grid */}
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredSchemes.value.map(scheme => <div key={scheme.id} class="p-8 rounded-3xl bg-white border border-slate-200/80 shadow-xs hover:border-[#032e92]/30 hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
              <div class="space-y-4">
                {/* <div className="flex items-center justify-between">
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${scheme.badgeColor}`}>
                    {scheme.badge}
                  </span>
                  <span className="text-xs font-bold text-gray-600 uppercase">
                    {scheme.id.toUpperCase()}
                  </span>
                 </div> */}

                <div>
                  <h3 class="text-xl font-bold text-gray-900 group-hover:text-[#032e92] transition-colors">{scheme.name}</h3>
                  {/* <div className="text-xs text-blue-600 font-semibold mt-1">{scheme.category}</div> */}
                </div>

                <div class="grid grid-cols-2 gap-3 text-sm bg-blue-50/50 p-4 rounded-2xl border border-blue-100">
                  <div>
                    <span class="text-gray-600 font-medium block">Interest Rate:</span>
                    <span class="font-bold text-[#032e92]">{scheme.interestRate}% p.a.</span>
                  </div>
                  <div>
                    <span class="text-gray-600 font-medium block">Tenure:</span>
                    <span class="font-semibold text-gray-900">{scheme.tenure}</span>
                  </div>
                  <div>
                    <span class="text-gray-600 font-medium block">Deposit Frequency:</span>
                    <span class="font-semibold text-gray-900">{scheme.depositFrequency}</span>
                  </div>
                  <div>
                    <span class="text-gray-600 font-medium block">Tax Exemption:</span>
                    <span class="font-semibold text-gray-900">{scheme.taxSection}</span>
                  </div>
                </div>

                <p class="text-sm sm:text-md text-gray-600 leading-relaxed">
                  {scheme.description}
                </p>
              </div>

              <div class="pt-6 mt-4 border-t border-slate-100 flex items-center justify-between">
                {/* <span className="text-xs text-gray-600">100% Sovereign Safety</span> */}
                <button type="button" onClick={() => openLeadModal({
                  title: `Apply for ${scheme.name}`,
                  defaultService: scheme.name
                })} class="px-4 py-2 rounded-xl text-sm font-bold bg-[#032e92] text-white hover:bg-[#021d63] transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs">
                  <span>Apply Now</span>
                </button>
              </div>
            </div>)}
        </div>
      </div>
    </section>;
    };
  }
});
export default SchemeExplorer;
