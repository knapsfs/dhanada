import frappe


def _clear_assets_json_cache():
	frappe.cache.delete_value("assets_json", shared=True)
	frappe.db.commit()  # nosemgrep: frappe-manual-commit - persist migration cache invalidation


def after_install():
	ensure_master_data()


@frappe.whitelist()
def before_migrate():
	_clear_assets_json_cache()


@frappe.whitelist()
def after_migrate():
	_clear_assets_json_cache()
	ensure_master_data()


def before_tests():
	from frappe.utils.fixtures import sync_fixtures

	ensure_roles()
	ensure_client_classifications()
	ensure_email_accounts()
	sync_fixtures("dhanada")
	ensure_master_data()


def ensure_master_data():
	"""
	Main function to ensure all master data exists.
	Call all specific ensure_* functions from here.
	"""
	frappe.logger().info("Starting Dhanada bootstrap process...")
	ensure_roles()
	ensure_client_classifications()
	ensure_genders()
	ensure_email_accounts()
	ensure_lead_sources()
	ensure_crm_sources()
	ensure_sif_categories()
	ensure_sif_subcategories()
	ensure_knaps_crm_workspace()
	ensure_sif_desktop_icon()
	ensure_knaps_crm_desktop_icon()
	ensure_appointment_settings()
	ensure_address_template()
	frappe.logger().info("Finished Dhanada bootstrap process.")


def ensure_genders():
	"""Ensure the standard gender records used by Client link fields exist."""
	if not frappe.db.exists("DocType", "Gender"):
		return

	for gender in ("Male", "Female", "Other"):
		if not frappe.db.exists("Gender", gender):
			frappe.get_doc({"doctype": "Gender", "gender": gender}).insert(ignore_permissions=True)


def ensure_client_classifications():
	"""
	Ensure all Individual and Organization Tax Status (Client Classification) masters exist.
	"""
	if not frappe.db.exists("DocType", "Client Classification"):
		return

	tax_statuses = [
		("Resident Individual", "Individual"),
		("Resident Minor", "Individual"),
		("NRI (Repatriable)", "Individual"),
		("NRI (Non Repatriable)", "Individual"),
		("NRI - Minor (Repatriable)", "Individual"),
		("NRI - Minor (Non Repatriable)", "Individual"),
		("PIO", "Individual"),
		("Sole Proprietor", "Individual"),
		("Resident", "Individual"),
		("Minor", "Individual"),
		("Non Resident Indian (NRI)", "Individual"),
		("Partnership Firm", "Partnership Firm"),
		("Private Limited Company", "Company"),
		("Public Limited Company", "Company"),
		("AOP", "Association of Persons (AOP)"),
		("NPO", "Artificial Judicial Person"),
		("Bank & Institutions", "Company"),
		("HUF", "Hindu Undivided Family (HUF)"),
		("Hindu Undivided Family (HUF)", "Hindu Undivided Family (HUF)"),
		("BOI", "Body of Individuals (BOI)"),
		("NGO", "Artificial Judicial Person"),
		("Gratuity Fund", "Trust"),
		("LLP", "Limited Liability Partnership (LLP)"),
		("Government Body", "Government Agency"),
		("FOF", "Trust"),
		("Trust", "Trust"),
		("Body Corporate", "Company"),
		("FII/FPI", "Company"),
		("Pension & Retirement Fund", "Trust"),
		("Society", "Artificial Judicial Person"),
		("NPS Trust", "Trust"),
		("Others", "Artificial Judicial Person"),
	]

	for classification, client_type in tax_statuses:
		if not frappe.db.exists("Client Type", client_type):
			try:
				frappe.get_doc({"doctype": "Client Type", "type": client_type}).insert(
					ignore_permissions=True
				)
			except Exception as e:
				frappe.logger().error(f"Failed to create Client Type '{client_type}': {e!s}")

		if not frappe.db.exists("Client Classification", classification):
			try:
				frappe.get_doc(
					{
						"doctype": "Client Classification",
						"classification": classification,
						"type": client_type,
					}
				).insert(ignore_permissions=True)
			except Exception as e:
				frappe.logger().error(f"Failed to create Client Classification '{classification}': {e!s}")


