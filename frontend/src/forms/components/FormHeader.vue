<script lang="jsx">
import { computed, defineComponent } from "vue";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faCheck, faLock } from "@fortawesome/free-solid-svg-icons";
const FormHeader = defineComponent({
	name: "FormHeader",
	inheritAttrs: false,
	props: ["title", "subtitle", "steps", "currentStep", "onStepClick", "customerName"],
	setup(props) {
		const title = computed(() => props.title);
		const subtitle = computed(() => props.subtitle);
		const steps = computed(() => (props.steps === undefined ? [] : props.steps));
		const currentStep = computed(() =>
			props.currentStep === undefined ? 0 : props.currentStep
		);
		const onStepClick = computed(() => props.onStepClick);
		const customerName = computed(() =>
			props.customerName === undefined ? "" : props.customerName
		);
		return () => {
			const progressPercent =
				steps.value.length > 1
					? Math.round((currentStep.value / (steps.value.length - 1)) * 100)
					: 100;
			return (
				<div class="bg-white border-b border-gray-100 shadow-2xs sticky top-0 z-30">
					{/* Top Brand Bar */}
					<div class="max-w-4xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between border-b border-gray-50">
						<div class="flex items-center gap-3">
							<div class="w-9 h-9 rounded-xl bg-gradient-to-br from-[#032e92] to-[#021d63] flex items-center justify-center text-white font-black text-sm tracking-tight shadow-xs">
								K
							</div>
							<div>
								<span class="font-extrabold text-sm sm:text-base tracking-tight text-gray-950 block leading-tight">
									KNAPS{" "}
									<span class="text-[#032e92] font-semibold text-xs sm:text-sm">
										FINANCIAL
									</span>
								</span>
								<span class="text-[10px] text-gray-600 font-medium block">
									AMFI Registered Mutual Fund Distributor
								</span>
							</div>
						</div>

						<div class="flex items-center gap-2">
							{customerName.value && (
								<span class="hidden md:inline-block text-xs text-gray-600 bg-slate-50 px-3 py-1 rounded-full border border-gray-200">
									Investor:{" "}
									<strong class="text-gray-900">{customerName.value}</strong>
								</span>
							)}
							<div class="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200/60">
								<FontAwesomeIcon icon={faLock} class="text-[10px]" />
								<span>256-bit Encrypted</span>
							</div>
						</div>
					</div>

					{/* Title & Step Header */}
					<div class="max-w-4xl mx-auto px-4 sm:px-6 pt-4 pb-3">
						<div class="flex items-start justify-between flex-wrap gap-2 mb-3">
							<div>
								<h1 class="text-base sm:text-lg font-extrabold text-gray-900 tracking-tight">
									{title.value}
								</h1>
								{subtitle.value && (
									<p class="text-xs text-gray-600 mt-0.5">{subtitle.value}</p>
								)}
							</div>
							{steps.value.length > 0 && (
								<span class="text-xs font-bold text-[#032e92] bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
									Step {currentStep.value + 1} of {steps.value.length}:{" "}
									{steps.value[currentStep.value]?.title || ""}
								</span>
							)}
						</div>

						{/* Multi-step progress bar */}
						{steps.value.length > 1 && (
							<div class="pt-1 pb-1">
								<div class="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
									<div
										class="bg-[#032e92] h-full transition-all duration-300 ease-out"
										style={{
											width: `${progressPercent}%`,
										}}
									/>
								</div>

								{/* Step Pills for Desktop */}
								<div class="hidden sm:flex items-center justify-between mt-2.5">
									{steps.value.map((s, idx) => {
										const isCompleted = idx < currentStep.value;
										const isCurrent = idx === currentStep.value;
										return (
											<button
												key={s.id || idx}
												type="button"
												onClick={() =>
													isCompleted &&
													onStepClick.value &&
													onStepClick.value(idx)
												}
												disabled={!isCompleted}
												class={`flex items-center gap-1.5 text-xs font-bold transition-colors ${
													isCurrent
														? "text-[#032e92]"
														: isCompleted
														? "text-emerald-700 hover:text-emerald-800 cursor-pointer"
														: "text-gray-600 cursor-default"
												}`}
											>
												<span
													class={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold transition-all ${
														isCurrent
															? "bg-[#032e92] text-white shadow-xs"
															: isCompleted
															? "bg-emerald-600 text-white"
															: "bg-gray-100 text-gray-600"
													}`}
												>
													{isCompleted ? (
														<FontAwesomeIcon icon={faCheck} />
													) : (
														idx + 1
													)}
												</span>
												<span class="truncate max-w-[110px]">
													{s.title}
												</span>
											</button>
										);
									})}
								</div>
							</div>
						)}
					</div>
				</div>
			);
		};
	},
});
export default FormHeader;
</script>
