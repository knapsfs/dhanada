// Copyright (c) 2026, KNAPS Private Limited and contributors
// For license information, please see license.txt

frappe.listview_settings["Client"] = {
	add_fields: [
		"client_name",
		"label",
		"type",
		"classification",
		"status",
		"pan",
		"primary_email",
		"primary_mobile",
		"whatsapp_number",
		"kyc_status",
		"risk_profile",
		"client_owner",
		"family",
	],

	get_indicator(doc) {
		const colors = {
			Active: "green",
			Inactive: "purple",
			Deceased: "red",
		};
		const color = colors[doc.status] || "grey";
		return [__(doc.status), color, "status,=," + doc.status];
	},

	onload(listview) {
		listview.page.add_inner_button(
			__("Active Clients"),
			() => {
				listview.filter_area.clear();
				listview.filter_area.add([["Client", "status", "=", "Active"]]);
			},
			__("Filter")
		);

		listview.page.add_inner_button(
			__("My Clients"),
			() => {
				listview.filter_area.clear();
				listview.filter_area.add([["Client", "client_owner", "=", frappe.session.user]]);
			},
			__("Filter")
		);

		listview.page.add_inner_button(
			__("Individuals"),
			() => {
				listview.filter_area.clear();
				listview.filter_area.add([["Client", "type", "=", "Individual"]]);
			},
			__("Filter")
		);

		listview.page.add_inner_button(
			__("Organizations"),
			() => {
				listview.filter_area.clear();
				listview.filter_area.add([["Client", "type", "=", "Organization"]]);
			},
			__("Filter")
		);
	},
};
