import { createRouter, createWebHistory } from "vue-router";

const routes = [
	{
		path: "/",
		name: "Dashboard",
		component: () => import("../pages/DashboardPage.vue"),
		meta: { title: "Dashboard", navId: "dashboard" },
	},
	{
		path: "/dashboard",
		redirect: { name: "Dashboard" },
	},
	{
		path: "/leads",
		name: "Leads",
		component: () => import("../pages/LeadsPage.vue"),
		meta: { title: "All Leads", navId: "leads" },
	},
	{
		path: "/pipeline",
		name: "Pipeline",
		component: () => import("../pages/PipelinePage.vue"),
		meta: { title: "All Leads (Pipeline)", navId: "leads" },
	},
	{
		path: "/leads/:leadName",
		name: "LeadDetail",
		component: () => import("../pages/LeadDetailPage.vue"),
		meta: { title: "Lead Profile", navId: "leads" },
		props: true,
	},
	{
		path: "/appointments",
		name: "Appointments",
		component: () => import("../pages/AppointmentsPage.vue"),
		meta: { title: "Appointments", navId: "appointments" },
	},
	{
		path: "/clients",
		name: "Clients",
		component: () => import("../pages/ClientsPage.vue"),
		meta: { title: "Clients", navId: "clients" },
	},
	{
		path: "/clients/:clientName",
		name: "ClientDetail",
		component: () => import("../pages/ClientDetailPage.vue"),
		meta: { title: "Client Details", navId: "clients" },
		props: true,
	},
	{
		path: "/families",
		name: "Families",
		component: () => import("../pages/FamiliesPage.vue"),
		meta: { title: "Families & Members", navId: "families" },
	},
	{
		path: "/families/:familyName",
		name: "FamilyDetail",
		component: () => import("../pages/FamiliesPage.vue"),
		meta: { title: "Family Profile", navId: "families" },
		props: true,
	},
	{
		path: "/nominees",
		name: "Nominees",
		component: () => import("../pages/NomineesPage.vue"),
		meta: { title: "Nominees", navId: "clients" },
	},
	{
		path: "/nominees/:nomineeName",
		name: "NomineeDetail",
		component: () => import("../pages/NomineesPage.vue"),
		meta: { title: "Nominee Profile", navId: "clients" },
		props: true,
	},
	{
		path: "/investments",
		name: "Investments",
		component: () => import("../pages/InvestmentsPage.vue"),
		meta: { title: "Investments & Portfolio", navId: "investments" },
	},
	{
		path: "/insurance",
		name: "Insurance",
		component: () => import("../pages/InsurancePage.vue"),
		meta: { title: "Insurance", navId: "insurance" },
	},
	{
		path: "/investments/:investmentDoctype/:investmentName",
		name: "InvestmentDetail",
		component: () => import("../pages/InvestmentDetailPage.vue"),
		meta: { title: "Investment Details", navId: "investments" },
		props: true,
	},
	{
		path: "/tasks",
		name: "Tasks",
		component: () => import("../pages/TasksPage.vue"),
		meta: { title: "Tasks & Follow-ups", navId: "tasks" },
	},
	{
		path: "/renewals",
		name: "Renewals",
		component: () => import("../pages/RenewalsPage.vue"),
		meta: { title: "Renewals", navId: "renewals" },
	},
	{
		path: "/:pathMatch(.*)*",
		redirect: { name: "Dashboard" },
	},
];

export const router = createRouter({
	history: createWebHistory("/knaps-crm"),
	routes,
});

// Support legacy query parameter deep links like /knaps-crm?view=clients&client=CL-001
router.beforeEach((to) => {
	if (to.path === "/" && Object.keys(to.query).length > 0) {
		const view = String(to.query.view || to.query.tab || "").toLowerCase();
		if (view === "clients" && to.query.client) {
			return { name: "ClientDetail", params: { clientName: String(to.query.client) } };
		}
		if (view === "clients") {
			return { name: "Clients" };
		}
		if (view === "leads" && to.query.lead) {
			return { name: "LeadDetail", params: { leadName: String(to.query.lead) } };
		}
		if (view === "leads") {
			return { name: "Leads" };
		}
		if (view === "pipeline") {
			return { name: "Pipeline" };
		}
		if (view === "appointments") {
			return { name: "Appointments" };
		}
		if (view === "tasks") {
			return { name: "Tasks" };
		}
		if (view === "renewals") {
			return { name: "Renewals" };
		}
		if (view === "insurance") {
			return { name: "Insurance" };
		}
	}
	return true;
});
