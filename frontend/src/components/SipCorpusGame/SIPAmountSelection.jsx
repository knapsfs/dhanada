import SelectionSectionCard from './SelectionSectionCard';

export default function SIPAmountSelection({
  options,
  selectedIndex,
  shuffleKey,
  onSelectIndex,
}) {
  return (
    <SelectionSectionCard
      stepLabel="Deck 2 · Monthly SIP"
      title="Pick Your Monthly SIP Amount"
      // subtitle="Flip one card to reveal a hidden monthly SIP from ₹5,000 to ₹3 Lakh"
      options={options}
      selectedIndex={selectedIndex}
      shuffleKey={shuffleKey}
      deckAccent="indigo"
      getLabel={(opt) => opt.label}
      onSelectIndex={onSelectIndex}
    />
  );
}
