import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faCalculator,
  faCircleInfo,
  faShuffle,
} from '@fortawesome/free-solid-svg-icons';
import {
  ASSUMED_ANNUAL_RETURN,
  SIP_AMOUNT_OPTIONS,
  TENURE_OPTIONS,
  calculateSIPCorpus,
  shuffleArray,
} from '../../utils/sipCorpusUtils';
import TenureSelection from './TenureSelection';
import SIPAmountSelection from './SIPAmountSelection';
import CorpusSummary from './CorpusSummary';
import InvestmentBreakdown from './InvestmentBreakdown';
import CorpusComparisonTable from './CorpusComparisonTable';

/**
 * Interactive Mystery Card-Picking SIP Estimated Future Corpus Game inside MysteryBox.
 */
export default function SIPCorpusGame() {
  const [shuffleKey, setShuffleKey] = useState(1);
  const [tenureDeck, setTenureDeck] = useState(() => shuffleArray(TENURE_OPTIONS));
  const [sipDeck, setSipDeck] = useState(() => shuffleArray(SIP_AMOUNT_OPTIONS));

  const [pickedTenureIdx, setPickedTenureIdx] = useState(null);
  const [pickedSipIdx, setPickedSipIdx] = useState(null);
  const [showResults, setShowResults] = useState(false);

  const topRef = useRef(null);

  const selectedTenureOption =
    pickedTenureIdx !== null ? tenureDeck[pickedTenureIdx] : null;
  const selectedSipOption =
    pickedSipIdx !== null ? sipDeck[pickedSipIdx] : null;

  const canCalculate = Boolean(selectedTenureOption && selectedSipOption);

  const calculatedResult = useMemo(() => {
    if (!showResults || !selectedTenureOption || !selectedSipOption) return null;
    return calculateSIPCorpus(
      selectedSipOption.amount,
      selectedTenureOption.years,
      ASSUMED_ANNUAL_RETURN
    );
  }, [showResults, selectedTenureOption, selectedSipOption]);

  const scrollToGameTop = () => {
    const resetParentScroll = () => {
      let el = topRef.current?.parentElement;
      while (el) {
        const style = window.getComputedStyle(el);
        if (
          (style.overflowY === 'auto' || style.overflowY === 'scroll') &&
          el.scrollHeight > el.clientHeight
        ) {
          el.scrollTo({ top: 0, behavior: 'auto' });
        }
        el = el.parentElement;
      }
    };

    resetParentScroll();
    requestAnimationFrame(resetParentScroll);
  };

  useEffect(() => {
    scrollToGameTop();
    // Re-run after AnimatePresence mode="wait" swaps content (~280ms)
    const timer = setTimeout(scrollToGameTop, 300);
    return () => clearTimeout(timer);
  }, [showResults, shuffleKey]);

  const handleCalculate = () => {
    if (!canCalculate) return;
    setShowResults(true);
    scrollToGameTop();
  };

  const handleBackToPickedCards = () => {
    setShowResults(false);
    scrollToGameTop();
  };

  const handleResetGame = () => {
    setTenureDeck(shuffleArray(TENURE_OPTIONS));
    setSipDeck(shuffleArray(SIP_AMOUNT_OPTIONS));
    setPickedTenureIdx(null);
    setPickedSipIdx(null);
    setShowResults(false);
    setShuffleKey((k) => k + 1);
    scrollToGameTop();
  };

  const pickedCount = (pickedTenureIdx !== null ? 1 : 0) + (pickedSipIdx !== null ? 1 : 0);

  return (
    <div ref={topRef} className="space-y-5">
      {/* Game Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-gray-900 tracking-tight">
            Mystery SIP Corpus Card Game
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 mt-0.5">
            {showResults
              ? 'Your flipped mystery pair and full corpus matrix across all 64 SIP combinations.'
              : 'Flip one mystery card from each shuffled deck to discover your future corpus.'}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#eef5ff] text-[#032e92] border border-[#032e92]/15 whitespace-nowrap">
            <FontAwesomeIcon icon={faCalculator} className="text-[12px]" />
            <span>{ASSUMED_ANNUAL_RETURN}% p.a. Illustrative Return</span>
          </span>

        </div>
      </div>

      <AnimatePresence mode="wait">
        {!showResults ? (
          <motion.div
            key="card-picking-stage"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
            className="space-y-5"
          >
            {/* Revealed Mystery Combo Status Bar */}
            {/* <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#eef5ff]/70 border border-[#032e92]/15 rounded-2xl px-4 py-3">
              <div className="flex items-center gap-2.5 flex-wrap text-xs sm:text-sm">
                <span className="font-bold text-gray-700">Your Mystery Hand:</span>
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full font-extrabold text-xs border transition-all ${selectedTenureOption
                    ? 'bg-[#032e92] text-white border-[#032e92] shadow-xs'
                    : 'bg-white text-gray-500 border-dashed border-gray-300'
                    }`}
                >
                  {selectedTenureOption ? selectedTenureOption.label : '? Years'}
                </span>
                <span className="text-gray-400 font-bold">&times;</span>
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full font-extrabold text-xs border transition-all ${selectedSipOption
                    ? 'bg-[#032e92] text-white border-[#032e92] shadow-xs'
                    : 'bg-white text-gray-500 border-dashed border-gray-300'
                    }`}
                >
                  {selectedSipOption ? `${selectedSipOption.label} / mo` : '? Monthly SIP'}
                </span>
              </div>

              <span className="text-xs font-bold text-[#032e92]">
                {pickedCount}/2 Cards Revealed
              </span>
            </div> */}

            {/* Two 8-Card Shuffled Mystery Sections */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
              <TenureSelection
                options={tenureDeck}
                selectedIndex={pickedTenureIdx}
                shuffleKey={`t-${shuffleKey}`}
                onSelectIndex={(idx) => {
                  if (pickedTenureIdx === null) setPickedTenureIdx(idx);
                }}
              />
              <SIPAmountSelection
                options={sipDeck}
                selectedIndex={pickedSipIdx}
                shuffleKey={`s-${shuffleKey}`}
                onSelectIndex={(idx) => {
                  if (pickedSipIdx === null) setPickedSipIdx(idx);
                }}
              />
            </div>

            {/* Reveal Calculate CTA ONLY once both cards are flipped */}
            <AnimatePresence>
              {canCalculate && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: 10 }}
                  transition={{ type: 'spring', damping: 20, stiffness: 280 }}
                  className="flex flex-col items-center gap-2 pt-1"
                >
                  <button
                    type="button"
                    onClick={handleCalculate}
                    className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full text-sm font-bold bg-[#032e92] hover:bg-[#021d63] text-white shadow-[0_8px_22px_rgba(3,46,146,0.34)] hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                  >
                    <span>Calculate My Future Corpus</span>
                    {/* <FontAwesomeIcon icon={faArrowRight} className="text-xs" /> */}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div
            key="results-stage"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.28 }}
            className="space-y-5"
          >
            {/* Estimated Corpus Summary */}
            <CorpusSummary
              result={calculatedResult}
              onViewPickedCards={handleBackToPickedCards}
              onPlayAgain={handleResetGame}
            />

            {/* Breakdown */}
            {/* <InvestmentBreakdown
              totalInvestment={calculatedResult.totalInvestment}
              wealthGained={calculatedResult.wealthGained}
              futureValue={calculatedResult.futureValue}
            /> */}

            {/* Dark Reference Corpus Table with Dynamic Row/Col/Cell Highlight */}
            <CorpusComparisonTable
              selectedTenure={selectedTenureOption.years}
              selectedSip={selectedSipOption.amount}
            />

            {/* Return Assumption Note & Disclaimer */}
            <div className="rounded-xl bg-[#f8fafc] border border-gray-200 p-3.5 sm:p-4 text-[12px] sm:text-xs text-gray-600 space-y-1.5 leading-relaxed">
              <p className="flex items-start gap-2">
                <FontAwesomeIcon
                  icon={faCircleInfo}
                  className="text-[#032e92] mt-0.5 shrink-0"
                />
                <span>
                  <strong className="text-gray-800">Assumption Note:</strong>{' '}
                  Calculations assume a {ASSUMED_ANNUAL_RETURN}% p.a. effective
                  annualized rate of return compounded monthly (
                  <code className="font-mono text-[12px] bg-gray-200/70 px-1 rounded">
                    r = (1.12)^(1/12) - 1
                  </code>
                  ) with regular end-of-month SIP installments. Values above are
                  illustrative estimates, not guaranteed returns.
                </span>
              </p>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