def ensure_email_accounts():
	"""
	Ensure default outgoing Email Account ('Knaps Official') exists for tests and notifications.
	"""
	if not frappe.db.exists("DocType", "Email Account"):
		return

	if not frappe.db.exists("Email Account", "Knaps Official"):
		try:
			doc = frappe.get_doc(
				{
					"doctype": "Email Account",
					"email_account_name": "Knaps Official",
					"email_id": "advisor@knaps.in",
					"enable_outgoing": 1,
					"default_outgoing": 1,
					"enable_incoming": 1,
					"default_incoming": 1,
				}
			)
			doc.flags.ignore_permissions = True
			doc.flags.ignore_mandatory = True
			doc.insert()
			frappe.logger().info("Created default Email Account: Knaps Official")
		except Exception as e:
			frappe.logger().error(f"Failed to create Email Account 'Knaps Official': {e!s}")


def ensure_roles():
	"""
	Ensure canonical roles required by Dhanada workflows exist.
	"""
	canonical_roles = ["Permissions Manager"]
	if not frappe.db.exists("DocType", "Role"):
		return

	for role in canonical_roles:
		if not frappe.db.exists("Role", role):
			try:
				doc = frappe.get_doc(
					{
						"doctype": "Role",
						"role_name": role,
						"desk_access": 1,
					}
				)
				doc.insert(ignore_permissions=True)
				frappe.logger().info(f"Created Role: {role}")
			except Exception as e:
				frappe.logger().error(f"Failed to create Role '{role}': {e!s}")


def ensure_lead_sources():
	"""
	Ensure canonical Dhanada Lead Sources exist.
	"""
	canonical_sources = [
		"Website Chatbot",
		"Website Form",
		"Investor Risk Profiler",
		"Website",
		"WhatsApp",
		"Referral",
		"Manual",
		"Direct",
		"Campaign",
	]

	if not frappe.db.exists("DocType", "Lead Source"):
		return

	for source in canonical_sources:
		if not frappe.db.exists("Lead Source", {"source_name": source}):
			try:
				doc = frappe.get_doc(
					{
						"doctype": "Lead Source",
						"source_name": source,
						"is_active": 1,
						"details": f"Canonical acquisition source: {source}",
					}
				)
				doc.insert(ignore_permissions=True)
				frappe.logger().info(f"Created Lead Source: {source}")
			except Exception as e:
				frappe.logger().error(f"Failed to create Lead Source '{source}': {e!s}")


SUBCATEGORY_CATEGORY_MAP = {
	"Equity Long-Short Fund": "Equity",
	"Equity Ex-Top 100 Long-Short Fund": "Equity",
	"Sector Rotation Long-Short Fund": "Equity",
	"Debt Long-Short Fund": "Debt",
	"Sectoral Debt Long-Short Fund": "Debt",
	"Active Asset Allocator Long-Short Fund": "Hybrid",
	"Hybrid Long-Short Fund": "Hybrid",
}


def ensure_sif_categories():
	"""
	Ensure canonical Categories (Equity, Hybrid, Debt) exist.
	"""
	canonical_categories = ["Equity", "Hybrid", "Debt"]

	if not frappe.db.exists("DocType", "Category"):
		return

	for cat in canonical_categories:
		if not frappe.db.exists("Category", cat):
			try:
				doc = frappe.get_doc(
					{
						"doctype": "Category",
						"category_name": cat,
					}
				)
				doc.insert(ignore_permissions=True)
				frappe.logger().info(f"Created Category: {cat}")
			except Exception as e:
				frappe.logger().error(f"Failed to create Category '{cat}': {e!s}")


def ensure_sif_subcategories():
	"""
	Ensure all 7 canonical SIF Investment Strategy Subcategories exist with their Category assigned.
	"""
	ensure_sif_categories()

	if not frappe.db.exists("DocType", "SIF Investment Strategy Subcategory"):
		return

	for sub, cat in SUBCATEGORY_CATEGORY_MAP.items():
		if not frappe.db.exists("SIF Investment Strategy Subcategory", sub):
			try:
				doc = frappe.get_doc(
					{
						"doctype": "SIF Investment Strategy Subcategory",
						"subcategory_name": sub,
						"category": cat,
					}
				)
				doc.insert(ignore_permissions=True)
				frappe.logger().info(f"Created SIF Subcategory: {sub} ({cat})")
			except Exception as e:
				frappe.logger().error(f"Failed to create SIF Subcategory '{sub}': {e!s}")
		else:
			# If category is missing or different on existing record, update it
			curr_cat = frappe.db.get_value("SIF Investment Strategy Subcategory", sub, "category")
			if curr_cat != cat:
				try:
					frappe.db.set_value(
						"SIF Investment Strategy Subcategory",
						sub,
						"category",
						cat,
						update_modified=False,
					)
				except Exception as e:
					frappe.logger().error(f"Failed to update Category for '{sub}': {e!s}")


