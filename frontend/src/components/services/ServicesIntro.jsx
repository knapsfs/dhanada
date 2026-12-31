import { defineComponent } from "vue";
import { motion } from "@site/shared/motion.js";
const ServicesIntro = defineComponent({
  name: "ServicesIntro",
  inheritAttrs: false,
  setup() {
    return () => {
      return <section class="pt-12 pb-6 bg-[#f7f9fc]">
      <div class="max-w-7xl mx-auto px-6 lg:px-8">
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
          }} class="max-w-3xl mx-auto text-center">
          <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#e8edf7] shadow-sm mb-4">
            <span class="w-1.5 h-1.5 rounded-full bg-[#c10000]" />
            <span class="text-[#c10000] text-xs font-bold tracking-widest uppercase">Full Service Portfolio</span>
          </div>

          <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0a192f] leading-tight tracking-tight mb-4">
            Comprehensive Financial Services Under One Roof
          </h2>

          <p class="text-gray-600 text-sm sm:text-base leading-relaxed font-normal">
            From growing your wealth with mutual funds and portfolio management to safeguarding your loved ones with insurance and securing your retirement, explore our 12 complete financial offerings.
          </p>
        </motion.div>
      </div>
    </section>;
    };
  }
});
export default ServicesIntro;
