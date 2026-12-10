frappe.ui.form.on("Family Member Entry", {
	member_type(frm, cdt, cdn) {
		frappe.model.set_value(cdt, cdn, "member_contact", "");
		frappe.model.set_value(cdt, cdn, "client_status", "");
	},
	member_contact(frm, cdt, cdn) {
		const row = locals[cdt][cdn];
		if (!row.member_contact) {
			frappe.model.set_value(cdt, cdn, "client_status", "");
			return;
		}
		if (row.member_type === "Client") {
			frappe.db.get_value("Client", row.member_contact, "status", (r) => {
				frappe.model.set_value(cdt, cdn, "client_status", (r && r.status) || "Active");
			});
		} else if (row.member_type === "Family Member") {
			frappe.db.get_value("Family Member", row.member_contact, "status", (r) => {
				frappe.model.set_value(cdt, cdn, "client_status", (r && r.status) || "Not a Client");
			});
		}
	},
	convert_to_client(frm, cdt, cdn) {
		const row = locals[cdt][cdn];
		if (row.member_type !== "Family Member" || !row.member_contact || row.client_status !== "Not a Client") {
			return;
		}
		frappe.db.get_doc("Family Member", row.member_contact).then((fm) => {
			frappe.new_doc("Client", {
				client_name: fm.member_name || "",
				dob: fm.dob || "",
				pan: fm.pan || "",
				primary_mobile: fm.mobile_no || "",
				primary_email: fm.email || "",
			});
		});
	},
});
