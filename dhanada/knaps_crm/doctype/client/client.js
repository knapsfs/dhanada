// Copyright (c) 2026, KNAPS Private Limited and contributors
// For license information, please see license.txt

const INDIVIDUAL_CLASSIFICATIONS = [
	"Resident",
	"Non Resident Indian (NRI)",
	"Minor",
	"Sole Proprietor",
];

const ORGANIZATION_CLASSIFICATIONS = [
	"",
	"Hindu Undivided Family (HUF)",
	"Private Limited Company",
	"Public Limited Company",
	"One Person Company",
	"Non-Profit Company",
	"Producer Company",
	"Nidhi Company",
	"Government Owned Company",
	"Limited Liability Partnership (LLP)",
	"Partnership Firm",
	"Public Charitable Trust",
	"Private Trust",
	"Religious Trust",
	"Employee Welfare Trust",
	"Provident Fund Trust",
];

frappe.ui.form.on("Client", {
	refresh(frm) {
		frm.trigger("toggle_fields_by_type");

		if (frm.is_new()) {
			frm.set_df_property("whatsapp_number", "read_only", frm.doc.is_whatsapp_no ? 1 : 0);
			return;
		}

		// Match WMS Client: lock populated primary contact fields on saved docs so edits go through Contact Details tab
		frm.set_df_property("primary_email", "read_only", !!frm.doc.primary_email);
		frm.set_df_property("primary_mobile", "read_only", !!frm.doc.primary_mobile);
		frm.set_df_property("whatsapp_number", "read_only", !!frm.doc.whatsapp_number);
		frm.set_df_property("is_whatsapp_no", "read_only", !!frm.doc.whatsapp_number);

		frappe.contacts.render_address_and_contact(frm);

		// 1. Client Headline / Status
		const kyc = frm.doc.kyc_status || "Pending";
		const risk = frm.doc.risk_profile || "Not Assessed";
		const rm = frm.doc.client_owner || "Unassigned";
		frm.dashboard.set_headline(
			__(
				"<b>KYC Status:</b> {0} | <b>Risk Profile:</b> {1} | <b>Relationship Manager:</b> {2}",
				[kyc, risk, rm]
			),
			kyc === "Verified" ? "green" : "orange"
		);

		// 2. Navigation
		if (frm.doc.lead) {
			frm.add_custom_button(
				__("View Original Lead ↗"),
				() => {
					frappe.set_route("Form", "Lead", frm.doc.lead);
				},
				__("Navigation")
			);
		}

		if (frm.doc.family) {
			frm.add_custom_button(
				__("View Family Group ↗"),
				() => {
					frappe.set_route("Form", "Family", frm.doc.family);
				},
				__("Navigation")
			);
		}

		// 3. Related Operations & Activities
		frm.add_custom_button(
			__("+ Add Task"),
			() => {
				frappe.new_doc("Task", {
					related_client: frm.doc.name,
					assigned_to: frm.doc.client_owner || frappe.session.user,
				});
			},
			__("Activities")
		);

		frm.add_custom_button(
			__("View Tasks"),
			() => {
				frappe.set_route("List", "Task", { related_client: frm.doc.name });
			},
			__("Activities")
		);

		frm.add_custom_button(
			__("+ Log Activity"),
			() => {
				frappe.new_doc("CRM Interaction", {
					related_client: frm.doc.name,
					logged_by: frappe.session.user,
				});
			},
			__("Activities")
		);

		frm.add_custom_button(
			__("View Activities"),
			() => {
				frappe.set_route("List", "CRM Interaction", { related_client: frm.doc.name });
			},
			__("Activities")
		);

		// 4. Portfolio & Renewals
		frm.add_custom_button(
			__("+ Add Renewal"),
			() => {
				frappe.new_doc("Renewal", {
					client: frm.doc.name,
					relationship_manager: frm.doc.client_owner || frappe.session.user,
				});
			},
			__("Portfolio")
		);

		frm.add_custom_button(
			__("View Renewals"),
			() => {
				frappe.set_route("List", "Renewal", { client: frm.doc.name });
			},
			__("Portfolio")
		);
	},

	type(frm) {
		frm.trigger("toggle_fields_by_type");
	},

	is_whatsapp_no(frm) {
		frm.set_df_property("whatsapp_number", "read_only", frm.doc.is_whatsapp_no ? 1 : 0);
	},

	last_name(frm) {
		frm.trigger("update_full_name");
	},

	pan(frm) {
		if (frm.doc.pan) {
			frm.set_value("pan", frm.doc.pan.toUpperCase().trim());
		}
	},

	update_full_name(frm) {
		if (frm.doc.type === "Individual") {
			const fn = (frm.doc.first_name || "").trim();
			const ln = (frm.doc.last_name || "").trim();
			const full = `${fn} ${ln}`.trim();
			if (full && (!frm.doc.client_name || frm.doc.client_name === frm._last_auto_name)) {
				frm.set_value("client_name", full);
				frm._last_auto_name = full;
			}
		}
	},

	toggle_fields_by_type(frm) {
		const isIndividual = frm.doc.type === "Individual";
		const isOrganization = frm.doc.type === "Organization";

		const allowed = isIndividual ? INDIVIDUAL_CLASSIFICATIONS : ORGANIZATION_CLASSIFICATIONS;
		frm.set_df_property("classification", "options", allowed.join("\n"));

		if (isIndividual && (!frm.doc.classification || !INDIVIDUAL_CLASSIFICATIONS.includes(frm.doc.classification))) {
			frm.set_value("classification", "Resident");
		} else if (isOrganization && frm.doc.classification && !ORGANIZATION_CLASSIFICATIONS.includes(frm.doc.classification)) {
			frm.set_value("classification", "");
		}

		frm.toggle_display(["salutation", "first_name", "last_name", "gender"], isIndividual);
		frm.toggle_display(["organization"], isOrganization);
	},
});
