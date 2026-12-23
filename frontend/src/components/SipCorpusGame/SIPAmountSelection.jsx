import SelectionSectionCard from './SelectionSectionCard';

export default function SIPAmountSelection({
  options,
  selectedIndex,
  shuffleKey,
  onSelectIndex,
}) {
  return (
    <SelectionSectionCard
      // stepLabel="Step 2 of 2 · Monthly SIP"
      title="Pick Your Monthly SIP Amount"
      subtitle="Now tap one card in this fresh deck to reveal your monthly SIP amount"
      options={options}
      selectedIndex={selectedIndex}
      shuffleKey={shuffleKey}
      deckAccent="indigo"
      getLabel={(opt) => opt.label}
      onSelectIndex={onSelectIndex}
    />
  );
}
