import { defineComponent } from "vue";
import Link from "@site/shared/Link.js";
import { motion } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faChevronRight } from "@fortawesome/free-solid-svg-icons";
const AboutBreadcrumbHero = defineComponent({
  name: "AboutBreadcrumbHero",
  inheritAttrs: false,
  setup() {
    return () => {
      return <section class="relative pt-[120px] pb-12 lg:pt-[140px] lg:pb-16 overflow-hidden bg-gradient-to-b from-[#eef4ff] to-white">

      <div class="max-w-7xl mx-auto px-6 lg:py-8 lg:px-8 relative z-10">
        <div class="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">

          {/* Left Content */}
          <motion.div initial={{
              opacity: 0,
              x: -30
            }} animate={{
              opacity: 1,
              x: 0
            }} transition={{
              duration: 0.8
            }} class="lg:col-span-7">
            <div class="inline-block px-4 py-1.5 rounded-full bg-white border border-blue-100 shadow-sm mb-6">
              <span class="text-[#032e92] text-xs font-bold tracking-widest uppercase">About Us</span>
            </div>

            <h1 class="text-3xl md:text-4xl lg:text-5xl font-bold text-[#0a192f] leading-tight mb-6">
              Helping You Build Wealth With <span class="text-[#032e92]">Confidence</span>
            </h1>

            {/* Breadcrumb Navigation */}
            <div class="flex items-center gap-3 text-sm font-medium text-gray-600">
              <Link to="/" class="hover:text-[#032e92] transition-colors">Home</Link>
              <FontAwesomeIcon icon={faChevronRight} class="text-[10px] text-gray-600" />
              <span class="text-[#032e92]">About Us</span>
            </div>
          </motion.div>

        </div>
      </div>
    </section>;
    };
  }
});
export default AboutBreadcrumbHero;
