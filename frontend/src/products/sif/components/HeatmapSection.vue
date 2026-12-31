<script lang="jsx">
import { shallowRef, computed, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import { motion, AnimatePresence } from "@site/shared/motion.js";
import HeatmapHeader from "@site/products/sif/components/HeatmapHeader.vue";
import HeatmapTable from "@site/products/sif/components/HeatmapTable.vue";
import { fetchHeatmapFilters, fetchHeatmapData, fetchFundsSelectorList } from "@site/api/funds.js";
const HeatmapSection = defineComponent({
	name: "HeatmapSection",
	inheritAttrs: false,
	setup() {
		const timeFilter = shallowRef("12M");
		const setTimeFilter = updater(timeFilter);
		const activeStrategy = shallowRef("All");
		const setActiveStrategy = updater(activeStrategy);
		const activeSubCategory = shallowRef("All");
		const setActiveSubCategory = updater(activeSubCategory);
		const filtersList = shallowRef([]);
		const setFiltersList = updater(filtersList);
		const selectorFunds = shallowRef([]);
		const setSelectorFunds = updater(selectorFunds);
		const categoryFunds = shallowRef([]);
		const setCategoryFunds = updater(categoryFunds);
		const loading = shallowRef(false);
		const setLoading = updater(loading);
		const isVisible = shallowRef(false);
		const setIsVisible = updater(isVisible);
		const sectionRef = shallowRef(null);
		onDependencies(
			() => {
				if (typeof window === "undefined") return;
				if (!("IntersectionObserver" in window)) {
					setIsVisible(true);
					return;
				}
				const observer = new IntersectionObserver(
					([entry]) => {
						if (entry.isIntersecting) {
							setIsVisible(true);
							observer.disconnect();
						}
					},
					{
						rootMargin: "100px",
					}
				);
				if (sectionRef.value) {
					observer.observe(sectionRef.value);
				}
				return () => {
					observer.disconnect();
				};
			},
			() => []
		);
		onDependencies(
			() => {
				if (!isVisible.value) return;
				let isMounted = true;
				async function loadFilters() {
					try {
						const [filtersRes, selectorRes] = await Promise.allSettled([
							fetchHeatmapFilters(),
							fetchFundsSelectorList(),
						]);
						if (isMounted) {
							if (
								filtersRes.status === "fulfilled" &&
								Array.isArray(filtersRes.value)
							) {
								setFiltersList(filtersRes.value);
							}
							if (
								selectorRes.status === "fulfilled" &&
								Array.isArray(selectorRes.value)
							) {
								setSelectorFunds(selectorRes.value);
							}
						}
					} catch (err) {
						console.error("Failed to load heatmap filters:", err);
					}
				}
				loadFilters();
				return () => {
					isMounted = false;
				};
			},
			() => [isVisible.value]
		);
		const groupedData = computed(() => {
			const strategySubcatsMap = {
				Equity: new Set(),
				Hybrid: new Set(),
			};
			const allSubcatsSet = new Set();

			// 1. Ingest from selectorFunds (comprehensive list of all active funds)
			selectorFunds.value.forEach((f) => {
				const strat = f.investment_strategy || f.investmentStrategy || f.strategy;
				const subcategory = f.scheme_subcategory || f.schemeSubcategory || f.subcategory;
				if (subcategory) {
					allSubcatsSet.add(subcategory);
					if (strat) {
						if (!strategySubcatsMap[strat]) {
							strategySubcatsMap[strat] = new Set();
						}
						strategySubcatsMap[strat].add(subcategory);
					}
				}
			});

			// 2. Ingest from filtersList (from SIF Scheme query)
			filtersList.value.forEach((item) => {
				const strat = item.investment_strategy || item.investmentStrategy || item.strategy;
				const subcategory =
					item.scheme_subcategory || item.schemeSubcategory || item.subcategory;
				if (subcategory) {
					allSubcatsSet.add(subcategory);
					if (strat) {
						if (!strategySubcatsMap[strat]) {
							strategySubcatsMap[strat] = new Set();
						}
						strategySubcatsMap[strat].add(subcategory);
					}
				}
			});

			// 3. Fallback defaults if API lists are not yet populated
			if (allSubcatsSet.size === 0) {
				allSubcatsSet.add("Active Asset Allocator Long-Short Fund");
				allSubcatsSet.add("Equity Ex-Top 100 Long-Short Fund");
				allSubcatsSet.add("Equity Long-Short Fund");
				allSubcatsSet.add("Hybrid Long-Short Fund");
				allSubcatsSet.add("Sector Rotation Long-Short Fund");
			}
			if (!strategySubcatsMap.Equity || !strategySubcatsMap.Equity.size) {
				strategySubcatsMap.Equity = new Set([
					"Equity Ex-Top 100 Long-Short Fund",
					"Equity Long-Short Fund",
					"Sector Rotation Long-Short Fund",
				]);
			}
			if (!strategySubcatsMap.Hybrid || !strategySubcatsMap.Hybrid.size) {
				strategySubcatsMap.Hybrid = new Set([
					"Active Asset Allocator Long-Short Fund",
					"Hybrid Long-Short Fund",
				]);
			}

			// Build Strategy Items
			const allStrategyGroup = {
				id: "All",
				label: "All",
				subCategories: [
					{
						id: "All",
						name: "All Subcategories",
					},
					...Array.from(allSubcatsSet)
						.sort()
						.map((c) => ({
							id: c,
							name: c,
						})),
				],
			};

			// Sort strategy keys (Equity, Hybrid)
			const strategyKeys = Object.keys(strategySubcatsMap).sort();
			const strategyGroups = strategyKeys.map((strat) => {
				const subcats = Array.from(strategySubcatsMap[strat]).sort();
				return {
					id: strat,
					label: strat,
					subCategories: [
						{
							id: "All",
							name: `All ${strat} Subcategories`,
						},
						...subcats.map((c) => ({
							id: c,
							name: c,
						})),
					],
				};
			});
			return [allStrategyGroup, ...strategyGroups];
		});
		onDependencies(
			() => {
				if (!isVisible.value) return;
				if (groupedData.value.length > 0) {
					if (
						!activeStrategy.value ||
						!groupedData.value.find((g) => g.id === activeStrategy.value)
					) {
						setActiveStrategy("All");
						setActiveSubCategory("All");
					}
				}
			},
			() => [isVisible.value, groupedData.value, activeStrategy.value]
		);
		onDependencies(
			() => {
				if (!isVisible.value) return;
				let isMounted = true;
				async function loadActiveHeatmap() {
					try {
						setLoading(true);
						const data = await fetchHeatmapData({
							time_filter: timeFilter.value,
							investment_strategy:
								activeStrategy.value === "All" ? undefined : activeStrategy.value,
							strategy:
								activeStrategy.value === "All" ? undefined : activeStrategy.value,
							scheme_subcategory:
								activeSubCategory.value === "All"
									? undefined
									: activeSubCategory.value,
							subcategory:
								activeSubCategory.value === "All"
									? undefined
									: activeSubCategory.value,
							category:
								activeSubCategory.value === "All"
									? undefined
									: activeSubCategory.value,
						});
						if (isMounted && Array.isArray(data)) {
							setCategoryFunds(data);
						}
					} catch (err) {
						console.error("Failed to load active heatmap data:", err);
					} finally {
						if (isMounted) setLoading(false);
					}
				}
				loadActiveHeatmap();
				return () => {
					isMounted = false;
				};
			},
			() => [
				isVisible.value,
				activeStrategy.value,
				activeSubCategory.value,
				timeFilter.value,
			]
		);
		return () => {
			const handleStrategyChange = (stratId) => {
				setActiveStrategy(stratId);
				setActiveSubCategory("All");
			};
			const currentStrategyData =
				groupedData.value.find((g) => g.id === activeStrategy.value) ||
				groupedData.value[0];
			const activeSubCatData = currentStrategyData?.subCategories.find(
				(s) => s.id === activeSubCategory.value
			);
			const activeFunds = categoryFunds.value;
			return (
				<section
					ref={sectionRef}
					class="py-12 sm:py-16 bg-[#f7f9fc] relative overflow-hidden"
				>
					<div class="max-w-7xl mx-auto px-6 lg:px-8">
						<motion.div
							initial={{
								opacity: 0,
								y: 30,
							}}
							whileInView={{
								opacity: 1,
								y: 0,
							}}
							viewport={{
								once: true,
								margin: "-100px",
							}}
							transition={{
								duration: 0.6,
							}}
							class="bg-white rounded-3xl shadow-xl shadow-blue-900/5 border border-[#e8edf7] overflow-hidden flex flex-col"
						>
							<HeatmapHeader
								timeFilter={timeFilter.value}
								setTimeFilter={setTimeFilter}
							/>

							<div class="flex flex-col p-4 sm:p-6 lg:p-8 gap-6 bg-white w-full">
								{/* Top Filter Bar with 2 sections: Investment Strategy and Category */}
								<div class="flex flex-col lg:flex-row items-start lg:items-center gap-6 lg:gap-10 pb-2 w-full">
									{/* 1. INVESTMENT STRATEGY */}
									<div class="flex flex-col gap-2.5 flex-shrink-0">
										<span class="text-xs font-bold text-gray-600 uppercase">
											Investment Strategy
										</span>
										<div class="flex flex-wrap items-center gap-2">
											{groupedData.value.map((cat) => (
												<button
													key={cat.id}
													onClick={() => handleStrategyChange(cat.id)}
													class={`px-5 py-2 rounded-full text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer ${
														activeStrategy.value === cat.id
															? "bg-[#032e92] text-white shadow-md shadow-blue-900/20"
															: "text-gray-600 hover:text-[#032e92] font-semibold"
													}`}
												>
													{cat.label}
												</button>
											))}
										</div>
									</div>

									{/* 2. SUBCATEGORY (Scheme Subcategories) */}
									{currentStrategyData &&
										currentStrategyData.subCategories.length > 0 && (
											<div class="flex flex-col gap-2.5 lg:border-l lg:border-gray-100 lg:pl-10 flex-1">
												<span class="text-xs font-bold text-gray-600 uppercase">
													Subcategory
												</span>
												<div class="flex flex-wrap items-center gap-2">
													{currentStrategyData.subCategories.map(
														(sub) => (
															<button
																key={sub.id}
																onClick={() =>
																	setActiveSubCategory(sub.id)
																}
																class={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
																	activeSubCategory.value ===
																	sub.id
																		? "bg-[#032e92] text-white shadow-md shadow-blue-900/20"
																		: "bg-white border border-gray-200 text-gray-900 hover:border-gray-300 hover:bg-gray-50"
																}`}
															>
																{sub.name}
															</button>
														)
													)}
												</div>
											</div>
										)}
								</div>

								{/* Center Content - Table */}
								<div class="w-full overflow-hidden bg-white pt-2 border-t border-[#e8edf7]">
									<AnimatePresence mode="wait">
										<motion.div
											key={`${activeStrategy.value}-${activeSubCategory.value}-${timeFilter.value}`}
											initial={{
												opacity: 0,
												y: 15,
											}}
											animate={{
												opacity: 1,
												y: 0,
											}}
											exit={{
												opacity: 0,
												y: -15,
											}}
											transition={{
												duration: 0.3,
											}}
										>
											<HeatmapTable
												funds={activeFunds}
												timeFilter={timeFilter.value}
												activeSubCategoryLabel={
													activeSubCategory.value !== "All"
														? activeSubCatData?.name
														: undefined
												}
											/>
										</motion.div>
									</AnimatePresence>
								</div>
							</div>
						</motion.div>
					</div>
				</section>
			);
		};
	},
});
export default HeatmapSection;
</script>
