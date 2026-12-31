import { getCsrfToken, clearCsrfToken } from "../utils/csrf";

function extractFrappeErrorMessage(data, fallback = "CRM request failed") {
	if (!data) return fallback;
	if (data._server_messages) {
		try {
			const parsed = JSON.parse(data._server_messages);
			if (Array.isArray(parsed) && parsed.length > 0) {
				const rawFirst = typeof parsed[0] === "string" ? JSON.parse(parsed[0]) : parsed[0];
				const firstMsg = rawFirst?.message;
				if (typeof firstMsg === "string" && firstMsg.trim()) {
					return firstMsg.replace(/<[^>]*>?/gm, "").trim();
				}
			}
		} catch {
			// Ignore JSON parse errors
		}
	}
	if (typeof data.message === "string" && data.message.trim()) {
		return data.message.trim();
	}
	if (data.message?.message && typeof data.message.message === "string") {
		return data.message.message.trim();
	}
	if (typeof data.exc_message === "string" && data.exc_message.trim()) {
		const firstLine = data.exc_message.split("\n")[0];
		return firstLine.replace(/<[^>]*>?/gm, "").trim();
	}
	if (typeof data.exception === "string" && data.exception.trim()) {
		const clean = data.exception.split(":").pop()?.trim();
		if (clean) return clean;
	}
	return fallback;
}

async function fetchCrmApi(endpoint, method = "GET", body = null) {
	const csrfToken = await getCsrfToken();
	const headers = {
		Accept: "application/json",
	};
	if (csrfToken) {
		headers["X-Frappe-CSRF-Token"] = csrfToken;
	}
	if (body) {
		headers["Content-Type"] = "application/json";
	}

	const options = {
		method,
		headers,
		credentials: "include",
	};

	if (body) {
		options.body = JSON.stringify(body);
	}

	const response = await fetch(endpoint, options);
	const data = await response.json().catch(() => ({}));

	if (!response.ok || data.exc || data.exception) {
		const errorMsg = extractFrappeErrorMessage(data, "CRM request failed");
		const err = new Error(errorMsg);
		err.status = response.status;
		err.data = data;
		throw err;
	}

	return data.message !== undefined ? data.message : data;
}

