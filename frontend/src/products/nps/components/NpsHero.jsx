import { defineComponent } from "vue";
import Link from "@site/shared/Link.js";
import { motion } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faChevronRight } from "@fortawesome/free-solid-svg-icons";
import npsHeroImg from "@site/assets/nps/hero.webp";
const NpsHero = defineComponent({
  name: "NpsHero",
  inheritAttrs: false,
  setup() {
    return () => {
      return <section class="relative pt-[110px] pb-6 sm:pt-[120px] sm:pb-8 overflow-hidden bg-gradient-to-b from-[#eef4ff] to-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        {/* Breadcrumb Navigation */}
        <div class="flex items-center pb-4 sm:pb-5 gap-3 text-sm font-medium text-gray-600">
          <Link to="/" class="hover:text-[#032e92] transition-colors">Home</Link>
          <FontAwesomeIcon icon={faChevronRight} class="text-[10px] text-gray-600" />
          <Link to="/products" class="hover:text-[#032e92] transition-colors">Products</Link>
          <FontAwesomeIcon icon={faChevronRight} class="text-[10px] text-gray-600" />
          <span class="text-[#032e92]">National Pension System (NPS)</span>
        </div>

        {/* Hero Banner with text overlay */}
        <motion.div initial={{
            opacity: 0,
            y: 20
          }} animate={{
            opacity: 1,
            y: 0
          }} transition={{
            duration: 0.7
          }} class="relative w-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl border border-gray-100">
          {/* Background Image - full visible without cuts */}
          <img src={npsHeroImg} alt="Retirement in real is closer than it appears" class="w-full h-auto block" />

          {/* Text Overlay on Top Left */}
          <div class="absolute top-4 sm:top-8 md:top-10 lg:top-12 left-4 sm:left-8 md:left-10 lg:left-14 max-w-[200px] sm:max-w-xs md:max-w-md lg:max-w-lg z-10 pointer-events-none">
            <h1 class="text-base sm:text-2xl md:text-3xl lg:text-4xl font-semibold text-gray-900 tracking-tight leading-tight sm:leading-snug drop-shadow-sm">
              How do you see your <br />Retirement ?
            </h1>
          </div>
        </motion.div>

      </div>
    </section>;
    };
  }
});
export default NpsHero;
