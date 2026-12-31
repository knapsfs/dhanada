<script lang="jsx">
import { computed, defineComponent } from "vue";
import { motion } from "@site/shared/motion.js";
import { useInView } from "@site/shared/viewport.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faLayerGroup,
	faShieldHalved,
	faMoneyBillTrendUp,
	faBuildingColumns,
	faCircleInfo,
} from "@fortawesome/free-solid-svg-icons";
import { getRiskLevelConfig } from "@site/utils/risk.js";
const FundInformation = defineComponent({
	name: "FundInformation",
	inheritAttrs: false,
	props: ["fund"],
	setup(props) {
		const fund = computed(() => props.fund);
		const { ref, inView } = useInView({
			triggerOnce: true,
		});
		return () => {
			const mainManager =
				fund.value.managers && fund.value.managers.length > 0
					? fund.value.managers[0].name
					: "N/A";
			const expRatio =
				fund.value.expenseRatio !== "N/A" ? `${fund.value.expenseRatio}%` : "N/A";
			const infoGroups = [
				{
					title: "Scheme Details",
					icon: faLayerGroup,
					color: "text-[#032e92]",
					bg: "bg-[#eef4ff]",
					items: [
						{
							label: "Scheme Name",
							value: fund.value.name,
						},
						{
							label: "Category",
							value: fund.value.category,
						},
						{
							label: "Scheme Type",
							value: fund.value.schemeType,
						},
						{
							label: "Benchmark",
							value: fund.value.benchmark,
						},
						{
							label: "Investment Type",
							value: fund.value.investmentType,
						},
					],
				},
				{
					title: "Fund House",
					icon: faBuildingColumns,
					color: "text-purple-600",
					bg: "bg-purple-50",
					items: [
						{
							label: "AMC",
							value: fund.value.amc,
						},
						{
							label: "Fund Manager",
							value: mainManager,
						},
						{
							label: "Launch Date",
							value: fund.value.launchDate,
						},
						{
							label: "Fund Size (AUM)",
							value: fund.value.fundSize,
						},
					],
				},
				{
					title: "Investment Details",
					icon: faMoneyBillTrendUp,
					color: "text-green-600",
					bg: "bg-green-50",
					items: [
						{
							label: "NAV",
							value: fund.value.nav,
						},
						{
							label: "NAV Date",
							value: fund.value.navDate,
						},
						{
							label: "Minimum SIP",
							value: fund.value.minimumSIP,
						},
						{
							label: "Minimum Lumpsum",
							value: fund.value.minimumLumpsum,
						},
						{
							label: "Expense Ratio",
							value: expRatio,
						},
						{
							label: "Exit Load",
							value: fund.value.exitLoad,
						},
						{
							label: "Dividend Option",
							value: fund.value.dividendOption,
						},
						{
							label: "Lock-in Period",
							value: fund.value.lockIn,
						},
					],
				},
				{
					title: "Risk & Compliance",
					icon: faShieldHalved,
					color: "text-amber-600",
					bg: "bg-amber-50",
					items: [
						{
							label: "Risk Level",
							value:
								getRiskLevelConfig(fund.value.riskLevel).level !== "N/A"
									? `Level ${getRiskLevelConfig(fund.value.riskLevel).level}`
									: "N/A",
						},
						{
							label: "Settlement",
							value: fund.value.settlement,
						},
						{
							label: "Taxation",
							value: fund.value.taxation,
						},
					],
				},
			];
			return (
				<section id="fund-details" class="scroll-mt-32">
					<motion.div
						elementRef={ref}
						initial={{
							opacity: 0,
							y: 24,
						}}
						animate={
							inView.value
								? {
										opacity: 1,
										y: 0,
								  }
								: {}
						}
						transition={{
							duration: 0.6,
						}}
						class="bg-white rounded-3xl border border-[#e8edf7] shadow-lg shadow-blue-900/5 p-6 lg:p-8"
					>
						<div class="flex items-center gap-2 mb-6">
							<div class="w-8 h-8 rounded-xl bg-[#eef4ff] flex items-center justify-center">
								<FontAwesomeIcon
									icon={faCircleInfo}
									class="text-[#032e92] text-sm"
								/>
							</div>
							<h2 class="text-xl font-bold text-gray-900">Fund Details</h2>
						</div>

						<div class="grid md:grid-cols-2 gap-5">
							{infoGroups.map((group, gi) => (
								<motion.div
									key={group.title}
									initial={{
										opacity: 0,
										y: 20,
									}}
									animate={
										inView.value
											? {
													opacity: 1,
													y: 0,
											  }
											: {}
									}
									transition={{
										delay: gi * 0.1,
										duration: 0.5,
									}}
									class="border border-[#e8edf7] rounded-2xl overflow-hidden"
								>
									{/* Group Header */}
									<div
										class={`flex items-center gap-2.5 px-5 py-3.5 ${group.bg} border-b border-[#e8edf7]`}
									>
										<FontAwesomeIcon
											icon={group.icon}
											class={`${group.color} text-sm`}
										/>
										<h3 class={`font-bold text-sm ${group.color}`}>
											{group.title}
										</h3>
									</div>
									{/* Items */}
									<div class="divide-y divide-[#e8edf7]">
										{group.items.map((item) => (
											<div
												key={item.label}
												class="flex items-start justify-between px-5 py-3 hover:bg-[#f7f9fc] transition-colors"
											>
												<p class="text-xs font-medium text-gray-600 flex-shrink-0 w-36">
													{item.label}
												</p>
												<p class="text-xs font-bold text-gray-900 text-right">
													{item.value}
												</p>
											</div>
										))}
									</div>
								</motion.div>
							))}
						</div>
					</motion.div>
				</section>
			);
		};
	},
});
export default FundInformation;
</script>
