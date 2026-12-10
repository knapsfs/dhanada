import SelectionOptionCard from './SelectionOptionCard';

/**
 * 8-card curved fanned hand over a card-table felt backdrop.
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
    <section className="relative overflow-hidden rounded-2xl border border-emerald-900/40 bg-gradient-to-b from-[#0b5a2f] via-[#064322] to-[#032914] p-4 sm:p-6 shadow-[0_16px_40px_rgba(2,44,34,0.28)]">
      {/* Subtle Felt Radial Highlight */}
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            'radial-gradient(ellipse at 50% 45%, rgba(52, 211, 153, 0.16) 0%, rgba(6, 78, 59, 0) 68%)',
        }}
      />

      {/* Deck Header */}
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-center sm:text-left">
        <div>
          {/* {stepLabel && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-white/15 text-emerald-100 border border-white/20 mb-1.5">
              {stepLabel}
            </span>
          )} */}
          <h3 className="text-base sm:text-lg font-extrabold text-white tracking-tight">
            {title}
          </h3>
          {subtitle && (
            <p className="text-xs sm:text-[13px] text-emerald-100/80 mt-0.5">{subtitle}</p>
          )}
        </div>

        <div className="shrink-0">
          {isLocked ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-white text-[#032e92] shadow-md">
              Revealed: {revealedLabel}
            </span>
          ) : (
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-black/25 text-emerald-100 border border-white/15">
              Pick 1 of 8 mystery cards
            </span>
          )}
        </div>
      </div>

      {/* Curved Fanned 8-Card Hand */}
      <div
        key={shuffleKey}
        className="relative z-10 pt-8 pb-10 sm:pt-10 sm:pb-12 flex items-end justify-center overflow-visible"
      >
        <div className="inline-flex items-end justify-center">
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
      </div>
    </section>
  );
}
