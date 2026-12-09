import { useEffect, useMemo, useRef } from 'react';
import {
  SIP_AMOUNT_OPTIONS,
  buildCorpusMatrix,
} from '../../utils/sipCorpusUtils';

/**
 * Dark comparison matrix matching the reference table aesthetic with full
 * dynamic row, column, and intersection highlighting across all 64 pairs.
 */
export default function CorpusComparisonTable({ selectedTenure, selectedSip }) {
  const matrixRows = useMemo(() => buildCorpusMatrix(), []);
  const tableContainerRef = useRef(null);
  const activeCellRef = useRef(null);

  useEffect(() => {
    const container = tableContainerRef.current;
    const cell = activeCellRef.current;
    if (!container || !cell) return;
    // Scroll horizontally only so vertical modal position always stays at top
    if (container.scrollWidth > container.clientWidth) {
      const targetLeft =
        cell.offsetLeft - container.clientWidth / 2 + cell.offsetWidth / 2;
      container.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: 'smooth',
      });
    }
  }, [selectedTenure, selectedSip]);

  return (
    <div className="rounded-2xl overflow-hidden bg-[#111317] text-white border border-white/10 shadow-xl">
      <div className="px-4 sm:px-6 py-4 border-b border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 bg-[#16191f]">
        <div>
          <h4 className="text-sm sm:text-base font-bold text-white tracking-tight">
            Estimated Future Corpus Comparison Matrix
          </h4>
          <p className="text-xs text-gray-400 mt-0.5">
            Highlighted row ({selectedTenure} Years), column, and intersection cell for your SIP choice
          </p>
        </div>
        <div className="flex items-center gap-3 text-[12px] font-semibold text-gray-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-white/15 border border-white/25" />
            <span>Row / Column</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#032e92] ring-1 ring-blue-300" />
            <span>Selected Corpus</span>
          </span>
        </div>
      </div>

      <div ref={tableContainerRef} className="overflow-x-auto">
        <table className="w-full min-w-[780px] border-collapse text-left">
          <thead>
            <tr className="bg-[#181b21] border-b border-white/15">
              <th
                scope="col"
                className="sticky left-0 z-20 bg-[#181b21] py-3.5 px-4 text-xs font-extrabold uppercase tracking-wider text-gray-200 border-r border-white/10 whitespace-nowrap"
              >
                Tenure
              </th>
              {SIP_AMOUNT_OPTIONS.map((sip) => {
                const isColSelected = selectedSip === sip.amount;
                return (
                  <th
                    key={sip.amount}
                    scope="col"
                    className={`py-3.5 px-3 text-xs font-extrabold text-right whitespace-nowrap transition-colors duration-300 ${isColSelected
                      ? 'bg-[#032e92]/60 text-white'
                      : 'text-gray-200'
                      }`}
                  >
                    {sip.shortLabel}
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-white/10 text-xs sm:text-[13px]">
            {matrixRows.map((row) => {
              const isRowSelected = selectedTenure === row.years;
              return (
                <tr
                  key={row.years}
                  className={`transition-colors duration-300 ${isRowSelected ? 'bg-white/[0.07]' : 'hover:bg-white/[0.03]'
                    }`}
                >
                  <th
                    scope="row"
                    className={`sticky left-0 z-10 py-3.5 px-4 font-bold whitespace-nowrap border-r border-white/10 transition-colors duration-300 ${isRowSelected
                      ? 'bg-[#1c263b] text-blue-300'
                      : 'bg-[#111317] text-gray-200'
                      }`}
                  >
                    {row.label}
                  </th>

                  {row.cells.map((cell) => {
                    const isColSelected = selectedSip === cell.amount;
                    const isIntersection = isRowSelected && isColSelected;

                    return (
                      <td
                        key={`${row.years}-${cell.amount}`}
                        ref={isIntersection ? activeCellRef : null}
                        className={`py-3.5 px-3 text-right whitespace-nowrap tabular-nums transition-all duration-300 ${isIntersection
                          ? 'bg-[#032e92] text-white font-extrabold ring-2 ring-inset ring-blue-300 shadow-[0_0_22px_rgba(3,46,146,0.8)] relative z-10'
                          : isRowSelected || isColSelected
                            ? 'bg-white/[0.07] text-white font-semibold'
                            : 'text-gray-300 font-medium'
                          }`}
                      >
                        {cell.formatted}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
