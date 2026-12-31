<script lang="jsx">
import { shallowRef, computed, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import { AnimatePresence, motion } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faCalculator, faCircleInfo } from "@fortawesome/free-solid-svg-icons";
import {
	ASSUMED_ANNUAL_RETURN,
	SIP_AMOUNT_OPTIONS,
	TENURE_OPTIONS,
	calculateSIPCorpus,
	shuffleArray,
} from "@site/utils/sipCorpusUtils.js";
import TenureSelection from "@site/calculators/components/SipCorpusGame/TenureSelection.vue";
import SIPAmountSelection from "@site/calculators/components/SipCorpusGame/SIPAmountSelection.vue";
import CorpusSummary from "@site/calculators/components/SipCorpusGame/CorpusSummary.vue";

import CorpusComparisonTable from "@site/calculators/components/SipCorpusGame/CorpusComparisonTable.vue";

/**
 * Interactive Mystery Card-Picking SIP Estimated Future Corpus Game inside MysteryBox.
 */
const SIPCorpusGame = defineComponent({
	name: "SIPCorpusGame",
	inheritAttrs: false,
	setup() {
		const shuffleKey = shallowRef(1);
		const setShuffleKey = updater(shuffleKey);
		const tenureDeck = shallowRef((() => shuffleArray(TENURE_OPTIONS))());
		const setTenureDeck = updater(tenureDeck);
		const sipDeck = shallowRef((() => shuffleArray(SIP_AMOUNT_OPTIONS))());
		const setSipDeck = updater(sipDeck);
		const pickedTenureIdx = shallowRef(null);
		const setPickedTenureIdx = updater(pickedTenureIdx);
		const pickedSipIdx = shallowRef(null);
		const setPickedSipIdx = updater(pickedSipIdx);
		const stage = shallowRef("tenure");
		const setStage = updater(stage);
		const showResults = computed(() => stage.value === "results");
		const advanceTimerRef = shallowRef(null);
		const topRef = shallowRef(null);
		const selectedTenureOption = computed(() =>
			pickedTenureIdx.value !== null ? tenureDeck.value[pickedTenureIdx.value] : null
		);
		const selectedSipOption = computed(() =>
			pickedSipIdx.value !== null ? sipDeck.value[pickedSipIdx.value] : null
		);
		const calculatedResult = computed(() => {
			if (!showResults.value || !selectedTenureOption.value || !selectedSipOption.value)
				return null;
			return calculateSIPCorpus(
				selectedSipOption.value.amount,
				selectedTenureOption.value.years,
				ASSUMED_ANNUAL_RETURN
			);
		});
		const scrollToGameTop = () => {
			const resetParentScroll = () => {
				let el = topRef.value?.parentElement;
				while (el) {
					const style = window.getComputedStyle(el);
					if (
						(style.overflowY === "auto" || style.overflowY === "scroll") &&
						el.scrollHeight > el.clientHeight
					) {
						el.scrollTo({
							top: 0,
							behavior: "auto",
						});
					}
					el = el.parentElement;
				}
			};
			resetParentScroll();
			requestAnimationFrame(resetParentScroll);
		};
		const clearAdvanceTimer = () => {
			if (advanceTimerRef.value) {
				clearTimeout(advanceTimerRef.value);
				advanceTimerRef.value = null;
			}
		};
		onDependencies(
			() => clearAdvanceTimer,
			() => []
		);
		onDependencies(
			() => {
				scrollToGameTop();
				// Re-run after AnimatePresence mode="wait" swaps content (~280ms)
				const timer = setTimeout(scrollToGameTop, 300);
				return () => clearTimeout(timer);
			},
			() => [stage.value, shuffleKey.value]
		);
		return () => {
			const handleSelectTenure = (idx) => {
				if (pickedTenureIdx.value !== null) return;
				setPickedTenureIdx(idx);
				clearAdvanceTimer();
				advanceTimerRef.value = setTimeout(() => {
					advanceTimerRef.value = null;
					setStage("sip");
				}, 950);
			};
			const handleSelectSip = (idx) => {
				if (pickedSipIdx.value !== null) return;
				setPickedSipIdx(idx);
				clearAdvanceTimer();
				advanceTimerRef.value = setTimeout(() => {
					advanceTimerRef.value = null;
					setStage("results");
					scrollToGameTop();
				}, 950);
			};
			const handleBackToResults = () => {
				clearAdvanceTimer();
				setStage("results");
				scrollToGameTop();
			};
			const handleBackToPickedCards = () => {
				clearAdvanceTimer();
				setStage("review");
				scrollToGameTop();
			};
			const handleResetGame = () => {
				clearAdvanceTimer();
				setTenureDeck(shuffleArray(TENURE_OPTIONS));
				setSipDeck(shuffleArray(SIP_AMOUNT_OPTIONS));
				setPickedTenureIdx(null);
				setPickedSipIdx(null);
				setStage("tenure");
				setShuffleKey((k) => k + 1);
				scrollToGameTop();
			};
			return (
				<div ref={topRef} class="space-y-5">
					{/* Game Header */}
					<div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
						<div>
							<h2 class="text-lg sm:text-xl font-extrabold text-gray-900 tracking-tight">
								Mystery SIP Corpus Card Game
							</h2>
							<p class="text-xs sm:text-sm text-gray-600 mt-0.5">
								{stage.value === "results"
									? "Your flipped mystery pair and full corpus matrix across all 64 SIP combinations."
									: stage.value === "sip"
									? "Great pick! Now flip one card from this deck to reveal your monthly SIP amount."
									: stage.value === "review"
									? "Review your two flipped playing cards below or shuffle for a new pair."
									: "Flip one playing card from the fanned deck to reveal your investment tenure."}
							</p>
						</div>

						<div class="flex items-center gap-2 self-start sm:self-center">
							<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#eef5ff] text-[#032e92] border border-[#032e92]/15 whitespace-nowrap">
								<FontAwesomeIcon icon={faCalculator} class="text-[12px]" />
								<span>{ASSUMED_ANNUAL_RETURN}% p.a. Illustrative Return</span>
							</span>
						</div>
					</div>

					<AnimatePresence mode="wait">
						{!showResults.value ? (
							<motion.div
								key="card-picking-stage"
								initial={{
									opacity: 0,
									y: 12,
								}}
								animate={{
									opacity: 1,
									y: 0,
								}}
								exit={{
									opacity: 0,
									y: -12,
								}}
								transition={{
									duration: 0.25,
								}}
								class="space-y-5"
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
									{stage.value === "tenure" && (
										<motion.div
											key={`tenure-deck-${shuffleKey.value}`}
											initial={{
												opacity: 0,
												y: 12,
											}}
											animate={{
												opacity: 1,
												y: 0,
											}}
											exit={{
												opacity: 0,
												y: -14,
											}}
											transition={{
												duration: 0.28,
											}}
											class="space-y-4"
										>
											<TenureSelection
												options={tenureDeck.value}
												selectedIndex={pickedTenureIdx.value}
												shuffleKey={`t-${shuffleKey.value}`}
												onSelectIndex={handleSelectTenure}
											/>
										</motion.div>
									)}

									{stage.value === "sip" && (
										<motion.div
											key={`sip-deck-${shuffleKey.value}`}
											initial={{
												opacity: 0,
												y: 16,
											}}
											animate={{
												opacity: 1,
												y: 0,
											}}
											exit={{
												opacity: 0,
												y: -14,
											}}
											transition={{
												duration: 0.3,
											}}
											class="space-y-4"
										>
											{/* Locked Tenure Pick Pill Bar */}
											<div class="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#eef5ff] border border-[#032e92]/15 px-3.5 py-2.5">
												<div class="flex items-center gap-2 text-xs sm:text-sm">
													<span class="font-semibold text-gray-600">
														Picked Tenure:
													</span>
													<span class="inline-flex items-center px-3 py-0.5 rounded-full font-extrabold text-xs bg-[#032e92] text-white">
														{selectedTenureOption.value?.label}
													</span>
												</div>
												<button
													type="button"
													onClick={handleResetGame}
													class="text-xs font-bold text-[#032e92] hover:underline cursor-pointer"
												>
													Reshuffle &amp; Restart
												</button>
											</div>

											<SIPAmountSelection
												options={sipDeck.value}
												selectedIndex={pickedSipIdx.value}
												shuffleKey={`s-${shuffleKey.value}`}
												onSelectIndex={handleSelectSip}
											/>
										</motion.div>
									)}

									{stage.value === "review" && (
										<motion.div
											key={`review-decks-${shuffleKey.value}`}
											initial={{
												opacity: 0,
												y: 12,
											}}
											animate={{
												opacity: 1,
												y: 0,
											}}
											exit={{
												opacity: 0,
												y: -12,
											}}
											transition={{
												duration: 0.25,
											}}
											class="space-y-4"
										>
											<div class="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#eef5ff] border border-[#032e92]/15 px-4 py-2.5">
												<div class="flex items-center gap-2 flex-wrap text-xs sm:text-sm font-bold text-[#032e92]">
													<span>Picked Pair:</span>
													<span class="px-2.5 py-0.5 rounded-full bg-[#032e92] text-white text-xs">
														{selectedTenureOption.value?.label}
													</span>
													<span class="text-gray-400">&times;</span>
													<span class="px-2.5 py-0.5 rounded-full bg-[#032e92] text-white text-xs">
														{selectedSipOption.value?.label} / month
													</span>
												</div>

												<div class="flex items-center gap-3">
													<button
														type="button"
														onClick={handleBackToResults}
														class="px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#032e92] hover:bg-[#021d63] text-white transition-colors cursor-pointer"
													>
														Back to Results
													</button>
													<button
														type="button"
														onClick={handleResetGame}
														class="text-xs font-bold text-[#032e92] hover:underline cursor-pointer"
													>
														Play Again (Shuffle)
													</button>
												</div>
											</div>

											<div class="space-y-4">
												<TenureSelection
													options={tenureDeck.value}
													selectedIndex={pickedTenureIdx.value}
													shuffleKey={`t-${shuffleKey.value}`}
													onSelectIndex={() => {}}
												/>
												<SIPAmountSelection
													options={sipDeck.value}
													selectedIndex={pickedSipIdx.value}
													shuffleKey={`s-${shuffleKey.value}`}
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
								initial={{
									opacity: 0,
									y: 14,
								}}
								animate={{
									opacity: 1,
									y: 0,
								}}
								exit={{
									opacity: 0,
									y: -14,
								}}
								transition={{
									duration: 0.28,
								}}
								class="space-y-5"
							>
								{/* Estimated Corpus Summary */}
								<CorpusSummary
									result={calculatedResult.value}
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
									selectedTenure={selectedTenureOption.value.years}
									selectedSip={selectedSipOption.value.amount}
								/>

								{/* Return Assumption Note & Disclaimer */}
								<div class="rounded-xl bg-[#f8fafc] border border-gray-200 p-3.5 sm:p-4 text-[12px] sm:text-xs text-gray-600 space-y-1.5 leading-relaxed">
									<p class="flex items-start gap-2">
										<FontAwesomeIcon
											icon={faCircleInfo}
											class="text-[#032e92] mt-0.5 shrink-0"
										/>
										<span>
											<strong class="text-gray-800">Assumption Note:</strong>{" "}
											Calculations assume a {ASSUMED_ANNUAL_RETURN}% p.a.
											effective annualized rate of return compounded monthly
											(
											<code class="font-mono text-[12px] bg-gray-200/70 px-1 rounded">
												r = (1.12)^(1/12) - 1
											</code>
											) with regular end-of-month SIP installments. Values
											above are illustrative estimates, not guaranteed
											returns.
										</span>
									</p>
								</div>
							</motion.div>
						)}
					</AnimatePresence>
				</div>
			);
		};
	},
});
export default SIPCorpusGame;
</script>
