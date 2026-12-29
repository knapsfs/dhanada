frappe.listview_settings["Nominee"] = {
	add_fields: ["status", "client", "nominee_name", "dob", "pan", "mobile_no", "email"],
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
			return __("Open New Client form for {0}", [doc.nominee_name]);
		},
		action(doc) {
			frappe.db.get_doc("Nominee", doc.name).then((nom) => {
				frappe.new_doc("Client", {
					client_name: nom.nominee_name || "",
					dob: nom.dob || "",
					pan: nom.pan || "",
					primary_mobile: nom.mobile_no || "",
					primary_email: nom.email || "",
				});
			});
		},
	},
};
