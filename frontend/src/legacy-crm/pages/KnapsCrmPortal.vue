<script lang="jsx">
import { shallowRef, computed, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import { motion, AnimatePresence } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faUsers,
	faChartPie,
	faListCheck,
	faSearch,
	faPlus,
	faArrowsRotate,
	faArrowUpRightFromSquare,
	faRightFromBracket,
	faBars,
	faXmark,
	faSpinner,
} from "@fortawesome/free-solid-svg-icons";
import { crmService } from "@site/services/crmService.js";
import SEO from "@site/components/seo/SEO.vue";

// CRM Views
import CrmDashboardView from "@site/legacy-crm/components/CrmDashboardView.vue";
import CrmPipelineView from "@site/legacy-crm/components/CrmPipelineView.vue";
import CrmLeadsListView from "@site/legacy-crm/components/CrmLeadsListView.vue";
import CrmClientsView from "@site/legacy-crm/components/CrmClientsView.vue";
import CrmTasksView from "@site/legacy-crm/components/CrmTasksView.vue";
import CrmRenewalsView from "@site/legacy-crm/components/CrmRenewalsView.vue";

// Modals & Drawer
import CrmLeadDetailView from "@site/legacy-crm/components/CrmLeadDetailView.vue";
import CrmClientDetailView from "@site/legacy-crm/components/CrmClientDetailView.vue";
import CrmNewLeadModal from "@site/legacy-crm/components/CrmNewLeadModal.vue";
import CrmNewInteractionModal from "@site/legacy-crm/components/CrmNewInteractionModal.vue";
import CrmNewTaskModal from "@site/legacy-crm/components/CrmNewTaskModal.vue";
// CrmLoginForm superseded by Frappe native /login
const KnapsCrmPortal = defineComponent({
	name: "KnapsCrmPortal",
	inheritAttrs: false,
	setup() {
		const activeTab = shallowRef("leads");
		const setActiveTab = updater(activeTab);
		const leadsViewMode = shallowRef("list");
		const setLeadsViewMode = updater(leadsViewMode);
		const bootstrapData = shallowRef(null);
		const setBootstrapData = updater(bootstrapData);
		const leads = shallowRef([]);
		const setLeads = updater(leads);
		const clients = shallowRef([]);
		const setClients = updater(clients);
		const tasks = shallowRef([]);
		const setTasks = updater(tasks);
		const renewals = shallowRef([]);
		const setRenewals = updater(renewals);
		const loading = shallowRef(true);
		const setLoading = updater(loading);
		const searchQuery = shallowRef("");
		const setSearchQuery = updater(searchQuery);
		const statusFilter = shallowRef("All");
		const setStatusFilter = updater(statusFilter);
		const isSidebarOpen = shallowRef(true);
		const setIsSidebarOpen = updater(isSidebarOpen);
		const authRequired = shallowRef(false);
		const setAuthRequired = updater(authRequired);
		const selectedLeadName = shallowRef(null);
		const setSelectedLeadName = updater(selectedLeadName);
		const leadRefreshKey = shallowRef(0);
		const setLeadRefreshKey = updater(leadRefreshKey);
		const selectedClientName = shallowRef(null);
		const setSelectedClientName = updater(selectedClientName);
		const clientRefreshKey = shallowRef(0);
		const setClientRefreshKey = updater(clientRefreshKey);
		const isLeadModalOpen = shallowRef(false);
		const setIsLeadModalOpen = updater(isLeadModalOpen);
		const isInteractionModalOpen = shallowRef(false);
		const setIsInteractionModalOpen = updater(isInteractionModalOpen);
		const isTaskModalOpen = shallowRef(false);
		const setIsTaskModalOpen = updater(isTaskModalOpen);
		const modalTargetLead = shallowRef(null);
		const setModalTargetLead = updater(modalTargetLead);
		const isLogoutModalOpen = shallowRef(false);
		const setIsLogoutModalOpen = updater(isLogoutModalOpen);
		const loggingOut = shallowRef(false);
		const setLoggingOut = updater(loggingOut);
		onDependencies(
			() => {
				loadCrmData();
			},
			() => []
		);
		const loadCrmData = async () => {
			setLoading(true);
			try {
				const bData = await crmService.getBootstrap();
				if (!bData || !bData.user || bData.user.name === "Guest") {
					setBootstrapData(null);
					setAuthRequired(true);
					window.location.href = "/login?redirect-to=%2Fknaps-crm";
					return;
				}
				setBootstrapData(bData);
				setAuthRequired(false);
				const [lData, cData, tData, rData] = await Promise.all([
					crmService.getLeads().catch(() => []),
					crmService.getClients().catch(() => []),
					crmService.getTasks().catch(() => []),
					crmService.getRenewals().catch(() => []),
				]);
				setLeads(lData);
				setClients(cData);
				setTasks(tData);
				setRenewals(rData);
			} catch (err) {
				console.warn("CRM Auth/Data load failed:", err);
				setBootstrapData(null);
				setAuthRequired(true);
				window.location.href = "/login?redirect-to=%2Fknaps-crm";
			} finally {
				setLoading(false);
			}
		};
		const triggerLogoutConfirm = () => {
			setIsLogoutModalOpen(true);
		};
		const handleConfirmLogout = async () => {
			setLoggingOut(true);
			try {
				await crmService.logout();
			} catch (err) {
				console.warn("Logout error:", err);
			} finally {
				setLoggingOut(false);
				setIsLogoutModalOpen(false);
				setBootstrapData(null);
				setAuthRequired(true);
				setLeads([]);
				setClients([]);
				setTasks([]);
				setRenewals([]);
				window.location.href = "/login?redirect-to=%2Fknaps-crm";
			}
		};
		const handleLeadCreated = (newLead) => {
			setLeads((prev) => [newLead, ...prev]);
			loadCrmData();
		};
		const handleLeadDeleted = (deletedLeadName) => {
			setLeads((prev) => prev.filter((l) => l.name !== deletedLeadName));
			if (selectedLeadName.value === deletedLeadName) {
				setSelectedLeadName(null);
			}
			loadCrmData();
		};
		const handleLeadUpdated = (updatedLead) => {
			setLeads((prev) =>
				prev.map((l) =>
					l.name === updatedLead.name
						? {
								...l,
								...updatedLead,
						  }
						: l
				)
			);
			loadCrmData();
		};
		const handleClientUpdated = (updatedClient) => {
			setClients((prev) =>
				prev.map((c) =>
					c.name === updatedClient.name
						? {
								...c,
								...updatedClient,
						  }
						: c
				)
			);
			loadCrmData();
		};
		const handleStatusChange = async (leadName, newStatus) => {
			try {
				const updated = await crmService.updateLeadStatus(leadName, newStatus);
				handleLeadUpdated(updated);
			} catch (err) {
				alert(err.message || "Failed to update lead status");
			}
		};
		const handleTaskToggle = async (taskName, newStatus) => {
			try {
				const updated = await crmService.updateTaskStatus(taskName, newStatus);
				setTasks((prev) => prev.map((t) => (t.name === updated.name ? updated : t)));
				loadCrmData();
			} catch (err) {
				alert(err.message || "Failed to update task");
			}
		};
		const handleOpenInteractionModal = (lead) => {
			setModalTargetLead(lead);
			setIsInteractionModalOpen(true);
		};
		const handleOpenTaskModal = (lead) => {
			setModalTargetLead(lead);
			setIsTaskModalOpen(true);
		};
		const handleNavigateTab = (tab, mode = "list") => {
			setSelectedLeadName(null);
			setSelectedClientName(null);
			if (tab === "pipeline") {
				setActiveTab("leads");
				setLeadsViewMode("kanban");
			} else {
				setActiveTab(tab);
				if (tab === "leads" && mode) {
					setLeadsViewMode(mode);
				}
			}
		};
		const pipelineLeads = computed(() => {
			if (!searchQuery.value.trim()) return leads.value;
			const q = searchQuery.value.toLowerCase();
			return leads.value.filter(
				(l) =>
					(l.lead_name && l.lead_name.toLowerCase().includes(q)) ||
					(l.mobile_no && l.mobile_no.includes(q)) ||
					(l.email && l.email.toLowerCase().includes(q)) ||
					(l.product_interest && l.product_interest.toLowerCase().includes(q)) ||
					(l.name && l.name.toLowerCase().includes(q))
			);
		});
		return () => {
			const navItems = [
				{
					id: "dashboard",
					label: "Dashboard",
					icon: faChartPie,
				},
				{
					id: "leads",
					label: "All Leads",
					icon: faUsers,
					badge: leads.value.length,
				},
				{
					id: "tasks",
					label: "Tasks & Follow-ups",
					icon: faListCheck,
					badge: tasks.value.filter((t) => t.status === "Open").length,
				},
			];
			if (loading.value) {
				return (
					<div class="flex h-screen items-center justify-center bg-[#021d63] text-white">
						<div class="flex flex-col items-center gap-3">
							<FontAwesomeIcon
								icon={faSpinner}
								class="animate-spin text-3xl text-blue-400"
							/>
							<p class="text-sm font-medium tracking-wide text-blue-200">
								Loading KNAPS CRM...
							</p>
						</div>
					</div>
				);
			}
			if (authRequired.value || !bootstrapData.value) {
				return (
					<div class="flex h-screen items-center justify-center bg-[#021d63] text-white">
						<div class="flex flex-col items-center gap-3">
							<FontAwesomeIcon
								icon={faSpinner}
								class="animate-spin text-3xl text-blue-400"
							/>
							<p class="text-sm font-medium tracking-wide text-blue-200">
								Redirecting to login...
							</p>
						</div>
					</div>
				);
			}
			return (
				<div class="flex h-screen bg-[#f4f7fc] font-sans text-gray-900 overflow-hidden">
					<SEO title="CRM Portal | KNAPS" noindex={true} />
					{/* SIDEBAR */}
					<aside
						class={`${
							isSidebarOpen.value ? "w-64" : "w-20"
						} bg-[#021d63] text-white flex flex-col transition-all duration-300 ease-in-out shrink-0 z-30 shadow-xl`}
					>
						{/* Brand Header */}
						<div class="h-16 px-5 flex items-center justify-between border-b border-white/10">
							<div class="flex items-center gap-3 overflow-hidden">
								<img
									src={`${import.meta.env.BASE_URL}favicon.svg`}
									alt="KNAPS Logo"
									class="w-9 h-9 object-contain rounded-xl shrink-0"
								/>
								{isSidebarOpen.value && (
									<div class="truncate">
										<span class="font-bold text-sm tracking-wide text-white block leading-tight">
											KNAPS CRM
										</span>
									</div>
								)}
							</div>
							<button
								onClick={() => setIsSidebarOpen(!isSidebarOpen.value)}
								class="text-white/60 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer text-xs"
							>
								<FontAwesomeIcon icon={isSidebarOpen.value ? faXmark : faBars} />
							</button>
						</div>

						{/* Navigation Items */}
						<nav class="flex-1 py-4 px-3 space-y-1.5 overflow-y-auto">
							{navItems.map((item) => {
								const isActive = activeTab.value === item.id;
								return (
									<button
										key={item.id}
										onClick={() => {
											setActiveTab(item.id);
											setSelectedLeadName(null);
											setSelectedClientName(null);
										}}
										class={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
											isActive
												? "bg-white/15 text-white shadow-xs font-bold"
												: "text-blue-100/70 hover:bg-white/10 hover:text-white"
										}`}
									>
										<div class="flex items-center gap-3 truncate">
											<FontAwesomeIcon
												icon={item.icon}
												class={`text-sm ${
													isActive ? "text-white" : "text-blue-200/70"
												}`}
											/>
											{isSidebarOpen.value && (
												<span class="truncate">{item.label}</span>
											)}
										</div>
										{isSidebarOpen.value && item.badge > 0 && (
											<span
												class={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
													isActive
														? "bg-white text-[#032e92]"
														: "bg-white/20 text-white"
												}`}
											>
												{item.badge}
											</span>
										)}
									</button>
								);
							})}
						</nav>

						{/* Bottom User Profile & Desk Link */}
						<div class="p-3 border-t border-white/10 space-y-2 bg-black/10">
							<a
								href="/desk"
								class="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-blue-200 hover:text-white hover:bg-white/10 transition-colors"
							>
								<FontAwesomeIcon
									icon={faArrowUpRightFromSquare}
									class="text-xs shrink-0"
								/>
								{isSidebarOpen.value && (
									<span class="truncate">Go to Frappe Desk</span>
								)}
							</a>

							<div class="flex items-center justify-between px-3 py-2 rounded-xl bg-white/5 border border-white/10">
								<div class="flex items-center gap-2.5 truncate">
									<div class="w-8 h-8 rounded-full bg-[#032e92] border border-white/30 text-white flex items-center justify-center text-xs font-bold shrink-0">
										{bootstrapData.value?.user?.full_name?.charAt(0) || "A"}
									</div>
									{isSidebarOpen.value && (
										<div class="truncate">
											<p class="text-xs font-bold text-white truncate leading-tight">
												{bootstrapData.value?.user?.full_name ||
													"Team Member"}
											</p>
											<p class="text-[10px] text-blue-300 truncate">
												{bootstrapData.value?.user?.email ||
													"admin@example.com"}
											</p>
										</div>
									)}
								</div>

								{isSidebarOpen.value ? (
									<button
										type="button"
										onClick={triggerLogoutConfirm}
										title="Logout"
										class="text-white/50 hover:text-white p-1 transition-colors text-xs ml-1 cursor-pointer"
									>
										<FontAwesomeIcon icon={faRightFromBracket} />
									</button>
								) : (
									<button
										type="button"
										onClick={triggerLogoutConfirm}
										title="Logout"
										class="text-white/50 hover:text-white p-1 transition-colors text-xs cursor-pointer"
									>
										<FontAwesomeIcon icon={faRightFromBracket} />
									</button>
								)}
							</div>
						</div>
					</aside>

					{/* MAIN CONTENT AREA */}
					<div class="flex-1 flex flex-col min-w-0 overflow-hidden">
						{/* Top Navbar */}
						<header class="h-16 bg-white border-b border-gray-200/90 px-4 sm:px-6 flex items-center justify-between gap-4 z-20 shrink-0">
							<div class="flex items-center gap-4 flex-1 max-w-lg">
								<h1 class="text-base sm:text-lg font-bold text-gray-900 capitalize whitespace-nowrap">
									{selectedLeadName.value ? (
										<span class="flex items-center gap-2">
											<button
												type="button"
												onClick={() => setSelectedLeadName(null)}
												class="text-gray-600 hover:text-[#032e92] transition-colors cursor-pointer text-xs"
												title="Back to list"
											>
												{navItems.find((n) => n.id === activeTab.value)
													?.label || "Leads"}
											</button>
											<span class="text-gray-300">/</span>
											<span class="text-[#032e92]">Lead Profile</span>
										</span>
									) : selectedClientName.value ? (
										<span class="flex items-center gap-2">
											<button
												type="button"
												onClick={() => setSelectedClientName(null)}
												class="text-gray-600 hover:text-[#032e92] transition-colors cursor-pointer text-xs"
												title="Back to clients"
											>
												Clients
											</button>
											<span class="text-gray-300">/</span>
											<span class="text-[#032e92]">Client Details</span>
										</span>
									) : activeTab.value === "leads" &&
									  leadsViewMode.value === "kanban" ? (
										"All Leads (Pipeline)"
									) : (
										navItems.find((n) => n.id === activeTab.value)?.label ||
										"CRM"
									)}
								</h1>

								{/* Global Search Bar */}
								<div class="relative flex-1 hidden sm:block">
									<FontAwesomeIcon
										icon={faSearch}
										class="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-600 text-xs"
									/>
									<input
										type="text"
										placeholder="Search leads, mobile, email, products..."
										value={searchQuery.value}
										onInput={(e) => setSearchQuery(e.target.value)}
										class="w-full bg-[#f8fafc] border border-gray-200 rounded-xl pl-9 pr-4 py-1.5 text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#032e92]/20 focus:border-[#032e92] transition-all"
									/>
								</div>
							</div>

							{/* Action Buttons */}
							<div class="flex items-center gap-2.5">
								<button
									onClick={loadCrmData}
									disabled={loading.value}
									class="p-2 rounded-xl bg-gray-50 border border-gray-200 text-gray-600 hover:text-[#032e92] hover:bg-gray-100 transition-colors text-xs cursor-pointer"
									title="Refresh CRM Data"
								>
									<FontAwesomeIcon
										icon={faArrowsRotate}
										class={loading.value ? "animate-spin" : ""}
									/>
								</button>

								<button
									onClick={() => setIsTaskModalOpen(true)}
									class="hidden sm:flex px-3.5 py-2 rounded-xl border border-gray-200 bg-white text-gray-900 hover:bg-gray-50 text-xs font-semibold items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
								>
									<FontAwesomeIcon icon={faListCheck} class="text-gray-600" />
									<span>New Task</span>
								</button>

								<button
									onClick={() => setIsLeadModalOpen(true)}
									class="btn-ripple px-4 py-2 rounded-xl text-xs font-bold bg-[#032e92] hover:bg-[#021d63] text-white shadow-md hover:shadow-lg transition-all flex items-center gap-1.5 cursor-pointer"
								>
									<FontAwesomeIcon icon={faPlus} class="text-[10px]" />
									<span>Create Lead</span>
								</button>
							</div>
						</header>

						{/* View Content Body */}
						<main class="flex-1 overflow-y-auto p-4 sm:p-6">
							{selectedLeadName.value ? (
								<CrmLeadDetailView
									leadName={selectedLeadName.value}
									onBack={() => setSelectedLeadName(null)}
									onLeadUpdated={handleLeadUpdated}
									onDeleteLead={handleLeadDeleted}
									onLogInteraction={handleOpenInteractionModal}
									onNewTask={handleOpenTaskModal}
									onNavigateToClient={(clientName) => {
										setSelectedLeadName(null);
										setSelectedClientName(clientName);
										setActiveTab("clients");
									}}
									refreshKey={leadRefreshKey.value}
								/>
							) : selectedClientName.value ? (
								<CrmClientDetailView
									clientName={selectedClientName.value}
									onBack={() => setSelectedClientName(null)}
									onClientUpdated={handleClientUpdated}
									onLogInteraction={handleOpenInteractionModal}
									onNewTask={handleOpenTaskModal}
									onNavigateToLead={(leadName) => {
										setSelectedClientName(null);
										setSelectedLeadName(leadName);
										setActiveTab("leads");
									}}
									refreshKey={clientRefreshKey.value}
								/>
							) : (
								<>
									{activeTab.value === "dashboard" && (
										<CrmDashboardView
											metrics={bootstrapData.value?.metrics || {}}
											leads={leads.value}
											tasks={tasks.value}
											renewals={renewals.value}
											onSelectLead={(name) => {
												setSelectedLeadName(name);
												setSelectedClientName(null);
											}}
											onNewLead={() => setIsLeadModalOpen(true)}
											onNewTask={() => setIsTaskModalOpen(true)}
											onNavigateTab={handleNavigateTab}
										/>
									)}

									{activeTab.value === "leads" &&
										(leadsViewMode.value === "kanban" ? (
											<CrmPipelineView
												leads={pipelineLeads.value}
												onSelectLead={(name) => {
													setSelectedLeadName(name);
													setSelectedClientName(null);
												}}
												onStatusChange={handleStatusChange}
												onNewLead={() => setIsLeadModalOpen(true)}
												onToggleView={(mode) => setLeadsViewMode(mode)}
											/>
										) : (
											<CrmLeadsListView
												leads={leads.value}
												onSelectLead={(name) => {
													setSelectedLeadName(name);
													setSelectedClientName(null);
												}}
												selectedStatus={statusFilter.value}
												onStatusFilterChange={setStatusFilter}
												searchQuery={searchQuery.value}
												onSearchChange={setSearchQuery}
												onNewLead={() => setIsLeadModalOpen(true)}
												onDeleteLead={handleLeadDeleted}
												onOpenKanban={() => setLeadsViewMode("kanban")}
											/>
										))}

									{activeTab.value === "pipeline" && (
										<CrmPipelineView
											leads={pipelineLeads.value}
											onSelectLead={(name) => {
												setSelectedLeadName(name);
												setSelectedClientName(null);
											}}
											onStatusChange={handleStatusChange}
											onNewLead={() => setIsLeadModalOpen(true)}
											onToggleView={(mode) => {
												setActiveTab("leads");
												setLeadsViewMode(mode);
											}}
										/>
									)}

									{activeTab.value === "clients" && (
										<CrmClientsView
											clients={clients.value}
											loading={loading.value}
											onClientUpdated={handleClientUpdated}
											onSelectClient={(name) => {
												setSelectedClientName(name);
												setSelectedLeadName(null);
											}}
										/>
									)}

									{activeTab.value === "tasks" && (
										<CrmTasksView
											tasks={tasks.value}
											onToggleComplete={handleTaskToggle}
											onNewTask={() => setIsTaskModalOpen(true)}
											loading={loading.value}
										/>
									)}

									{activeTab.value === "renewals" && (
										<CrmRenewalsView
											renewals={renewals.value}
											loading={loading.value}
										/>
									)}
								</>
							)}
						</main>
					</div>

					{/* New Lead Modal */}
					<CrmNewLeadModal
						isOpen={isLeadModalOpen.value}
						onClose={() => setIsLeadModalOpen(false)}
						onCreated={handleLeadCreated}
						sources={bootstrapData.value?.sources || []}
						products={bootstrapData.value?.products || []}
					/>

					{/* New Interaction Modal */}
					<CrmNewInteractionModal
						isOpen={isInteractionModalOpen.value}
						onClose={() => {
							setIsInteractionModalOpen(false);
							setModalTargetLead(null);
						}}
						onLogged={() => {
							loadCrmData();
							setLeadRefreshKey((k) => k + 1);
						}}
						relatedLead={modalTargetLead.value}
					/>

					{/* New Task Modal */}
					<CrmNewTaskModal
						isOpen={isTaskModalOpen.value}
						onClose={() => {
							setIsTaskModalOpen(false);
							setModalTargetLead(null);
						}}
						onCreated={() => {
							loadCrmData();
							setLeadRefreshKey((k) => k + 1);
						}}
						relatedLead={modalTargetLead.value}
					/>

					{/* Logout Confirmation Modal */}
					<AnimatePresence>
						{isLogoutModalOpen.value && (
							<div class="fixed inset-0 z-50 flex items-center justify-center p-4">
								{/* Backdrop */}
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
									onClick={() =>
										!loggingOut.value && setIsLogoutModalOpen(false)
									}
									class="absolute inset-0 bg-slate-900/60 backdrop-blur-xs"
								/>

								{/* Modal Card */}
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
									{/* Top Gradient Ribbon */}
									<div class="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-red-500 via-rose-500 to-[#032e92]" />

									{/* Icon */}
									<div class="w-14 h-14 rounded-2xl bg-red-50 border border-red-100 text-red-600 flex items-center justify-center text-xl mx-auto mb-4 shadow-xs">
										<FontAwesomeIcon icon={faRightFromBracket} />
									</div>

									{/* Title & Description */}
									<h3 class="text-lg font-bold text-gray-900 tracking-tight">
										Are you sure you want to log out?
									</h3>
									<p class="text-xs text-gray-600 mt-2 mb-6 leading-relaxed">
										You will need to enter your credentials again to access
										your CRM leads, client portfolios, and follow-ups.
									</p>

									{/* Action Buttons */}
									<div class="flex items-center gap-3">
										<button
											type="button"
											disabled={loggingOut.value}
											onClick={() => setIsLogoutModalOpen(false)}
											class="flex-1 py-2.5 px-4 rounded-xl border border-gray-200 text-xs font-semibold text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer disabled:opacity-50"
										>
											Cancel
										</button>
										<button
											type="button"
											disabled={loggingOut.value}
											onClick={handleConfirmLogout}
											class="btn-ripple flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-700 hover:to-rose-800 text-xs font-bold text-white shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
										>
											{loggingOut.value ? (
												<>
													<FontAwesomeIcon
														icon={faSpinner}
														class="animate-spin text-xs"
													/>
													<span>Logging out...</span>
												</>
											) : (
												<span>Yes, Log Out</span>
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
export default KnapsCrmPortal;
</script>
