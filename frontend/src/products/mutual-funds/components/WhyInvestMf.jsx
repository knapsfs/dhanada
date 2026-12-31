import { defineComponent } from "vue";

import { faShapes, faUserTie, faRotateRight, faArrowTrendUp, faHandHoldingDollar, faShieldHalved, faCircleCheck } from "@fortawesome/free-solid-svg-icons";
import { WHY_INVEST_POINTS } from "@site/data/mutualFundsData.js";
const WhyInvestMf = defineComponent({
  name: "WhyInvestMf",
  inheritAttrs: false,
  setup() {
    return () => {
      const getIcon = iconName => {
        switch (iconName) {
          case 'faShapes':
            return faShapes;
          case 'faUserTie':
            return faUserTie;
          case 'faRotateRight':
            return faRotateRight;
          case 'faArrowTrendUp':
            return faArrowTrendUp;
          case 'faHandHoldingDollar':
            return faHandHoldingDollar;
          case 'faShieldHalved':
            return faShieldHalved;
          default:
            return faCircleCheck;
        }
      };
      return <section class="py-12 sm:py-16 bg-white relative">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div class="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
          <h2 class="text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold tracking-tight text-slate-900">
            Why Invest in <span class="text-[#032e92]">Mutual Funds</span>?
          </h2>
          <p class="text-sm sm:text-base text-gray-600 font-normal max-w-2xl sm:max-w-3xl mx-auto leading-relaxed mt-3.5">
            Mutual funds democratize high-level investing by offering retail investors the same institutional-grade research, diversification, and liquidity enjoyed by large institutional funds.
          </p>
        </div>

        {/* 6 Benefit Cards Grid */}
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {WHY_INVEST_POINTS.map((item, index) => <div key={index} class="p-7 rounded-3xl bg-[#f8fbff] border border-blue-100/80 shadow-xs hover:shadow-lg hover:border-blue-300 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between mb-5">
                  {/* <div className="w-12 h-12 rounded-2xl bg-white border border-blue-100 flex items-center justify-center text-[#032e92] shadow-xs">
                    <FontAwesomeIcon icon={getIcon(item.icon)} className="text-xl" />
                   </div> */}
                  <span class="text-xs font-semibold px-3 py-1 rounded-full bg-blue-100/70 text-[#032e92]">
                    {item.badge}
                  </span>
                </div>
                <h3 class="text-lg font-bold text-slate-900 mb-3">{item.title}</h3>
                <p class="text-sm text-gray-600 leading-relaxed font-normal">{item.desc}</p>
              </div>

              {/* <div className="mt-6 pt-4 border-t border-blue-100/60 flex items-center gap-2 text-xs font-semibold text-[#032e92]">
                <FontAwesomeIcon icon={faCircleCheck} className="text-emerald-500" />
                <span>Verified KNAPS Advantage</span>
               </div> */}
            </div>)}
        </div>

        {/* Trust Metric Strip */}
        <div class="mt-16 bg-gradient-to-r from-[#032e92] to-[#021d63] rounded-3xl p-8 text-white shadow-xl shadow-blue-950/15">
          <div class="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center divide-y lg:divide-y-0 lg:divide-x divide-white/10">
            <div class="p-2">
              <div class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white">₹65+ Lakh Cr</div>
              <div class="text-xs sm:text-sm text-blue-200 mt-1 font-medium">Indian MF Industry AUM</div>
            </div>
            <div class="p-2">
              <div class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white">19+ Crore</div>
              <div class="text-xs sm:text-sm text-blue-200 mt-1 font-medium">Active Mutual Fund Folios</div>
            </div>
            <div class="p-2 pt-6 lg:pt-2">
              <div class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white">₹23,000+ Cr</div>
              <div class="text-xs sm:text-sm text-blue-200 mt-1 font-medium">Monthly SIP Contributions</div>
            </div>
            <div class="p-2 pt-6 lg:pt-2">
              <div class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white">100%</div>
              <div class="text-xs sm:text-sm text-blue-200 mt-1 font-medium">SEBI & AMFI Compliance</div>
            </div>
          </div>
        </div>
      </div>
    </section>;
    };
  }
});
export default WhyInvestMf;
