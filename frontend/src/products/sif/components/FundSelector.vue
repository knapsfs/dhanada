<script lang="jsx">
import { computed, defineComponent } from "vue";
import Select from "@site/shared/FundSelect.vue";
import { getRiskLevelConfig } from "@site/utils/risk.js";
const getRiskDisplay = (fund) => {
	if (!fund) return null;
	const rawRisk = fund.risk != null ? fund.risk : fund.riskLevel;
	const config = getRiskLevelConfig(rawRisk);
	if (config && config.level !== "N/A") {
		return {
			label: `Risk Band: ${config.level}`,
			classes: `${config.bg} ${config.text} ${config.border}`,
		};
	}
	const strRisk = String(rawRisk || "5");
	const match = strRisk.match(/\d+/);
	const level = match ? parseInt(match[0], 10) : 5;
	const fallbackConfig = getRiskLevelConfig(level);
	return {
		label: `Risk Band: ${fallbackConfig.level !== "N/A" ? fallbackConfig.level : 5}`,
		classes: `${fallbackConfig.bg} ${fallbackConfig.text} ${fallbackConfig.border}`,
	};
};
const FundSelector = defineComponent({
	name: "FundSelector",
	inheritAttrs: false,
	props: ["selectedFunds", "onFundSelect", "onReset", "onCompare", "availableFunds"],
	setup(props) {
		const selectedFunds = computed(() =>
			props.selectedFunds === undefined ? [null, null, null] : props.selectedFunds
		);
		const onFundSelect = computed(() => props.onFundSelect);
		const onReset = computed(() => props.onReset);
		const onCompare = computed(() => props.onCompare);
		const availableFunds = computed(() =>
			props.availableFunds === undefined ? [] : props.availableFunds
		);
		const activeCount = computed(() => selectedFunds.value.filter((f) => f !== null).length);
		const canCompare = computed(() => activeCount.value >= 2);
		const options = computed(() => {
			return availableFunds.value.map((fund) => {
				const riskInfo = getRiskDisplay(fund);
				const strategy =
					fund.investment_strategy || fund.investmentStrategy || fund.strategy || "";
				const subcategory =
					fund.scheme_subcategory || fund.schemeSubcategory || fund.subcategory || "";
				return {
					value: fund.id,
					label: fund.name,
					strategy,
					subcategory,
					category: strategy,
					risk: riskInfo.label,
					fund: fund,
				};
			});
		});
		return () => {
			const handleSelect = (index, selectedOption) => {
				if (onFundSelect.value) {
					onFundSelect.value(
						index,
						selectedOption
							? selectedOption.fund || {
									id: selectedOption.value,
									name: selectedOption.label,
							  }
							: null
					);
				}
			};
			const handleReset = () => {
				if (onReset.value) {
					onReset.value();
				}
			};

			// Custom styles for the fund selector to match the premium theme
			const customStyles = {
				control: (provided, state) => ({
					...provided,
					padding: "4px",
					borderRadius: "0.75rem",
					borderColor: state.isFocused ? "#032e92" : "#e8edf7",
					backgroundColor: "#f7f9fc",
					boxShadow: state.isFocused ? "0 0 0 4px rgba(3, 46, 146, 0.1)" : "none",
					"&:hover": {
						borderColor: "#032e92",
					},
				}),
				option: (provided, state) => ({
					...provided,
					backgroundColor: state.isSelected
						? "#032e92"
						: state.isFocused
						? "#eef4ff"
						: "white",
					color: state.isSelected ? "#ffffff" : state.isFocused ? "#032e92" : "#1e293b",
					fontSize: "14px",
					fontWeight: "500",
					cursor: "pointer",
					":active": {
						backgroundColor: state.isSelected ? "#032e92" : "#dbeafe",
					},
				}),
				menuPortal: (base) => ({
					...base,
					zIndex: 9999,
				}),
				menu: (provided) => ({
					...provided,
					borderRadius: "1rem",
					overflow: "hidden",
					boxShadow: "0 12px 30px -4px rgba(3, 46, 146, 0.15)",
					border: "1px solid #e8edf7",
					zIndex: 9999,
				}),
				menuList: (provided) => ({
					...provided,
					padding: "6px",
				}),
				placeholder: (provided) => ({
					...provided,
					color: "#94a3b8",
					fontSize: "14px",
				}),
				singleValue: (provided) => ({
					...provided,
					color: "#1e293b",
					fontSize: "14px",
					fontWeight: "600",
				}),
			};

			// Helper to get filtered options for a specific slot (excludes already selected funds)
			const getOptionsForSlot = (index) => {
				const selectedIds = selectedFunds.value
					.filter((fund, i) => i !== index && fund !== null)
					.map((fund) => fund.id);
				return options.value.filter((opt) => !selectedIds.includes(opt.value));
			};
			return (
				<div class="bg-white rounded-[2rem] p-8 lg:p-10 shadow-xl shadow-blue-900/10 border border-[#e8edf7] relative z-10">
					<div class="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
						<div>
							<h2 class="text-2xl font-bold text-[#1e293b] font-serif mb-1">
								Select Funds
							</h2>
							<p class="text-sm sm:text-base text-gray-600 font-normal max-w-2xl sm:max-w-3xl mx-auto leading-relaxed">
								Choose up to 3 funds across any category to compare them
								side-by-side.
							</p>
						</div>
					</div>

					<div class="grid md:grid-cols-3 gap-6 mb-8">
						{[0, 1, 2].map((index) => {
							const currentFund = selectedFunds.value[index];
							const riskDisplay = currentFund ? getRiskDisplay(currentFund) : null;
							const fundStrategy = currentFund
								? currentFund.investment_strategy ||
								  currentFund.investmentStrategy ||
								  currentFund.strategy ||
								  ""
								: "";
							const fundSubcategory = currentFund
								? currentFund.scheme_subcategory ||
								  currentFund.schemeSubcategory ||
								  currentFund.subcategory ||
								  ""
								: "";
							const value = currentFund
								? {
										value: currentFund.id,
										label: currentFund.name,
										strategy: fundStrategy,
										subcategory: fundSubcategory,
										category: fundStrategy,
										risk: riskDisplay ? riskDisplay.label : "",
								  }
								: null;
							return (
								<div key={index} class="flex flex-col justify-start">
									<label class="block text-xs font-bold text-gray-600 uppercase tracking-wide mb-2 ml-1">
										Fund {index + 1}
									</label>

									<Select
										value={value}
										onChange={(option) => handleSelect(index, option)}
										options={getOptionsForSlot(index)}
										styles={customStyles}
										placeholder="Search fund..."
										isClearable
										isSearchable
										menuPortalTarget={
											typeof document !== "undefined" ? document.body : null
										}
										menuPosition="fixed"
										menuPlacement="auto"
										maxMenuHeight={280}
										formatOptionLabel={(option, { context, selectValue }) => {
											const isSelectedInMenu =
												context === "menu" &&
												selectValue?.some((s) => s.value === option.value);
											return (
												<div class="flex flex-col py-0.5">
													<span
														class={`font-semibold text-sm ${
															isSelectedInMenu
																? "text-white"
																: "text-gray-900"
														}`}
													>
														{option.label}
													</span>
												</div>
											);
										}}
										noOptionsMessage={() => "No funds found"}
									/>

									{/* Fund Strategy, Subcategory and Risk Band Display directly below the Select field */}
									{currentFund && (
										<div class="flex flex-wrap items-center gap-2 mt-3 animate-in fade-in duration-300">
											{/* Strategy Badge */}
											{fundStrategy && (
												<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-[#eef4ff] text-[#032e92] border border-blue-100/80 shadow-sm">
													<span class="w-1.5 h-1.5 rounded-full bg-[#032e92]"></span>
													{fundStrategy}
												</span>
											)}

											{/* Subcategory Badge */}
											{fundSubcategory && (
												<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold bg-gray-100 text-gray-900 border border-gray-200/80 shadow-sm">
													{fundSubcategory}
												</span>
											)}

											{/* Risk Band Badge */}
											{riskDisplay && (
												<span
													class={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold border shadow-sm ${riskDisplay.classes}`}
												>
													<span class="w-1.5 h-1.5 rounded-full bg-current"></span>
													{riskDisplay.label}
												</span>
											)}
										</div>
									)}
								</div>
							);
						})}
					</div>

					<div class="flex items-center gap-4 flex-wrap">
						<button
							type="button"
							onClick={handleReset}
							class="btn-ripple px-6 py-3 rounded-xl text-md font-semibold bg-white hover:bg-blue-50 text-[#032e92] border border-[#032e92]/20 shadow-sm hover:shadow-md transition-all duration-300 inline-flex items-center justify-center cursor-pointer"
						>
							Reset
						</button>
						<button
							type="button"
							onClick={onCompare.value}
							disabled={!canCompare.value}
							class={`px-6 py-3 rounded-xl text-md font-semibold transition-all duration-300 inline-flex items-center justify-center ${
								canCompare.value
									? "btn-ripple bg-gradient-to-r from-[#032e92] to-[#021d63] text-white hover:shadow-lg hover:shadow-[#032e92]/30 cursor-pointer"
									: "bg-gray-200 text-gray-600 border border-gray-200 cursor-not-allowed shadow-none"
							}`}
						>
							Compare
						</button>
					</div>
				</div>
			);
		};
	},
});
export default FundSelector;
</script>
