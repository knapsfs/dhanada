import { defineComponent } from "vue";
import { motion } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faChartLine, faShieldAlt, faUserTie, faCoins, faArrowRight } from "@fortawesome/free-solid-svg-icons";
const features = [{
  icon: faChartLine,
  title: 'Data-Driven Insights',
  description: 'Advanced analytics for better portfolio performance.'
}, {
  icon: faShieldAlt,
  title: 'Secure Investments',
  description: 'Your wealth is protected with bank-level security.'
}, {
  icon: faUserTie,
  title: 'Relationship Managers',
  description: 'Dedicated relationship managers for your financial goals.'
}, {
  icon: faCoins,
  title: 'Wealth Maximization',
  description: 'Strategies focused on long-term compound growth.'
}];
const About = defineComponent({
  name: "About",
  inheritAttrs: false,
  setup() {
    return () => {
      return <section id="about" class="py-12 sm:py-16 bg-white relative overflow-hidden">
      <div class="max-w-7xl mx-auto px-6 lg:px-8">
        <div class="grid lg:grid-cols-2 gap-16 items-center">

          {/* Left Side - Image Composition */}
          <motion.div initial={{
              opacity: 0,
              x: -50
            }} whileInView={{
              opacity: 1,
              x: 0
            }} viewport={{
              once: true,
              margin: "-100px"
            }} transition={{
              duration: 0.8
            }} class="relative">
            <div class="relative rounded-3xl overflow-hidden shadow-2xl aspect-[4/5] max-h-[600px] bg-gray-100">
              <img src="https://images.unsplash.com/photo-1560250097-0b93528c311a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" alt="KNAPS Investment Specialist" class="w-full h-full object-cover" />
              <div class="absolute inset-0 bg-gradient-to-t from-[#032e92]/80 via-transparent to-transparent"></div>

              {/* Floating Badge */}
              <motion.div animate={{
                  y: [0, -10, 0]
                }} transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut"
                }} class="absolute bottom-8 left-8 right-8 bg-white/90 backdrop-blur-md p-6 rounded-2xl shadow-xl">
                <div class="flex items-center gap-4">
                  <div class="text-4xl font-bold text-[#c10000]">15+</div>
                  <div>
                    <h4 class="text-lg font-bold text-gray-900">Years Experience</h4>
                    <p class="text-sm text-gray-600">In Wealth Management</p>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Decorative background shape */}
            <div class="absolute -z-10 top-1/2 -right-8 w-64 h-64 bg-[#eef5ff] rounded-full blur-3xl opacity-60"></div>
          </motion.div>

          {/* Right Side - Content */}
          <motion.div initial={{
              opacity: 0,
              x: 50
            }} whileInView={{
              opacity: 1,
              x: 0
            }} viewport={{
              once: true,
              margin: "-100px"
            }} transition={{
              duration: 0.8
            }}>
            <div class="inline-block px-4 py-2 rounded-full bg-[#fce8e8] text-[#c10000] font-semibold text-sm mb-6 uppercase">
              About Knaps
            </div>

            <h2 class="text-3xl md:text-4xl lg:text-5xl font-bold text-[#1a1a1a] mb-10 leading-tight">
              Helping You Make <span class="text-[#032e92]">Better</span> Financial Decisions
            </h2>

            {/* <p className="text-lg text-[#6b7280] mb-10 leading-relaxed">
              We believe that true wealth management goes beyond just investing. It's about understanding your life goals, risk appetite, and providing a holistic approach to secure your financial future.
             </p> */}

            <div class="grid sm:grid-cols-2 gap-8 mb-10">
              {features.map((feature, idx) => <div key={idx} class="flex gap-4">
                  <div class="flex-shrink-0 w-12 h-12 rounded-xl bg-[#eef5ff] flex items-center justify-center">
                    <FontAwesomeIcon icon={feature.icon} class="text-[#032e92] text-xl" />
                  </div>
                  <div>
                    <h4 class="text-lg font-bold text-gray-900 mb-1">{feature.title}</h4>
                    <p class="text-sm text-gray-600 leading-relaxed">{feature.description}</p>
                  </div>
                </div>)}
            </div>

            <motion.button whileHover={{
                scale: 1.05
              }} whileTap={{
                scale: 0.95
              }} class="btn-ripple px-6 py-3 rounded-xl text-md font-semibold bg-gradient-to-r from-[#032e92] to-[#021d63] text-white hover:shadow-lg hover:shadow-[#032e92]/30 transition-all duration-300 flex items-center gap-2 cursor-pointer">
              Learn More About Us
              <FontAwesomeIcon icon={faArrowRight} />
            </motion.button>
          </motion.div>

        </div>
      </div>
    </section>;
    };
  }
});
export default About;
