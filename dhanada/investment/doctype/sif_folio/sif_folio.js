frappe.ui.form.on("SIF Folio", {
	refresh(frm) {
		const show_holders = Boolean(frm.doc.holding_type && frm.doc.holding_type !== "Single");
		frm.toggle_display("holders_tab", show_holders);
		frm.toggle_display("holders", show_holders);
	},
	holding_type(frm) {
		const show_holders = Boolean(frm.doc.holding_type && frm.doc.holding_type !== "Single");
		frm.toggle_display("holders_tab", show_holders);
		frm.toggle_display("holders", show_holders);
		if (!show_holders && (frm.doc.holders || []).length) {
			frm.clear_table("holders");
			frm.refresh_field("holders");
		}
	},
});
