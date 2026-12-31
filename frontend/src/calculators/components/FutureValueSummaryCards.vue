<script lang="jsx">
import { computed, defineComponent, shallowRef } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import { motion } from "@site/shared/motion.js";
import { useInView } from "@site/shared/viewport.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faCalendarDays, faCoins, faBullseye } from "@fortawesome/free-solid-svg-icons";
const CountUpNumber = defineComponent({
  name: "CountUpNumber",
  inheritAttrs: false,
  props: ["target", "prefix", "suffix", "inView", "decimals"],
  setup(props) {
    const target = computed(() => props.target);
    const prefix = computed(() => props.prefix === undefined ? '' : props.prefix);
    const suffix = computed(() => props.suffix === undefined ? '' : props.suffix);
    const inView = computed(() => props.inView);
    const decimals = computed(() => props.decimals === undefined ? 0 : props.decimals);
    const count = shallowRef(0);
    const setCount = updater(count);
    onDependencies(() => {
      if (!inView.value) return;
      const duration = 120;
      const steps = 40;
      const increment = target.value / steps;
      let current = 0;
      let step = 0;
      const timer = setInterval(() => {
        step++;
        current = Math.min(increment * step, target.value);
        setCount(current);
        if (step >= steps) clearInterval(timer);
      }, duration / steps);
      return () => clearInterval(timer);
    }, () => [inView.value, target.value]);
    return () => {
      const formatted = decimals.value > 0 ? count.value.toFixed(decimals.value) : Math.round(count.value).toLocaleString('en-IN');
      return <span>{prefix.value}{formatted}{suffix.value}</span>;
    };
  }
});
const fmtCurrency = n => {
  if (n === null || n === undefined || isNaN(n)) return '₹0';
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)} Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(2)} Lakh`;
  return `₹${Math.round(n).toLocaleString('en-IN')}`;
};
const FutureValueSummaryCards = defineComponent({
  name: "FutureValueSummaryCards",
  inheritAttrs: false,
  props: ["results", "requiredLumpsum", "targetFutureValue", "selectedGoal", "years", "annualReturn"],
  setup(props) {
    const results = computed(() => props.results);
    const requiredLumpsum = computed(() => props.requiredLumpsum === undefined ? 0 : props.requiredLumpsum);
    const targetFutureValue = computed(() => props.targetFutureValue === undefined ? 0 : props.targetFutureValue);
    const selectedGoal = computed(() => props.selectedGoal === undefined ? 'Goal' : props.selectedGoal);
    const years = computed(() => props.years === undefined ? 15 : props.years);
    const annualReturn = computed(() => props.annualReturn === undefined ? 12 : props.annualReturn);
    const {
      ref,
      inView
    } = useInView({
      triggerOnce: false,
      threshold: 0.15
    });
    return () => {
      const requiredPmt = results.value?.requiredPmt || 0;
      return <section ref={ref} class="bg-[#f7f9fc] pb-6">
      <div class="max-w-7xl mx-auto px-6 lg:px-8">

        {/* Goal Indicator Badge */}
        <div class="flex items-center justify-between gap-3 mb-4">
          <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 text-[#032e92] border border-blue-200/60 text-xs font-bold">
            <FontAwesomeIcon icon={faBullseye} />
            <span>Target Goal: {selectedGoal.value} ({fmtCurrency(targetFutureValue.value)}) in {years.value} Years @ {annualReturn.value}% p.a.</span>
          </div>
          <span class="text-xs text-gray-600 font-medium hidden sm:inline">
            Choose either investment approach below
          </span>
        </div>

        {/* Two-Card Output Container matching uploaded sketch with brand calculator colors */}
        <div class="relative grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-stretch gap-2 lg:gap-2">

          {/* Card 1: Monthly Investment Needed */}
          <motion.div initial={{
              opacity: 0,
              y: 20
            }} animate={inView.value ? {
              opacity: 1,
              y: 0
            } : {}} transition={{
              duration: 0.45
            }} class="bg-gradient-to-br from-[#032e92] via-[#0948cd] to-[#021d63] text-white rounded-3xl p-6 lg:p-8 shadow-xl shadow-blue-900/20 border border-blue-400/30 hover:shadow-2xl hover:-translate-y-0.5 transition-all duration-300 group relative overflow-hidden flex flex-col justify-between">
            {/* Soft background glow */}
            <div class="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-2xl -mr-12 -mt-12 pointer-events-none" />

            <div class="relative z-10">
              {/* Header Badge & Icon */}
              <div class="flex items-center justify-between gap-2 mb-4">
                <div class="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center group-hover:scale-105 transition-transform flex-shrink-0">
                  <FontAwesomeIcon icon={faCalendarDays} class="text-white text-base" />
                </div>
                <span class="text-xs font-bold text-blue-200 uppercase">SIP Option</span>
              </div>

              <p class="text-xs font-bold text-blue-200 uppercase mb-2">
                MONTHLY INVESTMENT NEEDED
              </p>

              {/* Amount Display */}
              <div class="my-3">
                <div class="flex items-baseline gap-2">
                  <span class="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-white tracking-tight leading-none">
                    <CountUpNumber target={requiredPmt} prefix="₹" inView={inView.value} />
                  </span>
                  <span class="text-base sm:text-lg font-bold text-blue-200">
                    /month
                  </span>
                </div>
              </div>

              {/* Exact Description text requested */}
              <p class="text-sm sm:text-md font-medium text-blue-100 leading-relaxed mt-3 mb-0">
                This is what you could invest starting today each month to reach your goal.
              </p>
            </div>
          </motion.div>

          {/* OR Divider Component (Desktop Vertical line, Mobile Horizontal line) */}
          <div class="flex md:flex-col items-center justify-center py-2 md:py-0 md:px-2 relative">
            <div class="hidden md:block w-px h-full bg-gradient-to-b from-transparent via-gray-300 to-transparent flex-1" />
            <div class="block md:hidden h-px w-full bg-gradient-to-r from-transparent via-gray-300 to-transparent flex-1" />

            <div class="mx-3 md:my-3 px-4 py-2 rounded-full bg-white text-[#032e92] font-black text-xs tracking-widest shadow-lg shadow-blue-900/10 uppercase ring-4 ring-[#f7f9fc] border border-blue-200 select-none">
              OR
            </div>

            <div class="hidden md:block w-px h-full bg-gradient-to-b from-transparent via-gray-300 to-transparent flex-1" />
            <div class="block md:hidden h-px w-full bg-gradient-to-r from-transparent via-gray-300 to-transparent flex-1" />
          </div>

          {/* Card 2: Lump Sum Investment Needed */}
          <motion.div initial={{
              opacity: 0,
              y: 20
            }} animate={inView.value ? {
              opacity: 1,
              y: 0
            } : {}} transition={{
              duration: 0.45,
              delay: 0.1
            }} class="bg-gradient-to-br from-[#032e92] via-[#0948cd] to-[#021d63] text-white rounded-3xl p-6 lg:p-8 shadow-xl shadow-blue-900/20 border border-blue-400/30 hover:shadow-2xl hover:-translate-y-0.5 transition-all duration-300 group relative overflow-hidden flex flex-col justify-between">
            {/* Soft background glow */}
            <div class="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full blur-2xl -mr-12 -mt-12 pointer-events-none" />

            <div class="relative z-10">
              {/* Header Badge & Icon */}
              <div class="flex items-center justify-between gap-2 mb-4">
                <div class="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center group-hover:scale-105 transition-transform flex-shrink-0">
                  <FontAwesomeIcon icon={faCoins} class="text-white text-base" />
                </div>
                <span class="text-xs font-bold text-blue-200 uppercase">One-Time Option</span>
              </div>

              <p class="text-xs font-bold text-blue-200 uppercase mb-2">
                LUMP SUM INVESTMENT NEEDED
              </p>

              {/* Amount Display */}
              <div class="my-3">
                <div class="flex items-baseline gap-2">
                  <span class="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-white tracking-tight leading-none">
                    <CountUpNumber target={requiredLumpsum.value} prefix="₹" inView={inView.value} />
                  </span>
                </div>
              </div>

              {/* Exact Description text requested */}
              <p class="text-sm sm:text-md font-medium text-blue-100 leading-relaxed mt-3 mb-0">
                This is the lump sum amount you could invest today to reach your goal.
              </p>
            </div>
          </motion.div>

        </div>
      </div>
    </section>;
    };
  }
});
export default FutureValueSummaryCards;
</script>