export const crmService = {
	logout: async () => {
		const csrfToken = await getCsrfToken().catch(() => "");
		const headers = {
			Accept: "application/json",
		};
		if (csrfToken) {
			headers["X-Frappe-CSRF-Token"] = csrfToken;
		}

		try {
			await fetch("/api/method/dhanada.crm_api.crm_logout", {
				method: "POST",
				headers,
				credentials: "include",
			});
		} catch (e) {
			console.warn("CRM logout POST failed, attempting GET:", e);
		}

		try {
			await fetch("/api/method/logout", {
				method: "POST",
				headers,
				credentials: "include",
			});
		} catch {
			// Ignore standard Frappe logout error
		}

		clearCsrfToken();

		if (typeof window !== "undefined" && window.frappe) {
			if (window.frappe.session) {
				window.frappe.session.user = "Guest";
			}
			window.frappe.csrf_token = null;
		}

		if (typeof document !== "undefined") {
			document.cookie = "user_id=Guest; Path=/; Max-Age=612000;";
			document.cookie = "system_user=no; Path=/; Max-Age=612000;";
			document.cookie = "full_name=Guest; Path=/; Max-Age=612000;";
		}
	},

	getBootstrap: () => fetchCrmApi("/api/method/dhanada.crm_api.get_crm_bootstrap"),

	getLeads: (params = {}) => {
		const cleanParams = Object.fromEntries(
			Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "")
		);
		const query = new URLSearchParams(cleanParams).toString();
		return fetchCrmApi(`/api/method/dhanada.crm_api.get_leads${query ? `?${query}` : ""}`);
	},

	getLeadDetails: (leadName) =>
		fetchCrmApi(
			`/api/method/dhanada.crm_api.get_lead_details?lead_name=${encodeURIComponent(
				leadName
			)}`
		),

	createLead: (leadData) =>
		fetchCrmApi("/api/method/dhanada.crm_api.create_crm_lead", "POST", leadData),

	updateLeadStatus: (leadName, status, reason = "") =>
		fetchCrmApi("/api/method/dhanada.crm_api.update_crm_lead_status", "POST", {
			lead_name: leadName,
			status,
			reason,
		}),

	deleteLead: (leadName) =>
		fetchCrmApi("/api/method/dhanada.crm_api.delete_crm_lead", "POST", {
			lead_name: leadName,
		}),

	logInteraction: (data) =>
		fetchCrmApi("/api/method/dhanada.crm_api.quick_log_interaction", "POST", data),

	saveContactRemark: (doctype, name, remark) =>
		fetchCrmApi("/api/method/dhanada.crm_api.save_contact_remark", "POST", {
			doctype,
			name,
			remark,
		}),

	getClients: (params = {}) => {
		const cleanParams = Object.fromEntries(
			Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "")
		);
		const query = new URLSearchParams(cleanParams).toString();
		return fetchCrmApi(`/api/method/dhanada.crm_api.get_clients${query ? `?${query}` : ""}`);
	},

	getClientDetails: (clientName) =>
		fetchCrmApi(
			`/api/method/dhanada.crm_api.get_client_details?client_name=${encodeURIComponent(
				clientName
			)}`
		),

	updateClientOnboardingDetails: (clientName, payload) =>
		fetchCrmApi("/api/method/dhanada.crm_api.update_client_onboarding_details", "POST", {
			client_name: clientName,
			payload,
		}),

	updateClientStatus: (clientName, status) =>
		fetchCrmApi("/api/method/frappe.client.set_value", "POST", {
			doctype: "Client",
			name: clientName,
			fieldname: "status",
			value: status,
		}),

	getTasks: (params = {}) => {
		const cleanParams = Object.fromEntries(
			Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "")
		);
		const query = new URLSearchParams(cleanParams).toString();
		return fetchCrmApi(`/api/method/dhanada.crm_api.get_tasks${query ? `?${query}` : ""}`);
	},

	updateTaskStatus: (taskName, status, outcome = "") =>
		fetchCrmApi("/api/method/dhanada.crm_api.update_task_status", "POST", {
			task_name: taskName,
			status,
			outcome,
		}),

	createTask: (data) => fetchCrmApi("/api/method/dhanada.crm_api.create_crm_task", "POST", data),

	getRenewals: (params = {}) => {
		const cleanParams = Object.fromEntries(
			Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "")
		);
		const query = new URLSearchParams(cleanParams).toString();
		return fetchCrmApi(`/api/method/dhanada.crm_api.get_renewals${query ? `?${query}` : ""}`);
	},

	sendWelcomeEmail: (leadName) =>
		fetchCrmApi("/api/method/dhanada.crm_api.trigger_welcome_email", "POST", {
			lead_name: leadName,
		}),

	sendRiskProfiler: (leadName) =>
		fetchCrmApi("/api/method/dhanada.crm_api.trigger_risk_profiler", "POST", {
			lead_name: leadName,
		}),

	sendOnboardingAndProfiler: (leadName) =>
		fetchCrmApi("/api/method/dhanada.crm_api.trigger_onboarding_and_profiler", "POST", {
			lead_name: leadName,
		}),

	convertToClient: (leadName) =>
		fetchCrmApi("/api/method/dhanada.crm_api.trigger_convert_to_client", "POST", {
			lead_name: leadName,
		}),

	searchClientsForMapping: (leadId, query = "") =>
		fetchCrmApi(
			`/api/method/dhanada.crm_api.search_clients_for_mapping?lead_id=${encodeURIComponent(
				leadId
			)}&query=${encodeURIComponent(query)}`
		),

	mapLeadToClient: (leadId, clientId) =>
		fetchCrmApi("/api/method/dhanada.crm_api.map_lead_to_client", "POST", {
			lead_id: leadId,
			client_id: clientId,
		}),

	getClientLinkedLeads: (clientName) =>
		fetchCrmApi(
			`/api/method/dhanada.crm_api.get_client_linked_leads?client_name=${encodeURIComponent(
				clientName
			)}`
		),

	generateFormLink: (
		referenceDoctype,
		referenceName,
		workflowType,
		expiresInDays = 7,
		sendEmail = true,
		customMessage = ""
	) =>
		fetchCrmApi("/api/method/dhanada.crm_api.generate_crm_form_link", "POST", {
			reference_doctype: referenceDoctype,
			reference_name: referenceName,
			workflow_type: workflowType,
			expires_in_days: expiresInDays,
			send_email: sendEmail ? 1 : 0,
			custom_message: customMessage,
		}),

	sendFormEmail: (token, customMessage = "") =>
		fetchCrmApi("/api/method/dhanada.crm_api.send_crm_form_email", "POST", {
			token,
			custom_message: customMessage,
		}),

	getConversations: (doctype, name, page = 1, pageLength = 20, sync = false) =>
		fetchCrmApi(
			`/api/method/dhanada.crm_api.get_crm_conversations?doctype=${encodeURIComponent(
				doctype
			)}&name=${encodeURIComponent(name)}&page=${page}&page_length=${pageLength}${
				sync ? "&sync=1" : ""
			}`
		),

	syncEmailConversations: (doctype, name) =>
		fetchCrmApi(
			`/api/method/dhanada.crm_api.sync_crm_emails?doctype=${encodeURIComponent(
				doctype
			)}&name=${encodeURIComponent(name)}`,
			"POST"
		),

	sendEmail: (data) => fetchCrmApi("/api/method/dhanada.crm_api.send_crm_email", "POST", data),

	getWhatsAppConversations: (doctype, name, page = 1, pageLength = 50) =>
		fetchCrmApi(
			`/api/method/dhanada.crm_api.get_crm_whatsapp_conversations?doctype=${encodeURIComponent(
				doctype
			)}&name=${encodeURIComponent(name)}&page=${page}&page_length=${pageLength}`
		),

	sendWhatsAppMessage: (data) =>
		fetchCrmApi("/api/method/dhanada.crm_api.send_crm_whatsapp_message", "POST", data),

	getAppointments: (params = {}) => {
		const cleanParams = Object.fromEntries(
			Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "")
		);
		const query = new URLSearchParams(cleanParams).toString();
		return fetchCrmApi(
			`/api/method/dhanada.crm_api.get_appointments${query ? `?${query}` : ""}`
		);
	},

	getAppointmentStats: () =>
		fetchCrmApi("/api/method/dhanada.crm_api.get_appointment_dashboard_stats"),

	getAppointmentDetails: (appointmentId) =>
		fetchCrmApi(
			`/api/method/dhanada.crm_api.get_appointment_details?appointment_id=${encodeURIComponent(
				appointmentId
			)}`
		),

	createAppointment: (appointmentData) =>
		fetchCrmApi("/api/method/dhanada.crm_api.create_crm_appointment", "POST", appointmentData),

	rescheduleAppointment: (appointmentId, newDate, newStartTime, reason = "") =>
		fetchCrmApi("/api/method/dhanada.crm_api.reschedule_appointment", "POST", {
			appointment_id: appointmentId,
			new_date: newDate,
			new_start_time: newStartTime,
			reason,
		}),

	cancelAppointment: (appointmentId, cancellationReason = "") =>
		fetchCrmApi("/api/method/dhanada.crm_api.cancel_appointment", "POST", {
			appointment_id: appointmentId,
			cancellation_reason: cancellationReason,
		}),

	updateAppointmentStatus: (appointmentId, status) =>
		fetchCrmApi("/api/method/dhanada.crm_api.update_appointment_status", "POST", {
			appointment_id: appointmentId,
			status,
		}),

	getAvailableSlots: (date) =>
		fetchCrmApi(
			`/api/method/dhanada.api.get_available_slots?appointment_date=${encodeURIComponent(
				date
			)}`
		),

	getIdentityMasters: () => fetchCrmApi("/api/method/dhanada.crm_api.get_crm_identity_masters"),

	createClient: (payload) =>
		fetchCrmApi("/api/method/dhanada.crm_api.create_crm_client", "POST", { payload }),

	getMergedClients: (primaryClient) =>
		fetchCrmApi(
			`/api/method/dhanada.crm_api.get_merged_clients?primary_client=${encodeURIComponent(
				primaryClient
			)}`
		),

	mergeClients: (sourceClient, targetClient) =>
		fetchCrmApi("/api/method/dhanada.crm_api.merge_clients", "POST", {
			source_client: sourceClient,
			target_client: targetClient,
		}),

	demergeClient: (mergeLog) =>
		fetchCrmApi("/api/method/dhanada.crm_api.demerge_client", "POST", {
			merge_log: mergeLog,
		}),

	getFamilies: (search = "") =>
		fetchCrmApi(
			`/api/method/dhanada.crm_api.get_families${
				search ? `?search=${encodeURIComponent(search)}` : ""
			}`
		),

	getFamilyDetails: (familyName) =>
		fetchCrmApi(
			`/api/method/dhanada.crm_api.get_family_details?family_name=${encodeURIComponent(
				familyName
			)}`
		),

	createFamily: (data) =>
		fetchCrmApi("/api/method/dhanada.crm_api.create_crm_family", "POST", data),

	addFamilyMemberEntry: (data) =>
		fetchCrmApi("/api/method/dhanada.crm_api.add_family_member_entry", "POST", data),

	getFamilyMembers: (search = "") =>
		fetchCrmApi(
			`/api/method/dhanada.crm_api.get_family_members${
				search ? `?search=${encodeURIComponent(search)}` : ""
			}`
		),

	createFamilyMember: (payload) =>
		fetchCrmApi("/api/method/dhanada.crm_api.create_crm_family_member", "POST", { payload }),

	getNominees: (search = "") =>
		fetchCrmApi(
			`/api/method/dhanada.crm_api.get_nominees${
				search ? `?search=${encodeURIComponent(search)}` : ""
			}`
		),

	getNomineeDetails: (nomineeName) =>
		fetchCrmApi(
			`/api/method/dhanada.crm_api.get_nominee_details?nominee_name=${encodeURIComponent(
				nomineeName
			)}`
		),

	createNominee: (payload) =>
		fetchCrmApi("/api/method/dhanada.crm_api.create_crm_nominee", "POST", { payload }),

	checkNomineeSelection: (investorClient, nomineeType, nomineeName) =>
		fetchCrmApi(
			`/api/method/dhanada.crm_api.check_nominee_selection?investor_client=${encodeURIComponent(
				investorClient || ""
			)}&nominee_type=${encodeURIComponent(
				nomineeType || "Client"
			)}&nominee_name=${encodeURIComponent(nomineeName || "")}`
		),

	getInvestments: (params = {}) => {
		const cleanParams = Object.fromEntries(
			Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "")
		);
		const query = new URLSearchParams(cleanParams).toString();
		return fetchCrmApi(
			`/api/method/dhanada.crm_api.get_crm_investments${query ? `?${query}` : ""}`
		);
	},

	getInvestmentDetails: (investmentDoctype, investmentName) =>
		fetchCrmApi(
			`/api/method/dhanada.crm_api.get_crm_investment_details?investment_doctype=${encodeURIComponent(
				investmentDoctype || ""
			)}&investment_name=${encodeURIComponent(investmentName || "")}`
		),

	createInvestment: (investmentDoctype, payload) =>
		fetchCrmApi("/api/method/dhanada.crm_api.create_crm_investment", "POST", {
			investment_doctype: investmentDoctype,
			payload,
		}),

	assignInvestmentNominee: ({
		investment_doctype,
		investment_name,
		nominee_type = "Client",
		nominee_name = "",
		relation = "",
		share_percent = undefined,
		nominees = undefined,
	}) =>
		fetchCrmApi("/api/method/dhanada.crm_api.assign_investment_nominee", "POST", {
			investment_doctype,
			investment_name,
			nominee_type,
			nominee_name,
			relation,
			share_percent,
			nominees,
		}),
};
