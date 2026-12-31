<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import { useRouter } from "vue-router";
import { motion } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { getRiskLevelConfig } from "@site/utils/risk.js";
import {
	faArrowTrendUp,
	faCoins,
	faShieldHalved,
	faChartPie,
	faArrowRight,
	faBookmark,
	faShareNodes,
	faFileArrowDown,
	faBuildingColumns,
	faCircleCheck,
} from "@fortawesome/free-solid-svg-icons";
import { useLeadModal } from "@site/context/LeadModalContext.js";
const FundSummaryCard = defineComponent({
	name: "FundSummaryCard",
	inheritAttrs: false,
	props: ["fund"],
	setup(props) {
		const fund = computed(() => props.fund);
		const bookmarked = shallowRef(false);
		const setBookmarked = updater(bookmarked);
		const navigate = useRouter().push;
		const risk = computed(() => getRiskLevelConfig(fund.value.riskLevel));
		const { openLeadModal } = useLeadModal();
		return () => {
			const formatPct = (val) => (val === "N/A" || val == null ? "N/A" : `${val}%`);
			const handleDownloadFactsheet = () => {
				if (fund.value?.documents?.factsheet) {
					window.open(fund.value.documents.factsheet, "_blank");
				} else {
					alert("Factsheet is currently unavailable for this scheme.");
				}
			};
			const handleCompare = () => {
				if (fund.value?.id) {
					navigate(`/sif`);
				}
			};
			return (
				<aside class="bg-white rounded-3xl border border-[#e8edf7] shadow-xl shadow-blue-900/8 overflow-hidden">
					{/* Header gradient */}
					<div class="bg-gradient-to-br from-[#032e92] to-[#0a4fd4] p-6 relative overflow-hidden">
						<div class="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-white/5" />
						<div class="absolute -bottom-4 -left-4 w-16 h-16 rounded-full bg-[#c10000]/15" />

						<div class="relative flex items-start gap-3 mb-4">
							<div
								class={`w-14 h-14 rounded-2xl bg-gradient-to-br ${fund.value.logoColor} flex items-center justify-center text-2xl shadow-lg border-2 border-white/20 flex-shrink-0`}
							>
								{fund.value.logo}
							</div>
							<div class="flex-1 min-w-0">
								<h2 class="font-bold text-white text-sm leading-snug line-clamp-2">
									{fund.value.name}
								</h2>
								<div class="flex items-center gap-1 mt-1">
									<FontAwesomeIcon
										icon={faBuildingColumns}
										class="text-blue-300 text-[10px]"
									/>
									<p class="text-blue-200 text-xs font-medium">
										{fund.value.amc}
									</p>
								</div>
							</div>
						</div>

						{/* Badges */}
						<div class="flex flex-wrap gap-1.5 relative">
							<span class="bg-white/15 border border-white/20 px-2.5 py-0.5 rounded-full text-xs font-semibold text-white">
								{fund.value.schemeType}
							</span>
							<span class="bg-white/15 border border-white/20 px-2.5 py-0.5 rounded-full text-xs font-semibold text-white">
								{fund.value.category}
							</span>
							<span
								class={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${risk.value.bg} ${risk.value.text} ${risk.value.border}`}
							>
								{risk.value.level !== "N/A"
									? `Risk Level ${risk.value.level}`
									: "N/A"}
							</span>
						</div>
					</div>

					{/* NAV Block */}
					<div class="px-5 py-4 border-b border-[#e8edf7] bg-[#f7f9fc]">
						<div class="flex items-center justify-between">
							<div>
								<p class="text-xs text-gray-600 font-medium">Current NAV</p>
								<p class="text-2xl font-bold text-gray-900">{fund.value.nav}</p>
								<p class="text-xs text-gray-600">{fund.value.navDate}</p>
							</div>
							<div class="text-right">
								<p class="text-xs text-gray-600 font-medium">Today's Change</p>
								<p class="text-lg font-bold text-green-600">
									{fund.value.navChange}
								</p>
								<span class="text-xs font-semibold text-green-600 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full">
									{fund.value.navChangePct}
								</span>
							</div>
						</div>
					</div>

					{/* Quick Stats */}
					<div class="p-5 space-y-3">
						{[
							{
								icon: faChartPie,
								label: "Fund Size",
								val: fund.value.fundSize,
								color: "text-[#032e92]",
							},
							{
								icon: faCoins,
								label: "Min. SIP",
								val: fund.value.minimumSIP,
								color: "text-amber-600",
							},
							{
								icon: faArrowTrendUp,
								label: "1Y Returns",
								val: formatPct(fund.value.returns?.["1Y"]),
								color: "text-green-600",
							},
							{
								icon: faShieldHalved,
								label: "Expense Ratio",
								val: formatPct(fund.value.expenseRatio),
								color: "text-purple-600",
							},
						].map((item) => (
							<div key={item.label} class="flex items-center justify-between">
								<div class="flex items-center gap-2">
									<FontAwesomeIcon
										icon={item.icon}
										class={`${item.color} text-sm w-4`}
									/>
									<span class="text-xs font-medium text-gray-600">
										{item.label}
									</span>
								</div>
								<span class={`text-sm font-bold ${item.color}`}>{item.val}</span>
							</div>
						))}
						<div class="flex items-center justify-between pt-2">
							<div
								class={`px-2 py-0.5 rounded flex items-center gap-1 border ${risk.value.bg} ${risk.value.text} ${risk.value.border}`}
							>
								<FontAwesomeIcon icon={faShieldHalved} class="text-[10px]" />
								<span class="text-xs font-bold whitespace-nowrap">
									{risk.value.level !== "N/A"
										? `Risk Level ${risk.value.level}`
										: "N/A"}
								</span>
							</div>
						</div>
					</div>

					{/* Returns pills */}
					<div class="px-5 pb-4">
						<p class="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">
							Returns
						</p>
						<div class="grid grid-cols-3 gap-1.5">
							{[
								["1Y", fund.value.returns?.["1Y"]],
								["3Y", fund.value.returns?.["3Y"]],
								["5Y", fund.value.returns?.["5Y"]],
							].map(([period, val]) => (
								<div key={period} class="bg-[#eef4ff] rounded-xl p-2 text-center">
									<p class="text-[10px] text-gray-600 font-medium">{period}</p>
									<p class="text-sm font-bold text-green-600">
										{formatPct(val)}
									</p>
								</div>
							))}
						</div>
					</div>

					{/* CTA Buttons */}
					<div class="px-5 pb-5 space-y-2">
						<motion.button
							onClick={() => openLeadModal()}
							whileHover={{
								scale: 1.02,
							}}
							whileTap={{
								scale: 0.98,
							}}
							class="btn-ripple w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#032e92] to-[#021d63] text-white font-semibold text-sm hover:shadow-lg hover:shadow-[#032e92]/30 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
						>
							<FontAwesomeIcon icon={faArrowRight} />
							Invest Now
						</motion.button>
						<motion.button
							onClick={handleCompare}
							whileHover={{
								scale: 1.02,
							}}
							whileTap={{
								scale: 0.98,
							}}
							class="btn-ripple w-full py-2.5 px-4 rounded-xl bg-white hover:bg-blue-50 text-[#032e92] border border-[#032e92]/20 font-semibold text-sm shadow-xs transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
						>
							<FontAwesomeIcon icon={faCircleCheck} class="text-xs" />
							Compare Fund
						</motion.button>
					</div>

					{/* Utility buttons */}
					<div class="px-5 pb-5 flex gap-2">
						<button
							onClick={() => setBookmarked(!bookmarked.value)}
							class={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl border text-xs font-semibold transition-all ${
								bookmarked.value
									? "bg-[#eef4ff] border-[#032e92] text-[#032e92]"
									: "border-[#e8edf7] text-gray-600 hover:border-[#032e92]/40"
							}`}
						>
							<FontAwesomeIcon icon={faBookmark} class="text-xs" />
							{bookmarked.value ? "Saved" : "Save"}
						</button>
						<button class="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl border border-[#e8edf7] text-xs font-semibold text-gray-600 hover:border-[#032e92]/40 transition-all">
							<FontAwesomeIcon icon={faShareNodes} class="text-xs" />
							Share
						</button>
						<button
							onClick={handleDownloadFactsheet}
							class="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl border border-[#e8edf7] text-xs font-semibold text-gray-600 hover:border-[#032e92]/40 transition-all"
						>
							<FontAwesomeIcon icon={faFileArrowDown} class="text-xs" />
							Factsheet
						</button>
					</div>
				</aside>
			);
		};
	},
});
export default FundSummaryCard;
</script>
