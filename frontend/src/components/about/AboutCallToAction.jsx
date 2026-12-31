import { defineComponent } from "vue";
import { motion } from "@site/shared/motion.js";
const AboutCallToAction = defineComponent({
  name: "AboutCallToAction",
  inheritAttrs: false,
  setup() {
    return () => {
      return <section class="py-12 sm:py-16 bg-white">
      <div class="max-w-7xl mx-auto px-6 lg:px-8">

        <motion.div initial={{
            opacity: 0,
            y: 40
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} transition={{
            duration: 0.8
          }} class="relative bg-gradient-to-r from-[#032e92] to-[#01123d] rounded-[40px] overflow-hidden px-8 py-16 md:p-20 text-center shadow-2xl">
          {/* Abstract background graphics */}
          <div class="absolute inset-0 z-0">
            <div class="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-[80px]"></div>
            <div class="absolute bottom-0 left-0 w-64 h-64 bg-[#c10000]/20 rounded-full blur-[80px]"></div>
            <div class="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCI+CiAgPHBhdGggZD0iTTAgMGg0MHY0MEgwVjB6bTIwIDIwaDIwdjIwSDIweiIgZmlsbD0iI2ZmZmZmZiIgZmlsbC1vcGFjaXR5PSIwLjAyNSIgZmlsbC1ydWxlPSJldmVub2RkIi8+Cjwvc3ZnPg==')] opacity-50"></div>
          </div>

          <div class="relative z-10 max-w-3xl mx-auto">
            <h2 class="text-3xl md:text-5xl font-bold text-white mb-6 leading-tight">
              Let's Grow Your Wealth Together
            </h2>

            <p class="text-blue-100 text-lg mb-10 leading-relaxed max-w-2xl mx-auto">
              Whether you're planning for retirement, investing for your family, or growing your business, our experienced relationship managers are ready to help.
            </p>

            <div class="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button class="w-full sm:w-auto btn-ripple px-6 py-3.5 rounded-xl text-md font-semibold bg-white text-[#032e92] hover:bg-blue-50 shadow-xl hover:shadow-2xl transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer">
                Schedule Consultation
              </button>
              <button class="w-full sm:w-auto btn-ripple px-6 py-3.5 rounded-xl text-md font-semibold bg-transparent border-2 border-white/30 text-white hover:bg-white/10 hover:border-white/50 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer">
                Contact Us
              </button>
            </div>
          </div>
        </motion.div>

      </div>
    </section>;
    };
  }
});
export default AboutCallToAction;
