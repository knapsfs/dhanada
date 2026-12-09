import SelectionOptionCard from './SelectionOptionCard';

/**
 * Shared 8-card Mystery Deck section (4x2 on desktop, 2x4 on mobile).
 * Locks all remaining face-down cards as soon as the player picks 1 card.
 */
export default function SelectionSectionCard({
  stepLabel,
  title,
  subtitle,
  options,
  selectedIndex,
  shuffleKey,
  deckAccent = 'blue',
  getLabel,
  onSelectIndex,
}) {
  const isLocked = selectedIndex !== null;
  const revealedLabel = isLocked && options[selectedIndex] ? getLabel(options[selectedIndex]) : null;

  return (
    <section className="bg-[#f8fafc] border border-gray-200 rounded-2xl p-4 sm:p-5 flex flex-col justify-between shadow-xs">
      <div className="mb-3.5">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          {/* <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[12px] font-bold uppercase tracking-wider bg-[#eef5ff] text-[#032e92] border border-[#032e92]/15">
            {stepLabel}
          </span> */}
          {isLocked ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[12px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              Revealed: {revealedLabel}
            </span>
          ) : (
            <span className="text-[12px] font-semibold text-gray-500">
              Pick 1 of 8 mystery cards
            </span>
          )}
        </div>
        <h3 className="text-sm sm:text-base font-bold text-gray-900">{title}</h3>
        <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>
      </div>

      <div key={shuffleKey} className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        {options.map((opt, idx) => (
          <SelectionOptionCard
            key={`${shuffleKey}-${idx}`}
            index={idx}
            label={getLabel(opt)}
            selected={selectedIndex === idx}
            disabled={isLocked}
            deckAccent={deckAccent}
            onClick={() => {
              if (!isLocked) onSelectIndex(idx);
            }}
          />
        ))}
      </div>
    </section>
  );
}
