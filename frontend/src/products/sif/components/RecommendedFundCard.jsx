import { computed, defineComponent } from "vue";
import { useRouter } from "vue-router";
import { formatAum } from "@site/utils/formatters.js";
import { motion } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faArrowRight, faArrowTrendUp, faBuildingColumns } from "@fortawesome/free-solid-svg-icons";
import { getRiskLevelConfig } from "@site/utils/risk.js";
const RecommendedFundCard = defineComponent({
  name: "RecommendedFundCard",
  inheritAttrs: false,
  props: ["fund", "index"],
  setup(props) {
    const fund = computed(() => props.fund);
    const index = computed(() => props.index);
    const navigate = useRouter().push;
    return () => {
      const handleFundClick = () => {
        navigate(`/sif/${encodeURIComponent(fund.value.id)}`);
      };
      return <motion.div onClick={handleFundClick} initial={{
        opacity: 0,
        y: 20
      }} animate={{
        opacity: 1,
        y: 0
      }} transition={{
        delay: index.value * 0.07,
        duration: 0.4
      }} class="bg-white border border-[#e8edf7] rounded-2xl p-5 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group cursor-pointer">

      <div class="flex items-start gap-4">
        {/* Logo */}
        <div class={`w-12 h-12 rounded-2xl bg-gradient-to-br from-[#eef4ff] to-[#dbeafe] text-[#032e92] flex items-center justify-center text-xl shadow-md flex-shrink-0 group-hover:scale-105 transition-transform`}>
          {fund.value.name ? fund.value.name.substring(0, 1) : 'F'}
        </div>

        {/* Info */}
        <div class="flex-1 min-w-0">
          <h4 class="font-bold text-gray-900 text-sm leading-snug group-hover:text-[#032e92] transition-colors line-clamp-1">
            {fund.value.name}
          </h4>
          <div class="flex items-center gap-1.5 mt-1">
            <FontAwesomeIcon icon={faBuildingColumns} class="text-gray-300 text-[10px]" />
            <span class="text-xs text-gray-600 font-medium truncate">{fund.value.amc}</span>
          </div>
          <div class="flex flex-wrap gap-1.5 mt-2">
            <span class="text-[10px] font-semibold bg-[#eef4ff] text-[#032e92] px-2 py-0.5 rounded-full">{fund.value.category}</span>
            <span class={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${getRiskLevelConfig(fund.value.riskLevel).bg} ${getRiskLevelConfig(fund.value.riskLevel).text} ${getRiskLevelConfig(fund.value.riskLevel).border}`}>
              {getRiskLevelConfig(fund.value.riskLevel).level !== 'N/A' ? `Level ${getRiskLevelConfig(fund.value.riskLevel).level}` : 'N/A'}
            </span>
          </div>
        </div>

        {/* Metrics */}
        <div class="hidden md:grid grid-cols-3 gap-4 flex-shrink-0">
          <div class="text-center">
            <p class="text-[10px] text-gray-600 font-medium uppercase tracking-wide">AUM</p>
            <p class="text-sm font-bold text-gray-900">{fund.value.aum != null ? formatAum(fund.value.aum) : 'N/A'}</p>
          </div>
          <div class="text-center">
            <p class="text-[10px] text-gray-600 font-medium uppercase tracking-wide">3Y Return</p>
            <div class="flex items-center justify-center gap-1">
              <FontAwesomeIcon icon={faArrowTrendUp} class="text-green-500 text-[10px]" />
              <p class="text-sm font-bold text-green-600">{fund.value.returns3Y != null ? `${fund.value.returns3Y}%` : 'N/A'}</p>
            </div>
          </div>
          <div class="text-center">
            <p class="text-[10px] text-gray-600 font-medium uppercase tracking-wide">Exp. Ratio</p>
            <p class="text-sm font-bold text-gray-900">{fund.value.expenseRatio != null ? `${fund.value.expenseRatio}%` : 'N/A'}</p>
          </div>
        </div>

        {/* Actions */}
        <div class="flex items-center gap-2 flex-shrink-0">
          <button class="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#e8edf7] text-gray-600 text-xs font-semibold hover:border-[#032e92] hover:text-[#032e92] transition-all whitespace-nowrap">
            Know More
          </button>
          <button class="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#032e92] text-white text-xs font-bold hover:bg-[#021d63] shadow-md shadow-blue-900/20 transition-all whitespace-nowrap">
            Invest <FontAwesomeIcon icon={faArrowRight} class="text-[10px]" />
          </button>
        </div>
      </div>

      {/* Mobile metrics */}
      <div class="md:hidden mt-3 pt-3 border-t border-[#e8edf7] grid grid-cols-3 gap-2">
        {[{
            label: 'AUM',
            val: fund.value.aum != null ? formatAum(fund.value.aum) : 'N/A'
          }, {
            label: '3Y Return',
            val: fund.value.returns3Y != null ? `${fund.value.returns3Y}%` : 'N/A',
            green: true
          }, {
            label: 'Exp. Ratio',
            val: fund.value.expenseRatio != null ? `${fund.value.expenseRatio}%` : 'N/A'
          }].map(m => <div key={m.label} class="text-center bg-[#f7f9fc] rounded-xl p-2">
            <p class="text-[10px] text-gray-600 font-medium">{m.label}</p>
            <p class={`text-xs font-bold ${m.green && m.val !== 'N/A' ? 'text-green-600' : 'text-gray-900'}`}>{m.val}</p>
          </div>)}
      </div>
    </motion.div>;
    };
  }
});
export default RecommendedFundCard;
