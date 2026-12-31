import { reactive, computed } from "vue";
import { toast } from "frappe-ui";
import { crmService } from "../services/crmService";

const state = reactive({
	loading: true,
	refreshing: false,
	authRequired: false,
	bootstrapData: null,
	leads: [],
	clients: [],
	families: [],
	familyMembers: [],
	nominees: [],
	investments: [],
	identityMasters: null,
	tasks: [],
	renewals: [],
	appointmentStats: { total: 0, today: 0, upcoming: 0, pending: 0, completed: 0, cancelled: 0 },
	searchQuery: "",
	statusFilter: "All",
	appointmentRefreshKey: 0,
	leadDetailRefreshKey: 0,
	clientDetailRefreshKey: 0,
	relationshipRefreshKey: 0,
	// Global modals
	isLeadModalOpen: false,
	leadModalDefaultStage: "New",
	isClientModalOpen: false,
	clientModalPrefill: null,
	clientModalSourceDoctype: null,
	clientModalSourceName: null,
	isTaskModalOpen: false,
	taskModalTargetLead: null,
	taskModalTargetClient: null,
	isInteractionModalOpen: false,
	interactionModalTargetLead: null,
	interactionModalTargetClient: null,
	isAppointmentModalOpen: false,
	appointmentModalTargetLead: null,
	appointmentModalDate: null,
});

export function redirectToLogin() {
	const redirectTarget = encodeURIComponent(
		`${window.location.pathname}${window.location.search}` || "/knaps-crm"
	);
	window.location.href = `/login?redirect-to=${redirectTarget}`;
}

