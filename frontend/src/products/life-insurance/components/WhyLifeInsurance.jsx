import { defineComponent } from "vue";
import { motion } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faHandHoldingDollar, faHouseCircleCheck, faGraduationCap, faHeartCircleExclamation, faCircleCheck, faCircleXmark } from "@fortawesome/free-solid-svg-icons";
const PILLARS = [{
  icon: faHandHoldingDollar,
  title: "Income Replacement",
  desc: "Replaces your economic value for 10–15 years, ensuring your dependents never have to compromise on day-to-day living standards or essentials.",
  highlight: "10-15x Annual Income",
  color: "from-blue-500 to-indigo-600"
}, {
  icon: faHouseCircleCheck,
  title: "Debt & Liability Shield",
  desc: "Prevents home loans, vehicle EMIs, business credit, and personal borrowings from transferring onto your grieving spouse or aging parents.",
  highlight: "100% Debt Clearance",
  color: "from-emerald-500 to-teal-600"
}, {
  icon: faGraduationCap,
  title: "Milestone Fulfillment",
  desc: "Secures dedicated funding for your children’s higher education, dream careers, and weddings, keeping their life trajectory completely intact.",
  highlight: "Guaranteed Milestones",
  color: "from-amber-500 to-orange-600"
}, {
  icon: faHeartCircleExclamation,
  title: "Critical Illness Aid",
  desc: "Optional riders deliver instant lump sum payouts upon diagnosis of 30+ critical illnesses, funding treatment without liquidating your investments.",
  highlight: "Living Health Benefits",
  color: "from-rose-500 to-red-600"
}];
const WhyLifeInsurance = defineComponent({
  name: "WhyLifeInsurance",
  inheritAttrs: false,
  setup() {
    return () => {
      return <section class="py-12 sm:py-16 bg-white relative overflow-hidden">
      <div class="max-w-7xl mx-auto px-6 lg:px-8">

        {/* Section Header */}
        <div class="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
          <h2 class="text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold tracking-tight text-slate-900">
            Why Is Life Insurance <span class="text-[#032e92]">Non-Negotiable?</span>
          </h2>
          <p class="text-sm sm:text-base text-gray-600 font-normal max-w-2xl sm:max-w-3xl mx-auto leading-relaxed mt-3.5">
            Your earnings build your family’s standard of living. Life insurance is the sole financial tool created to safeguard that future if life takes an unexpected turn.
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
                {/* <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center text-[#032e92] mb-5 group-hover:scale-110 transition-transform duration-300 border border-[#e8edf7]">
                  <FontAwesomeIcon icon={pillar.icon} className="text-xl" />
                 </div> */}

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
                <span className="text-gray-600 font-semibold">Core Protection</span>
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
            {/* Without Insurance */}
            <div class="bg-white/5 rounded-2xl p-6 border border-white/10">
              <div class="flex items-center gap-3 text-rose-400 font-bold text-base mb-4">
                <FontAwesomeIcon icon={faCircleXmark} class="text-xl" />
                <span>Without Life Insurance</span>
              </div>
              <ul class="space-y-3 text-xs sm:text-md text-gray-300 font-normal">
                <li class="flex items-start gap-2.5">
                  <span class="text-rose-400 font-bold">✕</span>
                  <span>Sudden cessation of household income and rapid depletion of life savings.</span>
                </li>
                <li class="flex items-start gap-2.5">
                  <span class="text-rose-400 font-bold">✕</span>
                  <span>Distress sale of property, gold, or shares to pay off home loans and EMIs.</span>
                </li>
                <li class="flex items-start gap-2.5">
                  <span class="text-rose-400 font-bold">✕</span>
                  <span>Compromised educational quality and postponed aspirations for children.</span>
                </li>
              </ul>
            </div>

            {/* With KNAPS Life Shield */}
            <div class="bg-white/10 rounded-2xl p-6 border border-white/20 shadow-inner">
              <div class="flex items-center gap-3 text-emerald-300 font-bold text-base mb-4">
                <FontAwesomeIcon icon={faCircleCheck} class="text-xl" />
                <span>With Life Insurance</span>
              </div>
              <ul class="space-y-3 text-xs sm:text-md text-blue-50 font-normal">
                <li class="flex items-start gap-2.5">
                  <span class="text-emerald-300 font-bold">✓</span>
                  <span>Guaranteed tax-free lump sum corpus + monthly replacement income.</span>
                </li>
                <li class="flex items-start gap-2.5">
                  <span class="text-emerald-300 font-bold">✓</span>
                  <span>Instant liability clearance without touching family assets or long-term wealth.</span>
                </li>
                <li class="flex items-start gap-2.5">
                  <span class="text-emerald-300 font-bold">✓</span>
                  <span>Complete lifestyle continuity and fulfilled dreams as planned, uninterrupted.</span>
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
export default WhyLifeInsurance;
