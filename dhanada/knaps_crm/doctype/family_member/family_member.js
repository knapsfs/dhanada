frappe.ui.form.on("Family Member", {
	refresh(frm) {
		const status = frm.doc.status || "Not a Client";
		if (status === "Active") {
			frm.page.set_indicator(__("Active"), "green");
			return;
		}
		if (frm.doc.client) {
			frm.page.set_indicator(__(status), status === "Deceased" ? "red" : "grey");
			return;
		}
		frm.page.set_indicator(__("Not a Client"), "orange");
		if (!frm.is_new()) {
			frm.add_custom_button(__("Convert to Client"), () => {
				frappe.new_doc("Client", {
					client_name: frm.doc.member_name || "",
					dob: frm.doc.dob || "",
					pan: frm.doc.pan || "",
					primary_mobile: frm.doc.mobile_no || "",
					primary_email: frm.doc.email || "",
				});
			}).addClass("btn-primary");
		}
	},
});
