import frappe


def notify_role(role, message):
	users = frappe.get_all("Has Role", filters={"role": role, "parenttype": "User"}, pluck="parent")
	enabled_users = frappe.get_all("User", filters={"name": ["in", users], "enabled": 1}, pluck="name")
	for user in enabled_users:
		frappe.get_doc(
			{
				"doctype": "Notification Log",
				"for_user": user,
				"type": "Alert",
				"subject": "RD Account Mismatch with Post Office Investment",
				"email_content": message,
			}
		).insert(ignore_permissions=True)
		frappe.publish_realtime(
			"show_alert", {"message": message, "indicator": "orange"}, user=user, after_commit=True
		)


def update_po_investment_in_rd_account():
	rd_accounts = frappe.get_all("RD Account", filters={"po_investment": ["is", "not set"]}, pluck="name")
	for rd_name in rd_accounts:
		rd_doc = frappe.get_doc("RD Account", rd_name)
		po_inv = frappe.db.get_value(
			"Post Office Investment",
			{"account_number": rd_doc.rd_account_number, "scheme_code": "RD"},
			"name",
		)
		if po_inv:
			try:
				rd_doc.po_investment = po_inv
				rd_doc.save(ignore_permissions=True)
			except frappe.ValidationError as e:
				frappe.clear_last_message()
				notify_role("Investment Manager", f"RD Account {rd_name}: {e}")
