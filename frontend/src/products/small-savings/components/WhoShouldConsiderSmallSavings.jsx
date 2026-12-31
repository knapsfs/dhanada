import { defineComponent } from "vue";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faShieldHalved, faBriefcase, faArrowTrendUp, faRotate, faArrowRight } from "@fortawesome/free-solid-svg-icons";
import { useLeadModal } from "@site/context/LeadModalContext.jsx";
const profiles = [{
  icon: faShieldHalved,
  title: 'Conservative Savers Seeking Absolute Capital Safety',
  badge: '100% Sovereign Guarantee',
  description: 'Individuals who want complete peace of mind backed by the Government of India, free from stock market volatility or credit default risks associated with corporate deposits.'
}, {
  icon: faBriefcase,
  title: 'Salaried Taxpayers Seeking Section 80C Deductions',
  badge: 'Section 80C Tax Relief',
  description: 'Professionals seeking to exhaust their ₹1.5 Lakh Section 80C limit with National Savings Certificate (NSC) or 5-Year Time Deposit (POTD), enjoying guaranteed annual compounding.'
}, {
  icon: faArrowTrendUp,
  title: 'Patient Savers Targeting Guaranteed Capital Doubling',
  badge: 'Kisan Vikas Patra (KVP)',
  description: 'Investors looking for a set-and-forget sovereign certificate that doubles their lump-sum capital over 115 months with clear surrender liquidity after 30 months.'
}, {
  icon: faRotate,
  title: 'Monthly Savers Cultivating Saving Discipline',
  badge: 'Post Office RD (From ₹100/mo)',
  description: 'Everyday earners, students, and families looking to build a structured nest egg through small, automated monthly contributions starting at just ₹100 per month.'
}];
const WhoShouldConsiderSmallSavings = defineComponent({
  name: "WhoShouldConsiderSmallSavings",
  inheritAttrs: false,
  setup() {
    const {
      openLeadModal
    } = useLeadModal();
    return () => {
      return <section class="py-12 sm:py-16 bg-white relative overflow-hidden">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div class="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
          <h2 class="text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold tracking-tight text-slate-900">
            Who Should Consider <span class="text-[#032e92]">Post Office Schemes</span>?
          </h2>
          <p class="text-sm sm:text-base text-gray-600 font-normal max-w-2xl sm:max-w-3xl mx-auto leading-relaxed mt-3.5">
            Post Office Small Savings Schemes are ideal for anyone prioritizing sovereign safety, guaranteed compounding yields, and tax deductions.
          </p>
        </div>

        {/* 4 Profile Cards Grid */}
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {profiles.map((item, idx) => <div key={idx} class="p-7 rounded-3xl bg-[#f7f9fc] border border-slate-200/80 hover:border-[#032e92]/30 hover:shadow-xl transition-all duration-300 flex flex-col justify-between group">
              <div>
                <div class="w-12 h-12 rounded-xl bg-white border border-slate-200 text-[#032e92] group-hover:bg-[#032e92] group-hover:text-white flex items-center justify-center text-lg transition-all duration-300 shadow-xs mb-5">
                  <FontAwesomeIcon icon={item.icon} />
                </div>
                <span class="text-xs font-bold text-blue-600 uppercase block mb-1">
                  {item.badge}
                </span>
                <h3 class="text-lg font-bold text-slate-900 mb-2.5 group-hover:text-[#032e92] transition-colors">
                  {item.title}
                </h3>
                <p class="text-xs sm:text-sm text-gray-600 leading-relaxed">{item.description}</p>
              </div>

              <div class="pt-5 mt-4 border-t border-slate-200/60">
                <button type="button" onClick={() => openLeadModal({
                  title: `Inquire about ${item.badge}`,
                  defaultService: 'Post Office Small Savings Schemes'
                })} class="text-xs font-bold text-[#032e92] hover:text-[#021d63] flex items-center gap-1.5 cursor-pointer">
                  <span>Check Eligibility</span>
                  <FontAwesomeIcon icon={faArrowRight} class="text-[10px]" />
                </button>
              </div>
            </div>)}
        </div>
      </div>
    </section>;
    };
  }
});
export default WhoShouldConsiderSmallSavings;
