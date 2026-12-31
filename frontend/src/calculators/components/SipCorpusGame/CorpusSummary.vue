<script lang="jsx">
import { computed, defineComponent, shallowRef } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faEye, faRotateLeft } from "@fortawesome/free-solid-svg-icons";
import { formatIndianCurrency, formatSummaryHeadline } from "@site/utils/sipCorpusUtils.js";
function useAnimatedValue(targetValue, durationMs = 650) {
	const displayValue = shallowRef(0);
	const setDisplayValue = updater(displayValue);
	const previousRef = shallowRef(0);
	onDependencies(
		() => {
			const startVal = previousRef.value;
			const endVal = Number(targetValue.value) || 0;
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
					previousRef.value = endVal;
				}
			};
			rafId = requestAnimationFrame(tick);
			return () => {
				if (rafId) cancelAnimationFrame(rafId);
				previousRef.value = endVal;
			};
		},
		() => [targetValue.value, durationMs]
	);
	return displayValue;
}
const CorpusSummary = defineComponent({
	name: "CorpusSummary",
	inheritAttrs: false,
	props: ["result", "onViewPickedCards", "onPlayAgain"],
	setup(props) {
		const result = computed(() => props.result);
		const onViewPickedCards = computed(() => props.onViewPickedCards);
		const onPlayAgain = computed(() => props.onPlayAgain);
		const animatedCorpus = useAnimatedValue(computed(() => result.value?.futureValue || 0));
		return () => {
			if (!result.value) return null;
			const summaryMetrics = [
				{
					label: "Monthly SIP",
					value: formatIndianCurrency(result.value.monthlySip),
					highlight: "text-gray-900",
				},
				{
					label: "Investment Tenure",
					value: `${result.value.years} Years`,
					highlight: "text-gray-900",
				},
				{
					label: "Estimated Total Investment",
					value: formatIndianCurrency(result.value.totalInvestment),
					highlight: "text-[#032e92]",
				},
				{
					label: "Estimated Wealth Gained",
					value: formatIndianCurrency(result.value.wealthGained),
					highlight: "text-emerald-700",
				},
			];
			return (
				<div class="rounded-2xl border border-[#032e92]/15 bg-gradient-to-br from-[#eef5ff] via-white to-[#f8fafc] p-5 sm:p-6 shadow-sm">
					<div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-5 border-b border-[#032e92]/10">
						<div>
							<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[12px] font-bold uppercase tracking-wider bg-[#032e92] text-white mb-2">
								Your Estimated Future Corpus
							</span>
							<div class="text-3xl sm:text-4xl font-extrabold text-[#032e92] tracking-tight tabular-nums">
								{formatSummaryHeadline(animatedCorpus.value)}
							</div>
						</div>

						<div class="flex items-center gap-2.5 flex-wrap shrink-0 self-start md:self-center">
							{onViewPickedCards.value && (
								<button
									type="button"
									onClick={onViewPickedCards.value}
									class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold border border-[#032e92]/30 text-[#032e92] bg-white hover:bg-[#eef5ff] transition-colors cursor-pointer shadow-2xs"
								>
									<FontAwesomeIcon icon={faEye} class="text-[12px]" />
									<span>View Picked Cards</span>
								</button>
							)}
							{onPlayAgain.value && (
								<button
									type="button"
									onClick={onPlayAgain.value}
									class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-[#032e92] text-white hover:bg-[#021d63] transition-colors cursor-pointer shadow-sm"
								>
									<FontAwesomeIcon icon={faRotateLeft} class="text-[12px]" />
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

					<div class="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4">
						{summaryMetrics.map((metric) => (
							<div
								key={metric.label}
								class="bg-white rounded-xl border border-gray-200/80 px-3.5 py-3 shadow-2xs"
							>
								<div class="text-[12px] font-semibold text-gray-500">
									{metric.label}
								</div>
								<div
									class={`text-sm sm:text-base font-extrabold mt-1 tabular-nums ${metric.highlight}`}
								>
									{metric.value}
								</div>
							</div>
						))}
					</div>
				</div>
			);
		};
	},
});
export default CorpusSummary;
</script>
