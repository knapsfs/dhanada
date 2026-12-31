<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import { motion, AnimatePresence } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faMagnifyingGlass, faChevronDown } from "@fortawesome/free-solid-svg-icons";
const sortOptions = [
	{
		label: "Returns",
		value: "returns",
	},
	{
		label: "Risk",
		value: "risk",
	},
	{
		label: "Newest",
		value: "newest",
	},
];
const FundFilters = defineComponent({
	name: "FundFilters",
	inheritAttrs: false,
	props: ["filters", "setFilters", "onClear", "amcList", "fundsData"],
	setup(props) {
		const filters = computed(() => props.filters);
		const setFilters = computed(() => props.setFilters);
		const onClear = computed(() => props.onClear);
		const amcList = computed(() => (props.amcList === undefined ? [] : props.amcList));
		const fundsData = computed(() => (props.fundsData === undefined ? [] : props.fundsData));
		const activeTab = shallowRef("investmentStrategy");
		const setActiveTab = updater(activeTab);
		const handleChange = (key, val) => {
			setFilters.value((prev) => {
				const cleanVal = val === "All" ? "" : val;
				const updated = {
					...prev,
					[key]: cleanVal,
				};
				if (key === "investmentStrategy") {
					updated.strategy = cleanVal;
					updated.category = cleanVal;
				} else if (key === "schemeSubcategory") {
					updated.subcategory = cleanVal;
				}
				return updated;
			});
		};
		const dynamicInvestmentStrategies = computed(() => [
			"All",
			...Array.from(
				new Set(
					fundsData.value
						.map((f) => f.investment_strategy || f.investmentStrategy || f.strategy)
						.filter(Boolean)
				)
			).sort(),
		]);
		const dynamicSubcategories = computed(() => [
			"All",
			...Array.from(
				new Set(
					fundsData.value
						.map((f) => f.scheme_subcategory || f.schemeSubcategory || f.subcategory)
						.filter(Boolean)
				)
			).sort(),
		]);
		const dynamicRiskLevels = computed(() => {
			const risks = new Set();
			fundsData.value.forEach((f) => {
				if (f.riskLevel !== "N/A") {
					risks.add(f.riskLevel);
				}
			});
			return [
				"All",
				...Array.from(risks)
					.sort()
					.map((r) => `Risk Level ${r}`),
			];
		});
		return () => {
			const tabs = [
				{
					id: "investmentStrategy",
					label: "Investment Strategy",
					options: dynamicInvestmentStrategies.value,
				},
				{
					id: "schemeSubcategory",
					label: "Subcategory",
					options: dynamicSubcategories.value,
				},
				{
					id: "risk",
					label: "Risk Level",
					options: dynamicRiskLevels.value,
				},
			];
			const activeTabData = tabs.find((t) => t.id === activeTab.value);
			return (
				<section class="bg-[#f7f9fc] pb-4">
					<div class="max-w-7xl mx-auto px-6 lg:px-8">
						{/* Unified Container */}
						<div class="bg-white rounded-[2rem] shadow-sm border border-[#e8edf7] flex flex-col overflow-hidden">
							{/* Main Filter Bar (Top) */}
							<div class="p-3 lg:px-4 lg:py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#e8edf7]">
								{/* Left Side: Category Toggles */}
								<div class="flex flex-wrap items-center gap-2">
									{tabs.map((tab) => {
										const isActive = activeTab.value === tab.id;
										return (
											<button
												key={tab.id}
												onClick={() =>
													setActiveTab(isActive ? null : tab.id)
												}
												class={`flex items-center gap-2 px-4 py-2 rounded-2xl text-sm font-semibold transition-all duration-200 ${
													isActive
														? "bg-[#eef4ff] text-[#032e92]"
														: "bg-transparent text-gray-600 hover:bg-gray-50"
												}`}
											>
												{tab.label}
												<FontAwesomeIcon
													icon={faChevronDown}
													class={`text-[10px] transition-transform duration-200 ${
														isActive ? "rotate-180" : ""
													}`}
												/>
											</button>
										);
									})}
								</div>

								{/* Right Side: Search and Sort */}
								<div class="flex flex-wrap items-center gap-4 lg:gap-6">
									{/* Search */}
									<div class="relative w-full lg:w-64">
										<FontAwesomeIcon
											icon={faMagnifyingGlass}
											class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600 text-sm"
										/>
										<input
											type="text"
											value={filters.value.search || ""}
											onInput={(e) =>
												setFilters.value((prev) => ({
													...prev,
													search: e.target.value,
												}))
											}
											placeholder="Search Fund..."
											class="w-full pl-9 pr-4 py-2 rounded-full border border-[#e8edf7] text-sm font-medium text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#032e92] focus:ring-2 focus:ring-[#032e92]/10 transition-all bg-gray-50/50"
										/>
									</div>

									{/* Sort */}
									<div class="flex items-center gap-3">
										<span class="text-sm font-semibold text-gray-600">
											Sort by:
										</span>
										<div class="flex items-center gap-1.5">
											{sortOptions.map((opt) => (
												<button
													key={opt.value}
													onClick={() =>
														setFilters.value((prev) => ({
															...prev,
															sort: opt.value,
														}))
													}
													class={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 border ${
														filters.value.sort === opt.value
															? "bg-white text-gray-900 border-gray-300 shadow-sm"
															: "bg-transparent text-gray-600 border-[#e8edf7] hover:border-gray-300 hover:text-gray-900"
													}`}
												>
													{opt.label}
												</button>
											))}
										</div>
									</div>
								</div>
							</div>

							{/* Expanded Options Area */}
							<AnimatePresence>
								{activeTab.value && activeTabData && (
									<motion.div
										initial={{
											opacity: 0,
											height: 0,
										}}
										animate={{
											opacity: 1,
											height: "auto",
										}}
										exit={{
											opacity: 0,
											height: 0,
										}}
										transition={{
											duration: 0.2,
										}}
										class="overflow-hidden bg-white"
									>
										<div class="p-6 lg:p-8">
											<div class="flex justify-between items-center mb-6">
												<h3 class="text-xs font-bold text-gray-600 uppercase">
													{activeTabData.label}
												</h3>
												<button
													onClick={() =>
														handleChange(activeTabData.id, "All")
													}
													class="text-xs font-medium text-gray-600 hover:text-gray-600 transition-colors"
												>
													All selected
												</button>
											</div>

											<div class="flex flex-wrap gap-x-8 gap-y-5">
												{activeTabData.options.map((opt) => {
													const isChecked =
														(filters.value[activeTabData.id] ||
															"All") === opt;
													return (
														<label
															key={opt}
															onClick={() =>
																handleChange(activeTabData.id, opt)
															}
															class="flex items-center gap-3 cursor-pointer group w-full sm:w-[calc(50%-2rem)] md:w-[calc(33.33%-2rem)] lg:w-[calc(25%-2rem)]"
														>
															<div
																class={`w-5 h-5 rounded-full border-[6px] flex-shrink-0 transition-all ${
																	isChecked
																		? "border-[#032e92] bg-white"
																		: "border-gray-200 bg-white group-hover:border-gray-300"
																}`}
															/>
															<span
																class={`text-sm font-medium leading-tight ${
																	isChecked
																		? "text-gray-900 font-bold"
																		: "text-gray-600 group-hover:text-gray-900"
																}`}
															>
																{opt}
															</span>
														</label>
													);
												})}
											</div>
										</div>
									</motion.div>
								)}
							</AnimatePresence>
						</div>
					</div>
				</section>
			);
		};
	},
});
export default FundFilters;
</script>
