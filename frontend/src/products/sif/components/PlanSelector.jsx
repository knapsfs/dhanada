import { computed, defineComponent } from "vue";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faFilter } from "@fortawesome/free-solid-svg-icons";
const PlanSelector = defineComponent({
  name: "PlanSelector",
  inheritAttrs: false,
  props: ["availableTypes", "availableOptions", "availableSubOptions", "availablePeriods", "selectedType", "selectedOption", "selectedSubOption", "selectedPeriod", "setSelectedType", "setSelectedOption", "setSelectedSubOption", "setSelectedPeriod", "fund", "className"],
  setup(props) {
    const availableTypes = computed(() => props.availableTypes);
    const availableOptions = computed(() => props.availableOptions);
    const availableSubOptions = computed(() => props.availableSubOptions);
    const availablePeriods = computed(() => props.availablePeriods);
    const selectedType = computed(() => props.selectedType);
    const selectedOption = computed(() => props.selectedOption);
    const selectedSubOption = computed(() => props.selectedSubOption);
    const selectedPeriod = computed(() => props.selectedPeriod);
    const setSelectedType = computed(() => props.setSelectedType);
    const setSelectedOption = computed(() => props.setSelectedOption);
    const setSelectedSubOption = computed(() => props.setSelectedSubOption);
    const setSelectedPeriod = computed(() => props.setSelectedPeriod);
    const fund = computed(() => props.fund);
    const className = computed(() => props.className === undefined ? "" : props.className);
    return () => {
      return <div class={`bg-white rounded-2xl border border-[#e8edf7] shadow-sm p-4 flex flex-wrap items-center gap-4 ${className.value}`}>
      <div class="flex items-center gap-2 text-gray-600 font-semibold text-sm w-full md:w-auto">
        <FontAwesomeIcon icon={faFilter} />
        <span>Select Plan:</span>
      </div>

      {availableTypes.value && availableTypes.value.length > 0 && <select value={selectedType.value} onChange={e => setSelectedType.value(e.target.value)} class="bg-[#f7f9fc] border border-[#e8edf7] text-gray-900 text-sm rounded-lg px-3 py-2 outline-none focus:border-[#032e92]">
          {availableTypes.value.map(t => <option key={t} value={t}>{t} Plan</option>)}
        </select>}

      {availableOptions.value && availableOptions.value.length > 0 && <select value={selectedOption.value} onChange={e => setSelectedOption.value(e.target.value)} class="bg-[#f7f9fc] border border-[#e8edf7] text-gray-900 text-sm rounded-lg px-3 py-2 outline-none focus:border-[#032e92]">
          {availableOptions.value.map(o => <option key={o} value={o}>{o} Option</option>)}
        </select>}

      {availableSubOptions.value && availableSubOptions.value.length > 0 && <select value={selectedSubOption.value} onChange={e => setSelectedSubOption.value(e.target.value)} class="bg-[#f7f9fc] border border-[#e8edf7] text-gray-900 text-sm rounded-lg px-3 py-2 outline-none focus:border-[#032e92]">
          <option value="">No Sub Option</option>
          {availableSubOptions.value.map(o => <option key={o} value={o}>{o}</option>)}
        </select>}

      {availablePeriods.value && availablePeriods.value.length > 0 && <select value={selectedPeriod.value} onChange={e => setSelectedPeriod.value(e.target.value)} class="bg-[#f7f9fc] border border-[#e8edf7] text-gray-900 text-sm rounded-lg px-3 py-2 outline-none focus:border-[#032e92]">
          <option value="">No Period</option>
          {availablePeriods.value.map(p => <option key={p} value={p}>{p}</option>)}
        </select>}

      {/* {fund && (
        <div className="ml-auto text-xs text-gray-600 font-medium text-right w-full md:w-auto">
          ISIN: <span className="text-gray-900 font-bold">{fund.isin}</span><br />
          SIF: <span className="text-gray-900 font-bold">{fund.sifCode}</span>
        </div>
       )} */}
    </div>;
    };
  }
});
export default PlanSelector;
