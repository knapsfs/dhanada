import { defineComponent } from "vue";
import { motion } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faLocationDot, faArrowUpRightFromSquare } from "@fortawesome/free-solid-svg-icons";
const OfficeExperience = defineComponent({
  name: "OfficeExperience",
  inheritAttrs: false,
  setup() {
    return () => {
      return <section class="py-12 sm:py-16 bg-[#f8fafc] relative overflow-hidden border-t border-gray-100">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        {/* Section Header */}
        <div class="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
          {/* <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="inline-block px-4 py-1.5 rounded-full border border-[#032e92]/20 text-[#032e92] bg-[#eef5ff] font-semibold text-xs sm:text-sm mb-4 uppercase"
           >
            Visit Our Office
           </motion.div> */}

          <motion.h2 initial={{
              opacity: 0,
              y: 15
            }} whileInView={{
              opacity: 1,
              y: 0
            }} viewport={{
              once: true
            }} transition={{
              duration: 0.5,
              delay: 0.1
            }} class="text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold text-black tracking-tight leading-tight max-w-4xl mx-auto mb-4">
            Visit Our Office for <span class="text-[#032e92]">One-on-One Discussion</span>
          </motion.h2>

          <motion.p initial={{
              opacity: 0,
              y: 15
            }} whileInView={{
              opacity: 1,
              y: 0
            }} viewport={{
              once: true
            }} transition={{
              duration: 0.5,
              delay: 0.2
            }} class="text-sm sm:text-base text-gray-600 font-normal max-w-2xl sm:max-w-3xl mx-auto leading-relaxed">
            Meet our team in person for dedicated financial planning, comprehensive portfolio reviews, and personalized goal mapping.
          </motion.p>
        </div>

        {/* Embedded Google Map with Floating Location Card */}
        <motion.div initial={{
            opacity: 0,
            y: 30
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} transition={{
            duration: 0.8,
            ease: "easeOut"
          }} class="w-full h-[420px] sm:h-[480px] rounded-2xl sm:rounded-3xl overflow-hidden border border-gray-200/90 shadow-sm relative group bg-white">
          {/* Subtle brand tint overlay */}
          <div class="absolute inset-0 bg-[#032e92]/5 group-hover:bg-transparent transition-colors duration-500 pointer-events-none z-10"></div>

          {/* Interactive Google Map */}
          <iframe src="https://maps.google.com/maps?q=DLF%20Galleria%2C%20Mayur%20Vihar%20Phase%201%2C%20Delhi%20110091&t=&z=15&ie=UTF8&iwloc=&output=embed" width="100%" height="100%" style={{
              border: 0
            }} allowFullScreen="" loading="lazy" referrerPolicy="no-referrer-when-downgrade" title="KNAPS Private Limited Office Location" class="absolute inset-0"></iframe>

          {/* Floating Glassmorphism Address Card */}
          <div class="absolute bottom-4 left-4 right-4 sm:right-auto sm:bottom-6 sm:left-6 z-20 max-w-md bg-white/95 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-gray-200/90 shadow-lg">
            <div class="flex items-start gap-3">
              <div class="w-9 h-9 rounded-xl bg-blue-50 text-[#032e92] border border-blue-100 flex items-center justify-center shrink-0 text-sm">
                <FontAwesomeIcon icon={faLocationDot} />
              </div>
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2">
                  <h4 class="text-sm font-bold text-gray-900 truncate">KNAPS Private Limited</h4>
                  <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-[#032e92] shrink-0">HQ</span>
                </div>
                <p class="text-xs text-gray-600 mt-1 leading-relaxed">
                  DG-206A, DLF Galleria, Plot No 1B, Mayur Vihar Phase - 1, East Delhi - 110091
                </p>
                <div class="mt-3 flex items-center gap-3">
                  <a href="https://maps.google.com/?q=DLF+Galleria+Mayur+Vihar+Phase+1+Delhi" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 text-xs font-semibold text-[#032e92] hover:text-[#022169] transition-colors">
                    <span>Get Directions</span>
                    <FontAwesomeIcon icon={faArrowUpRightFromSquare} class="text-[10px]" />
                  </a>
                  <span class="text-gray-300">|</span>
                  <span class="text-xs text-gray-600 font-medium">Mon - Fri: 9 AM - 6 PM</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

      </div>
    </section>;
    };
  }
});
export default OfficeExperience;
