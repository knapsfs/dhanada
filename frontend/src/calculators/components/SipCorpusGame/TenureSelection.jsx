import { computed, defineComponent } from "vue";
import SelectionSectionCard from "@site/calculators/components/SipCorpusGame/SelectionSectionCard.jsx";
const TenureSelection = defineComponent({
  name: "TenureSelection",
  inheritAttrs: false,
  props: ["options", "selectedIndex", "shuffleKey", "onSelectIndex"],
  setup(props) {
    const options = computed(() => props.options);
    const selectedIndex = computed(() => props.selectedIndex);
    const shuffleKey = computed(() => props.shuffleKey);
    const onSelectIndex = computed(() => props.onSelectIndex);
    return () => {
      return <SelectionSectionCard
      // stepLabel="Step 1 of 2 · Investment Tenure"
      title="Pick Your Investment Tenure" subtitle="Tap any playing card in the fan to flip & reveal your hidden tenure" options={options.value} selectedIndex={selectedIndex.value} shuffleKey={shuffleKey.value} deckAccent="blue" getLabel={opt => opt.label} onSelectIndex={onSelectIndex.value} />;
    };
  }
});
export default TenureSelection;
