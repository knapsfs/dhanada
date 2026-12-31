<script lang="jsx">
import { computed, defineComponent } from "vue";
import { useRouter } from "vue-router";
import { motion } from "@site/shared/motion.js";
import { useInView } from "@site/shared/viewport.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faChartLine,
	faCoins,
	faPercent,
	faShieldHalved,
	faArrowTrendUp,
	faCircleCheck,
	faCircleInfo,
} from "@fortawesome/free-solid-svg-icons";
const MetricCard = defineComponent({
	name: "MetricCard",
	inheritAttrs: false,
	props: ["icon", "label", "value", "color", "delay", "iconBg"],
	setup(props) {
		const icon = computed(() => props.icon);
		const label = computed(() => props.label);
		const value = computed(() => props.value);
		const color = computed(() => props.color);
		const delay = computed(() => props.delay);
		const iconBg = computed(() => props.iconBg);
		const { ref, inView } = useInView({
			triggerOnce: true,
		});
		return () => {
			return (
				<motion.div
					elementRef={ref}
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
						delay: delay.value,
						duration: 0.5,
					}}
					class="bg-white rounded-2xl border border-[#e8edf7] p-5 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group"
				>
					<div
						class={`w-10 h-10 rounded-xl ${iconBg.value} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}
					>
						<FontAwesomeIcon icon={icon.value} class={`${color.value} text-sm`} />
					</div>
					<p class="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-1">
						{label.value}
					</p>
					<p class={`text-xl font-bold ${color.value}`}>{value.value}</p>
				</motion.div>
			);
		};
	},
});
const OverviewSection = defineComponent({
	name: "OverviewSection",
	inheritAttrs: false,
	props: ["fund"],
	setup(props) {
		const fund = computed(() => props.fund);
		const { ref, inView } = useInView({
			triggerOnce: true,
		});
		const navigate = useRouter().push;
		return () => {
			const formatPct = (val) => (val === "N/A" || val == null ? "N/A" : `${val}%`);
			const formatScore = (val) => (val === "N/A" || val == null ? "N/A" : `${val}/10`);
			const details = [
				{
					label: "Scheme Type",
					value: fund.value.schemeType,
				},
				{
					label: "Category",
					value: fund.value.category,
				},
				{
					label: "Benchmark",
					value: fund.value.benchmark,
				},
				{
					label: "Fund House",
					value: fund.value.amc,
				},
				{
					label: "Launch Date",
					value: fund.value.launchDate,
				},
				{
					label: "Fund Size (AUM)",
					value: fund.value.fundSize,
				},
				{
					label: "Expense Ratio",
					value: formatPct(fund.value.expenseRatio),
				},
				{
					label: "NAV",
					value: fund.value.nav,
				},
				{
					label: "NAV Date",
					value: fund.value.navDate,
				},
				{
					label: "Min. SIP Amount",
					value: fund.value.minimumSIP,
				},
				{
					label: "Min. Lumpsum",
					value: fund.value.minimumLumpsum,
				},
				{
					label: "Exit Load",
					value: fund.value.exitLoad,
				},
				{
					label: "Face Value",
					value: fund.value.faceValue,
				},
				{
					label: "Registrar",
					value: fund.value.registrar,
				},
				{
					label: "Custodian",
					value: fund.value.custodian,
				},
				{
					label: "Auditor",
					value: fund.value.auditor,
				},
			];
			return (
				<section id="overview" class="scroll-mt-32">
					{/* Main Card */}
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
						class="bg-white rounded-3xl border border-[#e8edf7] shadow-lg shadow-blue-900/5 p-6 lg:p-8 mb-5"
					>
						<div class="flex items-center gap-2 mb-6">
							<div class="w-8 h-8 rounded-xl bg-[#eef4ff] flex items-center justify-center">
								<FontAwesomeIcon
									icon={faCircleInfo}
									class="text-[#032e92] text-sm"
								/>
							</div>
							<h2 class="text-xl font-bold text-gray-900">Fund Overview</h2>
						</div>

						<div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-4">
							{details.map((item) => (
								<div
									key={item.label}
									class="border-b border-dashed border-[#e8edf7] pb-3"
								>
									<p class="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-0.5">
										{item.label}
									</p>
									<p class="text-sm font-bold text-gray-900">{item.value}</p>
								</div>
							))}
						</div>

						<div class="flex flex-wrap gap-3 mt-6 pt-5 border-t border-[#e8edf7]">
							<button
								onClick={() => {
									if (fund.value?.id) navigate(`/sif`);
								}}
								class="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#032e92] text-white text-sm font-semibold hover:bg-[#021d63] shadow-md shadow-blue-900/20 transition-all"
							>
								<FontAwesomeIcon icon={faCircleCheck} class="text-xs" />
								Compare Fund
							</button>
							<button
								onClick={() => {
									if (fund.value?.documents?.factsheet) {
										window.open(fund.value.documents.factsheet, "_blank");
									} else {
										alert(
											"Factsheet is currently unavailable for this scheme."
										);
									}
								}}
								class="flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 border-[#e8edf7] text-gray-600 text-sm font-semibold hover:border-[#032e92] hover:text-[#032e92] transition-all"
							>
								<FontAwesomeIcon icon={faChartLine} class="text-xs" />
								Download Factsheet
							</button>
						</div>
					</motion.div>

					{/* Metric Cards */}
					<div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
						<MetricCard
							delay={0.1}
							icon={faCoins}
							label="Current NAV"
							value={fund.value.nav}
							color="text-[#032e92]"
							iconBg="bg-[#eef4ff]"
						/>
						<MetricCard
							delay={0.2}
							icon={faPercent}
							label="Expense Ratio"
							value={formatPct(fund.value.expenseRatio)}
							color="text-purple-600"
							iconBg="bg-purple-50"
						/>
						<MetricCard
							delay={0.3}
							icon={faArrowTrendUp}
							label="3Y CAGR"
							value={formatPct(fund.value.returns?.["3Y"])}
							color="text-green-600"
							iconBg="bg-green-50"
						/>
						<MetricCard
							delay={0.4}
							icon={faShieldHalved}
							label="Risk Score"
							value={fund.value.riskLevel !== "N/A" ? fund.value.riskLevel : "N/A"}
							color="text-amber-600"
							iconBg="bg-amber-50"
						/>
					</div>
				</section>
			);
		};
	},
});
export default OverviewSection;
</script>
