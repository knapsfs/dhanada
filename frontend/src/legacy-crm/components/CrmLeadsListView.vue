<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faPhone,
	faCommentDots,
	faEye,
	faFilter,
	faPlus,
	faTrash,
	faSpinner,
	faTableColumns,
	faTriangleExclamation,
	faRotateLeft,
	faXmark,
	faChevronLeft,
	faChevronRight,
} from "@fortawesome/free-solid-svg-icons";
import { motion, AnimatePresence } from "@site/shared/motion.js";
import { crmService } from "@site/services/crmService.js";
import { getContactStatus } from "@site/utils/crmContactUtils.js";
const STATUS_BADGES = {
	New: "bg-blue-50 text-[#032e92] border-blue-200",
	Interested: "bg-amber-50 text-amber-700 border-amber-200",
	Nurturing: "bg-purple-50 text-purple-700 border-purple-200",
	Converted: "bg-emerald-50 text-emerald-700 border-emerald-200",
	"Not Interested": "bg-gray-100 text-gray-900 border-gray-300",
	Junk: "bg-red-50 text-red-700 border-red-200",
};
const BASE_STATUS_OPTIONS = [
	"New",
	"Interested",
	"Nurturing",
	"Converted",
	"Not Interested",
	"Junk",
];
function matchesDateFilter(creationStr, preset, customFrom, customTo) {
	if (!preset || preset === "all") return true;
	if (!creationStr) return false;
	const leadDate = new Date(creationStr);
	if (isNaN(leadDate.getTime())) return true;
	const now = new Date();
	const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
	const endOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
	const todayStart = startOfDay(now);
	const todayEnd = endOfDay(now);
	if (preset === "today") {
		return leadDate >= todayStart && leadDate <= todayEnd;
	}
	if (preset === "yesterday") {
		const yest = new Date(now);
		yest.setDate(yest.getDate() - 1);
		return leadDate >= startOfDay(yest) && leadDate <= endOfDay(yest);
	}
	if (preset === "last_7_days") {
		const d7 = new Date(now);
		d7.setDate(d7.getDate() - 7);
		return leadDate >= startOfDay(d7) && leadDate <= todayEnd;
	}
	if (preset === "last_30_days") {
		const d30 = new Date(now);
		d30.setDate(d30.getDate() - 30);
		return leadDate >= startOfDay(d30) && leadDate <= todayEnd;
	}
	if (preset === "this_month") {
		const monthStart = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
		return leadDate >= monthStart && leadDate <= todayEnd;
	}
	if (preset === "custom") {
		if (customFrom) {
			const fromDate = startOfDay(new Date(customFrom));
			if (!isNaN(fromDate.getTime()) && leadDate < fromDate) return false;
		}
		if (customTo) {
			const toDate = endOfDay(new Date(customTo));
			if (!isNaN(toDate.getTime()) && leadDate > toDate) return false;
		}
		return true;
	}
	return true;
}
const CrmLeadsListView = defineComponent({
	name: "CrmLeadsListView",
	inheritAttrs: false,
	props: [
		"leads",
		"onSelectLead",
		"selectedStatus",
		"onStatusFilterChange",
		"searchQuery",
		"onSearchChange",
		"onNewLead",
		"onDeleteLead",
		"onOpenKanban",
	],
	setup(props) {
		const leads = computed(() => (props.leads === undefined ? [] : props.leads));
		const onSelectLead = computed(() => props.onSelectLead);
		const selectedStatus = computed(() => props.selectedStatus);
		const onStatusFilterChange = computed(() => props.onStatusFilterChange);
		const searchQuery = computed(() =>
			props.searchQuery === undefined ? "" : props.searchQuery
		);
		const onSearchChange = computed(() => props.onSearchChange);
		const onNewLead = computed(() => props.onNewLead);
		const onDeleteLead = computed(() => props.onDeleteLead);
		const onOpenKanban = computed(() => props.onOpenKanban);
		const filters = shallowRef({
			lead: "",
			contact: "",
			product: "All",
			source: "All",
			touchpoints: "All",
			status: selectedStatus.value || "All",
			createdPreset: "all",
			createdFrom: "",
			createdTo: "",
		});
		const setFilters = updater(filters);
		const leadToDelete = shallowRef(null);
		const setLeadToDelete = updater(leadToDelete);
		const isDeleting = shallowRef(false);
		const setIsDeleting = updater(isDeleting);
		const currentPage = shallowRef(1);
		const setCurrentPage = updater(currentPage);
		const pageSize = shallowRef(15);
		const setPageSize = updater(pageSize);
		onDependencies(
			() => {
				if (selectedStatus.value !== undefined) {
					setFilters((prev) => {
						if (prev.status === selectedStatus.value) return prev;
						return {
							...prev,
							status: selectedStatus.value,
						};
					});
					setCurrentPage(1);
				}
			},
			() => [selectedStatus.value]
		);
		const availableProducts = computed(() => {
			const set = new Set();
			leads.value.forEach((l) => {
				if (l.product_interest && l.product_interest.trim()) {
					set.add(l.product_interest.trim());
				}
			});
			return Array.from(set).sort();
		});
		const availableSources = computed(() => {
			const set = new Set();
			leads.value.forEach((l) => {
				if (l.source && l.source.trim()) {
					set.add(l.source.trim());
				}
			});
			return Array.from(set).sort();
		});
		const availableStatuses = computed(() => {
			const set = new Set(BASE_STATUS_OPTIONS);
			leads.value.forEach((l) => {
				if (l.status && l.status.trim()) {
					set.add(l.status.trim());
				}
			});
			return Array.from(set);
		});
		const updateFilter = (key, value) => {
			setFilters((prev) => ({
				...prev,
				[key]: value,
			}));
			setCurrentPage(1);
			if (key === "status" && onStatusFilterChange.value) {
				onStatusFilterChange.value(value);
			}
		};
		const resetAllFilters = () => {
			setFilters({
				lead: "",
				contact: "",
				product: "All",
				source: "All",
				touchpoints: "All",
				status: "All",
				createdPreset: "all",
				createdFrom: "",
				createdTo: "",
			});
			setCurrentPage(1);
			if (onStatusFilterChange.value) {
				onStatusFilterChange.value("All");
			}
			if (onSearchChange.value) {
				onSearchChange.value("");
			}
		};
		const activeFilterCount = computed(() => {
			let count = 0;
			if (filters.value.lead.trim()) count++;
			if (filters.value.contact.trim()) count++;
			if (filters.value.product !== "All") count++;
			if (filters.value.source !== "All") count++;
			if (filters.value.touchpoints !== "All") count++;
			if (filters.value.status !== "All") count++;
			if (filters.value.createdPreset !== "all") count++;
			return count;
		});
		const filteredLeads = computed(() => {
			return leads.value.filter((lead) => {
				// 1. LEAD filter: name or lead ID
				if (filters.value.lead.trim()) {
					const q = filters.value.lead.trim().toLowerCase();
					const nameMatch = lead.lead_name && lead.lead_name.toLowerCase().includes(q);
					const idMatch = lead.name && lead.name.toLowerCase().includes(q);
					if (!nameMatch && !idMatch) return false;
				}

				// 2. CONTACT filter: mobile or email
				if (filters.value.contact.trim()) {
					const q = filters.value.contact.trim().toLowerCase();
					const mobileMatch = lead.mobile_no && lead.mobile_no.toLowerCase().includes(q);
					const emailMatch = lead.email && lead.email.toLowerCase().includes(q);
					if (!mobileMatch && !emailMatch) return false;
				}

				// 3. PRODUCT INTEREST filter
				if (filters.value.product !== "All") {
					if (!lead.product_interest) {
						if (filters.value.product !== "General") return false;
					} else if (
						lead.product_interest.toLowerCase() !== filters.value.product.toLowerCase()
					) {
						return false;
					}
				}

				// 4. SOURCE filter
				if (filters.value.source !== "All") {
					if (
						!lead.source ||
						lead.source.toLowerCase() !== filters.value.source.toLowerCase()
					) {
						return false;
					}
				}

				// 5. TOUCHPOINTS filter
				if (filters.value.touchpoints === "with") {
					if (Number(lead.interaction_count || 0) <= 0) return false;
				} else if (filters.value.touchpoints === "without") {
					if (Number(lead.interaction_count || 0) > 0) return false;
				}

				// 6. STATUS filter
				if (filters.value.status !== "All") {
					if (lead.status !== filters.value.status) return false;
				}

				// 7. CREATED filter
				if (filters.value.createdPreset !== "all") {
					if (
						!matchesDateFilter(
							lead.creation,
							filters.value.createdPreset,
							filters.value.createdFrom,
							filters.value.createdTo
						)
					) {
						return false;
					}
				}

				// Optional: global search query passed from navbar
				if (searchQuery.value && searchQuery.value.trim()) {
					const q = searchQuery.value.trim().toLowerCase();
					const matchesGlobal =
						(lead.lead_name && lead.lead_name.toLowerCase().includes(q)) ||
						(lead.mobile_no && lead.mobile_no.toLowerCase().includes(q)) ||
						(lead.email && lead.email.toLowerCase().includes(q)) ||
						(lead.product_interest &&
							lead.product_interest.toLowerCase().includes(q)) ||
						(lead.name && lead.name.toLowerCase().includes(q));
					if (!matchesGlobal) return false;
				}
				return true;
			});
		});
		return () => {
			const totalItems = filteredLeads.value.length;
			const totalPages = Math.max(1, Math.ceil(totalItems / pageSize.value));
			const startIndex = (currentPage.value - 1) * pageSize.value;
			const endIndex = Math.min(startIndex + pageSize.value, totalItems);
			const paginatedLeads = filteredLeads.value.slice(startIndex, endIndex);
			const getPageNumbers = () => {
				if (totalPages <= 5) {
					return Array.from(
						{
							length: totalPages,
						},
						(_, i) => i + 1
					);
				}
				const pages = [];
				if (currentPage.value <= 3) {
					pages.push(1, 2, 3, 4, "...", totalPages);
				} else if (currentPage.value >= totalPages - 2) {
					pages.push(
						1,
						"...",
						totalPages - 3,
						totalPages - 2,
						totalPages - 1,
						totalPages
					);
				} else {
					pages.push(
						1,
						"...",
						currentPage.value - 1,
						currentPage.value,
						currentPage.value + 1,
						"...",
						totalPages
					);
				}
				return pages;
			};
			const handleDeleteConfirm = async () => {
				if (!leadToDelete.value) return;
				setIsDeleting(true);
				try {
					await crmService.deleteLead(leadToDelete.value.name);
					if (onDeleteLead.value) {
						onDeleteLead.value(leadToDelete.value.name);
					}
					setLeadToDelete(null);
				} catch (err) {
					alert(err.message || "Failed to delete lead");
				} finally {
					setIsDeleting(false);
				}
			};
			return (
				<div class="bg-white rounded-2xl border border-gray-200/90 shadow-2xs overflow-hidden flex flex-col relative">
					{/* Top Filter and Search Bar */}
					<div class="p-4 sm:p-5 border-b border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
						{/* Left: Summary & Active Filters */}
						<div class="flex items-center gap-3 flex-wrap w-full sm:w-auto">
							<div class="flex items-center gap-2">
								<span class="text-xs font-bold text-gray-900 uppercase">
									All Leads
								</span>
								<span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-[#032e92] border border-blue-200/60">
									{totalItems} {totalItems === 1 ? "lead" : "leads"}
								</span>
							</div>

							{activeFilterCount.value > 0 && (
								<div class="flex items-center gap-2">
									<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200/80">
										<FontAwesomeIcon
											icon={faFilter}
											class="text-amber-600 text-[10px]"
										/>
										<span>
											{activeFilterCount.value}{" "}
											{activeFilterCount.value === 1 ? "filter" : "filters"}{" "}
											active
										</span>
									</span>
									<button
										type="button"
										onClick={resetAllFilters}
										class="text-xs font-semibold text-rose-600 hover:text-rose-800 flex items-center gap-1 cursor-pointer transition-colors hover:underline"
										title="Reset all filters"
									>
										<FontAwesomeIcon icon={faRotateLeft} class="text-[10px]" />
										<span>Reset All</span>
									</button>
								</div>
							)}
						</div>

						{/* Right: Kanban & Add Lead Buttons */}
						<div class="flex items-center gap-2.5 w-full sm:w-auto justify-end">
							{onOpenKanban.value && (
								<button
									type="button"
									onClick={onOpenKanban.value}
									class="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-white border border-gray-200 hover:bg-gray-50 text-[#032e92] shadow-2xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
									title="Open Lead Pipeline (Kanban)"
								>
									<FontAwesomeIcon
										icon={faTableColumns}
										class="text-[#032e92] text-xs"
									/>
									<span>Open Lead Pipeline (Kanban)</span>
								</button>
							)}

							<button
								onClick={() => onNewLead.value && onNewLead.value("New")}
								class="btn-ripple px-4 py-1.5 rounded-xl text-xs font-bold bg-[#032e92] hover:bg-[#021d63] text-white shadow-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
							>
								<FontAwesomeIcon icon={faPlus} class="text-[10px]" />
								<span>Add Lead</span>
							</button>
						</div>
					</div>

					{/* Table Container */}
					<div class="overflow-x-auto">
						<table class="w-full text-left border-collapse">
							<thead>
								{/* Column Titles */}
								<tr class="bg-[#f8fafc] text-xs font-bold text-gray-600 uppercase border-b border-gray-200/80">
									<th class="py-3 px-4 sm:px-6 min-w-[200px]">Lead</th>
									<th class="py-3 px-4 min-w-[170px]">Contact</th>
									<th class="py-3 px-4 min-w-[150px]">Goal / Product</th>
									<th class="py-3 px-4 min-w-[130px]">Source</th>
									<th class="py-3 px-4 text-center min-w-[140px]">
										Touchpoints
									</th>
									<th class="py-3 px-4 min-w-[140px]">Status</th>
									<th class="py-3 px-4 min-w-[160px]">Created</th>
									<th class="py-3 px-4 sm:px-6 text-right min-w-[110px]">
										Actions
									</th>
								</tr>

								{/* Column-wise Filter Row */}
								<tr class="bg-slate-50/90 border-b border-gray-200 text-xs">
									{/* 1. LEAD */}
									<th class="py-2 px-4 sm:px-6 font-normal">
										<div class="relative flex items-center">
											<input
												type="text"
												value={filters.value.lead}
												onInput={(e) =>
													updateFilter("lead", e.target.value)
												}
												placeholder="Search name/ID..."
												class="w-full text-xs bg-white border border-gray-200 rounded-lg pl-2 pr-6 py-1.5 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#032e92] focus:ring-1 focus:ring-[#032e92]/30 transition-all"
											/>
											{filters.value.lead && (
												<button
													type="button"
													onClick={() => updateFilter("lead", "")}
													class="absolute right-2 text-gray-600 hover:text-gray-600 text-xs cursor-pointer"
													title="Clear"
												>
													<FontAwesomeIcon icon={faXmark} />
												</button>
											)}
										</div>
									</th>

									{/* 2. CONTACT */}
									<th class="py-2 px-4 font-normal">
										<div class="relative flex items-center">
											<input
												type="text"
												value={filters.value.contact}
												onInput={(e) =>
													updateFilter("contact", e.target.value)
												}
												placeholder="Mobile / email..."
												class="w-full text-xs bg-white border border-gray-200 rounded-lg pl-2 pr-6 py-1.5 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-[#032e92] focus:ring-1 focus:ring-[#032e92]/30 transition-all"
											/>
											{filters.value.contact && (
												<button
													type="button"
													onClick={() => updateFilter("contact", "")}
													class="absolute right-2 text-gray-600 hover:text-gray-600 text-xs cursor-pointer"
													title="Clear"
												>
													<FontAwesomeIcon icon={faXmark} />
												</button>
											)}
										</div>
									</th>

									{/* 3. PRODUCT INTEREST */}
									<th class="py-2 px-4 font-normal">
										<select
											value={filters.value.product}
											onChange={(e) =>
												updateFilter("product", e.target.value)
											}
											class="w-full text-xs bg-white border border-gray-200 rounded-lg py-1.5 px-2 text-gray-900 focus:outline-none focus:border-[#032e92] focus:ring-1 focus:ring-[#032e92]/30 cursor-pointer transition-all"
										>
											<option value="All">All Goals / Products</option>
											{availableProducts.value.map((p) => (
												<option key={p} value={p}>
													{p}
												</option>
											))}
										</select>
									</th>

									{/* 4. SOURCE */}
									<th class="py-2 px-4 font-normal">
										<select
											value={filters.value.source}
											onChange={(e) =>
												updateFilter("source", e.target.value)
											}
											class="w-full text-xs bg-white border border-gray-200 rounded-lg py-1.5 px-2 text-gray-900 focus:outline-none focus:border-[#032e92] focus:ring-1 focus:ring-[#032e92]/30 cursor-pointer transition-all"
										>
											<option value="All">All Sources</option>
											{availableSources.value.map((s) => (
												<option key={s} value={s}>
													{s}
												</option>
											))}
										</select>
									</th>

									{/* 5. TOUCHPOINTS */}
									<th class="py-2 px-4 font-normal">
										<select
											value={filters.value.touchpoints}
											onChange={(e) =>
												updateFilter("touchpoints", e.target.value)
											}
											class="w-full text-xs bg-white border border-gray-200 rounded-lg py-1.5 px-2 text-gray-900 focus:outline-none focus:border-[#032e92] focus:ring-1 focus:ring-[#032e92]/30 cursor-pointer transition-all"
										>
											<option value="All">All</option>
											<option value="with">With Touchpoints</option>
											<option value="without">Without Touchpoints</option>
										</select>
									</th>

									{/* 6. STATUS */}
									<th class="py-2 px-4 font-normal">
										<select
											value={filters.value.status}
											onChange={(e) =>
												updateFilter("status", e.target.value)
											}
											class="w-full text-xs bg-white border border-gray-200 rounded-lg py-1.5 px-2 text-gray-900 focus:outline-none focus:border-[#032e92] focus:ring-1 focus:ring-[#032e92]/30 cursor-pointer transition-all"
										>
											<option value="All">All Statuses</option>
											{availableStatuses.value.map((st) => (
												<option key={st} value={st}>
													{st}
												</option>
											))}
										</select>
									</th>

									{/* 7. CREATED */}
									<th class="py-2 px-4 font-normal">
										<div class="flex flex-col gap-1">
											<select
												value={filters.value.createdPreset}
												onChange={(e) =>
													updateFilter("createdPreset", e.target.value)
												}
												class="w-full text-xs bg-white border border-gray-200 rounded-lg py-1.5 px-2 text-gray-900 focus:outline-none focus:border-[#032e92] focus:ring-1 focus:ring-[#032e92]/30 cursor-pointer transition-all"
											>
												<option value="all">All Time</option>
												<option value="today">Today</option>
												<option value="yesterday">Yesterday</option>
												<option value="last_7_days">Last 7 Days</option>
												<option value="last_30_days">Last 30 Days</option>
												<option value="this_month">This Month</option>
												<option value="custom">Custom Range...</option>
											</select>
											{filters.value.createdPreset === "custom" && (
												<div class="flex items-center gap-1">
													<input
														type="date"
														value={filters.value.createdFrom}
														onInput={(e) =>
															updateFilter(
																"createdFrom",
																e.target.value
															)
														}
														class="w-1/2 text-[10px] bg-white border border-gray-200 rounded p-1 text-gray-900 focus:outline-none focus:border-[#032e92]"
														title="From Date"
													/>
													<input
														type="date"
														value={filters.value.createdTo}
														onInput={(e) =>
															updateFilter(
																"createdTo",
																e.target.value
															)
														}
														class="w-1/2 text-[10px] bg-white border border-gray-200 rounded p-1 text-gray-900 focus:outline-none focus:border-[#032e92]"
														title="To Date"
													/>
												</div>
											)}
										</div>
									</th>

									{/* 8. ACTIONS */}
									<th class="py-2 px-4 sm:px-6 text-right font-normal">
										{activeFilterCount.value > 0 ? (
											<button
												type="button"
												onClick={resetAllFilters}
												class="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:text-white bg-rose-50 hover:bg-rose-600 rounded-lg border border-rose-200 transition-colors cursor-pointer"
												title="Reset all column filters"
											>
												<FontAwesomeIcon
													icon={faRotateLeft}
													class="text-[10px]"
												/>
												<span>Reset</span>
											</button>
										) : (
											<span class="text-gray-300 text-xs select-none">
												—
											</span>
										)}
									</th>
								</tr>
							</thead>
							<tbody class="divide-y divide-gray-100 text-xs">
								{totalItems === 0 ? (
									<tr>
										<td colSpan="8" class="py-12 text-center">
											<div class="flex flex-col items-center justify-center gap-2">
												<div class="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-600">
													<FontAwesomeIcon
														icon={faFilter}
														class="text-sm"
													/>
												</div>
												<p class="text-sm font-semibold text-gray-900">
													No leads match the selected filters
												</p>
												<p class="text-xs text-gray-600">
													Try adjusting your search criteria or resetting
													filters
												</p>
												{activeFilterCount.value > 0 && (
													<button
														type="button"
														onClick={resetAllFilters}
														class="mt-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-[#032e92] text-white hover:bg-[#021d63] transition-colors cursor-pointer flex items-center gap-1.5 shadow-sm"
													>
														<FontAwesomeIcon
															icon={faRotateLeft}
															class="text-[10px]"
														/>
														<span>Reset All Filters</span>
													</button>
												)}
											</div>
										</td>
									</tr>
								) : (
									paginatedLeads.map((lead) => {
										const cleanPhone = lead.mobile_no
											? lead.mobile_no.replace(/\D/g, "")
											: "";
										return (
											<tr
												key={lead.name}
												onClick={() =>
													onSelectLead.value &&
													onSelectLead.value(lead.name)
												}
												class="hover:bg-blue-50/40 transition-colors cursor-pointer group"
											>
												<td class="py-3.5 px-4 sm:px-6">
													<div class="font-bold text-gray-900 group-hover:text-[#032e92] transition-colors">
														{lead.lead_name}
													</div>
													<div class="flex items-center gap-1.5 mt-0.5 flex-wrap">
														<span class="text-[10px] text-gray-600 font-mono">
															{lead.name}
														</span>
														{(() => {
															const contactInfo = getContactStatus(
																lead.last_contacted_on,
																lead.days_since_contact,
																lead.is_contact_overdue
															);
															if (contactInfo.isOverdue) {
																return (
																	<span class="inline-flex items-center gap-1 px-1.5 py-0.2 rounded text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-300">
																		<FontAwesomeIcon
																			icon={
																				faTriangleExclamation
																			}
																			class="text-amber-600 text-[9px]"
																		/>
																		<span>
																			{contactInfo.label}
																		</span>
																	</span>
																);
															}
															return (
																<span class="text-[10px] text-gray-600">
																	· {contactInfo.label}
																</span>
															);
														})()}
													</div>
													{lead.latest_remark && (
														<p class="text-xs text-gray-600 italic mt-1 line-clamp-1">
															<span class="font-semibold not-italic text-gray-900">
																Remark:{" "}
															</span>
															{lead.latest_remark}
														</p>
													)}
												</td>

												<td class="py-3.5 px-4">
													<div class="font-semibold text-gray-900">
														{lead.mobile_no || "—"}
													</div>
													<div class="text-xs text-gray-600">
														{lead.email || ""}
													</div>
												</td>

												<td class="py-3.5 px-4">
													<span class="inline-block px-2.5 py-0.5 rounded-md text-xs font-semibold bg-blue-50 text-[#032e92] border border-blue-100">
														{lead.product_interest || "General"}
													</span>
												</td>

												<td class="py-3.5 px-4 text-gray-600 font-medium">
													{lead.source || "—"}
												</td>

												<td class="py-3.5 px-4 text-center">
													<span class="inline-flex items-center gap-1 font-bold text-gray-900 bg-gray-100 px-2 py-0.5 rounded-full text-xs">
														<FontAwesomeIcon
															icon={faCommentDots}
															class="text-blue-600 text-[10px]"
														/>
														<span>{lead.interaction_count}</span>
													</span>
												</td>

												<td class="py-3.5 px-4">
													<span
														class={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold border ${
															STATUS_BADGES[lead.status] ||
															"bg-gray-100 text-gray-900"
														}`}
													>
														{lead.status}
													</span>
												</td>

												<td class="py-3.5 px-4 text-gray-600 text-xs">
													{lead.creation
														? new Date(
																lead.creation
														  ).toLocaleDateString("en-IN", {
																day: "numeric",
																month: "short",
														  })
														: "—"}
												</td>

												<td
													class="py-3.5 px-4 sm:px-6 text-right"
													onClick={(e) => e.stopPropagation()}
												>
													<div class="flex items-center justify-end gap-1.5">
														{cleanPhone && (
															<a
																href={`tel:${cleanPhone}`}
																class="w-7 h-7 rounded-lg bg-gray-100 hover:bg-blue-50 text-gray-600 hover:text-[#032e92] flex items-center justify-center transition-colors text-xs"
																title="Call Lead"
															>
																<FontAwesomeIcon icon={faPhone} />
															</a>
														)}
														<button
															type="button"
															onClick={() =>
																onSelectLead.value &&
																onSelectLead.value(lead.name)
															}
															class="w-7 h-7 rounded-lg bg-blue-50 hover:bg-[#032e92] text-[#032e92] hover:text-white flex items-center justify-center transition-colors text-xs cursor-pointer"
															title="View Details"
														>
															<FontAwesomeIcon icon={faEye} />
														</button>
														<button
															type="button"
															onClick={() => setLeadToDelete(lead)}
															class="w-7 h-7 rounded-lg bg-red-50 hover:bg-red-600 text-red-600 hover:text-white flex items-center justify-center transition-colors text-xs cursor-pointer"
															title="Delete Lead"
														>
															<FontAwesomeIcon icon={faTrash} />
														</button>
													</div>
												</td>
											</tr>
										);
									})
								)}
							</tbody>
						</table>
					</div>

					{/* Pagination Footer */}
					<div class="p-3 sm:px-6 sm:py-3.5 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-600 bg-[#f8fafc]/50">
						<div class="flex items-center gap-3 flex-wrap">
							<span>
								Showing{" "}
								<strong class="text-gray-900 font-semibold">
									{totalItems === 0 ? 0 : startIndex + 1}
								</strong>{" "}
								to <strong class="text-gray-900 font-semibold">{endIndex}</strong>{" "}
								of{" "}
								<strong class="text-gray-900 font-semibold">{totalItems}</strong>{" "}
								leads
							</span>
							<div class="flex items-center gap-1.5 ml-2 border-l border-gray-200 pl-3">
								<span class="text-gray-600 text-xs">Rows per page:</span>
								<select
									value={pageSize.value}
									onChange={(e) => {
										setPageSize(Number(e.target.value));
										setCurrentPage(1);
									}}
									class="text-xs bg-white border border-gray-200 rounded-md py-0.5 px-1.5 text-gray-900 focus:outline-none focus:border-[#032e92]"
								>
									<option value={10}>10</option>
									<option value={15}>15</option>
									<option value={25}>25</option>
									<option value={50}>50</option>
								</select>
							</div>
						</div>

						{totalPages > 1 && (
							<div class="flex items-center gap-1">
								<button
									type="button"
									disabled={currentPage.value === 1}
									onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
									class="px-2.5 py-1 rounded-md border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1 font-medium transition-colors"
								>
									<FontAwesomeIcon icon={faChevronLeft} class="text-[10px]" />
									<span>Prev</span>
								</button>

								{getPageNumbers().map((p, idx) =>
									p === "..." ? (
										<span
											key={`dots-${idx}`}
											class="px-2 py-1 text-gray-600 select-none"
										>
											...
										</span>
									) : (
										<button
											key={p}
											type="button"
											onClick={() => setCurrentPage(p)}
											class={`min-w-[28px] h-7 px-2 rounded-md text-xs font-semibold flex items-center justify-center transition-colors cursor-pointer border ${
												currentPage.value === p
													? "bg-[#032e92] text-white border-[#032e92] shadow-2xs"
													: "bg-white text-gray-900 hover:bg-gray-50 border-gray-200"
											}`}
										>
											{p}
										</button>
									)
								)}

								<button
									type="button"
									disabled={currentPage.value === totalPages || totalItems === 0}
									onClick={() =>
										setCurrentPage((p) => Math.min(totalPages, p + 1))
									}
									class="px-2.5 py-1 rounded-md border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1 font-medium transition-colors"
								>
									<span>Next</span>
									<FontAwesomeIcon icon={faChevronRight} class="text-[10px]" />
								</button>
							</div>
						)}
					</div>

					{/* Delete Lead Confirmation Modal */}
					<AnimatePresence>
						{leadToDelete.value && (
							<div class="fixed inset-0 z-50 flex items-center justify-center p-4">
								<motion.div
									initial={{
										opacity: 0,
									}}
									animate={{
										opacity: 1,
									}}
									exit={{
										opacity: 0,
									}}
									onClick={() => !isDeleting.value && setLeadToDelete(null)}
									class="absolute inset-0 bg-slate-900/60 backdrop-blur-xs"
								/>

								<motion.div
									initial={{
										opacity: 0,
										scale: 0.95,
										y: 10,
									}}
									animate={{
										opacity: 1,
										scale: 1,
										y: 0,
									}}
									exit={{
										opacity: 0,
										scale: 0.95,
										y: 10,
									}}
									transition={{
										duration: 0.2,
									}}
									class="relative w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-gray-100 p-6 sm:p-7 text-center overflow-hidden z-10"
								>
									<div class="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-red-500 via-rose-500 to-red-600" />

									<div class="w-13 h-13 rounded-2xl bg-red-50 border border-red-100 text-red-600 flex items-center justify-center text-lg mx-auto mb-3.5 shadow-xs">
										<FontAwesomeIcon icon={faTrash} />
									</div>

									<h3 class="text-base font-bold text-gray-900 tracking-tight">
										Delete Lead?
									</h3>
									<p class="text-xs text-gray-600 mt-1.5 mb-6 leading-relaxed">
										Are you sure you want to delete{" "}
										<strong class="text-gray-900 font-semibold">
											{leadToDelete.value.lead_name}
										</strong>{" "}
										({leadToDelete.value.name})? This will permanently remove
										the lead and all its touchpoint history.
									</p>

									<div class="flex items-center gap-3">
										<button
											type="button"
											disabled={isDeleting.value}
											onClick={() => setLeadToDelete(null)}
											class="flex-1 py-2.5 px-4 rounded-xl border border-gray-200 text-xs font-semibold text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer disabled:opacity-50"
										>
											Cancel
										</button>
										<button
											type="button"
											disabled={isDeleting.value}
											onClick={handleDeleteConfirm}
											class="btn-ripple flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-700 hover:to-rose-800 text-xs font-bold text-white shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
										>
											{isDeleting.value ? (
												<>
													<FontAwesomeIcon
														icon={faSpinner}
														class="animate-spin text-xs"
													/>
													<span>Deleting...</span>
												</>
											) : (
												<span>Delete Lead</span>
											)}
										</button>
									</div>
								</motion.div>
							</div>
						)}
					</AnimatePresence>
				</div>
			);
		};
	},
});
export default CrmLeadsListView;
</script>
