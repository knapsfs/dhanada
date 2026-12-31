<script lang="jsx">
import { computed, defineComponent } from "vue";
import { motion } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faCircleInfo,
	faUmbrellaBeach,
	faGraduationCap,
	faHeart,
	faHouse,
	faCar,
	faPlane,
	faShieldHalved,
	faBullseye,
} from "@fortawesome/free-solid-svg-icons";
export const GOAL_OPTIONS = [
	{
		id: "Retirement",
		label: "Retirement",
		icon: faUmbrellaBeach,
		defaultTarget: 10000000,
		defaultYears: 15,
		defaultRate: 12,
	},
	{
		id: "Child’s Education",
		label: "Child’s Education",
		icon: faGraduationCap,
		defaultTarget: 3000000,
		defaultYears: 10,
		defaultRate: 12,
	},
	{
		id: "Child’s Marriage",
		label: "Child’s Marriage",
		icon: faHeart,
		defaultTarget: 2500000,
		defaultYears: 12,
		defaultRate: 12,
	},
	{
		id: "Home",
		label: "Home",
		icon: faHouse,
		defaultTarget: 5000000,
		defaultYears: 7,
		defaultRate: 12,
	},
	{
		id: "Car",
		label: "Car",
		icon: faCar,
		defaultTarget: 1500000,
		defaultYears: 5,
		defaultRate: 12,
	},
	{
		id: "Travel",
		label: "Travel",
		icon: faPlane,
		defaultTarget: 500000,
		defaultYears: 3,
		defaultRate: 12,
	},
	{
		id: "Emergency Fund",
		label: "Emergency Fund",
		icon: faShieldHalved,
		defaultTarget: 600000,
		defaultYears: 2,
		defaultRate: 8,
	},
	{
		id: "Other",
		label: "Other",
		icon: faBullseye,
		defaultTarget: 2000000,
		defaultYears: 5,
		defaultRate: 12,
	},
];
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
	return rawStr.replace(/,/g, "").replace(/[^0-9.]/g, "");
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
const FutureValueCalculatorForm = defineComponent({
	name: "FutureValueCalculatorForm",
	inheritAttrs: false,
	props: ["inputs", "setInputs", "_resetDefaults"],
	setup(props) {
		const inputs = computed(() => props.inputs);
		const setInputs = computed(() => props.setInputs);
		const _resetDefaults = computed(() => props._resetDefaults);
		return () => {
			const handleChange = (key, val) =>
				setInputs.value((prev) => ({
					...prev,
					[key]: val,
				}));
			const handleSelectGoal = (goalItem) => {
				setInputs.value((prev) => ({
					...prev,
					goal: goalItem.id,
					targetFutureValue: goalItem.defaultTarget,
					years: goalItem.defaultYears,
					annualReturn: goalItem.defaultRate,
				}));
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
							{/* Goal Selector */}
							<div class="mb-8">
								<label class="text-xs font-extrabold text-gray-600 uppercase block mb-3">
									WHAT IS YOUR GOAL?
								</label>
								<div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
									{GOAL_OPTIONS.map((g) => {
										const isSelected = inputs.value.goal === g.id;
										return (
											<button
												key={g.id}
												type="button"
												onClick={() => handleSelectGoal(g)}
												class={`flex flex-col items-center justify-center p-3 rounded-2xl border-2 transition-all duration-200 cursor-pointer text-center group ${
													isSelected
														? "bg-[#032e92] border-[#032e92] text-white shadow-lg shadow-blue-900/20 scale-[1.02]"
														: "bg-[#f7f9fc] border-transparent hover:border-blue-200 text-gray-900 hover:bg-blue-50/50"
												}`}
											>
												<span class="text-xs font-bold leading-tight line-clamp-2">
													{g.label}
												</span>
											</button>
										);
									})}
								</div>
							</div>

							{/* Main Inputs: Find Your Investment */}
							<div class="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-gray-100">
								<InputField
									id="target-future-value"
									label={`Target Amount for ${inputs.value.goal || "Goal"}`}
									prefix="₹"
									value={inputs.value.targetFutureValue}
									min={100000}
									max={100000000}
									step={100000}
									onChange={(v) => handleChange("targetFutureValue", v)}
								/>
								<InputField
									id="investment-period"
									label="When Will You Need the Money?"
									suffix=" Years"
									value={inputs.value.years}
									min={1}
									max={40}
									step={1}
									onChange={(v) => handleChange("years", v)}
								/>
								<InputField
									id="annual-return"
									label="Potential Annual Growth"
									suffix="%"
									value={inputs.value.annualReturn}
									min={0}
									max={30}
									step={0.5}
									onChange={(v) => handleChange("annualReturn", v)}
								/>
							</div>
						</motion.div>
					</div>
				</section>
			);
		};
	},
});
export default FutureValueCalculatorForm;
</script>
