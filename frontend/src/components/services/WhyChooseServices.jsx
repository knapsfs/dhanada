import { defineComponent } from "vue";
import { motion } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faCheckCircle, faArrowRight, faShieldHalved, faUserCheck, faChartLine, faHandHoldingHeart } from "@fortawesome/free-solid-svg-icons";
import { useLeadModal } from "@site/context/LeadModalContext.jsx";
const WhyChooseServices = defineComponent({
  name: "WhyChooseServices",
  inheritAttrs: false,
  setup() {
    const {
      openLeadModal
    } = useLeadModal();
    return () => {
      const features = [{
        icon: faUserCheck,
        title: "Personalized Support",
        desc: "Tailored asset allocation and goal strategies built around your risk tolerance and life milestones."
      }, {
        icon: faChartLine,
        title: "Proven Market Expertise",
        desc: "Decades of research-backed investment selection across equity, debt, and alternative products."
      }, {
        icon: faShieldHalved,
        title: "100% Unbiased & Transparent",
        desc: "Zero hidden costs, fiduciary guidance, and complete regulatory compliance at every step."
      }, {
        icon: faHandHoldingHeart,
        title: "Dedicated Relationship Support",
        desc: "Continuous portfolio monitoring, periodic rebalancing, and prompt assistance whenever you need it."
      }];
      return <section class="py-12 sm:py-16 bg-white relative overflow-hidden">
      <div class="max-w-7xl mx-auto px-6 lg:px-8">
        <div class="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">

          {/* Left - Premium Image Illustration with Live Metric Card */}
          <motion.div initial={{
              opacity: 0,
              x: -30
            }} whileInView={{
              opacity: 1,
              x: 0
            }} viewport={{
              once: true
            }} transition={{
              duration: 0.7
            }} class="relative order-2 lg:order-1">
            <div class="relative rounded-3xl overflow-hidden aspect-[4/4.5] shadow-2xl shadow-blue-900/10 border border-[#e8edf7]">
              <img src="https://images.unsplash.com/photo-1600880292203-757bb62b4baf?q=80&w=800&auto=format&fit=crop" alt="Expert Financial Advice" class="w-full h-full object-cover" />
              <div class="absolute inset-0 bg-gradient-to-t from-[#0a192f]/85 via-[#0a192f]/20 to-transparent" />

              {/* Floating Satisfaction Badge */}
              <motion.div animate={{
                  y: [0, -8, 0]
                }} transition={{
                  duration: 5,
                  repeat: Infinity,
                  ease: "easeInOut"
                }} class="absolute bottom-6 left-6 right-6 bg-white/95 backdrop-blur-md rounded-2xl p-5 shadow-2xl border border-white/60 flex items-center justify-between">
                <div class="flex items-center gap-4">
                  <div class="w-12 h-12 rounded-xl bg-[#032e92] flex items-center justify-center text-white shadow-md shadow-blue-900/20">
                    <FontAwesomeIcon icon={faCheckCircle} class="text-xl" />
                  </div>
                  <div>
                    <p class="text-[#0a192f] font-black text-2xl leading-none mb-1">99.8%</p>
                    <p class="text-gray-600 text-xs font-bold uppercase">Client Retention & Trust</p>
                  </div>
                </div>

                <span class="hidden sm:inline-block text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  Verified
                </span>
              </motion.div>
            </div>
          </motion.div>

          {/* Right - Content & Feature Grid */}
          <motion.div initial={{
              opacity: 0,
              x: 30
            }} whileInView={{
              opacity: 1,
              x: 0
            }} viewport={{
              once: true
            }} transition={{
              duration: 0.7
            }} class="order-1 lg:order-2">
            <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#eef4ff] text-[#032e92] text-xs font-extrabold tracking-widest uppercase mb-5">
              Why Partner With Us
            </div>

            <h2 class="text-3xl sm:text-4xl lg:text-[40px] font-extrabold text-[#0a192f] leading-tight tracking-tight mb-8">
              Expert Financial Guidance Tailored to <span class="text-[#032e92]">Your Ambitions</span>
            </h2>

            <div class="grid sm:grid-cols-2 gap-4 sm:gap-5 mb-10">
              {features.map((item, idx) => <div key={idx} class="bg-[#f8fafc] p-5 rounded-2xl border border-[#e8edf7] hover:border-blue-200 hover:bg-white hover:shadow-lg hover:shadow-blue-900/5 transition-all duration-300 group">
                  <div class="w-9 h-9 rounded-xl bg-white shadow-sm text-[#032e92] flex items-center justify-center mb-3 group-hover:bg-[#032e92] group-hover:text-white transition-colors duration-200">
                    <FontAwesomeIcon icon={item.icon} class="text-sm" />
                  </div>
                  <h4 class="font-bold text-[#0a192f] text-sm mb-1.5">{item.title}</h4>
                  <p class="text-gray-600 text-xs leading-relaxed font-medium">{item.desc}</p>
                </div>)}
            </div>

            <button type="button" onClick={openLeadModal} class="btn-ripple bg-gradient-to-r from-[#032e92] to-[#021d63] text-white px-8 py-3.5 rounded-xl font-semibold shadow-md hover:shadow-lg hover:shadow-[#032e92]/30 transition-all duration-300 text-md flex items-center gap-3 cursor-pointer">
              <span>Schedule Free Consultation</span>
              <FontAwesomeIcon icon={faArrowRight} class="text-xs" />
            </button>
          </motion.div>

        </div>
      </div>
    </section>;
    };
  }
});
export default WhyChooseServices;
