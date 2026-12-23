import SelectionSectionCard from './SelectionSectionCard';

export default function TenureSelection({
  options,
  selectedIndex,
  shuffleKey,
  onSelectIndex,
}) {
  return (
    <SelectionSectionCard
      // stepLabel="Step 1 of 2 · Investment Tenure"
      title="Pick Your Investment Tenure"
      subtitle="Tap any playing card in the fan to flip & reveal your hidden tenure"
      options={options}
      selectedIndex={selectedIndex}
      shuffleKey={shuffleKey}
      deckAccent="blue"
      getLabel={(opt) => opt.label}
      onSelectIndex={onSelectIndex}
    />
  );
}
