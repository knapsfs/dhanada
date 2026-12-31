import { defineComponent } from "vue";
import Link from "@site/shared/Link.js";
import { motion } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faChevronRight } from "@fortawesome/free-solid-svg-icons";
const ContactHero = defineComponent({
  name: "ContactHero",
  inheritAttrs: false,
  setup() {
    return () => {
      return <section class="relative pt-[80px] lg:pt-[80px] overflow-hidden bg-gradient-to-b from-[#eef4ff] to-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 relative z-10">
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
            }} class="lg:col-span-8">
            {/* Breadcrumb Navigation */}
            <div class="flex items-center pb-4 sm:pb-5 gap-3 text-sm font-medium text-gray-600">
              <Link to="/" class="hover:text-[#032e92] transition-colors">Home</Link>
              <FontAwesomeIcon icon={faChevronRight} class="text-[10px] text-gray-600" />
              <span class="text-[#032e92]">Contact Us</span>
            </div>

            {/* Main Headline */}
            <h1 class="text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold text-black tracking-tight leading-tight max-w-4xl">
              Talk To Our Financial <span class="text-[#032e92]">Experts</span>
            </h1>

            <p class="text-sm sm:text-base text-gray-600 font-normal max-w-2xl mt-3 leading-relaxed">
              Have questions about your portfolio, insurance, or wealth goals? Reach out to our team for tailored financial guidance.
            </p>
          </motion.div>
        </div>
      </div>
    </section>;
    };
  }
});
export default ContactHero;
