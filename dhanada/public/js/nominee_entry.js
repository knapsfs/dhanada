frappe.ui.form.on("Nominee Entry", {
	nominees_add(frm, cdt, cdn) {
		const count = (frm.doc.nominees || []).length;
		// Only default to 100% when there is a single nominee; multi-nominee shares are user-defined
		if (count === 1) {
			frappe.model.set_value(cdt, cdn, "share_percent", 100);
		} else {
			frappe.model.set_value(cdt, cdn, "share_percent", 0);
		}
	},
	nominees_remove(frm) {
		frm.refresh_field("nominees");
	},
	nominee_type(frm, cdt, cdn) {
		frappe.model.set_value(cdt, cdn, "nominee_name", "");
		frappe.model.set_value(cdt, cdn, "relation", "");
	},
	nominee_name(frm, cdt, cdn) {
		const row = locals[cdt][cdn];
		if ((frm.doc.nominees || []).length === 1 && !row.share_percent) {
			frappe.model.set_value(cdt, cdn, "share_percent", 100);
		}
		if (!row.nominee_name) return;

		const resolve_rel = () => {
			frappe.call({
				method: "dhanada.knaps_crm.relation_resolver.resolve_relationship",
				args: {
					primary_client: frm.doc.client || "",
					target_type: row.nominee_type || "Client",
					target_name: row.nominee_name,
				},
				callback(r) {
					const grid_row = frm.fields_dict.nominees.grid.grid_rows_by_docname[cdn];
					if (r.message && r.message.found && r.message.relation) {
						frappe.model
							.set_value(cdt, cdn, "relation", r.message.relation)
							.then(() => {
								if (grid_row) {
									grid_row.toggle_editable("relation", false);
								}
								frm.refresh_field("nominees");
							});
					} else if (grid_row) {
						grid_row.toggle_editable("relation", true);
					}
				},
			});
		};

		if (frm.doc.client) {
			frappe.call({
				method: "dhanada.knaps_crm.client_sync.check_self_nomination",
				args: {
					investor_client: frm.doc.client,
					nominee_type: row.nominee_type || "Client",
					nominee_name: row.nominee_name,
				},
				callback(res) {
					if (res.message && res.message.is_self) {
						frappe.model.set_value(cdt, cdn, "nominee_name", "");
						frappe.model.set_value(cdt, cdn, "relation", "");
						frappe.msgprint(
							__(
								"An investor cannot be their own nominee. Please select another person."
							)
						);
						return;
					}
					resolve_rel();
				},
			});
		} else {
			resolve_rel();
		}
	},
});
