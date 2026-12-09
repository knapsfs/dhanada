import { motion } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faQuestion, faStar } from '@fortawesome/free-solid-svg-icons';

/**
 * 3D flip mystery game card.
 * Keeps card value hidden behind the KNAPS card back until the player flips it.
 */
export default function SelectionOptionCard({
  label,
  selected,
  disabled,
  index = 0,
  deckAccent = 'blue',
  onClick,
}) {
  const isBlueDeck = deckAccent === 'blue';

  const cardBackGradient = isBlueDeck
    ? 'from-[#021d63] via-[#032e92] to-[#0a4fd4]'
    : 'from-[#1e1b4b] via-[#312e81] to-[#032e92]';

  const hoverGlow = !disabled && !selected
    ? isBlueDeck
      ? 'hover:shadow-[0_10px_24px_rgba(3,46,146,0.35)] hover:border-blue-300'
      : 'hover:shadow-[0_10px_24px_rgba(67,56,202,0.35)] hover:border-indigo-300'
    : '';

  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.92, rotate: (index % 2 === 0 ? -1.5 : 1.5) }}
      animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
      transition={{
        duration: 0.35,
        delay: index * 0.04,
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{ perspective: 900 }}
      className="w-full"
    >
      <motion.button
        type="button"
        disabled={disabled && !selected}
        aria-pressed={selected}
        aria-label={selected ? `Revealed card: ${label}` : `Mystery card ${index + 1}`}
        onClick={onClick}
        whileHover={!disabled && !selected ? { y: -5, scale: 1.03 } : {}}
        whileTap={!disabled && !selected ? { scale: 0.96 } : {}}
        animate={{
          rotateY: selected ? 180 : 0,
        }}
        transition={{
          duration: 0.55,
          ease: [0.16, 1, 0.3, 1],
        }}
        style={{ transformStyle: 'preserve-3d' }}
        className={`relative w-full h-24 sm:h-28 rounded-xl transition-opacity duration-300 ${
          disabled && !selected
            ? 'opacity-45 cursor-not-allowed grayscale-[30%]'
            : selected
              ? 'cursor-default'
              : 'cursor-pointer'
        }`}
      >
        {/* CARD BACK (Hidden Mystery Face) */}
        <div
          style={{ backfaceVisibility: 'hidden' }}
          className={`absolute inset-0 rounded-xl bg-gradient-to-br ${cardBackGradient} border border-white/25 shadow-md ${hoverGlow} p-2 flex flex-col items-center justify-between overflow-hidden select-none transition-all duration-200`}
        >
          {/* Decorative Corner Pattern Rings */}
          <div className="absolute -right-4 -top-4 w-12 h-12 rounded-full border border-white/10 pointer-events-none" />
          <div className="absolute -left-4 -bottom-4 w-12 h-12 rounded-full border border-white/10 pointer-events-none" />

          {/* Top KNAPS Micro-Brand */}
          <div className="w-full flex items-center justify-between px-1 text-[9px] font-extrabold tracking-widest text-white/75 uppercase">
            <span>KNAPS</span>
            <span>#{index + 1}</span>
          </div>

          {/* Center Question Emblem */}
          <div className="w-9 h-9 rounded-full bg-white/15 border border-white/30 flex items-center justify-center text-white shadow-inner">
            <FontAwesomeIcon icon={faQuestion} className="text-sm" />
          </div>

          {/* Bottom Micro Hint */}
          <span className="text-[9px] font-bold tracking-wide text-blue-100/90 uppercase">
            {disabled ? 'Locked' : 'Tap to Flip'}
          </span>
        </div>

        {/* CARD FRONT (Revealed Secret Value) */}
        <div
          style={{
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
          className="absolute inset-0 rounded-xl bg-gradient-to-br from-white via-[#eef5ff] to-[#dbeafe] border-2 border-[#032e92] shadow-[0_8px_24px_rgba(3,46,146,0.28)] ring-2 ring-[#032e92]/20 p-2 flex flex-col items-center justify-between overflow-hidden select-none"
        >
          <div className="w-full flex items-center justify-between px-0.5">
            <span className="text-[9px] font-extrabold tracking-wider text-[#032e92]/80 uppercase">
              KNAPS
            </span>
            <span className="w-4 h-4 rounded-full bg-[#032e92] text-white flex items-center justify-center">
              <FontAwesomeIcon icon={faCheck} className="text-[8px]" />
            </span>
          </div>

          <div className="text-center px-1">
            {selected && (
              <span className="block text-sm sm:text-base font-extrabold text-[#032e92] tracking-tight leading-tight">
                {label}
              </span>
            )}
          </div>

          <div className="inline-flex items-center gap-1 text-[9px] font-bold text-emerald-700 uppercase tracking-wider">
            <FontAwesomeIcon icon={faStar} className="text-[8px]" />
            <span>Picked</span>
          </div>
        </div>
      </motion.button>
    </motion.div>
  );
}