export function useCrmStore() {
	const user = computed(() => state.bootstrapData?.user || null);
	const metrics = computed(() => state.bootstrapData?.metrics || {});
	const sources = computed(() => state.bootstrapData?.sources || []);
	const products = computed(() => state.bootstrapData?.products || []);

	const newLeadsCount = computed(() => state.leads.filter((l) => l.status === "New").length);
	const openTasksCount = computed(
		() => state.tasks.filter((t) => t.status === "Open" || t.status === "In Progress").length
	);
	const upcomingRenewalsCount = computed(
		() => state.renewals.filter((r) => r.status === "Upcoming").length
	);
	const appointmentBadgeCount = computed(
		() => state.appointmentStats?.upcoming || state.appointmentStats?.today || 0
	);
	const nonInsuranceInvestmentsCount = computed(
		() => (state.investments || []).filter((i) => i.category !== "Insurance").length
	);
	const insurancePoliciesCount = computed(
		() => (state.investments || []).filter((i) => i.category === "Insurance").length
	);

	const pipelineLeads = computed(() => {
		const q = state.searchQuery.trim().toLowerCase();
		if (!q) return state.leads;
		return state.leads.filter(
			(l) =>
				(l.lead_name && l.lead_name.toLowerCase().includes(q)) ||
				(l.mobile_no && l.mobile_no.toLowerCase().includes(q)) ||
				(l.email && l.email.toLowerCase().includes(q)) ||
				(l.product_interest && l.product_interest.toLowerCase().includes(q)) ||
				(l.name && l.name.toLowerCase().includes(q))
		);
	});

	async function loadCrmData(isManualRefresh = false) {
		if (isManualRefresh) {
			state.refreshing = true;
		} else if (!state.bootstrapData) {
			state.loading = true;
		}

		try {
			const bData = await crmService.getBootstrap();
			if (!bData || !bData.user || bData.user.name === "Guest") {
				state.bootstrapData = null;
				state.authRequired = true;
				redirectToLogin();
				return;
			}
			state.bootstrapData = bData;
			state.authRequired = false;

			const [lData, cData, fData, fmData, nData, invData, mData, tData, rData, aStats] =
				await Promise.all([
					crmService.getLeads().catch(() => []),
					crmService.getClients().catch(() => []),
					crmService.getFamilies().catch(() => []),
					crmService.getFamilyMembers().catch(() => []),
					crmService.getNominees().catch(() => []),
					crmService.getInvestments().catch(() => []),
					crmService.getIdentityMasters().catch(() => null),
					crmService.getTasks().catch(() => []),
					crmService.getRenewals().catch(() => []),
					crmService.getAppointmentStats().catch(() => ({
						total: 0,
						today: 0,
						upcoming: 0,
						pending: 0,
						completed: 0,
						cancelled: 0,
					})),
				]);

			state.leads = Array.isArray(lData) ? lData : [];
			state.clients = Array.isArray(cData) ? cData : [];
			state.families = Array.isArray(fData) ? fData : [];
			state.familyMembers = Array.isArray(fmData) ? fmData : [];
			state.nominees = Array.isArray(nData) ? nData : [];
			state.investments = Array.isArray(invData) ? invData : [];
			if (mData) state.identityMasters = mData;
			state.tasks = Array.isArray(tData) ? tData : [];
			state.renewals = Array.isArray(rData) ? rData : [];
			state.appointmentStats = aStats || state.appointmentStats;
		} catch (err) {
			console.warn("CRM Auth/Data load failed:", err);
			if (err?.status === 401 || err?.status === 403 || !state.bootstrapData) {
				state.bootstrapData = null;
				state.authRequired = true;
				redirectToLogin();
			} else {
				toast.error(err.message || "Failed to load CRM data");
			}
		} finally {
			state.loading = false;
			state.refreshing = false;
		}
	}

	function handleLeadCreated(newLead) {
		if (newLead) {
			state.leads = [newLead, ...state.leads];
		}
		loadCrmData(true);
	}

	function handleLeadUpdated(updatedLead) {
		if (updatedLead?.name) {
			state.leads = state.leads.map((l) =>
				l.name === updatedLead.name ? { ...l, ...updatedLead } : l
			);
		}
		loadCrmData(true);
	}

	function handleLeadDeleted(deletedLeadName) {
		state.leads = state.leads.filter((l) => l.name !== deletedLeadName);
		loadCrmData(true);
	}

	function handleClientCreated(newClient) {
		if (newClient?.name) {
			state.clients = [newClient, ...state.clients];
		}
		state.relationshipRefreshKey += 1;
		state.clientDetailRefreshKey += 1;
		loadCrmData(true);
	}

	function handleClientUpdated(updatedClient) {
		if (updatedClient?.name) {
			state.clients = state.clients.map((c) =>
				c.name === updatedClient.name ? { ...c, ...updatedClient } : c
			);
		}
		state.relationshipRefreshKey += 1;
		loadCrmData(true);
	}

	async function updateLeadStatus(leadName, newStatus, reason = "") {
		try {
			const updated = await crmService.updateLeadStatus(leadName, newStatus, reason);
			handleLeadUpdated(updated);
			toast.success(`Lead moved to ${newStatus}`, { id: `lead-status-${leadName}` });
			return updated;
		} catch (err) {
			toast.error(err.message || "Failed to update lead status");
			throw err;
		}
	}

	async function toggleTaskStatus(taskName, newStatus) {
		try {
			const updated = await crmService.updateTaskStatus(taskName, newStatus);
			state.tasks = state.tasks.map((t) => (t.name === updated.name ? updated : t));
			loadCrmData(true);
			toast.success(`Task marked as ${newStatus}`, { id: `task-${taskName}` });
			return updated;
		} catch (err) {
			toast.error(err.message || "Failed to update task");
			throw err;
		}
	}

	function openNewLeadModal(defaultStage = "New") {
		state.leadModalDefaultStage = defaultStage;
		state.isLeadModalOpen = true;
	}

	function openNewClientModal({ prefill = null, sourceDoctype = null, sourceName = null } = {}) {
		state.clientModalPrefill = prefill;
		state.clientModalSourceDoctype = sourceDoctype;
		state.clientModalSourceName = sourceName;
		state.isClientModalOpen = true;
	}

	function openNewTaskModal({ lead = null, client = null } = {}) {
		state.taskModalTargetLead = lead;
		state.taskModalTargetClient = client;
		state.isTaskModalOpen = true;
	}

	function openNewInteractionModal({ lead = null, client = null } = {}) {
		state.interactionModalTargetLead = lead;
		state.interactionModalTargetClient = client;
		state.isInteractionModalOpen = true;
	}

	function openNewAppointmentModal({ lead = null, date = null } = {}) {
		state.appointmentModalTargetLead = lead;
		state.appointmentModalDate = date;
		state.isAppointmentModalOpen = true;
	}

	async function performLogout() {
		try {
			await crmService.logout();
		} catch (err) {
			console.warn("Logout error:", err);
		} finally {
			state.bootstrapData = null;
			state.authRequired = true;
			state.leads = [];
			state.clients = [];
			state.families = [];
			state.familyMembers = [];
			state.nominees = [];
			state.investments = [];
			state.tasks = [];
			state.renewals = [];
			window.location.href = "/login?redirect-to=%2Fknaps-crm";
		}
	}

	return {
		state,
		user,
		metrics,
		sources,
		products,
		newLeadsCount,
		openTasksCount,
		upcomingRenewalsCount,
		appointmentBadgeCount,
		nonInsuranceInvestmentsCount,
		insurancePoliciesCount,
		pipelineLeads,
		loadCrmData,
		handleLeadCreated,
		handleLeadUpdated,
		handleLeadDeleted,
		handleClientCreated,
		handleClientUpdated,
		updateLeadStatus,
		toggleTaskStatus,
		openNewLeadModal,
		openNewClientModal,
		openNewTaskModal,
		openNewInteractionModal,
		openNewAppointmentModal,
		performLogout,
	};
}
