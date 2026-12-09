import SelectionSectionCard from './SelectionSectionCard';

export default function TenureSelection({
  options,
  selectedIndex,
  shuffleKey,
  onSelectIndex,
}) {
  return (
    <SelectionSectionCard
      // stepLabel="Deck 1 · Tenure"
      title="Pick Your Investment Tenure"
      // subtitle="Flip one card to reveal a hidden tenure between 5 and 40 years"
      options={options}
      selectedIndex={selectedIndex}
      shuffleKey={shuffleKey}
      deckAccent="blue"
      getLabel={(opt) => opt.label}
      onSelectIndex={onSelectIndex}
    />
  );
}
