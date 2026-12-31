<script lang="jsx">
import { computed, defineComponent } from "vue";
import { motion } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faUsers,
	faUserPlus,
	faChartPie,
	faListCheck,
	faPlus,
	faArrowRight,
} from "@fortawesome/free-solid-svg-icons";
const CrmDashboardView = defineComponent({
	name: "CrmDashboardView",
	inheritAttrs: false,
	props: [
		"metrics",
		"leads",
		"tasks",
		"renewals",
		"onSelectLead",
		"onNewLead",
		"onNewTask",
		"onNavigateTab",
	],
	setup(props) {
		const metrics = computed(() => (props.metrics === undefined ? {} : props.metrics));
		const leads = computed(() => (props.leads === undefined ? [] : props.leads));
		const tasks = computed(() => (props.tasks === undefined ? [] : props.tasks));
		const renewals = computed(() => (props.renewals === undefined ? [] : props.renewals));
		const onSelectLead = computed(() => props.onSelectLead);
		const onNewLead = computed(() => props.onNewLead);
		const onNewTask = computed(() => props.onNewTask);
		const onNavigateTab = computed(() => props.onNavigateTab);
		return () => {
			const recentLeads = leads.value.slice(0, 5);
			const openTasks = tasks.value
				.filter((t) => t.status === "Open" || t.status === "In Progress")
				.slice(0, 4);
			const upcomingRenewals = renewals.value
				.filter((r) => r.status === "Upcoming")
				.slice(0, 4);
			const kpis = [
				{
					label: "Total Leads",
					value: metrics.value.total_leads ?? 0,
					icon: faUsers,
					color: "text-blue-600",
					bg: "bg-blue-50",
					border: "border-blue-100",
					tab: "leads",
				},
				{
					label: "New Leads",
					value: metrics.value.new_leads ?? 0,
					icon: faUserPlus,
					color: "text-[#032e92]",
					bg: "bg-[#eef5ff]",
					border: "border-blue-200",
					tab: "leads",
				},
				{
					label: "Interested",
					value: metrics.value.interested_leads ?? 0,
					icon: faChartPie,
					color: "text-amber-600",
					bg: "bg-amber-50",
					border: "border-amber-100",
					tab: "leads",
				},
				{
					label: "Open Tasks",
					value: metrics.value.open_tasks ?? 0,
					icon: faListCheck,
					color: "text-purple-600",
					bg: "bg-purple-50",
					border: "border-purple-100",
					tab: "tasks",
				},
			];
			return (
				<div class="space-y-6">
					{/* KPI Cards Grid */}
					<div class="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
						{kpis.map((kpi, idx) => (
							<motion.div
								key={kpi.label}
								initial={{
									opacity: 0,
									y: 15,
								}}
								animate={{
									opacity: 1,
									y: 0,
								}}
								transition={{
									delay: idx * 0.04,
								}}
								onClick={() => onNavigateTab.value && onNavigateTab.value(kpi.tab)}
								class={`p-3.5 sm:p-4 rounded-2xl bg-white border ${kpi.border} shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer group`}
							>
								<div class="flex items-center justify-between mb-2">
									<span class="text-xs font-bold text-gray-600 uppercase truncate">
										{kpi.label}
									</span>
									<div
										class={`w-7 h-7 rounded-lg ${kpi.bg} ${kpi.color} flex items-center justify-center text-xs group-hover:scale-110 transition-transform`}
									>
										<FontAwesomeIcon icon={kpi.icon} />
									</div>
								</div>
								<div class="text-xl sm:text-2xl font-bold text-gray-900 group-hover:text-[#032e92] transition-colors">
									{kpi.value}
								</div>
							</motion.div>
						))}
					</div>

					{/* Quick Action Shortcuts */}
					<div class="bg-[#f8fafc] rounded-2xl p-4 border border-gray-200/80 flex items-center justify-between gap-3 flex-wrap">
						<div class="flex items-center gap-2">
							<span class="text-xs font-bold text-gray-900">Quick Actions:</span>
							<button
								onClick={() => onNewLead.value && onNewLead.value("New")}
								class="px-3.5 py-1.5 rounded-xl bg-white border border-gray-200 text-xs font-bold text-[#032e92] hover:bg-blue-50 transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer"
							>
								<FontAwesomeIcon icon={faPlus} class="text-[10px]" />
								<span>Create Lead</span>
							</button>
							<button
								onClick={() => onNewTask.value && onNewTask.value()}
								class="px-3.5 py-1.5 rounded-xl bg-white border border-gray-200 text-xs font-bold text-gray-900 hover:bg-gray-50 transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer"
							>
								<FontAwesomeIcon icon={faPlus} class="text-[10px]" />
								<span>Create Task</span>
							</button>
						</div>

						<button
							onClick={() =>
								onNavigateTab.value && onNavigateTab.value("leads", "kanban")
							}
							class="text-xs font-bold text-[#032e92] hover:underline flex items-center gap-1 cursor-pointer ml-auto"
						>
							<span>Open Lead Pipeline (Kanban)</span>
							<FontAwesomeIcon icon={faArrowRight} class="text-[10px]" />
						</button>
					</div>

					{/* Main 2-Column Section */}
					<div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
						{/* Left Column (60%): Recent Inquiries */}
						<div class="lg:col-span-7 bg-white rounded-2xl border border-gray-200/90 shadow-2xs overflow-hidden">
							<div class="p-4 sm:p-5 border-b border-gray-100 flex items-center justify-between">
								<div>
									<h3 class="text-sm font-bold text-gray-900 leading-tight">
										Recent Inquiries & Leads
									</h3>
									<p class="text-xs text-gray-600 font-medium">
										Newest prospects entering the CRM
									</p>
								</div>
								<button
									onClick={() =>
										onNavigateTab.value && onNavigateTab.value("leads")
									}
									class="text-xs font-bold text-[#032e92] hover:underline cursor-pointer"
								>
									View All
								</button>
							</div>

							<div class="divide-y divide-gray-100">
								{recentLeads.length === 0 ? (
									<div class="py-12 text-center text-xs text-gray-600">
										No recent leads available.
									</div>
								) : (
									recentLeads.map((lead) => {
										const cleanPhone = lead.mobile_no
											? lead.mobile_no.replace(/\D/g, "")
											: "";
										const waPhone =
											cleanPhone.length === 10
												? `91${cleanPhone}`
												: cleanPhone;
										return (
											<div
												key={lead.name}
												onClick={() =>
													onSelectLead.value &&
													onSelectLead.value(lead.name)
												}
												class="p-4 hover:bg-blue-50/40 transition-colors cursor-pointer flex items-center justify-between gap-3 group"
											>
												<div class="min-w-0 flex-1">
													<div class="flex items-center gap-2 mb-0.5">
														<h4 class="text-sm font-bold text-gray-900 group-hover:text-[#032e92] transition-colors truncate">
															{lead.lead_name}
														</h4>
														<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-[#032e92] border border-blue-100">
															{lead.status}
														</span>
													</div>
													<div class="flex items-center gap-3 text-xs text-gray-600 truncate">
														<span>
															{lead.product_interest || "General"}
														</span>
														<span>•</span>
														<span>{lead.mobile_no || "No Phone"}</span>
													</div>
												</div>

												<div
													class="flex items-center gap-2 shrink-0"
													onClick={(e) => e.stopPropagation()}
												>
													<button
														type="button"
														onClick={() =>
															onSelectLead.value &&
															onSelectLead.value(lead.name)
														}
														class="px-3 py-1 rounded-lg bg-blue-50 text-[#032e92] hover:bg-[#032e92] hover:text-white transition-colors text-xs font-semibold cursor-pointer"
													>
														Details
													</button>
												</div>
											</div>
										);
									})
								)}
							</div>
						</div>

						{/* Right Column (40%): Action Center */}
						<div class="lg:col-span-5 space-y-6">
							{/* Open Tasks Widget */}
							<div class="bg-white rounded-2xl border border-gray-200/90 shadow-2xs overflow-hidden">
								<div class="p-4 border-b border-gray-100 flex items-center justify-between">
									<div class="flex items-center gap-2">
										<FontAwesomeIcon
											icon={faListCheck}
											class="text-[#032e92] text-xs"
										/>
										<h3 class="text-xs font-bold text-gray-900">
											Upcoming Follow-up Tasks
										</h3>
									</div>
									<button
										onClick={() =>
											onNavigateTab.value && onNavigateTab.value("tasks")
										}
										class="text-xs font-bold text-[#032e92] hover:underline cursor-pointer"
									>
										View
									</button>
								</div>

								<div class="p-3 divide-y divide-gray-100">
									{openTasks.length === 0 ? (
										<div class="py-6 text-center text-xs text-gray-600">
											No pending follow-ups. Great job!
										</div>
									) : (
										openTasks.map((t) => (
											<div
												key={t.name}
												class="py-2.5 first:pt-0 last:pb-0 flex items-start justify-between gap-2"
											>
												<div class="min-w-0">
													<h5 class="text-xs font-bold text-gray-900 truncate">
														{t.title}
													</h5>
													<span class="text-[10px] text-gray-600 font-medium">
														Due: {t.due_date} ({t.activity_type})
													</span>
												</div>
												<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 shrink-0">
													{t.priority}
												</span>
											</div>
										))
									)}
								</div>
							</div>
						</div>
					</div>
				</div>
			);
		};
	},
});
export default CrmDashboardView;
</script>
