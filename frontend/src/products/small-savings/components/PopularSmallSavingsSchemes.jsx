import { shallowRef, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faArrowRight, faXmark, faCheckCircle } from "@fortawesome/free-solid-svg-icons";
import { SMALL_SAVINGS_SCHEMES } from "@site/data/smallSavingsData.js";
import { useLeadModal } from "@site/context/LeadModalContext.jsx";
const PopularSmallSavingsSchemes = defineComponent({
  name: "PopularSmallSavingsSchemes",
  inheritAttrs: false,
  setup() {
    const selectedScheme = shallowRef(null);
    const setSelectedScheme = updater(selectedScheme);
    const {
      openLeadModal
    } = useLeadModal();
    return () => {
      return <section class="py-12 sm:py-16 bg-[#f7f9fc] relative overflow-hidden">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div class="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
          <h2 class="text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold tracking-tight text-slate-900">
            Post Office <span class="text-[#032e92]">Small Savings Schemes</span>
          </h2>
          <p class="text-sm sm:text-base text-gray-600 font-normal max-w-2xl sm:max-w-3xl mx-auto leading-relaxed mt-3.5">
            Explore our 4 key Post Office savings instruments offering sovereign safety, competitive notified rates, and diverse tenure structures.
          </p>
        </div>

        {/* 4 Scheme Cards Grid */}
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-14">
          {SMALL_SAVINGS_SCHEMES.map(scheme => <div key={scheme.id} class="p-7 rounded-3xl bg-white border border-slate-200/80 hover:border-[#032e92]/30 hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
              <div class="space-y-4">
                {/* <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-bold px-3 py-1 rounded-full ${scheme.badgeColor}`}
                  >
                    {scheme.badge}
                  </span>
                  <span className="text-xs font-bold text-gray-600 uppercase">
                    {scheme.id.toUpperCase()}
                  </span>
                 </div> */}

                <div>
                  <h3 class="text-lg font-bold text-slate-900 group-hover:text-[#032e92] transition-colors leading-snug">
                    {scheme.name}
                  </h3>
                  <div class="text-xs text-gray-600 font-medium mt-1">
                    {scheme.category}
                  </div>
                </div>

                <div class="p-4 rounded-2xl bg-blue-50/50 border border-blue-100 space-y-2">
                  <div class="flex items-center justify-between">
                    <span class="text-xs text-gray-600 font-medium">Interest Rate</span>
                    <span class="text-lg font-black text-[#032e92]">
                      {scheme.interestRate}% <span class="text-xs font-normal text-gray-600">p.a.</span>
                    </span>
                  </div>
                  <div class="flex items-center justify-between text-xs text-gray-600">
                    <span>Tenure</span>
                    <span class="font-semibold text-gray-900">{scheme.tenure}</span>
                  </div>
                  <div class="flex items-center justify-between text-xs text-gray-600">
                    <span>Tax Status</span>
                    <span class="font-semibold text-gray-900">{scheme.taxSection}</span>
                  </div>
                </div>

                <p class="text-xs text-gray-600 leading-relaxed line-clamp-3">
                  {scheme.description}
                </p>
              </div>

              <div class="pt-6 mt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                <button type="button" onClick={() => setSelectedScheme(scheme)} class="text-xs font-bold text-[#032e92] hover:underline cursor-pointer">
                  View Details
                </button>

                <button type="button" onClick={() => openLeadModal({
                  title: `Invest in ${scheme.name}`,
                  defaultService: scheme.name
                })} class="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-[#032e92] text-white hover:bg-[#021d63] transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs">
                  <span>Invest</span>
                  <FontAwesomeIcon icon={faArrowRight} class="text-[10px]" />
                </button>
              </div>
            </div>)}
        </div>

        {/* Modal: Detailed Scheme Specification */}
        {selectedScheme.value && <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <div class="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
              <button type="button" onClick={() => setSelectedScheme(null)} class="absolute top-6 right-6 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-gray-600 flex items-center justify-center transition-colors cursor-pointer">
                <FontAwesomeIcon icon={faXmark} />
              </button>

              <div class="space-y-6">
                <div>
                  <span class={`text-xs font-bold px-3 py-1 rounded-full ${selectedScheme.value.badgeColor}`}>
                    {selectedScheme.value.badge}
                  </span>
                  <h3 class="text-2xl font-bold text-slate-900 mt-2">
                    {selectedScheme.value.name}
                  </h3>
                  <p class="text-sm text-gray-600 mt-1">{selectedScheme.value.category}</p>
                </div>

                <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div class="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div class="text-xs text-gray-600">Notified Rate</div>
                    <div class="text-base font-bold text-[#032e92]">{selectedScheme.value.interestRate}% p.a.</div>
                  </div>
                  <div class="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div class="text-xs text-gray-600">Tenure</div>
                    <div class="text-base font-bold text-gray-900">{selectedScheme.value.tenure}</div>
                  </div>
                  <div class="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div class="text-xs text-gray-600">Tax Treatment</div>
                    <div class="text-base font-bold text-gray-900">{selectedScheme.value.taxSection}</div>
                  </div>
                </div>

                <div class="space-y-3 text-xs sm:text-sm text-gray-900">
                  <div class="flex items-start gap-2">
                    <FontAwesomeIcon icon={faCheckCircle} class="text-emerald-500 mt-1" />
                    <div><strong>Min. Deposit:</strong> ₹{selectedScheme.value.minDeposit.toLocaleString('en-IN')}</div>
                  </div>
                  <div class="flex items-start gap-2">
                    <FontAwesomeIcon icon={faCheckCircle} class="text-emerald-500 mt-1" />
                    <div><strong>Compounding:</strong> {selectedScheme.value.compounding}</div>
                  </div>
                  <div class="flex items-start gap-2">
                    <FontAwesomeIcon icon={faCheckCircle} class="text-emerald-500 mt-1" />
                    <div><strong>Liquidity & Exit:</strong> {selectedScheme.value.liquidity}</div>
                  </div>
                  <div class="flex items-start gap-2">
                    <FontAwesomeIcon icon={faCheckCircle} class="text-emerald-500 mt-1" />
                    <div><strong>Eligibility:</strong> {selectedScheme.value.eligibility}</div>
                  </div>
                </div>

                <p class="text-xs text-gray-600 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200">
                  {selectedScheme.value.description}
                </p>

                <div class="flex items-center justify-end gap-3 pt-2">
                  <button type="button" onClick={() => setSelectedScheme(null)} class="px-5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-gray-600 hover:bg-slate-50 cursor-pointer">
                    Close
                  </button>
                  <button type="button" onClick={() => {
                    const scheme = selectedScheme.value;
                    setSelectedScheme(null);
                    openLeadModal({
                      title: `Apply for ${scheme.name}`,
                      defaultService: scheme.name
                    });
                  }} class="px-6 py-2.5 rounded-xl bg-[#032e92] text-white text-xs font-bold hover:bg-[#021d63] cursor-pointer">
                    Apply Now
                  </button>
                </div>
              </div>
            </div>
          </div>}
      </div>
    </section>;
    };
  }
});
export default PopularSmallSavingsSchemes;
