import { shallowRef, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import { motion, AnimatePresence } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faPlus, faMinus } from "@fortawesome/free-solid-svg-icons";
const faqs = [{
  question: 'Why choose Knaps?',
  answer: 'We offer a premium, highly personalized approach to wealth management. With over 27 years of experience, we prioritize your specific financial goals while ensuring utmost transparency, security, and consistent long-term growth.'
}, {
  question: 'How experienced is your team?',
  answer: 'Our core team consists of AMFI-registered distributors and industry veterans, each possessing decades of experience in navigating markets, financial products, and long-term investment strategies.'
}, {
  question: 'What financial products do you offer?',
  answer: 'We provide a comprehensive suite of solutions including Mutual Funds, Portfolio Management Services (PMS), Alternative Investment Funds (AIF), comprehensive Insurance planning, and specialized Retirement strategies.'
}, {
  question: 'Do you provide personalised investment advice?',
  answer: 'Absolutely. We believe there is no one-size-fits-all in finance. Every strategy we deploy is custom-tailored based on an extensive assessment of your risk appetite, current assets, and future goals.'
}, {
  question: 'How do I schedule a consultation?',
  answer: 'You can easily schedule a consultation by clicking the "Book Consultation" button on our website, calling our dedicated support line, or reaching out to us via email. One of our relationship managers will promptly assist you.'
}];
const AboutFAQ = defineComponent({
  name: "AboutFAQ",
  inheritAttrs: false,
  setup() {
    const openIndex = shallowRef(0);
    const setOpenIndex = updater(openIndex);
    return () => {
      return <section class="py-12 sm:py-16 bg-[#f8f9fc] relative">
      <div class="max-w-4xl mx-auto px-6 lg:px-8">

        <div class="text-center mb-10 sm:mb-12">
          <motion.div initial={{
              opacity: 0,
              y: 20
            }} whileInView={{
              opacity: 1,
              y: 0
            }} viewport={{
              once: true
            }} class="inline-block px-4 py-2 rounded-full border border-[#032e92]/20 text-[#032e92] bg-[#eef5ff] font-semibold text-sm mb-4 uppercase">
            Find Answers
          </motion.div>
          <motion.h2 initial={{
              opacity: 0,
              y: 20
            }} whileInView={{
              opacity: 1,
              y: 0
            }} viewport={{
              once: true
            }} transition={{
              delay: 0.1
            }} class="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
            Frequently Asked <span class="text-[#032e92]">Questions</span>
          </motion.h2>
        </div>

        <div class="space-y-4">
          {faqs.map((faq, idx) => <motion.div key={idx} initial={{
              opacity: 0,
              y: 20
            }} whileInView={{
              opacity: 1,
              y: 0
            }} viewport={{
              once: true
            }} transition={{
              delay: idx * 0.1
            }} class={`bg-white rounded-2xl border transition-colors duration-300 ${openIndex.value === idx ? 'border-[#032e92]/30 shadow-md' : 'border-gray-200'}`}>
              <button class="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none" onClick={() => setOpenIndex(openIndex.value === idx ? -1 : idx)}>
                <span class={`font-semibold text-lg transition-colors duration-300 ${openIndex.value === idx ? 'text-[#032e92]' : 'text-gray-900'}`}>
                  {faq.question}
                </span>
                <div class={`w-8 h-8 rounded-full flex items-center justify-center transition-colors duration-300 flex-shrink-0 ml-4 ${openIndex.value === idx ? 'bg-[#c10000] text-white' : 'bg-gray-100 text-gray-600'}`}>
                  <FontAwesomeIcon icon={openIndex.value === idx ? faMinus : faPlus} class="text-sm" />
                </div>
              </button>

              <AnimatePresence>
                {openIndex.value === idx && <motion.div initial={{
                  height: 0,
                  opacity: 0
                }} animate={{
                  height: 'auto',
                  opacity: 1
                }} exit={{
                  height: 0,
                  opacity: 0
                }} transition={{
                  duration: 0.3
                }} class="overflow-hidden">
                    <div class="px-6 pb-6 pt-0 text-gray-600 leading-relaxed border-t border-gray-100 mt-2 pt-4">
                      {faq.answer}
                    </div>
                  </motion.div>}
              </AnimatePresence>
            </motion.div>)}
        </div>

      </div>
    </section>;
    };
  }
});
export default AboutFAQ;
