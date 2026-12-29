frappe.listview_settings["Family Member"] = {
	add_fields: ["status", "client", "member_name", "dob", "pan", "mobile_no", "email"],
	get_indicator(doc) {
		if (doc.status === "Active") {
			return [__("Active"), "green", "status,=,Active"];
		}
		if (doc.client) {
			return [
				__(doc.status || "Inactive"),
				doc.status === "Deceased" ? "red" : "grey",
				`status,=,${doc.status}`,
			];
		}
		return [__("Not a Client"), "orange", "status,=,Not a Client"];
	},
	button: {
		show(doc) {
			return doc.status === "Not a Client" && !doc.client;
		},
		get_label() {
			return __("Convert to Client");
		},
		get_description(doc) {
			return __("Open New Client form for {0}", [doc.member_name]);
		},
		action(doc) {
			frappe.db.get_doc("Family Member", doc.name).then((fm) => {
				frappe.new_doc("Client", {
					client_name: fm.member_name || "",
					dob: fm.dob || "",
					pan: fm.pan || "",
					primary_mobile: fm.mobile_no || "",
					primary_email: fm.email || "",
				});
			});
		},
	},
};
