<script lang="jsx">
import { computed, defineComponent } from "vue";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faCircleInfo, faRotateRight } from "@fortawesome/free-solid-svg-icons";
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
				<div class="flex flex-col gap-1.5 mb-6">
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
const CalculatorInputs = defineComponent({
	name: "CalculatorInputs",
	inheritAttrs: false,
	props: [
		"calcMode",
		"initialInvestment",
		"setInitialInvestment",
		"recurringInvestment",
		"setRecurringInvestment",
		"targetFutureValue",
		"setTargetFutureValue",
		"annualReturn",
		"setAnnualReturn",
		"years",
		"setYears",
		"paymentTiming",
		"setPaymentTiming",
		"resetDefaults",
	],
	setup(props) {
		const calcMode = computed(() => props.calcMode);
		const initialInvestment = computed(() => props.initialInvestment);
		const setInitialInvestment = computed(() => props.setInitialInvestment);
		const recurringInvestment = computed(() => props.recurringInvestment);
		const setRecurringInvestment = computed(() => props.setRecurringInvestment);
		const targetFutureValue = computed(() => props.targetFutureValue);
		const setTargetFutureValue = computed(() => props.setTargetFutureValue);
		const annualReturn = computed(() => props.annualReturn);
		const setAnnualReturn = computed(() => props.setAnnualReturn);
		const years = computed(() => props.years);
		const setYears = computed(() => props.setYears);
		const paymentTiming = computed(() => props.paymentTiming);
		const setPaymentTiming = computed(() => props.setPaymentTiming);
		const resetDefaults = computed(() => props.resetDefaults);
		return () => {
			return (
				<div class="flex flex-col">
					<div class="flex justify-between items-center mb-6">
						<h3 class="font-bold text-gray-900 text-lg">Your Investment Details</h3>
						<button
							type="button"
							onClick={resetDefaults.value}
							class="text-xs font-semibold text-[#032e92] bg-[#eef4ff] px-3 py-1.5 rounded-full hover:bg-blue-100 transition-colors flex items-center gap-1.5 cursor-pointer"
						>
							<FontAwesomeIcon icon={faRotateRight} />
							Reset
						</button>
					</div>

					{calcMode.value === "pmt" && (
						<InputField
							id="target-future-value"
							label="How Much Money Do You Need?"
							prefix="₹"
							value={targetFutureValue.value}
							min={100000}
							max={100000000}
							step={100000}
							onChange={setTargetFutureValue.value}
							hint="The amount you want to achieve at the end of the investment period."
						/>
					)}

					{calcMode.value === "fv" && (
						<InputField
							id="initial-investment"
							label="Starting Amount"
							prefix="₹"
							value={initialInvestment.value}
							min={0}
							max={10000000}
							step={10000}
							onChange={setInitialInvestment.value}
							hint="The amount you invest at the beginning."
						/>
					)}

					{calcMode.value === "fv" && (
						<InputField
							id="recurring-investment"
							label="Monthly Amount"
							prefix="₹"
							value={recurringInvestment.value}
							min={0}
							max={500000}
							step={1000}
							onChange={setRecurringInvestment.value}
							hint="The amount you invest every month."
						/>
					)}

					<InputField
						id="investment-period"
						label="When Will You Need the Money?"
						suffix=" Years"
						value={years.value}
						min={1}
						max={40}
						step={1}
						onChange={setYears.value}
						hint="How long do you plan to stay invested?"
					/>

					<InputField
						id="annual-return"
						label="How Much Could Your Money Grow Each Year?"
						suffix="%"
						value={annualReturn.value}
						min={0}
						max={30}
						step={0.5}
						onChange={setAnnualReturn.value}
						hint="Illustrative assumption only. Actual investment returns may vary."
					/>
					<p class="text-[10px] text-gray-600 italic -mt-4 mb-6 leading-tight">
						* Illustrative assumption only. Actual investment returns may vary and are
						not guaranteed.
					</p>
				</div>
			);
		};
	},
});
export default CalculatorInputs;
</script>
