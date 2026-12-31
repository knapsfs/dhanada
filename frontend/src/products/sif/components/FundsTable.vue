<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import Link from "@site/shared/Link.js";
import { formatNav } from "@site/utils/formatters.js";
import { motion, AnimatePresence } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faSort,
	faSortUp,
	faSortDown,
	faSearch,
	faChevronDown,
	faCheck,
} from "@fortawesome/free-solid-svg-icons";
import { getRiskLevelConfig } from "@site/utils/risk.js";
import { useLeadModal } from "@site/context/LeadModalContext.js";
function formatNavDate(dateVal) {
	if (!dateVal) return null;
	const str = String(dateVal).trim();
	if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
		const parts = str.split("-");
		const year = parts[0];
		const monthIndex = parseInt(parts[1], 10) - 1;
		const day = parseInt(parts[2].slice(0, 2), 10);
		const months = [
			"Jan",
			"Feb",
			"Mar",
			"Apr",
			"May",
			"Jun",
			"Jul",
			"Aug",
			"Sep",
			"Oct",
			"Nov",
			"Dec",
		];
		if (monthIndex >= 0 && monthIndex < 12) {
			return `${day} ${months[monthIndex]} ${year}`;
		}
	}
	try {
		const d = new Date(str);
		if (!isNaN(d.getTime())) {
			const months = [
				"Jan",
				"Feb",
				"Mar",
				"Apr",
				"May",
				"Jun",
				"Jul",
				"Aug",
				"Sep",
				"Oct",
				"Nov",
				"Dec",
			];
			return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
		}
	} catch {
		// fallback
	}
	return str;
}