def ensure_crm_sources():
	"""
	Ensure required CRM Lead Sources exist.
	"""
	required_sources = ["Website Chatbot", "Website Form", "Website", "WhatsApp", "Referral", "Manual"]

	if not frappe.db.exists("DocType", "CRM Lead Source"):
		return

	for source in required_sources:
		if not frappe.db.exists("CRM Lead Source", {"source_name": source}):
			try:
				# Create the CRM Lead Source
				doc = frappe.get_doc({"doctype": "CRM Lead Source", "source_name": source, "details": ""})
				# Attempt to insert, ignore if it already exists (to be extra safe)
				doc.insert(ignore_permissions=True)
				frappe.logger().info(f"Created CRM Lead Source: {source}")
			except Exception as e:
				frappe.logger().error(f"Failed to create CRM Lead Source '{source}': {e!s}")
		else:
			frappe.logger().info(f"Skipped existing CRM Lead Source: {source}")


def ensure_knaps_crm_workspace():
	"""
	Ensure KNAPS CRM Number Cards, Workspace, and Workspace Sidebar exist and are synced.
	"""
	import glob
	import json
	import os

	# 1. Sync Number Cards
	card_pattern = frappe.get_app_path("dhanada", "dhanada", "number_card", "*", "*.json")
	for cf in sorted(glob.glob(card_pattern)):
		try:
			with open(cf) as f:  # nosemgrep: frappe-security-file-traversal - trusted internal file
				data = json.load(f)
			name = data.get("name")
			if not name:
				continue
			if frappe.db.exists("Number Card", name):
				doc = frappe.get_doc("Number Card", name)
				doc.update(data)
				doc.save(ignore_permissions=True)
			else:
				doc = frappe.get_doc(data)
				doc.insert(ignore_permissions=True)
		except Exception as e:
			frappe.logger().error(f"Failed to sync Number Card from {cf}: {e!s}")

	# 2. Sync Workspace
	ws_path = frappe.get_app_path("dhanada", "dhanada", "workspace", "knaps_crm", "knaps_crm.json")
	if os.path.exists(ws_path):
		try:
			with open(ws_path) as f:  # nosemgrep: frappe-security-file-traversal - trusted internal file
				ws_data = json.load(f)
			ws_name = ws_data.get("name", "KNAPS CRM")
			if frappe.db.exists("Workspace", ws_name):
				ws = frappe.get_doc("Workspace", ws_name)
				ws.update(ws_data)
				ws.save(ignore_permissions=True)
			else:
				ws = frappe.get_doc(ws_data)
				ws.insert(ignore_permissions=True)
		except Exception as e:
			frappe.logger().error(f"Failed to sync Workspace KNAPS CRM: {e!s}")

	# 3. Sync Workspace Sidebar
	sb_path = frappe.get_app_path("dhanada", "workspace_sidebar", "knaps_crm.json")
	if os.path.exists(sb_path):
		try:
			with open(sb_path) as f:  # nosemgrep: frappe-security-file-traversal - trusted internal file
				sb_data = json.load(f)
			sb_name = sb_data.get("name", "KNAPS CRM")
			if frappe.db.exists("Workspace Sidebar", sb_name):
				sb = frappe.get_doc("Workspace Sidebar", sb_name)
				sb.update(sb_data)
				sb.save(ignore_permissions=True)
			else:
				sb = frappe.get_doc(sb_data)
				sb.insert(ignore_permissions=True)
		except Exception as e:
			frappe.logger().error(f"Failed to sync Workspace Sidebar KNAPS CRM: {e!s}")


