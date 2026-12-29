# Copyright (c) 2026, KNAPS Private Limited and contributors
# For license information, please see license.txt

import frappe


def execute():
	if not frappe.db.exists("Module Def", "Knaps CRM"):
		frappe.get_doc(
			{
				"doctype": "Module Def",
				"module_name": "Knaps CRM",
				"app_name": "dhanada",
			}
		).insert(ignore_permissions=True)

	frappe.cache.delete_value("app_modules")
	frappe.setup_module_map()
