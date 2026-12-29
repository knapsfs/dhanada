import frappe


def get_context(context):
	csrf_token = ""
	try:
		csrf_token = frappe.sessions.get_csrf_token() or ""
	except Exception:
		pass

	context.no_cache = 1
	context.boot = {
		"csrf_token": csrf_token,
		"site_name": getattr(frappe.local, "site", ""),
	}
	return context
