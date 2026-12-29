# Copyright (c) 2026, KNAPS Private Limited and contributors
# For license information, please see license.txt

import frappe


def execute():
	_migrate_client_fields()
	_migrate_family_fields()
	_migrate_family_member_fields()


def _migrate_client_fields():
	if not frappe.db.table_exists("Client"):
		return

	cols = set(frappe.db.get_table_columns("Client"))

	if "email" in cols and "primary_email" in cols:
		frappe.db.sql(
			"""
			UPDATE `tabClient`
			SET `primary_email` = `email`
			WHERE COALESCE(`primary_email`, '') = ''
			  AND COALESCE(`email`, '') != ''
			"""
		)

	if "mobile_no" in cols and "primary_mobile" in cols:
		frappe.db.sql(
			"""
			UPDATE `tabClient`
			SET `primary_mobile` = `mobile_no`
			WHERE COALESCE(`primary_mobile`, '') = ''
			  AND COALESCE(`mobile_no`, '') != ''
			"""
		)

	if "primary_mobile" in cols and "whatsapp_number" in cols:
		frappe.db.sql(
			"""
			UPDATE `tabClient`
			SET `whatsapp_number` = `primary_mobile`,
				`is_whatsapp_no` = 1
			WHERE COALESCE(`whatsapp_number`, '') = ''
			  AND COALESCE(`primary_mobile`, '') != ''
			"""
		)

	if "client_type" in cols and "type" in cols:
		frappe.db.sql(
			"""
			UPDATE `tabClient`
			SET `type` = `client_type`
			WHERE COALESCE(`type`, '') = ''
			  AND COALESCE(`client_type`, '') != ''
			"""
		)

	if "classification" in cols and "type" in cols:
		frappe.db.sql(
			"""
			UPDATE `tabClient`
			SET `classification` = CASE
				WHEN COALESCE(`type`, 'Individual') = 'Individual' THEN 'Resident'
				ELSE `type`
			END
			WHERE COALESCE(`classification`, '') = ''
			"""
		)

	if "client_status" in cols and "status" in cols:
		frappe.db.sql(
			"""
			UPDATE `tabClient`
			SET `status` = CASE
				WHEN `client_status` = 'Closed' THEN 'Inactive'
				WHEN `client_status` = 'Prospect' THEN 'Active'
				ELSE `client_status`
			END
			WHERE COALESCE(`status`, '') = ''
			  AND COALESCE(`client_status`, '') != ''
			"""
		)

	# Populate Contact Email child table for existing clients with primary_email
	if "primary_email" in cols:
		clients = frappe.db.sql(
			"""
			SELECT name, primary_email
			FROM `tabClient`
			WHERE COALESCE(primary_email, '') != ''
			""",
			as_dict=True,
		)
		for c in clients:
			has_row = frappe.db.exists(
				"Contact Email",
				{"parent": c.name, "parenttype": "Client", "parentfield": "email_addresses"},
			)
			if not has_row:
				frappe.get_doc(
					{
						"doctype": "Contact Email",
						"parent": c.name,
						"parenttype": "Client",
						"parentfield": "email_addresses",
						"email_id": c.primary_email.strip().lower(),
						"is_primary": 1,
					}
				).insert(ignore_permissions=True)


def _migrate_family_fields():
	if not frappe.db.table_exists("Family"):
		return

	cols = set(frappe.db.get_table_columns("Family"))
	if "primary_contact" in cols and "family_head" in cols:
		frappe.db.sql(
			"""
			UPDATE `tabFamily`
			SET `family_head` = `primary_contact`
			WHERE COALESCE(`family_head`, '') = ''
			  AND COALESCE(`primary_contact`, '') != ''
			"""
		)


def _migrate_family_member_fields():
	if not frappe.db.table_exists("Family Member"):
		return

	cols = set(frappe.db.get_table_columns("Family Member"))
	if "client" in cols and "member_contact" in cols:
		frappe.db.sql(
			"""
			UPDATE `tabFamily Member`
			SET `member_contact` = `client`
			WHERE COALESCE(`member_contact`, '') = ''
			  AND COALESCE(`client`, '') != ''
			"""
		)
	if "role" in cols and "relation" in cols:
		frappe.db.sql(
			"""
			UPDATE `tabFamily Member` fm
			INNER JOIN `tabRelation` r ON r.name = fm.role
			SET fm.`relation` = fm.`role`
			WHERE COALESCE(fm.`relation`, '') = ''
			  AND COALESCE(fm.`role`, '') != ''
			"""
		)
