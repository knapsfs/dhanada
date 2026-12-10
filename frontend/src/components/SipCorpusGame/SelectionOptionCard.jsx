import { useState } from 'react';
import { motion } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faQuestion, faStar } from '@fortawesome/free-solid-svg-icons';

// 8-card hand arc angles & vertical offsets matching a fanned hand of playing cards
const FAN_LAYOUT = [
  { rotate: -11, y: 20 },
  { rotate: -7.5, y: 11 },
  { rotate: -4.5, y: 4 },
  { rotate: -1.5, y: 0 },
  { rotate: 1.5, y: 0 },
  { rotate: 4.5, y: 4 },
  { rotate: 7.5, y: 11 },
  { rotate: 11, y: 20 },
];

/**
 * Tall vertical rectangular 3D-flip playing card positioned along a curved fan.
 * Keeps card value hidden behind the KNAPS playing-card back until flipped.
 */
export default function SelectionOptionCard({
  label,
  selected,
  disabled,
  index = 0,
  deckAccent = 'blue',
  standalone = false,
  onClick,
}) {
  const [hovered, setHovered] = useState(false);

  const isBlueDeck = deckAccent === 'blue';
  const fanSlot = FAN_LAYOUT[index] || { rotate: 0, y: 0 };

  const cardBackGradient = isBlueDeck
    ? 'from-[#021d63] via-[#032e92] to-[#0a4fd4]'
    : 'from-[#1e1b4b] via-[#312e81] to-[#032e92]';

  const cardSizeClass = standalone
    ? 'w-32 h-46 sm:w-36 sm:h-52'
    : 'w-[66px] h-[98px] sm:w-[92px] sm:h-[134px] md:w-[108px] md:h-[156px] lg:w-[130px] lg:h-[188px]';

  const overlapClass =
    standalone || index === 0 ? '' : '-ml-[38px] sm:-ml-8 md:-ml-8 lg:-ml-6';

  const targetRotate = standalone ? 0 : selected ? fanSlot.rotate * 0.35 : fanSlot.rotate;
  const targetY = standalone ? 0 : selected ? fanSlot.y - 16 : fanSlot.y;
  const zIndex = standalone ? 10 : hovered ? 40 : selected ? 35 : index + 1;

  return (
    <motion.div
      initial={{
        opacity: 0,
        y: (standalone ? 0 : fanSlot.y) + 28,
        scale: 0.9,
        rotate: standalone ? 0 : fanSlot.rotate - 4,
      }}
      animate={{
        opacity: 1,
        y: targetY,
        scale: 1,
        rotate: targetRotate,
      }}
      whileHover={
        !disabled && !selected && !standalone
          ? { y: fanSlot.y - 18, scale: 1.06, rotate: fanSlot.rotate * 0.6 }
          : {}
      }
      transition={{
        duration: 0.35,
        delay: standalone ? 0 : index * 0.045,
        ease: [0.22, 1, 0.36, 1],
      }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      style={{
        perspective: 1000,
        transformOrigin: 'bottom center',
        zIndex,
      }}
      className={`relative shrink-0 ${cardSizeClass} ${overlapClass}`}
    >
      <motion.button
        type="button"
        disabled={disabled && !selected}
        aria-pressed={selected}
        aria-label={selected ? `Revealed card: ${label}` : `Mystery card ${index + 1}`}
        onClick={onClick}
        whileTap={!disabled && !selected ? { scale: 0.96 } : {}}
        animate={{
          rotateY: selected ? 180 : 0,
        }}
        transition={{
          duration: 0.55,
          ease: [0.16, 1, 0.3, 1],
        }}
        style={{ transformStyle: 'preserve-3d' }}
        className={`relative w-full h-full rounded-xl sm:rounded-2xl transition-opacity duration-300 ${
          disabled && !selected
            ? 'opacity-65 cursor-not-allowed'
            : selected
              ? 'cursor-default'
              : 'cursor-pointer'
        }`}
      >
        {/* CARD BACK (Crisp White Playing-Card Border + Branded Mystery Pattern) */}
        <div
          style={{ backfaceVisibility: 'hidden' }}
          className={`absolute inset-0 rounded-xl sm:rounded-2xl bg-white p-[3px] sm:p-1.5 shadow-[0_10px_24px_rgba(0,0,0,0.38)] border ${
            !disabled && !selected && hovered
              ? 'border-amber-300 ring-2 ring-amber-300/60'
              : 'border-white/90'
          } select-none transition-all duration-200`}
        >
          <div
            className={`relative w-full h-full rounded-lg sm:rounded-xl bg-gradient-to-br ${cardBackGradient} border border-white/25 p-1.5 sm:p-2 flex flex-col items-center justify-between overflow-hidden`}
          >
            {/* Inner Playing Card Frame */}
            <div className="absolute inset-1 sm:inset-1.5 rounded-md sm:rounded-lg border border-white/20 pointer-events-none" />

            {/* Top Corner Pip */}
            <div className="relative z-10 w-full flex items-center justify-between px-0.5 text-[7px] sm:text-[9px] font-extrabold tracking-widest text-white/85 uppercase leading-none">
              <span>K</span>
              <span className="hidden sm:inline text-white/65">#{index + 1}</span>
            </div>

            {/* Center Playing Card Crest */}
            <div className="relative z-10 flex flex-col items-center gap-1 sm:gap-1.5">
              <div className="w-7 h-7 sm:w-10 sm:h-10 md:w-11 md:h-11 rounded-full bg-white/15 border border-white/35 flex items-center justify-center text-white shadow-inner">
                <FontAwesomeIcon icon={faQuestion} className="text-[11px] sm:text-sm md:text-base" />
              </div>
              <span className="hidden md:block text-[8px] font-extrabold tracking-[0.18em] text-blue-100/90 uppercase">
                KNAPS
              </span>
            </div>

            {/* Bottom Corner Pip */}
            <div className="relative z-10 w-full flex items-center justify-between px-0.5 text-[7px] sm:text-[8px] font-bold text-blue-100/85 uppercase leading-none">
              <span className="truncate">{disabled ? 'Locked' : 'Pick'}</span>
              <span className="rotate-180">K</span>
            </div>
          </div>
        </div>

        {/* CARD FRONT (Classic White Rectangular Playing Card Face) */}
        <div
          style={{
            backfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
          className="absolute inset-0 rounded-xl sm:rounded-2xl bg-white border-2 border-[#032e92] shadow-[0_16px_34px_rgba(3,46,146,0.45)] ring-2 sm:ring-4 ring-amber-300/75 p-1.5 sm:p-2.5 flex flex-col items-center justify-between overflow-hidden select-none"
        >
          {/* Subtle Inner Face Tint */}
          <div className="absolute inset-1 sm:inset-1.5 rounded-lg bg-gradient-to-br from-white via-[#f5f9ff] to-[#e6f0ff] border border-[#032e92]/15 pointer-events-none" />

          {/* Top Playing-Card Corner Index */}
          <div className="relative z-10 w-full flex items-start justify-between">
            <div className="flex flex-col items-center leading-none">
              <span className="text-[8px] sm:text-[10px] font-extrabold text-[#032e92] uppercase tracking-wider">
                KNAPS
              </span>
            </div>
            <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#032e92] text-white flex items-center justify-center shadow-xs">
              <FontAwesomeIcon icon={faCheck} className="text-[8px] sm:text-[9px]" />
            </span>
          </div>

          {/* Center Revealed Value */}
          <div className="relative z-10 text-center px-0.5 my-auto">
            {selected && (
              <span className="block text-[11px] sm:text-sm md:text-base lg:text-lg font-extrabold text-[#032e92] tracking-tight leading-tight">
                {label}
              </span>
            )}
          </div>

          {/* Bottom Inverted Corner Mark */}
          <div className="relative z-10 w-full flex items-center justify-between">
            <div className="inline-flex items-center gap-1 text-[8px] sm:text-[9px] font-bold text-emerald-700 uppercase tracking-wider">
              <FontAwesomeIcon icon={faStar} className="text-[7px] sm:text-[8px]" />
              <span>Picked</span>
            </div>
            <span className="text-[8px] sm:text-[10px] font-extrabold text-[#032e92]/50 rotate-180 uppercase">
              K
            </span>
          </div>
        </div>
      </motion.button>
    </motion.div>
  );
}
