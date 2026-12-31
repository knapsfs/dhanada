import { defineComponent } from "vue";
import { motion } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faCoins, faScaleBalanced, faShieldHalved, faGavel, faCircleCheck, faCircleXmark } from "@fortawesome/free-solid-svg-icons";
const PILLARS = [{
  icon: faCoins,
  title: "Shield Lifetime Savings",
  desc: "A major car accident, domestic pipe burst, or overseas medical crisis can wipe out ₹5L–₹30L of savings overnight. General insurance absorbs the shock entirely.",
  highlight: "Zero Out-of-Pocket Drain",
  color: "from-blue-500 to-indigo-600"
}, {
  icon: faScaleBalanced,
  title: "Statutory Legal Compliance",
  desc: "Motor Third-Party insurance is legally mandated under the Motor Vehicles Act. Adequate commercial insurance satisfies corporate and industrial statutory guidelines.",
  highlight: "100% Legally Compliant",
  color: "from-emerald-500 to-teal-600"
}, {
  icon: faShieldHalved,
  title: "Asset Value Preservation",
  desc: "Add-on riders like Zero Depreciation and Return-to-Invoice ensure you receive the full replacement value of your vehicle or property without wear-and-tear cuts.",
  highlight: "Depreciation Immunity",
  color: "from-amber-500 to-orange-600"
}, {
  icon: faGavel,
  title: "Third-Party Liability Shield",
  desc: "Covers bodily injury, accidental demise, or property damage caused to third parties, shielding your personal wealth from astronomical courtroom liabilities.",
  highlight: "Unlimited Legal Protection",
  color: "from-rose-500 to-red-600"
}];
const WhyGeneralInsurance = defineComponent({
  name: "WhyGeneralInsurance",
  inheritAttrs: false,
  setup() {
    return () => {
      return <section class="py-12 sm:py-16 bg-white relative overflow-hidden">
      <div class="max-w-7xl mx-auto px-6 lg:px-8">

        {/* Section Header */}
        <div class="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
          <h2 class="text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold tracking-tight text-slate-900">
            Why Is General Insurance <span class="text-[#032e92]">Essential?</span>
          </h2>
          <p class="text-sm sm:text-base text-gray-600 font-normal max-w-2xl sm:max-w-3xl mx-auto leading-relaxed mt-3.5">
            While Life Insurance protects human capital, General Insurance safeguards the tangible wealth, vehicles, property, and physical assets you've worked decades to acquire.
          </p>
        </div>

        {/* 4 Pillars Grid */}
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10 sm:mb-12">
          {PILLARS.map((pillar, idx) => <motion.div key={pillar.title} initial={{
              opacity: 0,
              y: 24
            }} whileInView={{
              opacity: 1,
              y: 0
            }} viewport={{
              once: true
            }} transition={{
              duration: 0.5,
              delay: idx * 0.1
            }} class="bg-[#f8fafc] rounded-3xl p-6 sm:p-7 border border-[#e8edf7] hover:border-blue-200 hover:bg-white hover:shadow-xl hover:shadow-blue-900/5 hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group">
              <div>
                {/* Icon */}
                <div class="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-[#032e92] mb-5 group-hover:scale-110 transition-transform duration-300 border border-[#e8edf7]">
                  <FontAwesomeIcon icon={pillar.icon} class="text-xl" />
                </div>

                {/* <span className="inline-block text-xs font-bold text-gray-600 uppercase mb-2">
                  {pillar.highlight}
                 </span> */}

                <h3 class="text-lg font-bold text-[#0a192f] mb-3 group-hover:text-[#032e92] transition-colors leading-snug">
                  {pillar.title}
                </h3>

                <p class="text-gray-600 text-xs sm:text-md leading-relaxed font-normal">
                  {pillar.desc}
                </p>
              </div>

              {/* <div className="mt-6 pt-4 border-t border-gray-200/70 flex items-center gap-1.5 text-xs font-bold text-[#032e92]">
                <span>Pillar 0{idx + 1}</span>
                <span className="text-gray-300">•</span>
                <span className="text-gray-600 font-semibold">Asset Security</span>
               </div> */}
            </motion.div>)}
        </div>

        {/* Comparative Contrast Box */}
        <motion.div initial={{
            opacity: 0,
            y: 20
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} transition={{
            duration: 0.6
          }} class="bg-gradient-to-br from-[#0a192f] to-[#021d63] text-white rounded-3xl p-8 lg:p-10 shadow-2xl relative overflow-hidden">
          <div class="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

          <div class="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 relative z-10">
            {/* Without Cover */}
            <div class="bg-white/5 rounded-2xl p-6 border border-white/10">
              <div class="flex items-center gap-3 text-rose-400 font-bold text-base mb-4">
                <FontAwesomeIcon icon={faCircleXmark} class="text-xl" />
                <span>Without General Insurance</span>
              </div>
              <ul class="space-y-3 text-xs sm:text-md text-gray-300 font-normal">
                <li class="flex items-start gap-2.5">
                  <span class="text-rose-400 font-bold">✕</span>
                  <span>Huge out-of-pocket bills for accidental vehicular damage and third-party claims.</span>
                </li>
                <li class="flex items-start gap-2.5">
                  <span class="text-rose-400 font-bold">✕</span>
                  <span>Catastrophic home repair bills following fire, earthquake, or severe pipe flooding.</span>
                </li>
                <li class="flex items-start gap-2.5">
                  <span class="text-rose-400 font-bold">✕</span>
                  <span>Expensive foreign currency hospital bills when facing emergencies abroad.</span>
                </li>
              </ul>
            </div>

            {/* With KNAPS Asset Protection */}
            <div class="bg-white/10 rounded-2xl p-6 border border-white/20 shadow-inner">
              <div class="flex items-center gap-3 text-emerald-300 font-bold text-base mb-4">
                <FontAwesomeIcon icon={faCircleCheck} class="text-xl" />
                <span>With General Cover</span>
              </div>
              <ul class="space-y-3 text-xs sm:text-md text-blue-50 font-normal">
                <li class="flex items-start gap-2.5">
                  <span class="text-emerald-300 font-bold">✓</span>
                  <span>Seamless cashless repair at 14,000+ certified partner garages across India.</span>
                </li>
                <li class="flex items-start gap-2.5">
                  <span class="text-emerald-300 font-bold">✓</span>
                  <span>Total structure and household content reimbursement with prompt survey support.</span>
                </li>
                <li class="flex items-start gap-2.5">
                  <span class="text-emerald-300 font-bold">✓</span>
                  <span>24/7 global emergency assistance, lost passport cover, and overseas medical shield.</span>
                </li>
              </ul>
            </div>
          </div>
        </motion.div>

      </div>
    </section>;
    };
  }
});
export default WhyGeneralInsurance;