def ensure_knaps_crm_desktop_icon():
	"""
	Ensure KNAPS CRM standard Desktop Icon exists and is synced.
	"""
	import json
	import os

	icon_path = frappe.get_app_path("dhanada", "desktop_icon", "knaps_crm.json")
	icon_data = {
		"app": "dhanada",
		"bg_color": "gray",
		"doctype": "Desktop Icon",
		"hidden": 0,
		"icon_type": "App",
		"idx": 5,
		"label": "KNAPS CRM",
		"link": "/knaps-crm",
		"link_type": "External",
		"logo_url": "/assets/dhanada/images/CRM.jpg",
		"name": "KNAPS CRM",
		"standard": 1,
		"roles": [],
	}

	if os.path.exists(icon_path):
		try:
			with open(icon_path) as f:  # nosemgrep: frappe-security-file-traversal - trusted internal file
				loaded_data = json.load(f)
				loaded_data.pop("modified", None)
				loaded_data.pop("creation", None)
				icon_data.update(loaded_data)
		except Exception as e:
			frappe.logger().error(f"Failed to read Desktop Icon file {icon_path}: {e!s}")

	icon_name = icon_data.get("name", "KNAPS CRM")
	if frappe.db.exists("Desktop Icon", icon_name):
		try:
			icon_doc = frappe.get_doc("Desktop Icon", icon_name)
			icon_doc.update(icon_data)
			icon_doc.save(ignore_permissions=True)
			frappe.logger().info("Updated Desktop Icon: KNAPS CRM")
		except Exception as e:
			frappe.logger().error(f"Failed to update Desktop Icon KNAPS CRM: {e!s}")
	else:
		try:
			icon_doc = frappe.get_doc(icon_data)
			icon_doc.insert(ignore_permissions=True)
			frappe.logger().info("Created Desktop Icon: KNAPS CRM")
		except Exception as e:
			frappe.logger().error(f"Failed to create Desktop Icon KNAPS CRM: {e!s}")

	frappe.cache.delete_key("desktop_icons")
	frappe.cache.delete_key("bootinfo")


def ensure_sif_desktop_icon():
	"""
	Ensure SIF standard Desktop Icon exists and is synced.
	"""
	import json
	import os

	icon_path = frappe.get_app_path("dhanada", "desktop_icon", "sif.json")
	icon_data = {
		"app": "dhanada",
		"bg_color": "gray",
		"doctype": "Desktop Icon",
		"hidden": 0,
		"icon_type": "App",
		"idx": 1,
		"label": "SIF",
		"link": "/desk/sif",
		"link_type": "External",
		"logo_url": "/assets/dhanada/images/SIF-Assets-Favicon.png",
		"name": "SIF",
		"standard": 1,
		"roles": [],
	}

	if os.path.exists(icon_path):
		try:
			with open(icon_path) as f:  # nosemgrep: frappe-security-file-traversal - trusted internal file
				loaded_data = json.load(f)
				loaded_data.pop("modified", None)
				loaded_data.pop("creation", None)
				icon_data.update(loaded_data)
		except Exception as e:
			frappe.logger().error(f"Failed to read Desktop Icon file {icon_path}: {e!s}")

	icon_name = icon_data.get("name", "SIF")
	if frappe.db.exists("Desktop Icon", icon_name):
		try:
			icon_doc = frappe.get_doc("Desktop Icon", icon_name)
			icon_doc.update(icon_data)
			icon_doc.save(ignore_permissions=True)
			frappe.logger().info("Updated Desktop Icon: SIF")
		except Exception as e:
			frappe.logger().error(f"Failed to update Desktop Icon SIF: {e!s}")
	else:
		try:
			icon_doc = frappe.get_doc(icon_data)
			icon_doc.insert(ignore_permissions=True)
			frappe.logger().info("Created Desktop Icon: SIF")
		except Exception as e:
			frappe.logger().error(f"Failed to create Desktop Icon SIF: {e!s}")

	frappe.cache.delete_key("desktop_icons")
	frappe.cache.delete_key("bootinfo")


