<script lang="jsx">
import { computed, defineComponent } from "vue";
import { motion } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faCircleInfo, faCheckCircle, faCircle } from "@fortawesome/free-solid-svg-icons";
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
		"value",
		"min",
		"max",
		"step",
		"onChange",
		"hint",
		"prefix",
		"suffix",
		"placeholder",
	],
	setup(props) {
		const id = computed(() => props.id);
		const label = computed(() => props.label);
		const value = computed(() => props.value);
		const min = computed(() => props.min);
		const max = computed(() => props.max);
		const step = computed(() => (props.step === undefined ? 1 : props.step));
		const onChange = computed(() => props.onChange);
		const hint = computed(() => props.hint);
		const prefix = computed(() => props.prefix);
		const suffix = computed(() => props.suffix);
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
const RadioGroup = defineComponent({
	name: "RadioGroup",
	inheritAttrs: false,
	props: ["label", "options", "selected", "onChange"],
	setup(props) {
		const label = computed(() => props.label);
		const options = computed(() => props.options);
		const selected = computed(() => props.selected);
		const onChange = computed(() => props.onChange);
		return () => {
			return (
				<div class="flex flex-col gap-3">
					<label class="text-xs font-bold text-gray-600 uppercase flex items-center gap-1.5 mb-1">
						{label.value}
					</label>
					<div class="flex flex-col gap-2.5">
						{options.value.map((opt) => {
							const isSelected = selected.value === opt.value;
							return (
								<button
									key={opt.value}
									type="button"
									onClick={() => onChange.value(opt.value)}
									class={`flex items-start gap-3.5 w-full text-left p-4 rounded-2xl border-2 transition-all cursor-pointer ${
										isSelected
											? "border-[#032e92] bg-[#eef4ff] shadow-sm"
											: "border-[#e8edf7] hover:border-[#032e92]/30 bg-white"
									}`}
								>
									<FontAwesomeIcon
										icon={isSelected ? faCheckCircle : faCircle}
										class={`mt-0.5 flex-shrink-0 ${
											isSelected ? "text-[#032e92]" : "text-gray-300"
										}`}
										style={{
											fontSize: "18px",
										}}
									/>
									<div class="flex flex-col">
										<span
											class={`font-bold text-sm ${
												isSelected ? "text-[#032e92]" : "text-gray-900"
											}`}
										>
											{opt.title}
										</span>
										{opt.desc && (
											<span class="text-xs text-gray-600 mt-1 leading-relaxed">
												{opt.desc}
											</span>
										)}
									</div>
								</button>
							);
						})}
					</div>
				</div>
			);
		};
	},
});
const RetirementCalculatorForm = defineComponent({
	name: "RetirementCalculatorForm",
	inheritAttrs: false,
	props: ["inputs", "setInputs"],
	setup(props) {
		const inputs = computed(() => props.inputs);
		const setInputs = computed(() => props.setInputs);
		return () => {
			const handleChange = (key, val) => {
				setInputs.value((prev) => {
					const next = {
						...prev,
						[key]: val,
					};
					// Ensure retirementAge is always strictly greater than current age
					if (key === "age" && Number(val) >= Number(next.retirementAge)) {
						next.retirementAge = Math.min(80, Number(val) + 5);
					}
					return next;
				});
			};
			const minRetireAge = Math.max(30, (Number(inputs.value.age) || 18) + 1);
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
							{/* Top Row: 3 Numeric Sliders across the full width */}
							<div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
								{/* How old are you? */}
								<InputField
									id="age"
									label="How old are you?"
									value={inputs.value.age}
									min={18}
									max={60}
									step={1}
									suffix=" Yrs"
									onChange={(v) => handleChange("age", v)}
								/>

								{/* When do you wish to retire? */}
								<InputField
									id="retirement-age"
									label="When do you wish to retire?"
									value={inputs.value.retirementAge}
									min={minRetireAge}
									max={80}
									step={1}
									suffix=" Yrs"
									onChange={(v) => handleChange("retirementAge", v)}
								/>

								{/* What are your current monthly expenses? */}
								<InputField
									id="monthly-spend"
									label="What are your current monthly expenses?"
									prefix="₹"
									value={inputs.value.monthlySpend}
									min={10000}
									max={1000000}
									step={5000}
									onChange={(v) => handleChange("monthlySpend", v)}
								/>
							</div>

							{/* Divider */}
							<div class="border-t border-[#e8edf7] pt-8">
								{/* Bottom Row: Selection Question Groups Side-by-Side */}
								<div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
									{/* How do you want to live after retirement? */}
									<RadioGroup
										label="How do you want to live after retirement?"
										options={[
											{
												title: "Simple",
												desc: "I just want to cover my essential living expenses and enjoy a simple lifestyle.",
												value: "simple",
											},
											{
												title: "Comfortable",
												desc: "I want to maintain a comfortable lifestyle with regular travel, hobbies and leisure.",
												value: "comfortable",
											},
											{
												title: "Luxury",
												desc: "I want a luxury lifestyle, experiences and greater spending freedom.",
												value: "luxury",
											},
										]}
										selected={inputs.value.lifestyle}
										onChange={(v) => handleChange("lifestyle", v)}
									/>

									{/* WHERE DO YOU PREFER TO INVEST FOR RETIREMENT? */}
									<RadioGroup
										label="WHERE DO YOU PREFER TO INVEST FOR RETIREMENT?"
										options={[
											{
												title: "SAFE",
												desc: "PPF, FD, EPF, NPS, Government Bonds etc.",
												value: "safe",
											},
											{
												title: "GROWTH",
												desc: "Mutual Funds, SIF, AIF, Stocks etc.",
												value: "growth",
											},
											{
												title: "INVEST IN BOTH",
												desc: "I would invest in a mix of safe and growth options.",
												value: "both",
											},
										]}
										selected={inputs.value.investmentPreference}
										onChange={(v) => handleChange("investmentPreference", v)}
									/>
								</div>
							</div>
						</motion.div>
					</div>
				</section>
			);
		};
	},
});
export default RetirementCalculatorForm;
</script>
