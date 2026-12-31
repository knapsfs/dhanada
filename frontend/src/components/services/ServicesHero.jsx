import { defineComponent } from "vue";
import Link from "@site/shared/Link.js";
import { motion } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faChevronRight } from "@fortawesome/free-solid-svg-icons";
const ServicesHero = defineComponent({
  name: "ServicesHero",
  inheritAttrs: false,
  setup() {
    return () => {
      return <section class="relative pt-[110px] pb-6 sm:pt-[120px] sm:pb-8 overflow-hidden bg-gradient-to-b from-[#eef4ff] to-[#f7f9fc]">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div initial={{
            opacity: 0,
            y: -15
          }} animate={{
            opacity: 1,
            y: 0
          }} transition={{
            duration: 0.6
          }}>
          {/* Breadcrumb Navigation */}
          <div class="flex items-center pb-4 sm:pb-5 gap-3 text-sm font-medium text-gray-600">
            <Link to="/" class="hover:text-[#032e92] transition-colors">Home</Link>
            <FontAwesomeIcon icon={faChevronRight} class="text-[10px] text-gray-600" />
            <span class="text-[#032e92]">Products</span>
          </div>

          {/* Main Headline */}
          <h1 class="text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold text-black tracking-tight leading-tight max-w-4xl">
            Financial & investment products designed for <span class="text-[#032e92]">your life goals</span>
          </h1>
        </motion.div>
      </div>
    </section>;
    };
  }
});
export default ServicesHero;
