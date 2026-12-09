import { useEffect, useRef, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faRotateLeft } from '@fortawesome/free-solid-svg-icons';
import {
  formatIndianCurrency,
  formatSummaryHeadline,
} from '../../utils/sipCorpusUtils';

function useAnimatedValue(targetValue, durationMs = 650) {
  const [displayValue, setDisplayValue] = useState(0);
  const previousRef = useRef(0);

  useEffect(() => {
    const startVal = previousRef.current;
    const endVal = Number(targetValue) || 0;
    let rafId = null;
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      // Smooth ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      const current = startVal + (endVal - startVal) * eased;
      setDisplayValue(current);

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        previousRef.current = endVal;
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      previousRef.current = endVal;
    };
  }, [targetValue, durationMs]);

  return displayValue;
}

export default function CorpusSummary({ result, onViewPickedCards, onPlayAgain }) {
  const animatedCorpus = useAnimatedValue(result?.futureValue || 0);

  if (!result) return null;

  const summaryMetrics = [
    {
      label: 'Monthly SIP',
      value: formatIndianCurrency(result.monthlySip),
      highlight: 'text-gray-900',
    },
    {
      label: 'Investment Tenure',
      value: `${result.years} Years`,
      highlight: 'text-gray-900',
    },
    {
      label: 'Estimated Total Investment',
      value: formatIndianCurrency(result.totalInvestment),
      highlight: 'text-[#032e92]',
    },
    {
      label: 'Estimated Wealth Gained',
      value: formatIndianCurrency(result.wealthGained),
      highlight: 'text-emerald-700',
    },
  ];

  return (
    <div className="rounded-2xl border border-[#032e92]/15 bg-gradient-to-br from-[#eef5ff] via-white to-[#f8fafc] p-5 sm:p-6 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-5 border-b border-[#032e92]/10">
        <div>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[12px] font-bold uppercase tracking-wider bg-[#032e92] text-white mb-2">
            Your Estimated Future Corpus
          </span>
          <div className="text-3xl sm:text-4xl font-extrabold text-[#032e92] tracking-tight tabular-nums">
            {formatSummaryHeadline(animatedCorpus)}
          </div>

        </div>

        <div className="flex items-center gap-2.5 flex-wrap shrink-0 self-start md:self-center">
          {onViewPickedCards && (
            <button
              type="button"
              onClick={onViewPickedCards}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold border border-[#032e92]/30 text-[#032e92] bg-white hover:bg-[#eef5ff] transition-colors cursor-pointer shadow-2xs"
            >
              <FontAwesomeIcon icon={faEye} className="text-[12px]" />
              <span>View Picked Cards</span>
            </button>
          )}
          {onPlayAgain && (
            <button
              type="button"
              onClick={onPlayAgain}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-[#032e92] text-white hover:bg-[#021d63] transition-colors cursor-pointer shadow-sm"
            >
              <FontAwesomeIcon icon={faRotateLeft} className="text-[12px]" />
              <span>Play Again (Shuffle)</span>
            </button>
          )}
        </div>

        {/* <div className="bg-white/90 border border-[#032e92]/15 rounded-xl px-4 py-3 text-left md:text-right shrink-0 shadow-xs">
          <div className="text-[12px] font-bold uppercase tracking-wider text-gray-500">
            Exact Illustrative Value
          </div>
          <div className="text-base sm:text-lg font-extrabold text-gray-900 tabular-nums mt-0.5">
            {formatIndianCurrency(result.futureValue)}
          </div>
          <div className="text-[12px] font-semibold text-[#032e92] mt-0.5">
            @ {result.annualReturnPct}% p.a. CAGR ({result.months} monthly SIPs)
          </div>
        </div> */}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4">
        {summaryMetrics.map((metric) => (
          <div
            key={metric.label}
            className="bg-white rounded-xl border border-gray-200/80 px-3.5 py-3 shadow-2xs"
          >
            <div className="text-[12px] font-semibold text-gray-500">
              {metric.label}
            </div>
            <div className={`text-sm sm:text-base font-extrabold mt-1 tabular-nums ${metric.highlight}`}>
              {metric.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
