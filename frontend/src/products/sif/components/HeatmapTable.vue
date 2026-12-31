<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import { motion } from "@site/shared/motion.js";
import HeatmapTooltip from "@site/products/sif/components/HeatmapTooltip.vue";
const MONTH_LABELS = [
	"JAN",
	"FEB",
	"MAR",
	"APR",
	"MAY",
	"JUN",
	"JUL",
	"AUG",
	"SEPT",
	"OCT",
	"NOV",
	"DEC",
];
const MONTH_KEYS = [
	"jan",
	"feb",
	"mar",
	"apr",
	"may",
	"jun",
	"jul",
	"aug",
	"sep",
	"oct",
	"nov",
	"dec",
];
function buildMonthsConfig(funds) {
	let maxYm = null;
	for (const fund of funds || []) {
		if (!fund?.monthlyReturns) continue;
		for (const k of Object.keys(fund.monthlyReturns)) {
			if (/^\d{4}-\d{2}$/.test(k) && (!maxYm || k > maxYm)) {
				maxYm = k;
			}
		}
	}
	const now = new Date();
	let endYear = maxYm ? parseInt(maxYm.slice(0, 4), 10) : now.getFullYear();
	let endMonth = maxYm ? parseInt(maxYm.slice(5, 7), 10) : now.getMonth() + 1;
	const list = [];
	for (let i = 0; i < 13; i++) {
		const mIdx = endMonth - 1;
		const yr2 = String(endYear).slice(-2);
		const mm = String(endMonth).padStart(2, "0");
		list.push({
			key: `${MONTH_KEYS[mIdx]}_${yr2}`,
			label: `${MONTH_LABELS[mIdx]} '${yr2}`,
			date: `${endYear}-${mm}-01`,
		});
		endMonth -= 1;
		if (endMonth === 0) {
			endMonth = 12;
			endYear -= 1;
		}
	}
	return list;
}
const getCellColor = (val) => {
	if (val === undefined || val === null || val === "N/A" || val === "N/L" || val === "NL") {
		return "bg-gray-50 text-gray-600 font-medium border border-gray-100";
	}
	const num = typeof val === "number" ? val : parseFloat(val);
	if (isNaN(num)) {
		return "bg-gray-50 text-gray-600 font-medium border border-gray-100";
	}

	// Deep green
	if (num >= 5.0) return "bg-[#15803d] text-white font-bold shadow-sm";
	// Rich green
	if (num >= 2.5) return "bg-[#22c55e] text-white font-bold shadow-sm";
	// Soft pastel green
	if (num > 0) return "bg-[#bbf7d0] text-emerald-950 font-semibold";
	// Flat zero
	if (num === 0) return "bg-[#f3f4f6] text-gray-900 font-semibold";
	// Soft pastel pink / light red
	if (num > -1.5) return "bg-[#ffe4e6] text-rose-900 font-semibold";
	// Medium pink-red
	if (num > -4.5) return "bg-[#fda4af] text-rose-950 font-bold";
	// Deep dark red / burgundy
	return "bg-[#881337] text-white font-bold shadow-sm";
};

