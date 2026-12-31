import { computed, defineComponent } from "vue";
import { motion } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faUserTie, faChild, faBuilding, faCheckCircle } from "@fortawesome/free-solid-svg-icons";
import { useLeadModal } from "@site/context/LeadModalContext.jsx";
const WhatIsNps = defineComponent({
  name: "WhatIsNps",
  inheritAttrs: false,
  props: ["onSelectVariant"],
  setup(props) {
    const onSelectVariant = computed(() => props.onSelectVariant);
    const {
      openLeadModal
    } = useLeadModal();
    return () => {
      const handleCardSelect = variantId => {
        if (onSelectVariant.value) {
          onSelectVariant.value(variantId);
          return;
        }
        const el = document.getElementById('nps-model-explorer');
        if (el) {
          el.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });
        }
      };
      const npsVariants = [{
        id: 'all-citizen',
        icon: faUserTie,
        title: 'All Citizen NPS',
        subtitle: 'For Your Retirement',
        // badge: 'Individual Tier I & II',
        description: 'For Indian citizens aged 18-70 to build a retirement corpus through market-linked and non-market-linked investments.',
        highlights: ['Tax-free exit', 'Regular income after retirement', 'Compounding benefit in long term']
      }, {
        id: 'vatsalya',
        icon: faChild,
        title: 'NPS Vatsalya',
        subtitle: "For Your Child's Future",
        // badge: 'Minors (< 18 Years)',
        description: 'A long-term investment scheme for children below 18, started and managed by a parent or legal guardian.',
        highlights: ['Tax-free exit', 'Build financial discipline in the child', 'Empower your child from an early age']
      }, {
        id: 'corporate',
        icon: faBuilding,
        title: 'Corporate NPS',
        subtitle: 'For Companies & Employees',
        // badge: 'Employer - Employee Benefit',
        description: 'Corporate NPS is an NPS facility offered by employers to help employees build retirement savings, with contributions from the employee and/or employer.',
        highlights: ['Tax benefits for employer', 'Retirement benefit for employees', 'Improve employee retention']
      }];
      return <section class="py-12 sm:py-16 bg-white relative overflow-hidden">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        {/* Section Header: Left (Titles) & Right (Tax-Free Investment) */}
        <motion.div initial={{
            opacity: 0,
            y: 15
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} transition={{
            duration: 0.6
          }} class="border-b border-gray-100 pb-8 sm:pb-10">
          <div class="flex flex-col md:flex-row md:items-start md:justify-between gap-3 sm:gap-6">
            <div>
              <h2 class="text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold text-black tracking-tight leading-tight max-w-4xl mx-auto">
                National Pension System <span class='text-[#032e92]'> (NPS)</span>
              </h2>
              <p class="text-xl sm:text-2xl md:text-3xl font-medium text-[#032e92] mt-1">
                Pension for All
              </p>
            </div>

            <div class="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 tracking-tight shrink-0 md:text-right">
              Tax- Free Investment
            </div>
          </div>

          {/* Description Paragraph directly from reference design */}
          <p class="text-sm sm:text-base text-gray-600 font-normal mx-auto leading-relaxed mt-5 max-w-7xl">
            NPS is a market-linked retirement investment that helps build a corpus over the years - Regular NPS for your retirement, NPS Vatsalya for your child’s future, and Corporate NPS for companies looking to provide a structured retirement benefit to their employees. You invest over time, let the corpus compound, and at eligible exit, withdraw your corpus as a combination of lumpsum/ annuity.
          </p>
        </motion.div>

        {/* 3 NPS Streams (Regular, Vatsalya, Corporate) */}
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-6 mt-10 sm:mt-12">
          {npsVariants.map((item, idx) => <motion.div key={item.id} role="button" tabIndex={0} onClick={() => handleCardSelect(item.id)} onKeydown={e => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleCardSelect(item.id);
              }
            }} initial={{
              opacity: 0,
              y: 20
            }} whileInView={{
              opacity: 1,
              y: 0
            }} viewport={{
              once: true
            }} transition={{
              delay: idx * 0.08,
              duration: 0.5
            }} class="rounded-2xl p-6 sm:p-7 bg-[#f8fafc] border border-gray-100 hover:border-[#032e92]/30 hover:shadow-md transition-all duration-300 flex flex-col justify-between group cursor-pointer">
              <div class="flex-1 flex flex-col justify-between">
                <div>
                  <div class="flex items-center justify-between mb-4">
                    <div class="w-11 h-11 rounded-xl bg-[#eef5ff] text-[#032e92] group-hover:bg-[#032e92] group-hover:text-white transition-all duration-300 flex items-center justify-center text-lg shadow-sm">
                      <FontAwesomeIcon icon={item.icon} />
                    </div>
                    {item.badge && <span class="text-xs font-semibold text-[#032e92] bg-[#eef5ff] px-2.5 py-1 rounded-full uppercase">
                        {item.badge}
                      </span>}
                  </div>

                  <h3 class="text-md sm:text-lg font-bold text-black mb-3 leading-snug">
                    {item.title}
                  </h3>
                  {/* <p className="text-xs font-semibold text-[#032e92] mb-3">
                    {item.subtitle}
                   </p> */}

                  <p class="text-xs sm:text-md text-gray-600 leading-relaxed font-normal mb-3">
                    {item.description}
                  </p>
                </div>

                <ul class="space-y-2.5 pt-4 border-t border-gray-200/60">
                  {item.highlights.map((point, pIdx) => <li key={pIdx} class="flex items-center gap-2 text-[14px] font-medium text-gray-900">
                      <FontAwesomeIcon icon={faCheckCircle} class="text-emerald-500 text-[12px] shrink-0" />
                      <span>{point}</span>
                    </li>)}
                </ul>
              </div>
            </motion.div>)}
        </div>

        {/* Action Buttons Strip */}
        <div class="mt-10 sm:mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
          <button type="button" onClick={() => openLeadModal({
              title: 'Start National Pension System (NPS)',
              defaultService: 'National Pension System (NPS)'
            })} class="btn-ripple w-full sm:w-auto px-8 py-3.5 rounded-xl text-md font-semibold bg-[#032e92] hover:bg-[#022169] text-white shadow-md hover:shadow-lg transition-all duration-300 inline-flex items-center justify-center gap-2.5 cursor-pointer">
            <span>Start Your NPS Investment</span>
          </button>
          {/*
           <button
            type="button"
            onClick={scrollToCalculator}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl text-md font-semibold bg-white hover:bg-blue-50 text-[#032e92] border border-[#032e92]/20 shadow-sm hover:shadow-md transition-all duration-300 inline-flex items-center justify-center gap-2.5 cursor-pointer"
           >
            <FontAwesomeIcon icon={faCalculator} className="text-xs" />
            <span>Calculate Retirement Corpus</span>
           </button> */}
        </div>

      </div>
    </section>;
    };
  }
});
export default WhatIsNps;
