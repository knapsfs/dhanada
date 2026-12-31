<script lang="jsx">
import { computed, defineComponent } from "vue";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faShieldHalved } from "@fortawesome/free-solid-svg-icons";
const RiskQuestionCard = defineComponent({
	name: "RiskQuestionCard",
	inheritAttrs: false,
	props: ["question", "selectedOptionText", "onSelect", "badge", "note", "readOnly", "error"],
	setup(props) {
		const question = computed(() => props.question);
		const selectedOptionText = computed(() => props.selectedOptionText);
		const onSelect = computed(() => props.onSelect);
		const badge = computed(() =>
			props.badge === undefined ? "Risk Assessment Question" : props.badge
		);
		const note = computed(() => props.note);
		const readOnly = computed(() => (props.readOnly === undefined ? false : props.readOnly));
		const error = computed(() => props.error);
		return () => {
			if (!question.value) return null;
			return (
				<div
					class={`bg-white rounded-2xl border p-5 transition-all ${
						error.value
							? "border-red-300 ring-2 ring-red-100 shadow-xs"
							: "border-gray-200/90 shadow-2xs hover:border-[#032e92]/30"
					}`}
				>
					<div class="flex items-start justify-between gap-3 mb-3 flex-wrap">
						<span class="text-[10px] font-bold uppercase text-[#032e92] bg-blue-50 px-2.5 py-0.5 rounded-md border border-blue-100 flex items-center gap-1.5">
							<FontAwesomeIcon icon={faShieldHalved} class="text-[9px]" />
							<span>
								{badge.value} (Q{question.value.id})
							</span>
						</span>
						{note.value && (
							<span class="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
								{note.value}
							</span>
						)}
					</div>

					<h3 class="text-sm font-bold text-gray-900 leading-snug mb-4">
						{question.value.title} <span class="text-red-500">*</span>
					</h3>

					<div class="space-y-2.5">
						{question.value.options.map((option, idx) => {
							const isSelected = selectedOptionText.value === option.text;
							return (
								<button
									key={idx}
									type="button"
									disabled={readOnly.value}
									onClick={() =>
										onSelect.value && onSelect.value(option.text, option.score)
									}
									class={`w-full p-3.5 rounded-xl border text-left transition-all flex items-center justify-between gap-3 ${
										readOnly.value
											? isSelected
												? "border-[#032e92] bg-blue-50/50 cursor-default"
												: "border-gray-100 opacity-60 cursor-default"
											: isSelected
											? "border-[#032e92] bg-blue-50/70 ring-2 ring-blue-100/70 shadow-2xs cursor-pointer"
											: "border-gray-200 hover:border-gray-300 hover:bg-slate-50/70 cursor-pointer"
									}`}
								>
									<div class="flex items-center gap-3">
										<div
											class={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-all ${
												isSelected
													? "border-[#032e92] bg-[#032e92]"
													: "border-gray-300 bg-white"
											}`}
										>
											{isSelected && (
												<div class="w-1.5 h-1.5 rounded-full bg-white" />
											)}
										</div>
										<span
											class={`text-xs font-semibold leading-relaxed ${
												isSelected
													? "text-[#032e92] font-bold"
													: "text-gray-900"
											}`}
										>
											{option.text}
										</span>
									</div>
								</button>
							);
						})}
					</div>

					{error.value && (
						<p class="text-xs text-red-600 font-semibold mt-2">{error.value}</p>
					)}
				</div>
			);
		};
	},
});
export default RiskQuestionCard;
</script>
