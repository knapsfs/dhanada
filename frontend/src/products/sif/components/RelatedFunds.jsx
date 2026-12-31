import { computed, defineComponent } from "vue";
import Link from "@site/shared/Link.js";
import { useRouter } from "vue-router";
import { motion } from "@site/shared/motion.js";
import { useInView } from "@site/shared/viewport.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faArrowTrendUp, faArrowRight } from "@fortawesome/free-solid-svg-icons";
import { getRiskLevelConfig } from "@site/utils/risk.js";
import { useLeadModal } from "@site/context/LeadModalContext.jsx";
const schemeTypeColors = {
  'Equity': 'bg-blue-100 text-blue-700 border-blue-200',
  'Debt': 'bg-purple-100 text-purple-700 border-purple-200',
  'Hybrid': 'bg-orange-100 text-orange-700 border-orange-200'
};
const RelatedFunds = defineComponent({
  name: "RelatedFunds",
  inheritAttrs: false,
  props: ["funds"],
  setup(props) {
    const funds = computed(() => props.funds === undefined ? [] : props.funds);
    const {
      ref,
      inView
    } = useInView({
      triggerOnce: true
    });
    const {
      openLeadModal
    } = useLeadModal();
    const navigate = useRouter().push;
    return () => {
      return <section ref={ref} class="py-12 sm:py-16 bg-[#f7f9fc] relative overflow-hidden">
      <div class="max-w-7xl mx-auto px-6 lg:px-8">
        <motion.div initial={{
            opacity: 0,
            y: 20
          }} animate={inView.value ? {
            opacity: 1,
            y: 0
          } : {}} transition={{
            duration: 0.6
          }} class="flex items-center justify-between mb-6">
          <div>
            <p class="text-xs font-bold text-[#032e92] uppercase tracking-widest mb-1">Similar Funds</p>
            <h2 class="text-2xl font-bold text-gray-900">Related Funds</h2>
          </div>
          <Link to="/sif" class="flex items-center gap-1.5 text-sm font-semibold text-[#032e92] hover:text-[#021d63] transition-colors">
            View All <FontAwesomeIcon icon={faArrowRight} class="text-xs" />
          </Link>
        </motion.div>

        <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {funds.value.map((fund, i) => <motion.div key={fund.id} onClick={() => fund.id && navigate(`/sif/${encodeURIComponent(fund.id)}`)} initial={{
              opacity: 0,
              y: 30
            }} animate={inView.value ? {
              opacity: 1,
              y: 0
            } : {}} transition={{
              delay: i * 0.1,
              duration: 0.5
            }} class="bg-white rounded-3xl border border-[#e8edf7] shadow-lg shadow-blue-900/5 p-5 hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 group cursor-pointer">

              <div class="flex items-center gap-3 mb-4">
                <div class={`w-12 h-12 rounded-2xl bg-gradient-to-br ${fund.logoColor} flex items-center justify-center text-xl shadow-md group-hover:scale-105 transition-transform`}>
                  {fund.logo}
                </div>
                <div class="flex-1 min-w-0">
                  <h4 class="font-bold text-gray-900 text-xs leading-snug line-clamp-2 group-hover:text-[#032e92] transition-colors">{fund.name}</h4>
                  <p class="text-[10px] text-gray-600 font-medium mt-0.5">{fund.category}</p>
                </div>
              </div>

              <div class="bg-[#f7f9fc] rounded-2xl p-3 mb-4">
                <div class="flex items-center justify-between">
                  <div>
                    <p class="text-[10px] text-gray-600 font-medium">1Y Return</p>
                    <div class="flex items-center gap-1">
                      <FontAwesomeIcon icon={faArrowTrendUp} class="text-green-500 text-xs" />
                      <span class="text-lg font-bold text-green-600">{fund.returns1Y}</span>
                    </div>
                  </div>
                  <div class="text-right">
                    <p class="text-[10px] text-gray-600 font-medium">NAV</p>
                    <span class="text-sm font-bold text-[#032e92]">{fund.nav}</span>
                  </div>
                </div>
              </div>

              <div class="flex flex-wrap items-center gap-2 mt-4">
                <span class={`text-xs font-semibold px-2.5 py-1 rounded-full border ${getRiskLevelConfig(fund.riskLevel).bg} ${getRiskLevelConfig(fund.riskLevel).text} ${getRiskLevelConfig(fund.riskLevel).border}`}>
                  {getRiskLevelConfig(fund.riskLevel).level !== 'N/A' ? `Level ${getRiskLevelConfig(fund.riskLevel).level}` : 'N/A'}
                </span>
                <span class={`text-xs font-semibold px-2.5 py-1 rounded-full border ${schemeTypeColors[fund.schemeType] || 'bg-gray-100 text-gray-900 border-gray-200'}`}>
                  {fund.schemeType || 'Unknown'}
                </span>
              </div>

              <button onClick={e => {
                e.stopPropagation();
                openLeadModal();
              }} class="w-full mt-4 btn-ripple py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#032e92] to-[#021d63] text-white text-xs font-semibold hover:shadow-lg hover:shadow-[#032e92]/30 transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer">
                Invest Now <FontAwesomeIcon icon={faArrowRight} class="text-[10px]" />
              </button>
            </motion.div>)}
        </div>
      </div>
    </section>;
    };
  }
});
export default RelatedFunds;
