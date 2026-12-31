<script lang="jsx">
import { computed, defineComponent } from "vue";
import Link from "@site/shared/Link.js";
import { formatAum, formatNav } from "@site/utils/formatters.js";
import { motion } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faArrowRight,
	faChartPie,
	faShieldHalved,
	faCoins,
	faArrowTrendUp,
	faStar,
	faArrowUpRightFromSquare,
	faBuildingColumns,
	faCalendarDays,
} from "@fortawesome/free-solid-svg-icons";
import { faStar as faStarRegular } from "@fortawesome/free-regular-svg-icons";
import { getRiskLevelConfig } from "@site/utils/risk.js";
import { useLeadModal } from "@site/context/LeadModalContext.js";
const schemeTypeColors = {
	Equity: "bg-blue-100 text-blue-700",
	Debt: "bg-purple-100 text-purple-700",
	Hybrid: "bg-amber-100 text-amber-700",
	Commodity: "bg-yellow-100 text-yellow-700",
	ETF: "bg-teal-100 text-teal-700",
};
const FundCard = defineComponent({
	name: "FundCard",
	inheritAttrs: false,
	props: ["fund", "index", "isGrid"],
	setup(props) {
		const fund = computed(() => props.fund);
		const index = computed(() => props.index);
		const isGrid = computed(() => props.isGrid);
		const risk = computed(() => getRiskLevelConfig(fund.value.riskLevel));
		const schemeTypeCls = computed(
			() => schemeTypeColors[fund.value.schemeType] || "bg-gray-100 text-gray-900"
		);
		const { openLeadModal } = useLeadModal();
		return () => {
			if (isGrid.value) {
				return (
					<motion.div
						initial={{
							opacity: 0,
							y: 30,
						}}
						animate={{
							opacity: 1,
							y: 0,
						}}
						transition={{
							delay: index.value * 0.05,
							duration: 0.5,
						}}
						class="bg-white rounded-3xl border border-[#e8edf7] shadow-lg shadow-blue-900/5 hover:shadow-2xl hover:shadow-blue-900/10 hover:-translate-y-2 transition-all duration-300 group overflow-hidden"
					>
						{/* Card Top */}
						<div class="p-5 pb-4">
							{/* Logo + Name */}
							<div class="flex items-start gap-3 mb-4">
								<div
									class={`w-12 h-12 rounded-2xl bg-gradient-to-br ${fund.value.logoColor} flex items-center justify-center text-xl flex-shrink-0 shadow-md group-hover:scale-105 transition-transform`}
								>
									{fund.value.logo}
								</div>
								<div class="flex-1 min-w-0">
									<h3 class="font-bold text-gray-900 text-sm leading-snug line-clamp-2 group-hover:text-[#032e92] transition-colors">
										{fund.value.name}
									</h3>
									<div class="flex items-center gap-1 mt-1">
										<FontAwesomeIcon
											icon={faBuildingColumns}
											class="text-gray-300 text-[10px]"
										/>
										<p class="text-xs text-gray-600 font-medium truncate">
											{fund.value.amc}
										</p>
									</div>
								</div>
							</div>

							{/* Badges */}
							<div class="flex flex-wrap gap-1.5 mb-4">
								<span
									class={`px-2 py-0.5 rounded-full text-xs font-semibold ${schemeTypeCls.value}`}
								>
									{fund.value.schemeType}
								</span>
								<span class="px-2 py-0.5 rounded-full text-xs font-semibold bg-[#eef4ff] text-[#032e92]">
									{fund.value.category}
								</span>
								{fund.value.isNew && (
									<span class="px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700">
										New
									</span>
								)}
							</div>

							{/* Returns highlight */}
							<div class="bg-gradient-to-br from-[#eef4ff] to-[#dbeafe] rounded-2xl p-3.5 mb-4">
								<div class="flex items-center justify-between">
									<div>
										<p class="text-[10px] text-gray-600 font-semibold uppercase tracking-wide">
											1Y Returns
										</p>
										<div class="flex items-center gap-1 mt-0.5">
											<FontAwesomeIcon
												icon={faArrowTrendUp}
												class="text-green-500 text-xs"
											/>
											<span class="text-xl font-bold text-green-600">
												{fund.value.returns1Y != null
													? `${fund.value.returns1Y}%`
													: "N/A"}
											</span>
										</div>
									</div>

									<div class="text-right">
										<p class="text-[10px] text-gray-600 font-semibold uppercase tracking-wide">
											NAV
										</p>
										<span class="text-xs font-bold text-[#032e92]">
											{fund.value.nav != null
												? formatNav(fund.value.nav)
												: "N/A"}
										</span>
									</div>
								</div>
							</div>

							{/* Stats Row */}
							<div class="grid grid-cols-3 gap-2 mb-4">
								<div class="bg-[#f7f9fc] rounded-xl p-2.5 text-center">
									<FontAwesomeIcon
										icon={faChartPie}
										class="text-[#032e92] text-xs mb-1"
									/>
									<p class="text-[10px] text-gray-600 font-medium">AUM</p>
									<p class="text-xs font-bold text-gray-900">
										{fund.value.aum ? formatAum(fund.value.aum) : "N/A"}
									</p>
								</div>
								<div class="bg-[#f7f9fc] rounded-xl p-2.5 text-center">
									<FontAwesomeIcon
										icon={faCalendarDays}
										class="text-amber-500 text-xs mb-1"
									/>
									<p class="text-[10px] text-gray-600 font-medium">
										Inception Date
									</p>
									<p class="text-xs font-bold text-gray-900">
										{fund.value.launchDate ||
											fund.value.inceptionDate ||
											"N/A"}
									</p>
								</div>
								<div class="bg-[#f7f9fc] rounded-xl p-2.5 text-center">
									<FontAwesomeIcon
										icon={faShieldHalved}
										class="text-gray-600 text-xs mb-1"
									/>
									<p class="text-[10px] text-gray-600 font-medium">Risk</p>
									<span
										class={`text-[10px] font-bold px-1.5 py-0.5 rounded-full border ${risk.value.bg} ${risk.value.text} ${risk.value.border}`}
									>
										{risk.value.level !== "N/A"
											? `Level ${risk.value.level}`
											: "N/A"}
									</span>
								</div>
							</div>

							{/* Rating */}
							<div class="flex items-center gap-1 mb-1">
								{Array.from({
									length: 5,
								}).map((_, i) => (
									<FontAwesomeIcon
										key={i}
										icon={
											i < (fund.value.rating || 0) ? faStar : faStarRegular
										}
										class={`text-xs ${
											i < (fund.value.rating || 0)
												? "text-amber-400"
												: "text-gray-200"
										}`}
									/>
								))}
								<span class="text-xs text-gray-600 ml-1 font-medium">
									{fund.value.rating != null ? `${fund.value.rating}.0` : "N/A"}
								</span>
							</div>
						</div>

						{/* Footer */}
						<div class="border-t border-[#e8edf7] px-5 py-4 flex gap-2">
							<button
								onClick={openLeadModal}
								class="flex-1 btn-ripple py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#032e92] to-[#021d63] text-white text-xs font-semibold hover:shadow-lg hover:shadow-[#032e92]/30 transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer"
							>
								Invest Now{" "}
								<FontAwesomeIcon icon={faArrowRight} class="text-[10px]" />
							</button>
							<Link
								to={`/sif/${encodeURIComponent(fund.value.id)}`}
								class="px-4 py-2.5 rounded-xl border-2 border-[#e8edf7] text-gray-600 text-xs font-bold hover:border-[#032e92] hover:text-[#032e92] transition-all duration-200 flex items-center justify-center"
							>
								Details
							</Link>
						</div>
					</motion.div>
				);
			}

			// List view
			return (
				<motion.div
					initial={{
						opacity: 0,
						x: -20,
					}}
					animate={{
						opacity: 1,
						x: 0,
					}}
					transition={{
						delay: index.value * 0.04,
						duration: 0.4,
					}}
					class="bg-white rounded-3xl border border-[#e8edf7] shadow-lg shadow-blue-900/5 hover:shadow-2xl hover:shadow-blue-900/10 hover:-translate-y-1 transition-all duration-300 group overflow-hidden"
				>
					<div class="p-5 lg:p-6">
						{/* Top Row */}
						<div class="flex items-start gap-4 mb-4">
							{/* Logo */}
							<div
								class={`w-14 h-14 rounded-2xl bg-gradient-to-br ${fund.value.logoColor} flex items-center justify-center text-2xl flex-shrink-0 shadow-md group-hover:scale-105 transition-transform`}
							>
								{fund.value.logo}
							</div>

							{/* Info */}
							<div class="flex-1 min-w-0">
								<div class="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
									<div class="flex-1">
										<h3 class="font-bold text-gray-900 text-base leading-snug group-hover:text-[#032e92] transition-colors">
											{fund.value.name}
										</h3>
										<div class="flex items-center gap-1.5 mt-1">
											<FontAwesomeIcon
												icon={faBuildingColumns}
												class="text-gray-300 text-xs"
											/>
											<span class="text-xs text-gray-600 font-medium">
												{fund.value.amc}
											</span>
											<span class="text-gray-200">•</span>
											<div class="flex">
												{Array.from({
													length: 5,
												}).map((_, i) => (
													<FontAwesomeIcon
														key={i}
														icon={
															i < fund.value.rating
																? faStar
																: faStarRegular
														}
														class={`text-[10px] ${
															i < fund.value.rating
																? "text-amber-400"
																: "text-gray-200"
														}`}
													/>
												))}
											</div>
										</div>
										{/* Badges */}
										<div class="flex flex-wrap gap-1.5 mt-2">
											<span
												class={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${schemeTypeCls.value}`}
											>
												{fund.value.schemeType}
											</span>
											<span class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#eef4ff] text-[#032e92]">
												{fund.value.category}
											</span>
											{fund.value.isNew && (
												<span class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-700 border border-green-200">
													✨ New
												</span>
											)}
										</div>
									</div>

									{/* Action Buttons */}
									<div class="flex items-center gap-2 flex-shrink-0">
										<button
											onClick={openLeadModal}
											class="btn-ripple flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#032e92] to-[#021d63] text-white text-sm font-semibold hover:shadow-lg hover:shadow-[#032e92]/30 transition-all duration-300 cursor-pointer"
										>
											Invest Now
											<FontAwesomeIcon icon={faArrowRight} class="text-xs" />
										</button>
										<Link
											to={`/sif/${encodeURIComponent(fund.value.id)}`}
											class="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border-2 border-[#e8edf7] text-gray-600 text-sm font-semibold hover:border-[#032e92] hover:text-[#032e92] transition-all duration-200"
										>
											<FontAwesomeIcon
												icon={faArrowUpRightFromSquare}
												class="text-xs"
											/>
											Know More
										</Link>
									</div>
								</div>
							</div>
						</div>

						{/* Stats Container */}
						<div class="bg-[#f7f9fc] rounded-2xl p-4">
							<div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
								{/* AUM */}
								<div class="flex items-center gap-2">
									<div class="w-8 h-8 rounded-lg bg-white border border-[#e8edf7] flex items-center justify-center flex-shrink-0">
										<FontAwesomeIcon
											icon={faChartPie}
											class="text-[#032e92] text-xs"
										/>
									</div>
									<div>
										<p class="text-[10px] text-gray-600 font-semibold uppercase tracking-wide">
											AUM
										</p>
										<p class="text-sm font-bold text-gray-900">
											{fund.value.aum ? formatAum(fund.value.aum) : "N/A"}
										</p>
									</div>
								</div>

								{/* Inception Date */}
								<div class="flex items-center gap-2">
									<div class="w-8 h-8 rounded-lg bg-white border border-[#e8edf7] flex items-center justify-center flex-shrink-0">
										<FontAwesomeIcon
											icon={faCalendarDays}
											class="text-amber-500 text-xs"
										/>
									</div>
									<div>
										<p class="text-[10px] text-gray-600 font-semibold uppercase tracking-wide">
											Inception Date
										</p>
										<p class="text-sm font-bold text-gray-900">
											{fund.value.launchDate ||
												fund.value.inceptionDate ||
												"N/A"}
										</p>
									</div>
								</div>

								{/* Risk */}
								<div class="flex items-center gap-2">
									<div class="w-8 h-8 rounded-lg bg-white border border-[#e8edf7] flex items-center justify-center flex-shrink-0">
										<FontAwesomeIcon
											icon={faShieldHalved}
											class="text-gray-600 text-xs"
										/>
									</div>
									<div>
										<p class="text-[10px] text-gray-600 font-semibold uppercase tracking-wide">
											Risk
										</p>
										<span
											class={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${risk.value.bg} ${risk.value.text} ${risk.value.border}`}
										>
											{risk.value.level !== "N/A"
												? `Level ${risk.value.level}`
												: "N/A"}
										</span>
									</div>
								</div>

								{/* Expense Ratio */}
								<div class="flex items-center gap-2">
									<div class="w-8 h-8 rounded-lg bg-white border border-[#e8edf7] flex items-center justify-center flex-shrink-0">
										<FontAwesomeIcon
											icon={faChartPie}
											class="text-purple-500 text-xs"
										/>
									</div>
									<div>
										<p class="text-[10px] text-gray-600 font-semibold uppercase tracking-wide">
											Exp. Ratio
										</p>
										<p class="text-sm font-bold text-gray-900">
											{fund.value.expenseRatio || "N/A"}
										</p>
									</div>
								</div>

								{/* NAV */}
								<div class="flex items-center gap-2">
									<div class="w-8 h-8 rounded-lg bg-[#eef4ff] border border-blue-100 flex items-center justify-center flex-shrink-0">
										<FontAwesomeIcon
											icon={faCoins}
											class="text-[#032e92] text-xs"
										/>
									</div>
									<div>
										<p class="text-[10px] text-gray-600 font-semibold uppercase tracking-wide">
											NAV
										</p>
										<p class="text-sm font-bold text-[#032e92]">
											{fund.value.nav != null
												? formatNav(fund.value.nav)
												: "N/A"}
										</p>
									</div>
								</div>
							</div>
						</div>
					</div>
				</motion.div>
			);
		};
	},
});
export default FundCard;
</script>
