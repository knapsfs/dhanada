<script lang="jsx">
import { computed, defineComponent } from "vue";
import SelectionOptionCard from "@site/calculators/components/SipCorpusGame/SelectionOptionCard.vue";

/**
 * 8-card curved fanned hand over a card-table felt backdrop.
 * Locks all remaining face-down cards as soon as the player picks 1 card.
 */
const SelectionSectionCard = defineComponent({
	name: "SelectionSectionCard",
	inheritAttrs: false,
	props: [
		"stepLabel",
		"title",
		"subtitle",
		"options",
		"selectedIndex",
		"shuffleKey",
		"deckAccent",
		"getLabel",
		"onSelectIndex",
	],
	setup(props) {
		const stepLabel = computed(() => props.stepLabel);
		const title = computed(() => props.title);
		const subtitle = computed(() => props.subtitle);
		const options = computed(() => props.options);
		const selectedIndex = computed(() => props.selectedIndex);
		const shuffleKey = computed(() => props.shuffleKey);
		const deckAccent = computed(() =>
			props.deckAccent === undefined ? "blue" : props.deckAccent
		);
		const getLabel = computed(() => props.getLabel);
		const onSelectIndex = computed(() => props.onSelectIndex);
		return () => {
			const isLocked = selectedIndex.value !== null;
			const revealedLabel =
				isLocked && options.value[selectedIndex.value]
					? getLabel.value(options.value[selectedIndex.value])
					: null;
			return (
				<section class="relative overflow-hidden rounded-2xl border border-emerald-900/40 bg-gradient-to-b from-[#0b5a2f] via-[#064322] to-[#032914] p-4 sm:p-6 shadow-[0_16px_40px_rgba(2,44,34,0.28)]">
					{/* Subtle Felt Radial Highlight */}
					<div
						class="pointer-events-none absolute inset-0 opacity-60"
						style={{
							background:
								"radial-gradient(ellipse at 50% 45%, rgba(52, 211, 153, 0.16) 0%, rgba(6, 78, 59, 0) 68%)",
						}}
					/>

					{/* Deck Header */}
					<div class="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-center sm:text-left">
						<div>
							{/* {stepLabel && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-white/15 text-emerald-100 border border-white/20 mb-1.5">
              {stepLabel}
            </span>
           )} */}
							<h3 class="text-base sm:text-lg font-extrabold text-white tracking-tight">
								{title.value}
							</h3>
							{subtitle.value && (
								<p class="text-xs sm:text-[13px] text-emerald-100/80 mt-0.5">
									{subtitle.value}
								</p>
							)}
						</div>

						<div class="shrink-0">
							{isLocked ? (
								<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-white text-[#032e92] shadow-md">
									Revealed: {revealedLabel}
								</span>
							) : (
								<span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-black/25 text-emerald-100 border border-white/15">
									Pick 1 of 8 mystery cards
								</span>
							)}
						</div>
					</div>

					{/* Curved Fanned 8-Card Hand */}
					<div
						key={shuffleKey.value}
						class="relative z-10 pt-8 pb-10 sm:pt-10 sm:pb-12 flex items-end justify-center overflow-visible"
					>
						<div class="inline-flex items-end justify-center">
							{options.value.map((opt, idx) => (
								<SelectionOptionCard
									key={`${shuffleKey.value}-${idx}`}
									index={idx}
									label={getLabel.value(opt)}
									selected={selectedIndex.value === idx}
									disabled={isLocked}
									deckAccent={deckAccent.value}
									onClick={() => {
										if (!isLocked) onSelectIndex.value(idx);
									}}
								/>
							))}
						</div>
					</div>
				</section>
			);
		};
	},
});
export default SelectionSectionCard;
</script>