// Return actual database month return or N/A if not in DB
function getFundMonthlyReturn(fund, month) {
	// 1. Check if present in database monthlyReturns map (supports "sep_26" and "2026-09" formats)
	if (fund?.monthlyReturns) {
		if (
			fund.monthlyReturns[month.key] !== undefined &&
			fund.monthlyReturns[month.key] !== null
		) {
			const val = fund.monthlyReturns[month.key];
			return typeof val === "number" ? val : parseFloat(val);
		}
		const datePrefix = month.date ? month.date.substring(0, 7) : null;
		if (
			datePrefix &&
			fund.monthlyReturns[datePrefix] !== undefined &&
			fund.monthlyReturns[datePrefix] !== null
		) {
			const val = fund.monthlyReturns[datePrefix];
			return typeof val === "number" ? val : parseFloat(val);
		}
	}

	// 2. Direct property fallback
	if (fund && fund[month.key] !== undefined && fund[month.key] !== null) {
		const val = fund[month.key];
		return typeof val === "number" ? val : parseFloat(val);
	}
	return "N/A";
}
const HeatmapTable = defineComponent({
	name: "HeatmapTable",
	inheritAttrs: false,
	props: ["funds", "timeFilter", "activeSubCategoryLabel"],
	setup(props) {
		const funds = computed(() => (props.funds === undefined ? [] : props.funds));
		const timeFilter = computed(() =>
			props.timeFilter === undefined ? "12M" : props.timeFilter
		);
		const activeSubCategoryLabel = computed(() => props.activeSubCategoryLabel);
		const tooltipData = shallowRef(null);
		const setTooltipData = updater(tooltipData);
		return () => {
			// Handle mouse move for tooltip
			const handleMouseMove = (e, fund, monthLabel, returnVal) => {
				setTooltipData({
					x: e.clientX,
					y: e.clientY,
					fundName: fund.name,
					category: activeSubCategoryLabel.value || fund.category,
					month: monthLabel,
					returnVal: returnVal != null ? returnVal : "N/A",
					isPositive: typeof returnVal === "number" && returnVal > 0,
					isNegative: typeof returnVal === "number" && returnVal < 0,
				});
			};
			const handleMouseLeave = () => {
				setTooltipData(null);
			};

			// Determine periods to show based on timeFilter (Recent months first)
			const monthsConfig = buildMonthsConfig(funds.value);
			let displayMonths = monthsConfig;
			if (timeFilter.value === "3M") {
				displayMonths = monthsConfig.slice(0, 4); // Most recent 4 months (SEPT '26, AUG '26, JUL '26, JUN '26)
			} else if (timeFilter.value === "6M") {
				displayMonths = monthsConfig.slice(0, 7); // Most recent 7 months (SEPT '26 to MAR '26)
			} else if (timeFilter.value === "12M" || timeFilter.value === "All") {
				displayMonths = monthsConfig; // All 13 months descending
			}
			return (
				<div class="flex-1 w-full bg-white relative">
					<div class="overflow-x-auto max-h-[520px] overflow-y-auto w-full [scrollbar-width:thin] [scrollbar-color:#cbd5e1_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-slate-100/60 [&::-webkit-scrollbar-thumb]:bg-slate-300 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-[#032e92] pb-2">
						<table class="w-full min-w-[650px] border-collapse">
							<thead class="sticky top-0 z-30 bg-white shadow-xs">
								{/* Category label indicator header */}
								{activeSubCategoryLabel.value && (
									<tr class="bg-[#f8faff] border-b border-[#e8edf7]">
										<th
											colSpan={displayMonths.length + 1}
											class="py-2.5 px-4 text-left bg-[#f8faff]"
										>
											<span class="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 tracking-wide uppercase">
												<span class="w-2 h-2 rounded-full bg-indigo-600"></span>
												{activeSubCategoryLabel.value}
											</span>
										</th>
									</tr>
								)}
								<tr class="border-b border-[#e8edf7] bg-white">
									<th class="sticky left-0 bg-white z-30 py-4 px-3 sm:px-4 text-left text-xs font-bold text-gray-600 uppercase min-w-[150px] sm:min-w-[220px] lg:min-w-[280px]">
										FUND
									</th>
									{displayMonths.map((m) => (
										<th
											key={m.key}
											class="py-4 px-2 text-center text-xs sm:text-xs font-bold text-gray-600 uppercase min-w-[75px] sm:min-w-[90px] bg-white"
										>
											{m.label}
										</th>
									))}
								</tr>
							</thead>
							<tbody>
								{funds.value.map((fund, index) => (
									<motion.tr
										key={fund.id || index}
										initial={{
											opacity: 0,
											y: 10,
										}}
										animate={{
											opacity: 1,
											y: 0,
										}}
										transition={{
											duration: 0.25,
											delay: index * 0.03,
										}}
										class="group border-b border-[#e8edf7] last:border-0 hover:bg-[#f8faff]/80 transition-colors"
									>
										{/* Fund Name & Category Column */}
										<td class="sticky left-0 bg-white group-hover:bg-[#f8faff] z-10 py-3.5 px-3 sm:px-4 transition-colors">
											<div class="flex flex-col overflow-hidden max-w-[140px] sm:max-w-[210px] lg:max-w-[270px]">
												<p
													class="font-bold text-xs sm:text-sm text-gray-900 truncate leading-tight"
													title={fund.name}
												>
													{fund.name}
												</p>
												<p class="text-[10px] sm:text-xs text-gray-600 font-normal truncate mt-0.5 leading-tight">
													{fund.category || fund.amc}
												</p>
											</div>
										</td>

										{/* Monthly Return Cells */}
										{displayMonths.map((m) => {
											const val = getFundMonthlyReturn(fund, m);
											const isNA = val === "N/A" || val === "N/L";
											return (
												<td key={m.key} class="p-1 sm:p-1.5">
													<motion.div
														whileHover={{
															scale: 1.04,
															zIndex: 10,
														}}
														onMousemove={(e) =>
															handleMouseMove(e, fund, m.label, val)
														}
														onMouseleave={handleMouseLeave}
														class={`w-full h-9 sm:h-11 rounded-lg flex items-center justify-center text-[10px] sm:text-xs cursor-pointer shadow-xs transition-transform ${getCellColor(
															val
														)}`}
													>
														{isNA ? (
															<span class="text-gray-600 font-medium text-[10px] sm:text-xs">
																N/A
															</span>
														) : (
															<span>
																{typeof val === "number"
																	? `${
																			val > 0 ? "+" : ""
																	  }${val.toFixed(2)}%`
																	: val}
															</span>
														)}
													</motion.div>
												</td>
											);
										})}
									</motion.tr>
								))}

								{funds.value.length === 0 && (
									<tr>
										<td
											colSpan={displayMonths.length + 1}
											class="py-12 text-center text-gray-600 font-medium text-xs sm:text-sm"
										>
											No funds available in this category.
										</td>
									</tr>
								)}
							</tbody>
						</table>
					</div>

					{tooltipData.value && (
						<HeatmapTooltip
							data={tooltipData.value}
							position={{
								x: tooltipData.value.x,
								y: tooltipData.value.y,
							}}
						/>
					)}
				</div>
			);
		};
	},
});
export default HeatmapTable;
</script>