// Custom styled dropdown component with rich popup menu design
const TableDropdown = defineComponent({
	name: "TableDropdown",
	inheritAttrs: false,
	props: ["value", "onChange", "options", "minWidth"],
	setup(props) {
		const value = computed(() => props.value);
		const onChange = computed(() => props.onChange);
		const options = computed(() => props.options);
		const minWidth = computed(() =>
			props.minWidth === undefined ? "min-w-[140px]" : props.minWidth
		);
		const isOpen = shallowRef(false);
		const setIsOpen = updater(isOpen);
		const dropdownRef = shallowRef(null);
		onDependencies(
			() => {
				function handleClickOutside(event) {
					if (dropdownRef.value && !dropdownRef.value.contains(event.target)) {
						setIsOpen(false);
					}
				}
				if (isOpen.value) {
					document.addEventListener("mousedown", handleClickOutside);
				}
				return () => document.removeEventListener("mousedown", handleClickOutside);
			},
			() => [isOpen.value]
		);
		return () => {
			const selectedOpt = options.value.find((o) => o.value === value.value) ||
				options.value[0] || {
					label: value.value,
					value: value.value,
				};
			return (
				<div class={`relative w-full ${isOpen.value ? "z-50" : "z-20"}`} ref={dropdownRef}>
					<button
						type="button"
						onClick={() => setIsOpen(!isOpen.value)}
						class="w-full flex items-center justify-between pl-3.5 pr-3 py-1.5 rounded-full border border-gray-200/90 text-xs font-medium text-gray-900 bg-white hover:border-gray-300 focus:outline-none focus:border-[#032e92] focus:ring-2 focus:ring-[#032e92]/10 cursor-pointer shadow-2xs transition-all text-left"
					>
						<span class="truncate pr-1">{selectedOpt.label}</span>
						<FontAwesomeIcon
							icon={faChevronDown}
							class={`text-gray-600 text-[10px] flex-shrink-0 transition-transform duration-200 ${
								isOpen.value ? "rotate-180 text-[#032e92]" : ""
							}`}
						/>
					</button>

					<AnimatePresence>
						{isOpen.value && (
							<motion.div
								initial={{
									opacity: 0,
									y: 4,
									scale: 0.98,
								}}
								animate={{
									opacity: 1,
									y: 0,
									scale: 1,
								}}
								exit={{
									opacity: 0,
									y: 4,
									scale: 0.98,
								}}
								transition={{
									duration: 0.15,
								}}
								class={`absolute left-0 mt-1.5 ${minWidth.value} w-full bg-white rounded-2xl shadow-xl shadow-blue-900/10 border border-gray-100 p-1.5 z-50 max-h-60 overflow-y-auto`}
							>
								{options.value.map((opt) => {
									const isSelected = opt.value === value.value;
									return (
										<button
											key={opt.value}
											type="button"
											onClick={() => {
												onChange.value(opt.value);
												setIsOpen(false);
											}}
											class={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer ${
												isSelected
													? "bg-blue-50 text-[#032e92] font-bold"
													: "text-gray-900 hover:bg-gray-50 hover:text-gray-900 font-medium"
											}`}
										>
											<span class="truncate">{opt.label}</span>
											{isSelected && (
												<FontAwesomeIcon
													icon={faCheck}
													class="text-[10px] text-[#032e92] ml-2 flex-shrink-0"
												/>
											)}
										</button>
									);
								})}
							</motion.div>
						)}
					</AnimatePresence>
				</div>
			);
		};
	},
});
import { fetchFundsList, fetchFundsSelectorList, fetchSifFilters } from "@site/api/funds.js";
const PAGE_SIZE = 50;
const FundsTable = defineComponent({
	name: "FundsTable",
	inheritAttrs: false,
	props: ["funds", "loading", "onTotalCountChange"],
	setup(props) {
		const funds = computed(() => (props.funds === undefined ? [] : props.funds));
		const loading = computed(() => (props.loading === undefined ? false : props.loading));
		const onTotalCountChange = computed(() => props.onTotalCountChange);
		const { openLeadModal } = useLeadModal();
		const localFunds = shallowRef([]);
		const setLocalFunds = updater(localFunds);
		const tableLoading = shallowRef(loading.value);
		const setTableLoading = updater(tableLoading);
		const totalCount = shallowRef(0);
		const setTotalCount = updater(totalCount);
		const selectorFunds = shallowRef([]);
		const setSelectorFunds = updater(selectorFunds);
		const categoryOptions = shallowRef([]);
		const setCategoryOptions = updater(categoryOptions);
		const subcategoryOptions = shallowRef([]);
		const setSubcategoryOptions = updater(subcategoryOptions);
		const filters = shallowRef({
			search: "",
			investmentStrategy: "All",
			schemeSubcategory: "All",
			risk: "All",
		});
		const setFilters = updater(filters);
		const sortConfig = shallowRef({
			key: "returns1M",
			direction: "desc",
		});
		const setSortConfig = updater(sortConfig);
		onDependencies(
			() => {
				let isMounted = true;
				async function loadFilterMetadata() {
					try {
						const [filtersRes, selectorRes] = await Promise.allSettled([
							fetchSifFilters(),
							fetchFundsSelectorList(),
						]);
						if (isMounted) {
							if (filtersRes.status === "fulfilled" && filtersRes.value) {
								setCategoryOptions(filtersRes.value.categories || []);
								setSubcategoryOptions(filtersRes.value.subcategories || []);
							}
							if (
								selectorRes.status === "fulfilled" &&
								Array.isArray(selectorRes.value)
							) {
								setSelectorFunds(selectorRes.value);
							}
						}
					} catch (err) {
						console.error("Failed to load filter metadata:", err);
					}
				}
				loadFilterMetadata();
				return () => {
					isMounted = false;
				};
			},
			() => []
		);
		onDependencies(
			() => {
				let isMounted = true;
				async function loadTableData() {
					setTableLoading(true);
					try {
						const res = await fetchFundsList({
							page: 1,
							page_size: PAGE_SIZE,
							search: filters.value.search,
							strategy: filters.value.investmentStrategy,
							subcategory: filters.value.schemeSubcategory,
							risk: filters.value.risk,
							sort_by: sortConfig.value.key,
							sort_order: sortConfig.value.direction,
						});
						if (isMounted) {
							setLocalFunds(res || []);
							if (res.pagination && res.pagination.total !== undefined) {
								setTotalCount(res.pagination.total);
								if (onTotalCountChange.value) {
									onTotalCountChange.value(res.pagination.total);
								}
							}
						}
					} catch (err) {
						console.error("Failed to load table funds:", err);
					} finally {
						if (isMounted) setTableLoading(false);
					}
				}
				loadTableData();
				return () => {
					isMounted = false;
				};
			},
			() => [
				filters.value.search,
				filters.value.investmentStrategy,
				filters.value.schemeSubcategory,
				filters.value.risk,
				sortConfig.value.key,
				sortConfig.value.direction,
			]
		);
		const investmentStrategies = computed(() => {
			// 1. If categoryOptions from API is available (only contains categories of available schemes)
			if (categoryOptions.value && categoryOptions.value.length > 0) {
				return [...categoryOptions.value].sort();
			}
			// 2. Derive from available selectorFunds/localFunds
			const availableFunds =
				selectorFunds.value.length > 0 ? selectorFunds.value : localFunds.value;
			if (availableFunds && availableFunds.length > 0) {
				const set = new Set();
				availableFunds.forEach((f) => {
					const cat = f.investmentStrategy || f.strategy || f.category;
					if (cat) set.add(cat);
				});
				const list = Array.from(set).filter(Boolean).sort();
				if (list.length > 0) return list;
			}
			// Fallback if no funds loaded yet: only available categories
			return ["Equity", "Hybrid"];
		});
		const schemeSubcategories = computed(() => {
			const selectedCategory = filters.value.investmentStrategy;

			// 1. If we have subcategories loaded from available funds API
			if (subcategoryOptions.value && subcategoryOptions.value.length > 0) {
				let list = subcategoryOptions.value;
				if (selectedCategory && selectedCategory !== "All") {
					list = subcategoryOptions.value.filter((s) => s.category === selectedCategory);
				}
				return list
					.map((s) => s.name)
					.filter(Boolean)
					.sort();
			}

			// 2. Fallback to selectorFunds / localFunds dataset
			const availableFunds =
				selectorFunds.value.length > 0 ? selectorFunds.value : localFunds.value;
			if (availableFunds && availableFunds.length > 0) {
				const set = new Set();
				availableFunds.forEach((f) => {
					const catMatches =
						!selectedCategory ||
						selectedCategory === "All" ||
						f.investment_strategy === selectedCategory ||
						f.investmentStrategy === selectedCategory ||
						f.strategy === selectedCategory;
					const sub = f.scheme_subcategory || f.schemeSubcategory || f.subcategory;
					if (catMatches && sub) {
						set.add(sub);
					}
				});
				return Array.from(set).filter(Boolean).sort();
			}

			// 3. Fallback defaults if not yet loaded
			if (selectedCategory === "Hybrid") {
				return ["Active Asset Allocator Long-Short Fund", "Hybrid Long-Short Fund"];
			}
			if (selectedCategory === "Equity") {
				return [
					"Equity Ex-Top 100 Long-Short Fund",
					"Equity Long-Short Fund",
					"Sector Rotation Long-Short Fund",
				];
			}
			return [
				"Active Asset Allocator Long-Short Fund",
				"Equity Ex-Top 100 Long-Short Fund",
				"Equity Long-Short Fund",
				"Hybrid Long-Short Fund",
				"Sector Rotation Long-Short Fund",
			];
		});
		return () => {
			// Handle Strategy/Category change with subcategory cascade reset if needed
			const handleStrategyChange = (newStrategy) => {
				setFilters((prev) => {
					let nextSubcategory = prev.schemeSubcategory;
					if (newStrategy === "All" || !newStrategy) {
						// Changing or clearing Category resets the selected Subcategory
						nextSubcategory = "All";
					} else if (prev.schemeSubcategory !== "All") {
						// Check if prev.schemeSubcategory belongs to newStrategy
						let belongsToNew = false;
						if (subcategoryOptions.value && subcategoryOptions.value.length > 0) {
							belongsToNew = subcategoryOptions.value.some(
								(s) =>
									s.name === prev.schemeSubcategory &&
									(s.investment_strategy === newStrategy ||
										s.investmentStrategy === newStrategy ||
										s.category === newStrategy)
							);
						} else if (selectorFunds.value && selectorFunds.value.length > 0) {
							belongsToNew = selectorFunds.value.some(
								(f) =>
									(f.investment_strategy === newStrategy ||
										f.investmentStrategy === newStrategy ||
										f.strategy === newStrategy) &&
									(f.scheme_subcategory === prev.schemeSubcategory ||
										f.schemeSubcategory === prev.schemeSubcategory ||
										f.subcategory === prev.schemeSubcategory)
							);
						}
						if (!belongsToNew) {
							nextSubcategory = "All";
						}
					}
					return {
						...prev,
						investmentStrategy: newStrategy,
						schemeSubcategory: nextSubcategory,
					};
				});
			};
			const handleSort = (key) => {
				setSortConfig((prev) => ({
					key,
					direction: prev.key === key && prev.direction === "desc" ? "asc" : "desc",
				}));
			};
			const displayedFunds = localFunds.value;
			const renderSortIcon = (key) => {
				if (sortConfig.value.key !== key) {
					return (
						<FontAwesomeIcon
							icon={faSort}
							class="text-gray-300 text-xs ml-1 group-hover:text-gray-600 transition-colors"
						/>
					);
				}
				return sortConfig.value.direction === "asc" ? (
					<FontAwesomeIcon icon={faSortUp} class="text-[#032e92] text-xs ml-1" />
				) : (
					<FontAwesomeIcon icon={faSortDown} class="text-[#032e92] text-xs ml-1" />
				);
			};

			// Get AMC Logo or stylized representation
			const renderLogo = (fund) => {
				const rawLogo =
					fund.amc_logo ||
					fund.amcLogo ||
					(typeof fund.logo === "string" &&
					(fund.logo.startsWith("/") || fund.logo.startsWith("http"))
						? fund.logo
						: null);
				const logoUrl =
					rawLogo && typeof rawLogo === "string" && rawLogo.startsWith("/private/files/")
						? rawLogo.replace("/private/files/", "/files/")
						: rawLogo;
				if (logoUrl) {
					return (
						<div class="w-10 h-10 rounded-full bg-white border border-gray-200/80 flex items-center justify-center p-1.5 shadow-xs flex-shrink-0 overflow-hidden">
							<img
								src={logoUrl}
								alt={fund.amc || fund.name || "AMC Logo"}
								class="w-full h-full object-contain object-center"
								onError={(e) => {
									e.currentTarget.style.display = "none";
									if (e.currentTarget.nextSibling) {
										e.currentTarget.nextSibling.style.display = "flex";
									}
								}}
							/>
							<div
								style={{
									display: "none",
								}}
								class="w-full h-full bg-[#eef4ff] text-[#032e92] items-center justify-center font-bold text-xs rounded-full"
							>
								{(fund.name || "F").charAt(0).toUpperCase()}
							</div>
						</div>
					);
				}
				const amcLower = (fund.amc || fund.name || "").toLowerCase();
				if (amcLower.includes("quant")) {
					return (
						<div class="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center p-1 shadow-xs flex-shrink-0">
							<span class="text-xs font-bold text-gray-900 tracking-tighter">
								quant
							</span>
						</div>
					);
				}
				if (
					amcLower.includes("edelweiss") ||
					fund.name?.toLowerCase().includes("altiva")
				) {
					return (
						<div class="w-10 h-10 rounded-full bg-[#1e3a8a] text-white flex items-center justify-center font-bold text-base shadow-xs flex-shrink-0">
							<span>❄</span>
						</div>
					);
				}
				if (
					amcLower.includes("aditya") ||
					amcLower.includes("birla") ||
					fund.name?.toLowerCase().includes("apex")
				) {
					return (
						<div class="w-10 h-10 rounded-full bg-gradient-to-br from-amber-600 to-red-600 text-white flex items-center justify-center font-bold text-xs shadow-xs flex-shrink-0">
							<span>AB</span>
						</div>
					);
				}
				return (
					<div class="w-10 h-10 rounded-full bg-[#eef4ff] text-[#032e92] border border-blue-100 flex items-center justify-center font-bold text-xs shadow-xs flex-shrink-0">
						{(fund.name || "F").charAt(0).toUpperCase()}
					</div>
				);
			};
			return (
				<div class="flex flex-col gap-6">
					{/* Table Card */}
					<div class="bg-white rounded-3xl border border-[#e8edf7] shadow-xl shadow-blue-900/5 overflow-hidden">
						{/* Table Container with fixed header and internal vertical scroll */}
						<div class="w-full overflow-x-auto max-h-[620px] overflow-y-auto [scrollbar-width:thin] [scrollbar-color:#cbd5e1_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-slate-100/60 [&::-webkit-scrollbar-thumb]:bg-slate-300 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-[#032e92]">
							<table class="w-full text-left min-w-[950px] border-collapse">
								<thead class="sticky top-0 z-20 shadow-xs">
									{/* Main Header / Top Filter Row */}
									<tr class="bg-white border-b border-[#e8edf7]">
										{/* 1. FUND / AMC + Search */}
										<th class="py-4 px-4 sm:px-6 align-top min-w-[260px] max-w-[340px]">
											<div class="flex flex-col gap-2">
												<span class="text-[12px] font-bold text-[#032e92] uppercase">
													FUND/AMC
												</span>
												<div class="relative">
													<FontAwesomeIcon
														icon={faSearch}
														class="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-600 text-xs pointer-events-none"
													/>
													<input
														type="text"
														placeholder="Search Fund / AMC"
														value={filters.value.search || ""}
														onInput={(e) =>
															setFilters((prev) => ({
																...prev,
																search: e.target.value,
															}))
														}
														class="w-full pl-9 pr-3.5 py-1.5 rounded-full border border-gray-200/90 text-xs font-medium text-gray-900 placeholder-gray-400 bg-white hover:border-gray-300 focus:outline-none focus:border-[#032e92] focus:ring-2 focus:ring-[#032e92]/10 transition-all shadow-2xs"
													/>
												</div>
											</div>
										</th>

										{/* 2. Investment Strategy + Dropdown */}
										<th class="py-4 px-3 align-top min-w-[160px]">
											<div class="flex flex-col gap-2">
												<button
													type="button"
													onClick={() =>
														handleSort("investmentStrategy")
													}
													class="flex items-center gap-1 text-[12px] font-bold text-[#032e92] uppercase group cursor-pointer"
												>
													<span>Inv. Strategy</span>
													{renderSortIcon("investmentStrategy")}
												</button>
												<TableDropdown
													value={
														filters.value.investmentStrategy || "All"
													}
													onChange={handleStrategyChange}
													options={[
														{
															value: "All",
															label: "All Strategies",
														},
														...investmentStrategies.value.map(
															(st) => ({
																value: st,
																label: st,
															})
														),
													]}
												/>
											</div>
										</th>

										{/* 3. Subcategory + Dropdown (Cascades based on Strategy) */}
										<th class="py-4 px-3 align-top min-w-[220px]">
											<div class="flex flex-col gap-2">
												<button
													type="button"
													onClick={() => handleSort("schemeSubcategory")}
													class="flex items-center gap-1 text-[12px] font-bold text-[#032e92] uppercase group cursor-pointer"
												>
													<span>Subcategory</span>
													{renderSortIcon("schemeSubcategory")}
												</button>
												<TableDropdown
													value={
														filters.value.schemeSubcategory || "All"
													}
													onChange={(val) =>
														setFilters((prev) => ({
															...prev,
															schemeSubcategory: val,
														}))
													}
													minWidth="min-w-[290px]"
													options={[
														{
															value: "All",
															label: "All Subcategories",
														},
														...schemeSubcategories.value.map(
															(sub) => ({
																value: sub,
																label: sub,
															})
														),
													]}
												/>
											</div>
										</th>

										{/* 4. Risk Band + Dropdown */}
										<th class="py-4 px-3 align-top min-w-[140px]">
											<div class="flex flex-col gap-2">
												<button
													type="button"
													onClick={() => handleSort("riskLevel")}
													class="flex items-center gap-1 text-[12px] font-bold text-[#032e92] uppercase group cursor-pointer"
												>
													<span>Risk Band</span>
													{renderSortIcon("riskLevel")}
												</button>
												<TableDropdown
													value={filters.value.risk || "All"}
													onChange={(val) =>
														setFilters((prev) => ({
															...prev,
															risk: val,
														}))
													}
													options={[
														{
															value: "All",
															label: "All Risk",
														},
														{
															value: "Level 1",
															label: "Level 1",
														},
														{
															value: "Level 2",
															label: "Level 2",
														},
														{
															value: "Level 3",
															label: "Level 3",
														},
														{
															value: "Level 4",
															label: "Level 4",
														},
														{
															value: "Level 5",
															label: "Level 5",
														},
													]}
												/>
											</div>
										</th>

										{/* 5. NAV + Sort */}
										<th class="py-4 px-3 align-top text-center min-w-[120px]">
											<div class="flex flex-col gap-2 items-center">
												<button
													type="button"
													onClick={() => handleSort("nav")}
													class="flex items-center gap-1 text-[12px] font-bold text-[#032e92] uppercase group cursor-pointer"
												>
													<span>NAV</span>
													{renderSortIcon("nav")}
												</button>
												<span class="text-xs font-semibold text-gray-600 py-1.5 block">
													Daily Value
												</span>
											</div>
										</th>

										{/* 6. 1M Return + Sort */}
										<th class="py-4 px-3 align-top text-center min-w-[130px]">
											<div class="flex flex-col gap-2 items-center">
												<button
													type="button"
													onClick={() => handleSort("returns1M")}
													class="flex items-center gap-1 text-[12px] font-bold text-[#032e92] uppercase group cursor-pointer"
												>
													<span>1M Return</span>
													{renderSortIcon("returns1M")}
												</button>
												<span class="text-xs font-semibold text-gray-600 py-1.5 block">
													Past 30 Days
												</span>
											</div>
										</th>

										{/* 7. Action */}
										<th class="py-4 px-4 sm:px-6 align-top text-center min-w-[170px]">
											<span class="text-[12px] font-bold text-[#032e92] uppercase block">
												Action
											</span>
										</th>
									</tr>
								</thead>

								{/* Table Body */}
								<tbody class="divide-y divide-[#e8edf7]">
									{loading.value ? (
										Array.from({
											length: 7,
										}).map((_, idx) => (
											<tr key={idx} class="animate-pulse">
												<td class="p-4">
													<div class="h-10 bg-gray-100 rounded-xl" />
												</td>
												<td class="p-4">
													<div class="h-6 bg-gray-100 rounded-full" />
												</td>
												<td class="p-4">
													<div class="h-6 bg-gray-100 rounded-full" />
												</td>
												<td class="p-4">
													<div class="h-6 bg-gray-100 rounded-lg" />
												</td>
												<td class="p-4">
													<div class="h-6 bg-gray-100 rounded-lg" />
												</td>
												<td class="p-4">
													<div class="h-6 bg-gray-100 rounded-lg" />
												</td>
												<td class="p-4">
													<div class="h-8 bg-gray-100 rounded-xl" />
												</td>
											</tr>
										))
									) : displayedFunds.length > 0 ? (
										displayedFunds.map((fund, idx) => {
											const riskConfig = getRiskLevelConfig(fund.riskLevel);
											const returnVal1M =
												fund.returns1M != null
													? fund.returns1M
													: fund.returns_1m != null
													? fund.returns_1m
													: null;
											const fundCode =
												fund.id || fund.sebi_code || fund.name;
											const strategyVal =
												fund.investment_strategy ||
												fund.investmentStrategy ||
												fund.strategy ||
												"";
											const subcategoryVal =
												fund.scheme_subcategory ||
												fund.schemeSubcategory ||
												fund.subcategory ||
												"";
											return (
												<motion.tr
													key={fund.id || idx}
													initial={{
														opacity: 0,
														y: 6,
													}}
													animate={{
														opacity: 1,
														y: 0,
													}}
													transition={{
														duration: 0.25,
														delay: Math.min(idx * 0.02, 0.3),
													}}
													class="hover:bg-[#f8faff] transition-colors group"
												>
													{/* 1. FUND / AMC */}
													<td class="py-4 px-4 sm:px-6">
														<div class="flex items-center gap-3">
															{renderLogo(fund)}
															<div class="flex flex-col min-w-0">
																<Link
																	to={`/sif/${encodeURIComponent(
																		fundCode
																	)}`}
																	class="font-bold text-sm text-gray-900 group-hover:text-[#032e92] transition-colors line-clamp-1"
																	title={fund.name}
																>
																	{fund.name}
																</Link>
																<p class="text-xs text-gray-600 font-medium truncate mt-0.5">
																	{fund.amc || "SIF Fund"}
																</p>
															</div>
														</div>
													</td>

													{/* 2. Investment Strategy */}
													<td class="py-4 px-3">
														<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#f1f5f9] text-[#334155] border border-[#e2e8f0]">
															<span class="w-1.5 h-1.5 rounded-full bg-[#475569]" />
															{strategyVal}
														</span>
													</td>

													{/* 3. Scheme Subcategory */}
													<td class="py-4 px-3">
														<span class="text-xs sm:text-sm font-medium text-gray-900 leading-snug">
															{subcategoryVal}
														</span>
													</td>

													{/* 4. Risk Band */}
													<td class="py-4 px-3">
														<span
															class={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${riskConfig.bg} ${riskConfig.text} ${riskConfig.border}`}
														>
															<span class="w-1.5 h-1.5 rounded-full bg-current" />
															{riskConfig.level !== "N/A"
																? `Level ${riskConfig.level}`
																: "NA"}
														</span>
													</td>

													{/* 5. NAV */}
													<td class="py-4 px-3 text-center">
														<div class="flex flex-col items-center">
															<span class="text-xs sm:text-sm font-bold text-gray-900 leading-tight">
																{fund.nav != null
																	? formatNav(fund.nav)
																	: "N/A"}
															</span>
															{(fund.navDate || fund.nav_date) && (
																<span class="text-xs font-medium text-gray-600 mt-0.5 whitespace-nowrap">
																	{formatNavDate(
																		fund.navDate ||
																			fund.nav_date
																	)}
																</span>
															)}
														</div>
													</td>

													{/* 6. 1M Return */}
													<td class="py-4 px-3 text-center">
														{typeof returnVal1M === "number" ? (
															<span
																class={`text-xs sm:text-sm font-bold ${
																	returnVal1M < 0
																		? "text-red-500"
																		: "text-emerald-600"
																}`}
															>
																{returnVal1M > 0 ? "+" : ""}
																{returnVal1M}%
															</span>
														) : (
															<span class="text-xs sm:text-sm font-medium text-gray-600">
																{returnVal1M || "N/A"}
															</span>
														)}
													</td>

													{/* 7. Actions */}
													<td class="py-4 px-4 sm:px-6 text-center">
														<div class="flex items-center justify-center gap-2">
															<button
																onClick={openLeadModal}
																class="btn-ripple px-4 py-2 rounded-xl bg-gradient-to-r from-[#032e92] to-[#021d63] text-white text-xs font-semibold hover:shadow-lg hover:shadow-[#032e92]/30 transition-all duration-300 cursor-pointer"
															>
																Invest
															</button>
															<Link
																to={`/sif/${encodeURIComponent(
																	fundCode
																)}`}
																class="px-4 py-2 rounded-xl bg-[#cbd5e1] hover:bg-gray-300 text-gray-900 text-xs font-bold transition-colors cursor-pointer"
															>
																Details
															</Link>
														</div>
													</td>
												</motion.tr>
											);
										})
									) : (
										<tr>
											<td
												colSpan={7}
												class="py-16 text-center text-gray-600 font-medium"
											>
												No funds found matching your criteria.
											</td>
										</tr>
									)}
								</tbody>
							</table>
						</div>
					</div>
				</div>
			);
		};
	},
});
export default FundsTable;
</script>
