import { defineComponent } from "vue";
import Link from "@site/shared/Link.js";
import { motion } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faChevronRight } from "@fortawesome/free-solid-svg-icons";
import { useLeadModal } from "@site/context/LeadModalContext.jsx";
import aboutUsImg from "@site/assets/about-us.webp";
const AboutHero = defineComponent({
  name: "AboutHero",
  inheritAttrs: false,
  setup() {
    const {
      openLeadModal
    } = useLeadModal();
    return () => {
      return <section class="relative pt-[110px] pb-12 sm:pt-[120px] sm:pb-16 lg:pt-[120px] lg:pb-16 overflow-hidden bg-gradient-to-b from-[#eef4ff] to-white">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        {/* Top Header: Breadcrumb & Headline Above the Columns */}
        <motion.div initial={{
            opacity: 0,
            y: -15
          }} animate={{
            opacity: 1,
            y: 0
          }} transition={{
            duration: 0.6
          }} class="mb-8 sm:mb-10">
          {/* Breadcrumb Navigation */}
          <div class="flex items-center pb-4 sm:pb-5 gap-3 text-sm font-medium text-gray-600">
            <Link to="/" class="hover:text-[#032e92] transition-colors">Home</Link>
            <FontAwesomeIcon icon={faChevronRight} class="text-[10px] text-gray-600" />
            <span class="text-[#032e92]">About Us</span>
          </div>

          {/* Main Headline */}
          <h1 class="text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold text-black tracking-tight leading-tight max-w-4xl">
            We make investment choices <span class="text-[#032e92]">easier for you</span>
          </h1>
        </motion.div>

        {/* 2-Column Aligned Layout: Story on Left, Office Image on Right */}
        <div class="grid lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">

          {/* Left Column: Story & Philosophy Paragraphs + Button */}
          <motion.div initial={{
              opacity: 0,
              x: -30
            }} animate={{
              opacity: 1,
              x: 0
            }} transition={{
              duration: 0.7
            }} class="lg:col-span-7 flex flex-col justify-between space-y-6">
            {/* Story & Philosophy Paragraphs */}
            <div class="space-y-4 text-sm sm:text-base text-gray-600 font-normal leading-relaxed">
              <p>
                At KNAPS, we help investors select suitable investment products based on their needs and goals, and support them in achieving those goals by helping them stay invested with discipline. We take pride in seeing our investors achieve their life goals - whether it is seeing their child graduate, giving them the wedding they dreamed of, buying their first home, or enjoying a worry-free retirement.
              </p>
              <p>
                We know that feeling of <span class="font-semibold text-[#032e92]">‘sukoon’</span> that comes after seeing your dream come true after years of hard work, savings and sacrifices.
              </p>
              <p>
                So when that day finally comes, you can look back and say, <span class="font-semibold text-[#032e92]">“I planned for this. And today, I can live it.”</span>
              </p>
            </div>

            {/* CTA Button */}
            <div class="pt-2">
              <button type="button" onClick={openLeadModal} class="btn-ripple px-8 py-3.5 rounded-xl text-md font-semibold bg-[#032e92] hover:bg-[#022169] text-white shadow-md hover:shadow-lg transition-all duration-300 inline-flex items-center gap-2.5 cursor-pointer">
                <span>Plan Your Goals With Us</span>
              </button>
            </div>
          </motion.div>

          {/* Right Column: Office Image Top-Aligned with the Story Paragraphs */}
          <motion.div initial={{
              opacity: 0,
              x: 30
            }} animate={{
              opacity: 1,
              x: 0
            }} transition={{
              duration: 0.7,
              delay: 0.15
            }} class="lg:col-span-5">
            <div class="relative rounded-3xl overflow-hidden shadow-2xl shadow-blue-900/10 border border-gray-100 h-full min-h-[300px] sm:min-h-[350px]">
              <img src={aboutUsImg} alt="KNAPS Financial Services Office" class="w-full h-full " />
            </div>
          </motion.div>

        </div>

      </div>
    </section>;
    };
  }
});
export default AboutHero;
