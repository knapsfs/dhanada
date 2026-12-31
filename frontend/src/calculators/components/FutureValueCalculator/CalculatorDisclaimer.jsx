import { computed, defineComponent } from "vue";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";
import { formatIndianCurrency } from "@site/calculators/components/FutureValueCalculator/calculatorUtils.js";
const CalculatorDisclaimer = defineComponent({
  name: "CalculatorDisclaimer",
  inheritAttrs: false,
  props: ["initialInvestment", "recurringInvestment", "annualReturn", "years", "frequency"],
  setup(props) {
    const initialInvestment = computed(() => props.initialInvestment);
    const recurringInvestment = computed(() => props.recurringInvestment);
    const annualReturn = computed(() => props.annualReturn);
    const years = computed(() => props.years);
    const frequency = computed(() => props.frequency);
    return () => {
      const exploreLinks = [{
        label: 'Mutual Funds',
        href: '#'
      }, {
        label: 'SIF',
        href: '#'
      }, {
        label: 'AIF',
        href: '#'
      }, {
        label: 'NPS',
        href: '#'
      }];
      return <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
      <div class="bg-[#f7f9fc] p-6 rounded-2xl border border-[#e8edf7]">
        <h4 class="text-[#032e92] font-bold text-sm mb-2">How it works</h4>
        <p class="text-gray-600 text-sm leading-relaxed">
          {initialInvestment.value > 0 && `You start with an initial investment of `}
          {initialInvestment.value > 0 && <strong class="text-gray-900">{formatIndianCurrency(initialInvestment.value)}</strong>}
          {initialInvestment.value > 0 && ` and invest `}
          {!initialInvestment.value && `You invest `}
          <strong class="text-gray-900">{formatIndianCurrency(recurringInvestment.value)}</strong> each month for <strong class="text-gray-900">{years.value} years</strong>, with an illustrative annual return assumption of <strong class="text-gray-900">{annualReturn.value}%</strong>. The calculator applies {frequency.value} compounding to estimate a potential future value.
        </p>
      </div>

      <div class="flex flex-col">
        <p class="text-[10px] text-gray-600 mb-6 leading-relaxed">
          <strong class="text-gray-900">Disclaimer:</strong> This calculator is for illustrative and educational purposes only. It does not constitute investment, financial, or tax advice. The assumed rate of return is hypothetical and is not guaranteed. Actual investment returns may be higher or lower and can vary over time.
        </p>

        <div>
          <h4 class="font-bold text-gray-900 text-sm mb-3">Explore Investment Planning</h4>
          <div class="flex flex-wrap gap-3">
            {exploreLinks.map(link => <a key={link.label} href={link.href} class="flex items-center gap-2 px-4 py-2 rounded-full border border-[#e8edf7] text-xs font-bold text-gray-900 hover:border-[#032e92] hover:text-[#032e92] transition-colors">
                {link.label}
                <FontAwesomeIcon icon={faArrowRight} class="text-[#032e92]" />
              </a>)}
          </div>
        </div>
      </div>
    </div>;
    };
  }
});
export default CalculatorDisclaimer;
