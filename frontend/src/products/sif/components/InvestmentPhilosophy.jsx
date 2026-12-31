import { defineComponent } from "vue";
import { motion } from "@site/shared/motion.js";
import { useInView } from "@site/shared/viewport.js";
import { useLeadModal } from "@site/context/LeadModalContext.jsx";
import patienceDisciplineImg from "@site/assets/sif/patience-discipline.webp";
const InvestmentPhilosophy = defineComponent({
  name: "InvestmentPhilosophy",
  inheritAttrs: false,
  setup() {
    const {
      ref,
      inView
    } = useInView({
      triggerOnce: true,
      threshold: 0.1
    });
    const {
      openLeadModal
    } = useLeadModal();
    return () => {
      return <section id="philosophy" class="py-12 sm:py-16 bg-white relative overflow-hidden">
      <div class="max-w-7xl mx-auto px-6 lg:px-8">
        <div ref={ref} class="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">

          {/* Left Content */}
          <motion.div initial={{
              opacity: 0,
              x: -30
            }} animate={inView.value ? {
              opacity: 1,
              x: 0
            } : {}} transition={{
              duration: 0.7
            }} class="lg:col-span-6 flex flex-col items-start">
            {/* Tag */}
            {/* <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#eef4ff] text-[#032e92] text-xs sm:text-sm font-semibold mb-6">
              <span>💡</span> Our Philosophy
             </span> */}

            <h2 class="text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold text-gray-900 mb-4">
              Invest with a plan, <span class="gradient-text"> not with emotions </span>
            </h2>

            {/* Paragraph 1 */}
            <p class="text-sm sm:text-base text-gray-600 font-normal max-w-2xl sm:max-w-3xl mx-auto leading-relaxed mb-5">
              Every investment decision should start with a clear goal. What am I investing for? How much do I need? And how long can I stay invested? The answers should guide one’s investment choices, not market rumours, a friend’s advice or the fear of missing out.
            </p>

            {/* Paragraph 2 */}
            <p class="text-sm sm:text-base text-gray-600 font-normal max-w-2xl sm:max-w-3xl mx-auto leading-relaxed mb-8">
              Markets will rise and fall. A disciplined investor should stay focused on the plan, avoid panic during downturns and give investments the time they need to work.
            </p>

            {/* CTA Button */}
            <button onClick={() => openLeadModal()} class="btn-ripple px-6 py-3 rounded-xl text-md font-semibold bg-gradient-to-r from-[#032e92] to-[#021d63] text-white hover:shadow-lg hover:shadow-[#032e92]/30 transition-all duration-300 flex items-center gap-2 cursor-pointer">
              Invest Now
            </button>
          </motion.div>

          {/* Right Content / Visual */}
          <motion.div initial={{
              opacity: 0,
              x: 30
            }} animate={inView.value ? {
              opacity: 1,
              x: 0
            } : {}} transition={{
              duration: 0.7,
              delay: 0.15
            }} class="lg:col-span-6 flex flex-col justify-center items-start lg:pl-6">

            {/* Visual Image */}
            <div class="w-full flex justify-center items-center">
              <img src={patienceDisciplineImg} alt="Patience and discipline are the key to building wealth" class="w-full max-w-[540px] h-auto object-contain select-none" loading="lazy" />
            </div>
          </motion.div>

        </div>
      </div>
    </section>;
    };
  }
});
export default InvestmentPhilosophy;
