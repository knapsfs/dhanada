import { defineComponent } from "vue";
import { motion } from "@site/shared/motion.js";
import CalculatorNav from "@site/calculators/components/CalculatorNav.jsx";
const StepUpSipHero = defineComponent({
  name: "StepUpSipHero",
  inheritAttrs: false,
  setup() {
    return () => {
      return <section class="pt-20 pb-6 bg-[#f7f9fc] relative overflow-hidden">
      <div class="absolute top-0 right-0 w-[400px] h-[400px] rounded-full bg-gradient-to-br from-[#eef4ff] to-[#dbeafe] blur-3xl opacity-40 -translate-y-1/2 translate-x-1/3 pointer-events-none" />

      <div class="max-w-7xl mx-auto px-6 lg:px-8 relative">
        <motion.div initial={{
            opacity: 0,
            y: 20
          }} animate={{
            opacity: 1,
            y: 0
          }} transition={{
            duration: 0.5
          }} class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#032e92] via-[#0a4fd4] to-[#021d63] p-6 lg:p-6 shadow-xl shadow-blue-900/10">

          <div class="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-white/5 pointer-events-none" />
          <div class="absolute bottom-0 right-0 w-40 h-40 rounded-full bg-[#c10000]/10 pointer-events-none" />

          <div class="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8 lg:gap-12">
            <div class="max-w-xl xl:max-w-2xl flex-1">
              <motion.h1 initial={{
                  opacity: 0,
                  y: 15
                }} animate={{
                  opacity: 1,
                  y: 0
                }} transition={{
                  delay: 0.2
                }} class="text-3xl lg:text-4xl font-bold text-white leading-tight mb-3">
                Step Up SIP{' '}
                <span class="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-orange-400">
                  Calculator
                </span>
              </motion.h1>

              <motion.p initial={{
                  opacity: 0,
                  y: 10
                }} animate={{
                  opacity: 1,
                  y: 0
                }} transition={{
                  delay: 0.3
                }} class="text-blue-100 font-normal leading-relaxed max-w-2xl text-md ">
                Maximize your wealth by increasing your SIP contributions over time. Calculate how stepping up your investments accelerates your journey towards financial goals.
              </motion.p>
            </div>

            <div class="w-full lg:w-auto flex-shrink-0">
              <CalculatorNav />
            </div>
          </div>
        </motion.div>
      </div>
    </section>;
    };
  }
});
export default StepUpSipHero;
