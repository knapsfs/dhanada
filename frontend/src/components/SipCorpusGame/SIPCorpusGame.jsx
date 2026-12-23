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
  // Sequential game flow: 'tenure' -> 'sip' -> 'results' (and 'review' via View Picked Cards)
  const [stage, setStage] = useState('tenure');
  const showResults = stage === 'results';
  const advanceTimerRef = useRef(null);

  const topRef = useRef(null);

  const selectedTenureOption =
    pickedTenureIdx !== null ? tenureDeck[pickedTenureIdx] : null;
  const selectedSipOption =
    pickedSipIdx !== null ? sipDeck[pickedSipIdx] : null;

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

  const clearAdvanceTimer = () => {
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  };

  useEffect(() => clearAdvanceTimer, []);

  useEffect(() => {
    scrollToGameTop();
    // Re-run after AnimatePresence mode="wait" swaps content (~280ms)
    const timer = setTimeout(scrollToGameTop, 300);
    return () => clearTimeout(timer);
  }, [stage, shuffleKey]);

  const handleSelectTenure = (idx) => {
    if (pickedTenureIdx !== null) return;
    setPickedTenureIdx(idx);
    clearAdvanceTimer();
    advanceTimerRef.current = setTimeout(() => {
      advanceTimerRef.current = null;
      setStage('sip');
    }, 950);
  };

  const handleSelectSip = (idx) => {
    if (pickedSipIdx !== null) return;
    setPickedSipIdx(idx);
    clearAdvanceTimer();
    advanceTimerRef.current = setTimeout(() => {
      advanceTimerRef.current = null;
      setStage('results');
      scrollToGameTop();
    }, 950);
  };

  const handleBackToResults = () => {
    clearAdvanceTimer();
    setStage('results');
    scrollToGameTop();
  };

  const handleBackToPickedCards = () => {
    clearAdvanceTimer();
    setStage('review');
    scrollToGameTop();
  };

  const handleResetGame = () => {
    clearAdvanceTimer();
    setTenureDeck(shuffleArray(TENURE_OPTIONS));
    setSipDeck(shuffleArray(SIP_AMOUNT_OPTIONS));
    setPickedTenureIdx(null);
    setPickedSipIdx(null);
    setStage('tenure');
    setShuffleKey((k) => k + 1);
    scrollToGameTop();
  };

  return (
    <div ref={topRef} className="space-y-5">
      {/* Game Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-lg sm:text-xl font-extrabold text-gray-900 tracking-tight">
            Mystery SIP Corpus Card Game
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 mt-0.5">
            {stage === 'results'
              ? 'Your flipped mystery pair and full corpus matrix across all 64 SIP combinations.'
              : stage === 'sip'
                ? 'Great pick! Now flip one card from this deck to reveal your monthly SIP amount.'
                : stage === 'review'
                  ? 'Review your two flipped playing cards below or shuffle for a new pair.'
                  : 'Flip one playing card from the fanned deck to reveal your investment tenure.'}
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

            {/* Sequential Two-Step Mystery Card Picking Flow */}
            <AnimatePresence mode="wait">
              {stage === 'tenure' && (
                <motion.div
                  key={`tenure-deck-${shuffleKey}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.28 }}
                  className="space-y-4"
                >
                  <TenureSelection
                    options={tenureDeck}
                    selectedIndex={pickedTenureIdx}
                    shuffleKey={`t-${shuffleKey}`}
                    onSelectIndex={handleSelectTenure}
                  />
                </motion.div>
              )}

              {stage === 'sip' && (
                <motion.div
                  key={`sip-deck-${shuffleKey}`}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-4"
                >
                  {/* Locked Tenure Pick Pill Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#eef5ff] border border-[#032e92]/15 px-3.5 py-2.5">
                    <div className="flex items-center gap-2 text-xs sm:text-sm">
                      <span className="font-semibold text-gray-600">Picked Tenure:</span>
                      <span className="inline-flex items-center px-3 py-0.5 rounded-full font-extrabold text-xs bg-[#032e92] text-white">
                        {selectedTenureOption?.label}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleResetGame}
                      className="text-xs font-bold text-[#032e92] hover:underline cursor-pointer"
                    >
                      Reshuffle &amp; Restart
                    </button>
                  </div>

                  <SIPAmountSelection
                    options={sipDeck}
                    selectedIndex={pickedSipIdx}
                    shuffleKey={`s-${shuffleKey}`}
                    onSelectIndex={handleSelectSip}
                  />
                </motion.div>
              )}

              {stage === 'review' && (
                <motion.div
                  key={`review-decks-${shuffleKey}`}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#eef5ff] border border-[#032e92]/15 px-4 py-2.5">
                    <div className="flex items-center gap-2 flex-wrap text-xs sm:text-sm font-bold text-[#032e92]">
                      <span>Picked Pair:</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#032e92] text-white text-xs">
                        {selectedTenureOption?.label}
                      </span>
                      <span className="text-gray-400">&times;</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#032e92] text-white text-xs">
                        {selectedSipOption?.label} / month
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={handleBackToResults}
                        className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#032e92] hover:bg-[#021d63] text-white transition-colors cursor-pointer"
                      >
                        Back to Results
                      </button>
                      <button
                        type="button"
                        onClick={handleResetGame}
                        className="text-xs font-bold text-[#032e92] hover:underline cursor-pointer"
                      >
                        Play Again (Shuffle)
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <TenureSelection
                      options={tenureDeck}
                      selectedIndex={pickedTenureIdx}
                      shuffleKey={`t-${shuffleKey}`}
                      onSelectIndex={() => {}}
                    />
                    <SIPAmountSelection
                      options={sipDeck}
                      selectedIndex={pickedSipIdx}
                      shuffleKey={`s-${shuffleKey}`}
                      onSelectIndex={() => {}}
                    />
                  </div>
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
