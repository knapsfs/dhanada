import { computed, defineComponent } from "vue";
import SelectionSectionCard from "@site/calculators/components/SipCorpusGame/SelectionSectionCard.jsx";
const SIPAmountSelection = defineComponent({
  name: "SIPAmountSelection",
  inheritAttrs: false,
  props: ["options", "selectedIndex", "shuffleKey", "onSelectIndex"],
  setup(props) {
    const options = computed(() => props.options);
    const selectedIndex = computed(() => props.selectedIndex);
    const shuffleKey = computed(() => props.shuffleKey);
    const onSelectIndex = computed(() => props.onSelectIndex);
    return () => {
      return <SelectionSectionCard
      // stepLabel="Step 2 of 2 · Monthly SIP"
      title="Pick Your Monthly SIP Amount" subtitle="Now tap one card in this fresh deck to reveal your monthly SIP amount" options={options.value} selectedIndex={selectedIndex.value} shuffleKey={shuffleKey.value} deckAccent="indigo" getLabel={opt => opt.label} onSelectIndex={onSelectIndex.value} />;
    };
  }
});
export default SIPAmountSelection;