def boot_knaps_crm(bootinfo):
	"""
	Extend bootinfo so KNAPS CRM is visible on the Frappe Desk home screen and app switcher.
	"""
	# 1. Update app_data
	if hasattr(bootinfo, "app_data") and isinstance(bootinfo.app_data, list):
		# Remove KNAPS CRM from dhanada's workspaces list so sidebar resolves properly
		for a in bootinfo.app_data:
			if a.get("app_name") == "dhanada":
				workspaces = a.get("workspaces") or []
				if "KNAPS CRM" in workspaces:
					workspaces.remove("KNAPS CRM")

		# Check if KNAPS CRM is already in app_data
		if not any(
			a.get("app_name") == "knaps_crm" or a.get("app_title") == "KNAPS CRM" for a in bootinfo.app_data
		):
			bootinfo.app_data.append(
				{
					"app_name": "knaps_crm",
					"app_title": "KNAPS CRM",
					"app_route": "/knaps-crm",
					"app_logo_url": "/assets/dhanada/images/CRM.jpg",
					"on_apps_screen": True,
					"sequence_id": 200,
					"modules": ["Knaps CRM"],
					"workspaces": ["KNAPS CRM"],
				}
			)

	# 2. Update desktop_icons
	if hasattr(bootinfo, "desktop_icons") and isinstance(bootinfo.desktop_icons, list):
		existing = next((d for d in bootinfo.desktop_icons if d.get("label") == "KNAPS CRM"), None)
		if existing:
			existing["logo_url"] = "/assets/dhanada/images/CRM.jpg"
			existing["link"] = "/knaps-crm"
			existing["hidden"] = 0
		else:
			bootinfo.desktop_icons.append(
				{
					"label": "KNAPS CRM",
					"bg_color": "gray",
					"link": "/knaps-crm",
					"link_type": "External",
					"app": "dhanada",
					"icon_type": "App",
					"parent_icon": None,
					"icon": None,
					"link_to": None,
					"idx": len(bootinfo.desktop_icons),
					"standard": 1,
					"logo_url": "/assets/dhanada/images/CRM.jpg",
					"hidden": 0,
					"name": "KNAPS CRM",
					"restrict_removal": 0,
					"icon_image": None,
				}
			)

		existing_sif = next((d for d in bootinfo.desktop_icons if d.get("label") == "SIF"), None)
		if existing_sif:
			existing_sif["logo_url"] = "/assets/dhanada/images/SIF-Assets-Favicon.png"
			existing_sif["link"] = "/desk/sif"
			existing_sif["hidden"] = 0
		else:
			bootinfo.desktop_icons.append(
				{
					"label": "SIF",
					"bg_color": "gray",
					"link": "/desk/sif",
					"link_type": "External",
					"app": "dhanada",
					"icon_type": "App",
					"parent_icon": None,
					"icon": None,
					"link_to": None,
					"idx": 1,
					"standard": 1,
					"logo_url": "/assets/dhanada/images/SIF-Assets-Favicon.png",
					"hidden": 0,
					"name": "SIF",
					"restrict_removal": 0,
					"icon_image": None,
				}
			)


def ensure_appointment_settings():
	"""
	Ensures default Appointment Settings exist.
	"""
	if not frappe.db.exists("DocType", "Appointment Settings"):
		return

	try:
		doc = frappe.get_single("Appointment Settings")
		if not doc.working_days:
			doc.working_days = "Monday\nTuesday\nWednesday\nThursday\nFriday\nSaturday"
		elif doc.working_days.strip() == "Monday\nTuesday\nWednesday\nThursday\nFriday":
			doc.working_days = "Monday\nTuesday\nWednesday\nThursday\nFriday\nSaturday"
		if not doc.meeting_duration:
			doc.meeting_duration = 30
		if not doc.slot_interval:
			doc.slot_interval = 30
		if not doc.start_time:
			doc.start_time = "10:00:00"
		if not doc.end_time:
			doc.end_time = "17:00:00"
		if not doc.break_start:
			doc.break_start = "13:00:00"
		if not doc.break_end:
			doc.break_end = "14:00:00"
		if not doc.min_advance_hours:
			doc.min_advance_hours = 2
		if not doc.max_advance_days:
			doc.max_advance_days = 30
		if not doc.timezone:
			doc.timezone = "Asia/Kolkata"
		doc.flags.ignore_permissions = True
		doc.save()
		frappe.logger().info("Configured default Appointment Settings.")
	except Exception as e:
		frappe.logger().error(f"Failed to ensure Appointment Settings: {e!s}")


def ensure_address_template():
	"""
	Ensures a default Address Template exists so Client and Contact addresses render without Desk errors.
	"""
	if not frappe.db.exists("DocType", "Address Template"):
		return
	if frappe.db.exists("Address Template", {"is_default": 1}):
		return

	default_country = (
		"India" if frappe.db.exists("Country", "India") else frappe.db.get_value("Country", {}, "name")
	)
	if not default_country:
		return

	try:
		if frappe.db.exists("Address Template", default_country):
			frappe.db.set_value("Address Template", default_country, "is_default", 1)
			return

		from frappe.contacts.doctype.address_template.address_template import (
			get_default_address_template,
		)

		doc = frappe.get_doc(
			{
				"doctype": "Address Template",
				"country": default_country,
				"is_default": 1,
				"template": get_default_address_template(),
			}
		)
		doc.flags.ignore_permissions = True
		doc.insert()
		frappe.logger().info(f"Created default Address Template for {default_country}.")
	except Exception as e:
		frappe.logger().error(f"Failed to ensure Address Template: {e!s}")
