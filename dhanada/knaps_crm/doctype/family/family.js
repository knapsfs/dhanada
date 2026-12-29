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
		if (
			frm.doc.family_head &&
			row.member_type === "Client" &&
			row.member_contact === frm.doc.family_head
		) {
			frappe.model.set_value(cdt, cdn, "member_contact", "");
			frappe.model.set_value(cdt, cdn, "client_status", "");
			frappe.msgprint(__("Family Head cannot also be a member of the same Family."));
			return;
		}
		if (row.member_type === "Client") {
			frappe.db.get_value("Client", row.member_contact, "status", (r) => {
				frappe.model.set_value(cdt, cdn, "client_status", (r && r.status) || "Active");
			});
		} else if (row.member_type === "Family Member") {
			frappe.db.get_value("Family Member", row.member_contact, "status", (r) => {
				frappe.model.set_value(
					cdt,
					cdn,
					"client_status",
					(r && r.status) || "Not a Client"
				);
			});
		}
		if (frm.doc.family_head) {
			frappe.call({
				method: "dhanada.knaps_crm.relation_resolver.resolve_relationship",
				args: {
					primary_client: frm.doc.family_head,
					target_type: row.member_type || "Client",
					target_name: row.member_contact,
				},
				callback(r) {
					const grid_row = frm.fields_dict.family_members.grid.grid_rows_by_docname[cdn];
					if (r.message && r.message.found && r.message.relation) {
						frappe.model.set_value(cdt, cdn, "relation", r.message.relation);
						if (grid_row) {
							grid_row.toggle_editable("relation", false);
						}
					} else if (grid_row) {
						grid_row.toggle_editable("relation", true);
					}
				},
			});
		}
	},
	convert_to_client(frm, cdt, cdn) {
		const row = locals[cdt][cdn];
		if (
			row.member_type !== "Family Member" ||
			!row.member_contact ||
			row.client_status !== "Not a Client"
		) {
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
