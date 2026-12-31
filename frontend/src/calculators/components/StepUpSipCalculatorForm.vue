<script lang="jsx">
import { computed, defineComponent } from "vue";
import { motion } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faCircleInfo } from "@fortawesome/free-solid-svg-icons";
const formatIndianNumber = (val) => {
	if (val === "" || val === null || val === undefined) return "";
	const str = String(val);
	if (str.includes(".")) {
		const [intPart, decPart] = str.split(".");
		const num = Number(intPart);
		return (isNaN(num) ? intPart : num.toLocaleString("en-IN")) + "." + decPart;
	}
	const num = Number(str);
	return isNaN(num) ? str : num.toLocaleString("en-IN");
};
const parseRawNumber = (rawStr) => {
	if (!rawStr) return "";
	const cleaned = rawStr.replace(/,/g, "").replace(/[^0-9.]/g, "");
	return cleaned;
};
const InputField = defineComponent({
	name: "InputField",
	inheritAttrs: false,
	props: [
		"id",
		"label",
		"prefix",
		"suffix",
		"value",
		"min",
		"max",
		"step",
		"onChange",
		"hint",
		"placeholder",
	],
	setup(props) {
		const id = computed(() => props.id);
		const label = computed(() => props.label);
		const prefix = computed(() => props.prefix);
		const suffix = computed(() => props.suffix);
		const value = computed(() => props.value);
		const min = computed(() => props.min);
		const max = computed(() => props.max);
		const step = computed(() => (props.step === undefined ? 1 : props.step));
		const onChange = computed(() => props.onChange);
		const hint = computed(() => props.hint);
		const placeholder = computed(() =>
			props.placeholder === undefined ? "" : props.placeholder
		);
		return () => {
			return (
				<div class="flex flex-col gap-1.5">
					<label
						for={id.value}
						class="text-xs font-bold text-gray-600 uppercase flex items-center gap-1.5"
					>
						{label.value}
						{hint.value && (
							<span title={hint.value} class="cursor-help">
								<FontAwesomeIcon
									icon={faCircleInfo}
									class="text-gray-300 text-xs"
								/>
							</span>
						)}
					</label>
					<div class="relative flex items-center">
						{prefix.value && (
							<span class="absolute left-3.5 text-sm font-bold text-gray-600 pointer-events-none z-10">
								{prefix.value}
							</span>
						)}
						<input
							id={id.value}
							type="text"
							inputMode="decimal"
							value={formatIndianNumber(value.value)}
							onInput={(e) => {
								const raw = parseRawNumber(e.target.value);
								if (raw === "") {
									onChange.value("");
								} else {
									const num = Number(raw);
									onChange.value(isNaN(num) ? raw : num);
								}
							}}
							class={`w-full py-3.5 rounded-xl border-2 border-[#e8edf7] bg-[#f7f9fc] text-gray-900 font-bold text-base focus:outline-none focus:border-[#032e92] focus:ring-4 focus:ring-[#032e92]/8 transition-all placeholder-gray-400 ${
								prefix.value ? "pl-8 pr-4" : suffix.value ? "pl-4 pr-12" : "px-4"
							}`}
							placeholder={placeholder.value}
						/>
						{suffix.value && (
							<span class="absolute right-3.5 text-sm font-bold text-gray-600 pointer-events-none">
								{suffix.value}
							</span>
						)}
					</div>
					<input
						type="range"
						min={min.value}
						max={max.value}
						step={step.value}
						value={
							value.value === "" || value.value === null || value.value === undefined
								? min.value
								: value.value
						}
						onInput={(e) => onChange.value(Number(e.target.value))}
						class="w-full h-1.5 rounded-full accent-[#032e92] cursor-pointer mt-1"
					/>
					<div class="flex justify-between text-xs text-gray-600 font-medium">
						<span>
							{prefix.value}
							{min.value?.toLocaleString("en-IN")}
							{suffix.value}
						</span>
						<span>
							{prefix.value}
							{max.value?.toLocaleString("en-IN")}
							{suffix.value}
						</span>
					</div>
				</div>
			);
		};
	},
});
const StepUpSipCalculatorForm = defineComponent({
	name: "StepUpSipCalculatorForm",
	inheritAttrs: false,
	props: ["inputs", "setInputs"],
	setup(props) {
		const inputs = computed(() => props.inputs);
		const setInputs = computed(() => props.setInputs);
		return () => {
			const handleChange = (key, val) =>
				setInputs.value((prev) => ({
					...prev,
					[key]: val,
				}));
			const isPct = inputs.value.stepUpType !== "amount";

			// Values display: when percentage is active, amount displays 0. When amount is active, percentage displays 0.
			const displayPct = isPct
				? inputs.value.stepUpPct === ""
					? ""
					: inputs.value.stepUpPct ?? inputs.value.stepUp ?? 10
				: 0;
			const displayAmt = !isPct
				? inputs.value.stepUpAmt === ""
					? ""
					: inputs.value.stepUpAmt ?? inputs.value.stepUp ?? 2000
				: 0;
			const handleSelectPct = () => {
				if (!isPct) {
					setInputs.value((prev) => ({
						...prev,
						stepUpType: "percentage",
						stepUpPct: prev.stepUpPct === "" ? "" : prev.stepUpPct || 10,
					}));
				}
			};
			const handleSelectAmt = () => {
				if (isPct) {
					setInputs.value((prev) => ({
						...prev,
						stepUpType: "amount",
						stepUpAmt: prev.stepUpAmt === "" ? "" : prev.stepUpAmt || 2000,
					}));
				}
			};
			return (
				<section class="bg-[#f7f9fc] pb-6">
					<div class="max-w-7xl mx-auto px-6 lg:px-8">
						<motion.div
							initial={{
								opacity: 0,
								y: 20,
							}}
							animate={{
								opacity: 1,
								y: 0,
							}}
							transition={{
								duration: 0.6,
							}}
							class="bg-white rounded-3xl shadow-xl shadow-blue-900/8 border border-[#e8edf7] p-6 lg:p-8"
						>
							{/* Header with Title */}
							{/* <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[#e8edf7]">
            <div className="w-10 h-10 rounded-2xl bg-[#eef4ff] flex items-center justify-center">
              <FontAwesomeIcon icon={faCalculator} className="text-[#032e92] text-sm" />
            </div>
            <div>
              <h2 className="font-bold text-gray-900 text-lg">Step Up SIP Calculator</h2>
              <p className="text-xs text-gray-600 font-medium">Results update instantly as you type</p>
            </div>
           </div> */}

							{/* Main Inputs */}
							<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
								<InputField
									id="monthly-investment"
									label="Monthly Investment"
									prefix="₹"
									value={inputs.value.monthlyInvestment}
									min={500}
									max={500000}
									step={500}
									onChange={(v) => handleChange("monthlyInvestment", v)}
									// hint="Initial monthly SIP amount"
								/>

								{/* Annual Step Up - Split Two-Part Input (Percentage & Amount) */}
								<div class="flex flex-col gap-1.5">
									<label class="text-xs font-bold text-gray-600 uppercase flex items-center gap-1.5">
										Annual Step Up
										{/* <span title="Increase your SIP every year by percentage or fixed amount" className="cursor-help">
                  <FontAwesomeIcon icon={faCircleInfo} className="text-gray-300 text-xs" />
                 </span> */}
									</label>

									{/* Divided Input Container */}
									<div class="grid grid-cols-2 gap-1.5 bg-[#f7f9fc] p-1 rounded-xl border-2 border-[#e8edf7]">
										{/* 1. Percentage Half */}
										<div
											onClick={handleSelectPct}
											class={`relative flex items-center rounded-lg px-2.5 py-2 transition-all cursor-pointer ${
												isPct
													? "bg-white shadow-sm border border-[#032e92]/30 ring-2 ring-[#032e92]/10"
													: "bg-transparent opacity-40 hover:opacity-75"
											}`}
										>
											<input
												id="step-up-pct"
												type="text"
												inputMode="decimal"
												value={formatIndianNumber(displayPct)}
												onInput={(e) => {
													const raw = parseRawNumber(e.target.value);
													setInputs.value((prev) => ({
														...prev,
														stepUpType: "percentage",
														stepUpPct: raw === "" ? "" : Number(raw),
													}));
												}}
												onFocus={handleSelectPct}
												class="w-full bg-transparent text-gray-900 font-bold text-sm sm:text-base focus:outline-none pr-4 cursor-pointer"
												placeholder="10"
											/>
											<span class="absolute right-2 text-lg font-bold text-gray-600 pointer-events-none">
												%
											</span>
										</div>

										{/* 2. Amount Half */}
										<div
											onClick={handleSelectAmt}
											class={`relative flex items-center rounded-lg px-2.5 py-2 transition-all cursor-pointer ${
												!isPct
													? "bg-white shadow-sm border border-[#032e92]/30 ring-2 ring-[#032e92]/10"
													: "bg-transparent opacity-40 hover:opacity-75"
											}`}
										>
											<span class="absolute left-2 text-lg font-bold text-gray-600 pointer-events-none">
												₹
											</span>
											<input
												id="step-up-amt"
												type="text"
												inputMode="decimal"
												value={formatIndianNumber(displayAmt)}
												onInput={(e) => {
													const raw = parseRawNumber(e.target.value);
													setInputs.value((prev) => ({
														...prev,
														stepUpType: "amount",
														stepUpAmt: raw === "" ? "" : Number(raw),
													}));
												}}
												onFocus={handleSelectAmt}
												class="w-full bg-transparent text-gray-900 font-bold text-sm sm:text-base focus:outline-none pl-3.5 cursor-pointer"
												placeholder="2,000"
											/>
										</div>
									</div>

									{/* Dynamic Range Slider */}
									<input
										type="range"
										min={isPct ? 1 : 500}
										max={isPct ? 50 : 100000}
										step={isPct ? 1 : 500}
										value={
											isPct
												? inputs.value.stepUpPct === ""
													? 1
													: inputs.value.stepUpPct ??
													  inputs.value.stepUp ??
													  10
												: inputs.value.stepUpAmt === ""
												? 500
												: inputs.value.stepUpAmt ??
												  inputs.value.stepUp ??
												  2000
										}
										onInput={(e) => {
											const val = Number(e.target.value);
											if (isPct) {
												setInputs.value((prev) => ({
													...prev,
													stepUpPct: val,
												}));
											} else {
												setInputs.value((prev) => ({
													...prev,
													stepUpAmt: val,
												}));
											}
										}}
										class="w-full h-1.5 rounded-full accent-[#032e92] cursor-pointer mt-1"
									/>
									<div class="flex justify-between text-xs text-gray-600 font-medium">
										<span>{isPct ? "1%" : "₹500"}</span>
										<span>{isPct ? "50%" : "₹1,00,000"}</span>
									</div>
								</div>

								<InputField
									id="annual-return"
									label="Expected Rate of Return (p.a)"
									suffix="%"
									value={inputs.value.annualReturn}
									min={1}
									max={30}
									step={0.5}
									onChange={(v) => handleChange("annualReturn", v)}
									// hint="Historical large cap average: 12-15% p.a."
								/>

								<InputField
									id="duration"
									label=" Investment Duration"
									suffix=" Yr"
									value={inputs.value.duration}
									min={1}
									max={40}
									step={1}
									onChange={(v) => handleChange("duration", v)}
									// hint="Investment duration in years"
								/>
							</div>
						</motion.div>
					</div>
				</section>
			);
		};
	},
});
export default StepUpSipCalculatorForm;
</script>
