# Copyright (c) 2026, KNAPS Private Limited and contributors
# For license information, please see license.txt

import json
import re

import frappe
from frappe import _
from frappe.utils import cint, get_datetime, getdate, now_datetime, nowdate

import dhanada.lifecycle.api as lifecycle_api


def _check_crm_permission():
	if frappe.session.user == "Guest":
		frappe.throw(_("Authentication required to access KNAPS CRM."), frappe.PermissionError)


@frappe.whitelist()
def get_crm_bootstrap():
	"""Returns the user session context, metrics, and filter options."""
	_check_crm_permission()
	user = frappe.get_doc("User", frappe.session.user)

	metrics = {}
	try:
		metrics = lifecycle_api.get_crm_dashboard_metrics()
	except Exception as e:
		frappe.logger().error(f"Error fetching CRM metrics: {e}")
		metrics = {
			"total_leads": 0,
			"new_leads": 0,
			"interested_leads": 0,
			"converted_leads": 0,
			"total_clients": 0,
			"open_tasks": 0,
			"upcoming_renewals": 0,
		}

	# Canonical Sources
	sources = frappe.get_all("Lead Source", fields=["source_name"], order_by="source_name asc")
	source_list = (
		[s.source_name for s in sources]
		if sources
		else ["Website Form", "Website Chatbot", "WhatsApp", "Referral", "Manual"]
	)

	from dhanada.appointment_api import get_ist_date

	return {
		"user": {
			"name": user.name,
			"full_name": user.full_name or user.first_name or user.name,
			"email": user.email,
			"user_image": user.user_image or "",
			"roles": frappe.get_roles(frappe.session.user),
		},
		"metrics": metrics,
		"sources": source_list,
		"today_date": str(get_ist_date()),
		"timezone": "Asia/Kolkata",
		"products": [
			"Long-term wealth creation",
			"Short-term goal (3-5 years)",
			"Regular income",
			"Marriage/ education/ buying house",
			"Retirement planning",
			"Other",
			"Mutual Funds (Lumpsum / SIP)",
			"Specialized Investment Fund (SIF)",
			"NPS (National Pension System)",
			"General Financial Services",
		],
	}


@frappe.whitelist()
def get_leads(
	status: str | None = None, search: str | None = None, product: str | None = None, limit: int = 100
):
	"""Returns leads list with computed interaction counts."""
	_check_crm_permission()
	filters = {}
	if status and status != "All":
		filters["status"] = status
	if product and product != "All":
		filters["product_interest"] = product

	or_filters = []
	if search and search.strip():
		s = f"%{search.strip()}%"
		or_filters = [
			["Lead", "lead_name", "like", s],
			["Lead", "email", "like", s],
			["Lead", "mobile_no", "like", s],
			["Lead", "name", "like", s],
			["Lead", "city", "like", s],
		]

	leads = frappe.get_all(
		"Lead",
		filters=filters,
		or_filters=or_filters if or_filters else None,
		fields=[
			"name",
			"lead_name",
			"status",
			"email",
			"mobile_no",
			"source",
			"product_interest",
			"notes",
			"city",
			"investment_amount_range",
			"investment_horizon",
			"risk_profile",
			"risk_score",
			"welcome_email_status",
			"onboarding_status",
			"risk_profiler_status",
			"converted_client",
			"client",
			"creation",
			"modified",
			"last_contacted_on",
			"last_contacted_by",
			"latest_remark",
		],
		order_by="modified desc",
		limit_page_length=int(limit),
	)

	# Fetch interaction count for each lead
	lead_names = [l.name for l in leads]
	interaction_counts = {}
	if lead_names:
		counts = frappe.db.sql(
			"""
			SELECT related_lead, count(name) as cnt
			FROM `tabCRM Interaction`
			WHERE related_lead IN %(leads)s
			GROUP BY related_lead
		""",
			{"leads": lead_names},
			as_dict=True,
		)
		for c in counts:
			interaction_counts[c.related_lead] = c.cnt

	now = now_datetime()
	for l in leads:
		l["client"] = l.get("client") or l.get("converted_client") or ""
		l["interaction_count"] = interaction_counts.get(l.name, 0)
		if l.get("last_contacted_on"):
			contact_dt = get_datetime(l["last_contacted_on"])
			days = (now - contact_dt).days
			l["days_since_contact"] = days
			l["is_contact_overdue"] = days >= 45
		else:
			l["days_since_contact"] = None
			l["is_contact_overdue"] = False

	return leads


@frappe.whitelist()
def get_lead_details(lead_name: str):
	"""Returns full lead details including interactions, tasks, and submission status."""
	_check_crm_permission()
	if not frappe.db.exists("Lead", lead_name):
		frappe.throw(_("Lead {0} not found").format(lead_name))

	lead = frappe.get_doc("Lead", lead_name).as_dict()
	effective_client = lead.get("client") or lead.get("converted_client") or ""
	lead["client"] = effective_client
	if effective_client:
		lead["client_name"] = (
			frappe.db.get_value("Client", effective_client, "client_name") or effective_client
		)
	else:
		lead["client_name"] = ""

	now = now_datetime()
	if lead.get("last_contacted_on"):
		contact_dt = get_datetime(lead["last_contacted_on"])
		days = (now - contact_dt).days
		lead["days_since_contact"] = days
		lead["is_contact_overdue"] = days >= 45
	else:
		lead["days_since_contact"] = None
		lead["is_contact_overdue"] = False

	interactions = frappe.get_all(
		"CRM Interaction",
		filters={"related_lead": lead_name},
		fields=[
			"name",
			"interaction_type",
			"direction",
			"interaction_date",
			"logged_by",
			"summary",
			"details",
			"outcome",
			"next_step",
		],
		order_by="interaction_date desc",
	)

	tasks = frappe.get_all(
		"Task",
		filters={"related_lead": lead_name},
		fields=[
			"name",
			"title",
			"activity_type",
			"priority",
			"status",
			"due_date",
			"due_time",
			"assigned_to",
			"description",
			"outcome",
		],
		order_by="due_date asc",
	)

	conversations_res = get_crm_conversations("Lead", lead_name, page=1, page_length=20)

	import dhanada.whatsapp_api as whatsapp_api

	wa_res = whatsapp_api.get_crm_whatsapp_conversations("Lead", lead_name, page=1, page_length=30)

	return {
		"lead": lead,
		"interactions": interactions,
		"tasks": tasks,
		"conversations": conversations_res["conversations"],
		"conversations_total": conversations_res["total_count"],
		"conversations_has_more": conversations_res["has_more"],
		"whatsapp_messages": wa_res["messages"],
		"whatsapp_total": wa_res["total_count"],
		"whatsapp_is_session_active": wa_res["is_session_active"],
		"whatsapp_templates": wa_res["templates"],
	}


@frappe.whitelist(methods=["POST"])
def create_crm_lead(
	lead_name: str,
	mobile_no: str,
	email: str | None = None,
	product_interest: str | None = None,
	source: str = "Manual",
	notes: str | None = None,
):
	"""Creates a new Lead in the system."""
	_check_crm_permission()
	if not lead_name or not mobile_no:
		frappe.throw(_("Lead Name and Mobile Number are required."))

	doc = frappe.get_doc(
		{
			"doctype": "Lead",
			"lead_name": str(lead_name).strip(),
			"mobile_no": str(mobile_no).strip(),
			"email": str(email).strip() if email else "",
			"product_interest": str(product_interest).strip()
			if product_interest
			else "General Financial Services",
			"source": str(source).strip() if source else "Manual",
			"notes": str(notes).strip() if notes else "",
			"status": "New",
			"assigned_to": frappe.session.user,
		}
	)
	doc.insert(ignore_permissions=True)
	return doc.as_dict()


@frappe.whitelist(methods=["POST"])
def update_crm_lead_status(lead_name: str, status: str, reason: str | None = None):
	"""Updates lead status and triggers appropriate lifecycle hooks."""
	_check_crm_permission()
	if not frappe.db.exists("Lead", lead_name):
		frappe.throw(_("Lead not found"))

	doc = frappe.get_doc("Lead", lead_name)
	doc.status = status
	if reason:
		doc.lost_reason = reason
	doc.save(ignore_permissions=True)

	# Log interaction noting the status update
	frappe.get_doc(
		{
			"doctype": "CRM Interaction",
			"related_lead": lead_name,
			"interaction_type": "Note",
			"direction": "Outbound",
			"interaction_date": now_datetime(),
			"logged_by": frappe.session.user,
			"summary": f"Lead status updated to {status}",
			"details": f"Status updated via KNAPS CRM by {frappe.session.user}. Reason: {reason or 'None'}",
		}
	).insert(ignore_permissions=True)

	return doc.as_dict()


@frappe.whitelist(methods=["POST"])
def quick_log_interaction(
	related_lead: str | None = None,
	related_client: str | None = None,
	interaction_type: str = "Phone Call",
	direction: str = "Outbound",
	summary: str = "",
	details: str | None = "",
	outcome: str | None = "",
	next_step: str | None = None,
):
	"""Logs a CRM Interaction and updates the last contacted date."""
	_check_crm_permission()
	if not summary:
		frappe.throw(_("Summary is required to log an interaction."))

	doc = frappe.get_doc(
		{
			"doctype": "CRM Interaction",
			"related_lead": related_lead or None,
			"related_client": related_client or None,
			"interaction_type": interaction_type,
			"direction": direction,
			"interaction_date": now_datetime(),
			"logged_by": frappe.session.user,
			"summary": summary,
			"details": details or "",
			"outcome": outcome or "",
			"next_step": next_step or "",
		}
	)
	doc.insert(ignore_permissions=True)

	server_time = doc.interaction_date or now_datetime()
	if related_lead and frappe.db.exists("Lead", related_lead):
		frappe.db.set_value(
			"Lead",
			related_lead,
			{
				"last_contacted_on": server_time,
				"last_contacted_by": frappe.session.user,
				"latest_remark": summary.strip(),
			},
		)

	if related_client and frappe.db.exists("Client", related_client):
		frappe.db.set_value(
			"Client",
			related_client,
			{
				"last_contacted_on": server_time,
				"last_contacted_by": frappe.session.user,
				"latest_remark": summary.strip(),
			},
		)

	return doc.as_dict()


def _mask_pan(pan: str | None) -> str:
	if not pan:
		return ""
	pan_clean = str(pan).strip().upper()
	if len(pan_clean) == 10:
		return f"{pan_clean[:5]}****{pan_clean[-1]}"
	return pan_clean


@frappe.whitelist()
def get_client_linked_leads(client_name: str):
	"""
	Returns all Leads associated with a given Client.
	Aggregates Leads mapped via Lead.client, Lead.converted_client, or Client.lead.
	"""
	_check_crm_permission()
	if not client_name or not frappe.db.exists("Client", client_name):
		frappe.throw(_("Client '{0}' not found.").format(client_name), frappe.DoesNotExistError)

	if not frappe.has_permission("Client", "read", doc=client_name):
		frappe.throw(_("Permission denied to read Client '{0}'.").format(client_name), frappe.PermissionError)

	origin_lead = frappe.db.get_value("Client", client_name, "lead")

	leads = frappe.db.sql(
		"""
		SELECT
			name,
			lead_name,
			status,
			product_interest,
			source,
			mobile_no,
			email,
			creation,
			modified,
			last_contacted_on,
			last_contacted_by,
			client,
			converted_client
		FROM `tabLead`
		WHERE client = %s
		   OR converted_client = %s
		   OR name = %s
		ORDER BY creation DESC
		""",
		(client_name, client_name, origin_lead or ""),
		as_dict=True,
	)

	seen = set()
	unique_leads = []
	for l in leads:
		if l.name not in seen:
			seen.add(l.name)
			l["client"] = l.get("client") or l.get("converted_client") or client_name
			unique_leads.append(l)

	return unique_leads


@frappe.whitelist()
def search_clients_for_mapping(lead_id: str, query: str | None = None):
	"""
	Search existing Clients to map a Lead to.
	Returns:
	- 'suggested': Clients matching the Lead's phone, email, or name with match reasons.
	- 'results': Search results matching 'query' across name, mobile, email, PAN, and ID.
	Never maps automatically; returns candidate details with masked PAN.
	"""
	_check_crm_permission()
	if not lead_id or not frappe.db.exists("Lead", lead_id):
		frappe.throw(_("Lead '{0}' not found.").format(lead_id), frappe.DoesNotExistError)

	if not frappe.has_permission("Lead", "write", doc=lead_id):
		frappe.throw(_("Permission denied to map Lead '{0}'.").format(lead_id), frappe.PermissionError)

	if not frappe.has_permission("Client", "read"):
		frappe.throw(_("Permission denied to search Clients."), frappe.PermissionError)

	lead = frappe.get_doc("Lead", lead_id)
	lead_mobile = (lead.mobile_no or "").strip()
	lead_alt_mobile = (lead.alternate_mobile_no or "").strip()
	lead_email = (lead.email or "").strip().lower()
	lead_name = (lead.lead_name or "").strip()

	current_linked_client = lead.client or lead.converted_client or ""

	def format_client(row, match_reason=None):
		linked_leads_count = frappe.db.sql(
			"""
			SELECT COUNT(DISTINCT name)
			FROM `tabLead`
			WHERE (client = %s OR converted_client = %s OR name = %s)
			  AND name != %s
			""",
			(row.name, row.name, row.get("lead") or "", lead_id),
		)[0][0]

		return {
			"name": row.name,
			"client_name": row.client_name,
			"client_type": row.type or "Individual",
			"client_status": row.status or "Active",
			"kyc_status": row.kyc_status or "Pending",
			"email": row.primary_email or "",
			"mobile_no": row.primary_mobile or "",
			"pan": _mask_pan(row.pan),
			"risk_profile": row.risk_profile or "Not Assessed",
			"match_reason": match_reason or "",
			"linked_leads_count": linked_leads_count,
			"is_current": (current_linked_client == row.name),
		}

	suggested = []
	suggested_ids = set()

	# 1. Match by phone digits (last 10 digits)
	for phone in (lead_mobile, lead_alt_mobile):
		if not phone:
			continue
		digits = re.sub(r"\D", "", phone)
		last10 = digits[-10:] if len(digits) >= 10 else digits
		if last10 and len(last10) >= 7:
			matches = frappe.db.sql(
				"""
				SELECT name, client_name, type, status, kyc_status, primary_email, primary_mobile, pan, risk_profile, lead
				FROM `tabClient`
				WHERE primary_mobile LIKE %s OR whatsapp_number LIKE %s OR alternate_mobile_no LIKE %s
				ORDER BY client_name ASC
				LIMIT 10
				""",
				(f"%{last10}%", f"%{last10}%", f"%{last10}%"),
				as_dict=True,
			)
			for m in matches:
				if m.name not in suggested_ids:
					suggested_ids.add(m.name)
					suggested.append(format_client(m, match_reason="Matched by Phone Number"))

	# 2. Match by email
	if lead_email and "@" in lead_email:
		matches = frappe.db.sql(
			"""
			SELECT name, client_name, type, status, kyc_status, primary_email, primary_mobile, pan, risk_profile, lead
			FROM `tabClient`
			WHERE LOWER(TRIM(primary_email)) = %s
			ORDER BY client_name ASC
			LIMIT 10
			""",
			(lead_email,),
			as_dict=True,
		)
		for m in matches:
			if m.name not in suggested_ids:
				suggested_ids.add(m.name)
				suggested.append(format_client(m, match_reason="Matched by Email Address"))

	# 3. Match by exact or very close name
	if lead_name and len(lead_name) >= 3:
		matches = frappe.db.sql(
			"""
			SELECT name, client_name, type, status, kyc_status, primary_email, primary_mobile, pan, risk_profile, lead
			FROM `tabClient`
			WHERE LOWER(TRIM(client_name)) = %s
			ORDER BY client_name ASC
			LIMIT 10
			""",
			(lead_name.lower(),),
			as_dict=True,
		)
		for m in matches:
			if m.name not in suggested_ids:
				suggested_ids.add(m.name)
				suggested.append(format_client(m, match_reason="Matched by Full Name"))

	# Search Query Results
	results = []
	if query and str(query).strip():
		q = str(query).strip()
		q_wild = f"%{q}%"
		search_rows = frappe.db.sql(
			"""
			SELECT name, client_name, type, status, kyc_status, primary_email, primary_mobile, pan, risk_profile, lead
			FROM `tabClient`
			WHERE name LIKE %s
			   OR client_name LIKE %s
			   OR primary_email LIKE %s
			   OR primary_mobile LIKE %s
			   OR whatsapp_number LIKE %s
			   OR alternate_mobile_no LIKE %s
			   OR pan LIKE %s
			ORDER BY client_name ASC
			LIMIT 25
			""",
			(q_wild, q_wild, q_wild, q_wild, q_wild, q_wild, q_wild),
			as_dict=True,
		)
		for r in search_rows:
			results.append(format_client(r))

	return {
		"lead_id": lead_id,
		"lead_name": lead.lead_name,
		"current_client": current_linked_client or None,
		"suggested": suggested,
		"results": results,
	}


@frappe.whitelist(methods=["POST"])
def map_lead_to_client(lead_id: str, client_id: str):
	"""
	Associates an existing Lead with an existing Client record.
	- Validates server-side permissions: Lead write & Client read.
	- Ensures Lead and Client exist.
	- Sets Lead.client = client_id.
	- Preserves Lead's product interest, source, status, follow-ups, and conversations.
	- Preserves Client's KYC, PAN, risk profile, and existing details (no overwriting).
	- Sets Client.lead = lead_id if Client.lead is currently unassigned.
	- Logs a CRM Interaction documenting the mapping event on both documents.
	- Idempotent: repeated mapping to the same client is safely handled.
	"""
	_check_crm_permission()
	if not lead_id or not frappe.db.exists("Lead", lead_id):
		frappe.throw(_("Lead '{0}' not found.").format(lead_id), frappe.DoesNotExistError)

	if not client_id or not frappe.db.exists("Client", client_id):
		frappe.throw(_("Client '{0}' not found.").format(client_id), frappe.DoesNotExistError)

	if not frappe.has_permission("Lead", "write", doc=lead_id):
		frappe.throw(
			_("You do not have write permission for Lead '{0}'.").format(lead_id), frappe.PermissionError
		)

	if not frappe.has_permission("Client", "read", doc=client_id):
		frappe.throw(
			_("You do not have permission to view Client '{0}'.").format(client_id), frappe.PermissionError
		)

	lead = frappe.get_doc("Lead", lead_id)
	client = frappe.get_doc("Client", client_id)

	# If already mapped to the same client, return success idempotently
	current_client = lead.client or lead.converted_client
	if current_client == client_id:
		return {
			"success": True,
			"already_mapped": True,
			"lead_id": lead_id,
			"client_id": client_id,
			"client_name": client.client_name,
			"product_interest": lead.product_interest,
			"message": _("Lead '{0}' is already mapped to Client '{1}' ({2}).").format(
				lead_id, client.client_name, client_id
			),
		}

	# Map Lead to Client
	lead.client = client_id
	lead.flags.ignore_permissions = True
	lead.save()

	# If Client has no originating lead set, set it backward-compatibly
	if not client.lead:
		client.db_set("lead", lead_id, update_modified=False)

	# Log CRM Interaction record linking both Lead and Client
	interaction = frappe.get_doc(
		{
			"doctype": "CRM Interaction",
			"related_lead": lead_id,
			"related_client": client_id,
			"interaction_type": "Note",
			"direction": "Outbound",
			"interaction_date": now_datetime(),
			"logged_by": frappe.session.user,
			"summary": f"Mapped to Client: {client.client_name} ({client_id})",
			"details": (
				f"Lead {lead_id} (Product Interest: {lead.product_interest or 'General Inquiry'}, "
				f"Status: {lead.status}) was explicitly mapped to Client {client_id} "
				f"by {frappe.session.user}."
			),
		}
	)
	interaction.flags.ignore_permissions = True
	interaction.insert()

	return {
		"success": True,
		"lead_id": lead_id,
		"client_id": client_id,
		"client_name": client.client_name,
		"product_interest": lead.product_interest,
		"message": _("Lead '{0}' successfully mapped to Client '{1}' ({2}).").format(
			lead_id, client.client_name, client_id
		),
	}


@frappe.whitelist()
def get_clients(search: str | None = None, limit: int = 100):
	"""Returns clients list."""
	_check_crm_permission()
	or_filters = []
	if search and search.strip():
		s = f"%{search.strip()}%"
		or_filters = [
			["Client", "client_name", "like", s],
			["Client", "primary_email", "like", s],
			["Client", "primary_mobile", "like", s],
			["Client", "whatsapp_number", "like", s],
			["Client", "pan", "like", s],
			["Client", "name", "like", s],
		]

	clients = frappe.get_all(
		"Client",
		filters={"is_merged": 0},
		or_filters=or_filters if or_filters else None,
		fields=[
			"name",
			"client_name",
			"type",
			"classification",
			"status",
			"primary_email",
			"primary_mobile",
			"whatsapp_number",
			"pan",
			"kyc_status",
			"lead",
			"family",
			"family_role",
			"investor_category",
			"risk_profile",
			"total_invested_value",
			"current_portfolio_value",
			"creation",
			"last_contacted_on",
			"last_contacted_by",
			"latest_remark",
		],
		order_by="creation desc",
		limit_page_length=int(limit),
	)

	now = now_datetime()
	for c in clients:
		c["client_type"] = c.get("type") or "Individual"
		c["client_status"] = c.get("status") or "Active"
		c["email"] = c.get("primary_email") or ""
		c["mobile_no"] = c.get("primary_mobile") or ""
		if c.get("last_contacted_on"):
			contact_dt = get_datetime(c["last_contacted_on"])
			days = (now - contact_dt).days
			c["days_since_contact"] = days
			c["is_contact_overdue"] = days >= 45
		else:
			c["days_since_contact"] = None
			c["is_contact_overdue"] = False

	return clients


def _get_client_submission_doc(client_name, client_doc=None):
	"""Resolves Client Onboarding Submission for a given client with fallback matching."""
	if not client_doc:
		client_doc = frappe.get_doc("Client", client_name)

	# 1. Direct link by client
	sub_name = frappe.db.get_value(
		"Client Onboarding Submission",
		{"client": client_name},
		"name",
		order_by="modified desc",
	)

	# 2. Match by lead and PAN together
	lead_id = client_doc.get("lead")
	pan_id = client_doc.get("pan")
	if not sub_name and lead_id and pan_id:
		sub_name = frappe.db.get_value(
			"Client Onboarding Submission",
			{"lead": lead_id, "pan": pan_id},
			"name",
			order_by="creation desc",
		)

	# 3. Match by Lead
	if not sub_name and lead_id:
		sub_name = frappe.db.get_value(
			"Client Onboarding Submission",
			{"lead": lead_id},
			"name",
			order_by="creation desc",
		)

	# 4. Match by PAN
	if not sub_name and pan_id:
		sub_name = frappe.db.get_value(
			"Client Onboarding Submission",
			{"pan": pan_id},
			"name",
			order_by="creation desc",
		)

	if sub_name:
		sub_doc = frappe.get_doc("Client Onboarding Submission", sub_name)
		if not sub_doc.client:
			sub_doc.db_set("client", client_name, update_modified=False)
		return sub_doc
	return None


def _get_client_linked_addresses(client_name: str) -> list[dict]:
	"""Returns Address records linked to the given Client, ordered primary-first."""
	address_names = frappe.get_all(
		"Dynamic Link",
		filters={"link_doctype": "Client", "link_name": client_name, "parenttype": "Address"},
		pluck="parent",
	)
	if not address_names:
		return []
	return frappe.get_all(
		"Address",
		filters={"name": ["in", address_names]},
		fields=[
			"name",
			"address_title",
			"address_type",
			"address_line1",
			"address_line2",
			"city",
			"state",
			"pincode",
			"country",
			"is_primary_address",
		],
		order_by="is_primary_address desc, creation asc",
	)


@frappe.whitelist()
def get_client_details(client_name: str):
	"""Returns full client details including submission, interactions, tasks, and contact overdue info."""
	_check_crm_permission()
	if not frappe.db.exists("Client", client_name):
		frappe.throw(_("Client {0} not found").format(client_name))

	client_doc = frappe.get_doc("Client", client_name)
	client = client_doc.as_dict()
	client["client_type"] = client.get("type") or "Individual"
	client["client_status"] = client.get("status") or "Active"
	client["email"] = client.get("primary_email") or ""
	client["mobile_no"] = client.get("primary_mobile") or ""

	linked_addresses = _get_client_linked_addresses(client_name)
	client["addresses"] = linked_addresses
	if linked_addresses:
		primary_addr = linked_addresses[0]
		for addr_field in ("address_line1", "address_line2", "city", "state", "pincode", "country"):
			if not client.get(addr_field) and primary_addr.get(addr_field):
				client[addr_field] = primary_addr.get(addr_field)

	now = now_datetime()
	if client.get("last_contacted_on"):
		contact_dt = get_datetime(client["last_contacted_on"])
		days = (now - contact_dt).days
		client["days_since_contact"] = days
		client["is_contact_overdue"] = days >= 45
	else:
		client["days_since_contact"] = None
		client["is_contact_overdue"] = False

	sub_doc = _get_client_submission_doc(client_name, client_doc)
	submission = sub_doc.as_dict() if sub_doc else None

	interactions = frappe.get_all(
		"CRM Interaction",
		filters={"related_client": client_name},
		fields=[
			"name",
			"interaction_type",
			"direction",
			"interaction_date",
			"logged_by",
			"summary",
			"details",
			"outcome",
			"next_step",
		],
		order_by="interaction_date desc",
	)

	tasks = frappe.get_all(
		"Task",
		filters={"related_client": client_name},
		fields=[
			"name",
			"title",
			"activity_type",
			"priority",
			"status",
			"due_date",
			"due_time",
			"assigned_to",
			"description",
			"outcome",
		],
		order_by="due_date asc",
	)

	conversations_res = get_crm_conversations("Client", client_name, page=1, page_length=20)

	import dhanada.whatsapp_api as whatsapp_api

	wa_res = whatsapp_api.get_crm_whatsapp_conversations("Client", client_name, page=1, page_length=30)

	linked_leads = get_client_linked_leads(client_name)
	family_memberships = _get_client_family_context(client_name)
	nominee_appearances = _get_person_nominee_appearances(client_name=client_name)
	client_nominees = _get_client_nominees(client_name)
	portfolio = _get_client_portfolio(client_name)

	return {
		"client": client,
		"submission": submission,
		"interactions": interactions,
		"tasks": tasks,
		"linked_leads": linked_leads,
		"family_memberships": family_memberships,
		"nominee_appearances": nominee_appearances,
		"client_nominees": client_nominees,
		"portfolio": portfolio,
		"conversations": conversations_res["conversations"],
		"conversations_total": conversations_res["total_count"],
		"conversations_has_more": conversations_res["has_more"],
		"whatsapp_messages": wa_res["messages"],
		"whatsapp_total": wa_res["total_count"],
		"whatsapp_is_session_active": wa_res["is_session_active"],
		"whatsapp_templates": wa_res["templates"],
	}


def _normalize_horizon(val, target="sub"):
	val_str = str(val or "").lower()
	if "< 1" in val_str or "short" in val_str:
		return "Short Term (< 1 Year)" if target == "sub" else "Short Term (< 1 year)"
	elif "1-3" in val_str or "medium" in val_str:
		return "Medium Term (1-3 Years)" if target == "sub" else "Medium Term (1-3 years)"
	elif "3-5" in val_str or "long" in val_str:
		return "Long Term (3-5 Years)" if target == "sub" else "Long Term (3-5 years)"
	elif "5+" in val_str or "> 5" in val_str or "multi" in val_str or "very long" in val_str:
		return "Very Long Term (5+ Years)" if target == "sub" else "Multi-Year (5+ years)"
	return ""


def _normalize_experience(val, target="sub"):
	val_str = str(val or "").lower()
	if "begin" in val_str or "< 1" in val_str:
		return "Beginner (< 1 Year)" if target == "sub" else "Beginner"
	elif "inter" in val_str or "mod" in val_str or "1-5" in val_str:
		return "Intermediate (1-5 Years)" if target == "sub" else "Intermediate"
	elif "exper" in val_str or "5+" in val_str or "expert" in val_str:
		return (
			"Experienced (5+ Years)"
			if target == "sub"
			else ("Expert" if "expert" in val_str else "Experienced")
		)
	return ""


def _normalize_objectives(val, target="client"):
	if target == "sub":
		return str(val or "")
	val_str = str(val or "").lower()
	if "preserv" in val_str or "safety" in val_str or "protect" in val_str:
		return "Capital Preservation"
	elif "income" in val_str or "dividend" in val_str or "regular" in val_str:
		return "Income Generation"
	elif "aggressive" in val_str or "high" in val_str:
		return "Aggressive Growth"
	elif "wealth" in val_str or "growth" in val_str or "capital" in val_str:
		return "Wealth Accumulation"
	return "Wealth Accumulation"


def _normalize_bank_entry_method(val):
	val_str = str(val or "").lower()
	if "upload" in val_str or "cheque" in val_str or "statement" in val_str:
		return "Upload"
	return "Manual"


def _normalize_client_type(val):
	val_str = str(val or "").lower()
	if "org" in val_str or "corp" in val_str:
		return "Organization"
	elif "fam" in val_str or "huf" in val_str:
		return "Family"
	return "Individual"


def _normalize_investor_category(val, target="sub"):
	val_str = str(val or "").lower()
	if "super" in val_str or "ultra" in val_str:
		return "Ultra HNI" if target == "sub" else "Super HNI"
	elif "hni" in val_str:
		return "HNI"
	elif "corp" in val_str:
		return "Corporate"
	elif "inst" in val_str:
		return "Institutional"
	elif "fam" in val_str:
		return "Retail" if target == "sub" else "Family Office"
	return "Retail"


def _normalize_kyc_status(val, target="sub"):
	val_str = str(val or "").lower()
	if target == "sub":
		if "verif" in val_str:
			return "Verified"
		elif "prog" in val_str:
			return "In Progress"
		elif "fail" in val_str or "reject" in val_str:
			return "Failed"
		return "Pending"
	else:
		if "verif" in val_str:
			return "Verified"
		elif "prog" in val_str or "sub" in val_str:
			return "Submitted"
		elif "fail" in val_str or "reject" in val_str:
			return "Rejected"
		return "Pending"


def _normalize_capacity(val, target="sub"):
	val_str = str(val or "").strip()
	if not val_str:
		return "" if target == "sub" else 0.0

	lower_val = val_str.lower()
	if target == "sub":
		if (
			"below" in lower_val
			or "< 10" in lower_val
			or "5-10" in lower_val
			or "<10" in lower_val
			or "5 lakh" in lower_val
		):
			return "Below 10 Lakhs"
		elif "10-25" in lower_val or "10 to 25" in lower_val:
			return "10-25 Lakhs"
		elif "25-50" in lower_val or "25 to 50" in lower_val:
			return "25-50 Lakhs"
		elif "50" in lower_val and ("crore" in lower_val or "1" in lower_val):
			return "50 Lakhs - 1 Crore"
		elif "above" in lower_val or ">" in lower_val or "crore" in lower_val:
			return "Above 1 Crore"
		for opt in ["Below 10 Lakhs", "10-25 Lakhs", "25-50 Lakhs", "50 Lakhs - 1 Crore", "Above 1 Crore"]:
			if opt.lower() == lower_val:
				return opt
		return "Below 10 Lakhs"
	else:
		try:
			return float(val)
		except ValueError, TypeError:
			pass
		if "below" in lower_val or "5-10" in lower_val or "< 10" in lower_val:
			return 500000.0
		elif "10-25" in lower_val:
			return 1500000.0
		elif "25-50" in lower_val:
			return 3500000.0
		elif "50" in lower_val and "crore" in lower_val:
			return 7500000.0
		elif "above" in lower_val or "crore" in lower_val:
			return 10000000.0
		return 0.0


@frappe.whitelist(methods=["POST"])
def update_client_onboarding_details(client_name: str, payload: dict | str | None):
	"""Updates client onboarding submission and synchronizes matching client fields."""
	_check_crm_permission()
	if not frappe.db.exists("Client", client_name):
		frappe.throw(_("Client {0} not found").format(client_name))

	if isinstance(payload, str):
		try:
			payload = json.loads(payload)
		except Exception:
			payload = {}

	client_doc = frappe.get_doc("Client", client_name)
	sub_doc = _get_client_submission_doc(client_name, client_doc)

	if not sub_doc:
		sub_doc = frappe.new_doc("Client Onboarding Submission")
		sub_doc.client = client_name
		sub_doc.lead = client_doc.lead or None
		sub_doc.full_name = client_doc.client_name
		sub_doc.pan = client_doc.pan
		sub_doc.status = "Submitted"
		sub_doc.workflow_type = "client_onboarding"

	# Sanitize PAN and Email if provided
	if payload.get("pan"):
		payload["pan"] = str(payload["pan"]).strip().upper()
	if payload.get("email"):
		payload["email"] = str(payload["email"]).strip().lower()

	# Split full name if provided
	if payload.get("full_name"):
		clean_name = payload["full_name"].strip()
		parts = clean_name.split(" ", 1)
		first_name = parts[0].strip()
		last_name = parts[1].strip() if len(parts) > 1 else ""
		if not payload.get("first_name"):
			payload["first_name"] = first_name
		if not payload.get("last_name") and last_name:
			payload["last_name"] = last_name

	sub_fields = [
		"full_name",
		"first_name",
		"last_name",
		"salutation",
		"email",
		"mobile_no",
		"alternate_mobile_no",
		"pan",
		"dob",
		"gender",
		"client_type",
		"income_slab",
		"place_of_birth",
		"occupation",
		"address_line1",
		"address_line2",
		"city",
		"state",
		"pincode",
		"country",
		"nominee_name",
		"nominee_relationship",
		"nominee_dob",
		"is_nominee_minor",
		"statement_name",
		"nominee_id_type",
		"nominee_id_number",
		"nominee_mobile",
		"nominee_email",
		"nominee_address",
		"guardian_name",
		"guardian_relationship",
		"guardian_pan",
		"bank_entry_method",
		"bank_name",
		"bank_account_no",
		"bank_ifsc",
		"bank_proof_file",
		"investor_category",
		"investment_horizon",
		"investment_experience",
		"investment_capacity",
		"investment_objectives",
		"kyc_status",
	]

	date_fields = {"dob", "nominee_dob"}

	for f in sub_fields:
		if f in payload:
			val = payload.get(f)
			if f in date_fields and (not val or val == ""):
				val = None
			elif f == "is_nominee_minor":
				val = 1 if (val is True or val == "1" or val == 1 or val == "true") else 0
			sub_doc.set(f, val)

	# Apply normalizations to sub_doc Select fields
	if "client_type" in payload:
		sub_doc.client_type = _normalize_client_type(payload.get("client_type"))
	if "kyc_status" in payload:
		sub_doc.kyc_status = _normalize_kyc_status(payload.get("kyc_status"), "sub")
	if "investor_category" in payload:
		sub_doc.investor_category = _normalize_investor_category(payload.get("investor_category"), "sub")
	if "investment_horizon" in payload:
		sub_doc.investment_horizon = _normalize_horizon(payload.get("investment_horizon"), "sub")
	if "investment_experience" in payload:
		sub_doc.investment_experience = _normalize_experience(payload.get("investment_experience"), "sub")
	if "bank_entry_method" in payload:
		sub_doc.bank_entry_method = _normalize_bank_entry_method(payload.get("bank_entry_method"))
	if "investment_capacity" in payload:
		sub_doc.investment_capacity = _normalize_capacity(payload.get("investment_capacity"), "sub")

	sub_doc.client = client_name
	if not sub_doc.lead and client_doc.lead:
		sub_doc.lead = client_doc.lead

	raw_json = {}
	if sub_doc.submission_json:
		try:
			raw_json = json.loads(sub_doc.submission_json)
		except Exception:
			raw_json = {}
	for k, v in payload.items():
		if v is not None:
			raw_json[k] = str(v) if hasattr(v, "isoformat") else v
	sub_doc.submission_json = json.dumps(raw_json, default=str)

	sub_doc.save(ignore_permissions=True)

	client_sync_map = {
		"full_name": "client_name",
		"first_name": "first_name",
		"last_name": "last_name",
		"salutation": "salutation",
		"email": "primary_email",
		"mobile_no": "primary_mobile",
		"alternate_mobile_no": "alternate_mobile_no",
		"pan": "pan",
		"dob": "dob",
		"gender": "gender",
		"occupation": "occupation",
		"address_line1": "address_line1",
		"address_line2": "address_line2",
		"city": "city",
		"state": "state",
		"pincode": "pincode",
		"country": "country",
		"investor_category": "investor_category",
		"investment_horizon": "investment_horizon",
		"investment_experience": "investment_experience",
		"investment_objectives": "investment_objectives",
		"kyc_status": "kyc_status",
	}

	for src_key, client_field in client_sync_map.items():
		if src_key in payload and payload.get(src_key) is not None:
			val = payload.get(src_key)
			if client_field == "dob" and (not val or val == ""):
				val = None
			client_doc.set(client_field, val)

	# Apply normalizations to client_doc Select fields
	if "client_type" in payload:
		client_doc.type = _normalize_client_type(payload.get("client_type"))
	if "kyc_status" in payload:
		client_doc.kyc_status = _normalize_kyc_status(payload.get("kyc_status"), "client")
	if "investor_category" in payload:
		client_doc.investor_category = _normalize_investor_category(
			payload.get("investor_category"), "client"
		)
	if "investment_horizon" in payload:
		client_doc.investment_horizon = _normalize_horizon(payload.get("investment_horizon"), "client")
	if "investment_experience" in payload:
		client_doc.investment_experience = _normalize_experience(
			payload.get("investment_experience"), "client"
		)
	if "investment_objectives" in payload:
		client_doc.investment_objectives = _normalize_objectives(
			payload.get("investment_objectives"), "client"
		)
	if "investment_capacity" in payload:
		client_doc.investment_capacity = _normalize_capacity(payload.get("investment_capacity"), "client")

	if payload.get("full_name"):
		client_doc.client_name = payload.get("full_name").strip()
	if payload.get("first_name"):
		client_doc.first_name = payload.get("first_name").strip()
	if payload.get("last_name"):
		client_doc.last_name = payload.get("last_name").strip()
	if not client_doc.first_name and client_doc.client_name:
		name_parts = client_doc.client_name.strip().split(" ", 1)
		client_doc.first_name = name_parts[0].strip()
		if len(name_parts) > 1 and not client_doc.last_name:
			client_doc.last_name = name_parts[1].strip()

	if payload.get("risk_profile"):
		client_doc.risk_profile = payload.get("risk_profile")

	client_doc.save(ignore_permissions=True)

	# Sync primary linked Frappe Address record when address fields are updated
	addr_fields = ("address_line1", "address_line2", "city", "state", "pincode", "country")
	if any(f in payload for f in addr_fields):
		linked_addresses = _get_client_linked_addresses(client_name)
		addr_updates = {f: (payload.get(f) or "").strip() for f in addr_fields if f in payload}
		if linked_addresses:
			addr_doc = frappe.get_doc("Address", linked_addresses[0]["name"])
			for f, val in addr_updates.items():
				if f == "country" and not val:
					val = "India"
				addr_doc.set(f, val or None)
			if not addr_doc.address_line1 and addr_doc.city:
				addr_doc.address_line1 = addr_doc.city
			if not addr_doc.city:
				addr_doc.city = "-"
			addr_doc.save(ignore_permissions=True)
		elif addr_updates.get("address_line1") or addr_updates.get("city"):
			frappe.get_doc(
				{
					"doctype": "Address",
					"address_title": client_doc.client_name,
					"address_type": "Personal",
					"address_line1": addr_updates.get("address_line1") or addr_updates.get("city") or "",
					"address_line2": addr_updates.get("address_line2") or None,
					"city": addr_updates.get("city") or "-",
					"state": addr_updates.get("state") or None,
					"pincode": addr_updates.get("pincode") or None,
					"country": addr_updates.get("country") or "India",
					"is_primary_address": 1,
					"links": [{"link_doctype": "Client", "link_name": client_doc.name}],
				}
			).insert(ignore_permissions=True)

	try:
		frappe.get_doc(
			{
				"doctype": "CRM Interaction",
				"related_client": client_name,
				"interaction_type": "Note",
				"direction": "Outbound",
				"interaction_date": now_datetime(),
				"logged_by": frappe.session.user,
				"summary": "Client Onboarding Details Updated",
				"details": "Client profile & onboarding submission details updated via KNAPS CRM.",
			}
		).insert(ignore_permissions=True)
	except Exception:
		pass

	return get_client_details(client_name)


def sync_crm_incoming_emails(force: bool = False):
	"""
	Pulls newest emails from enabled incoming email accounts to synchronize replies into CRM.
	Rate-limited to once every 5 seconds to protect the mail server while keeping CRM responsive.
	"""
	cache_key = "crm_last_email_sync"
	last_sync = frappe.cache.get_value(cache_key)
	now = now_datetime().timestamp()

	if not force and last_sync and (now - float(last_sync)) < 5.0:
		return {"status": "cooldown", "message": "Recently synchronized."}

	frappe.cache.set_value(cache_key, now, expires_in_sec=60)

	accounts = frappe.get_all("Email Account", filters={"enable_incoming": 1}, fields=["name"])
	synced = []
	for acc in accounts:
		try:
			ea = frappe.get_doc("Email Account", acc.name)
			ea.receive()
			synced.append(acc.name)
		except Exception as e:
			frappe.logger("crm_email").error(f"Error during on-demand sync for {acc.name}: {e}")

	frappe.cache.set_value(cache_key, now_datetime().timestamp(), expires_in_sec=60)
	return {"status": "success", "synced_accounts": synced}


@frappe.whitelist(methods=["POST"])
def sync_crm_emails(doctype: str | None = None, name: str | None = None):
	"""
	API endpoint to trigger on-demand email sync for KNAPS CRM.
	Optionally returns refreshed conversation history if doctype and name are provided.
	"""
	_check_crm_permission()
	sync_res = sync_crm_incoming_emails(force=True)
	if doctype and name:
		return get_crm_conversations(doctype, name, page=1, sync=False)
	return sync_res


@frappe.whitelist()
def get_crm_conversations(
	doctype: str, name: str, page: int = 1, page_length: int = 20, sync: int | bool = False
):
	"""
	Paginated API to retrieve email conversations for a specific Lead or Client.
	- Validates doctype is 'Lead' or 'Client'
	- Validates document exists
	- Enforces document-level read permissions
	- Returns message subject, sender, recipients, date, direction, content, and attachment indicator
	- Returns only emails linked to that specific record (and linked conversion partner if converted)
	- Supports on-demand synchronization when sync=True or sync=1
	- Does not expose unrelated inbox emails
	"""
	_check_crm_permission()

	if cint(sync) or str(sync).lower() == "true":
		sync_crm_incoming_emails()

	if doctype not in ("Lead", "Client"):
		frappe.throw(_("Invalid document type. Must be Lead or Client."), frappe.ValidationError)

	if not name or not frappe.db.exists(doctype, name):
		frappe.throw(_("{0} '{1}' not found.").format(doctype, name), frappe.DoesNotExistError)

	if not frappe.has_permission(doctype, "read", doc=name):
		frappe.throw(
			_("You do not have permission to view {0} '{1}'.").format(doctype, name),
			frappe.PermissionError,
		)

	page = max(1, cint(page or 1))
	page_length = min(100, max(1, cint(page_length or 20)))
	offset = (page - 1) * page_length

	linked_records = []
	lead_product_map = {}
	lead_name_map = {}

	if doctype == "Lead":
		# STRICT ISOLATION: Lead sees ONLY its own communications (never sibling leads or client direct)
		linked_records = [("Lead", name)]
		lead_info = frappe.db.get_value("Lead", name, ["lead_name", "product_interest"], as_dict=True)
		if lead_info:
			lead_product_map[name] = lead_info.product_interest or "General"
			lead_name_map[name] = lead_info.lead_name or name
	elif doctype == "Client":
		# AGGREGATION: Client sees Direct Client communications + communications from all mapped Leads
		linked_records = [("Client", name)]
		origin_lead = frappe.db.get_value("Client", name, "lead")
		leads = frappe.db.sql(
			"""
			SELECT name, lead_name, product_interest
			FROM `tabLead`
			WHERE client = %s
			   OR converted_client = %s
			   OR name = %s
			""",
			(name, name, origin_lead or ""),
			as_dict=True,
		)
		seen_leads = set()
		for l in leads:
			if l.name not in seen_leads:
				seen_leads.add(l.name)
				linked_records.append(("Lead", l.name))
				lead_product_map[l.name] = l.product_interest or "General"
				lead_name_map[l.name] = l.lead_name or l.name
	else:
		linked_records = [(doctype, name)]

	conditions = []
	params = []
	for dt, dn in linked_records:
		conditions.append("(reference_doctype = %s AND reference_name = %s)")
		params.extend([dt, dn])

	where_clause = " OR ".join(conditions)

	total_count = (
		frappe.db.sql(  # nosemgrep: frappe-sql-format-injection - parameterized dynamic where clause
			f"""
		SELECT COUNT(*)
		FROM `tabCommunication`
		WHERE ({where_clause})
		  AND communication_medium = 'Email'
		  AND communication_type = 'Communication'
		""",
			params,
		)[0][0]
	)

	select_query = f"""  # nosemgrep: frappe-sql-format-injection - parameterized dynamic where clause
		SELECT
			name,
			subject,
			sender,
			recipients,
			cc,
			bcc,
			communication_date,
			creation,
			sent_or_received,
			content,
			text_content,
			message_id,
			in_reply_to,
			has_attachment,
			reference_doctype,
			reference_name
		FROM `tabCommunication`
		WHERE ({where_clause})
		  AND communication_medium = 'Email'
		  AND communication_type = 'Communication'
		ORDER BY communication_date DESC, creation DESC
		LIMIT %s OFFSET %s
	"""
	query_params = [*params, page_length, offset]
	conversations = frappe.db.sql(select_query, query_params, as_dict=True)

	# Annotate each email with origin metadata
	for c in conversations:
		ref_dt = c.get("reference_doctype")
		ref_dn = c.get("reference_name")
		if ref_dt == "Lead":
			prod = lead_product_map.get(ref_dn) or "Lead"
			c["origin_doctype"] = "Lead"
			c["origin_name"] = ref_dn
			c["origin_product"] = prod
			c["origin_lead_name"] = lead_name_map.get(ref_dn) or ref_dn
			c["origin_label"] = f"{prod} Lead ({ref_dn})"
		elif ref_dt == "Client":
			c["origin_doctype"] = "Client"
			c["origin_name"] = ref_dn
			c["origin_product"] = "Direct Client"
			c["origin_lead_name"] = ""
			c["origin_label"] = f"Client Direct ({ref_dn})"
		else:
			c["origin_doctype"] = ref_dt
			c["origin_name"] = ref_dn
			c["origin_product"] = ""
			c["origin_lead_name"] = ""
			c["origin_label"] = f"{ref_dt} ({ref_dn})"

	has_more = (offset + len(conversations)) < total_count

	return {
		"conversations": conversations,
		"total_count": total_count,
		"page": page,
		"page_length": page_length,
		"has_more": has_more,
	}


@frappe.whitelist(methods=["POST"])
def save_contact_remark(doctype: str, name: str, remark: str = ""):
	"""
	Saves the latest contact remark for a Lead or Client.
	- Validates doctype is 'Lead' or 'Client'
	- Checks CRM and document write permission
	- Validates remark is a non-empty string
	- Replaces latest_remark with the new remark (does NOT append)
	- Sets last_contacted_by = frappe.session.user
	- Sets last_contacted_on = now_datetime() (authoritative server timestamp)
	- Logs a CRM Interaction record
	- Returns updated contact metadata and overdue status
	"""
	_check_crm_permission()
	if doctype not in ("Lead", "Client"):
		frappe.throw(
			_("Invalid document type for contact remark. Must be Lead or Client."), frappe.ValidationError
		)

	if not name or not frappe.db.exists(doctype, name):
		frappe.throw(_("{0} '{1}' not found.").format(doctype, name), frappe.DoesNotExistError)

	if not frappe.has_permission(doctype, "write", doc=name):
		frappe.throw(
			_("You do not have write permission for this {0}.").format(doctype), frappe.PermissionError
		)

	if not remark or not str(remark).strip():
		frappe.throw(_("Remark cannot be empty."), frappe.ValidationError)

	clean_remark = str(remark).strip()
	server_time = now_datetime()
	current_user = frappe.session.user

	frappe.db.set_value(
		doctype,
		name,
		{
			"latest_remark": clean_remark,
			"last_contacted_by": current_user,
			"last_contacted_on": server_time,
		},
	)

	# Log interaction for audit trail
	interaction_data = {
		"doctype": "CRM Interaction",
		"interaction_type": "Note",
		"direction": "Outbound",
		"interaction_date": server_time,
		"summary": clean_remark,
		"logged_by": current_user,
	}
	if doctype == "Lead":
		interaction_data["related_lead"] = name
	elif doctype == "Client":
		interaction_data["related_client"] = name

	try:
		interaction_doc = frappe.get_doc(interaction_data)
		interaction_doc.insert(ignore_permissions=True)
	except Exception as e:
		frappe.logger().error(f"Failed to log interaction for remark on {doctype} {name}: {e}")

	return {
		"success": True,
		"doctype": doctype,
		"name": name,
		"latest_remark": clean_remark,
		"last_contacted_by": current_user,
		"last_contacted_on": str(server_time),
		"days_since_contact": 0,
		"is_contact_overdue": False,
	}


@frappe.whitelist()
def get_tasks(status: str | None = None, limit: int = 100):
	"""Returns tasks list."""
	_check_crm_permission()
	filters = {}
	if status and status != "All":
		filters["status"] = status

	return frappe.get_all(
		"Task",
		filters=filters,
		fields=[
			"name",
			"title",
			"activity_type",
			"priority",
			"status",
			"due_date",
			"due_time",
			"assigned_to",
			"related_lead",
			"related_client",
			"description",
			"outcome",
		],
		order_by="due_date asc",
		limit_page_length=int(limit),
	)


@frappe.whitelist(methods=["POST"])
def update_task_status(task_name: str, status: str, outcome: str | None = None):
	"""Updates task status."""
	_check_crm_permission()
	doc = frappe.get_doc("Task", task_name)
	doc.status = status
	if outcome:
		doc.outcome = outcome
	if status == "Completed":
		doc.completed_on = now_datetime()
	doc.save(ignore_permissions=True)
	return doc.as_dict()


@frappe.whitelist(methods=["POST"])
def create_crm_task(
	title: str,
	activity_type: str = "Follow-up Call",
	priority: str = "Medium",
	due_date: str | None = None,
	due_time: str | None = None,
	related_lead: str | None = None,
	related_client: str | None = None,
	description: str | None = "",
):
	"""Creates a new Task."""
	_check_crm_permission()
	if not title:
		frappe.throw(_("Task title is required."))

	doc = frappe.get_doc(
		{
			"doctype": "Task",
			"title": title,
			"activity_type": activity_type,
			"priority": priority,
			"status": "Open",
			"due_date": due_date or nowdate(),
			"due_time": due_time or "10:00:00",
			"assigned_to": frappe.session.user,
			"assigned_by": frappe.session.user,
			"related_lead": related_lead or None,
			"related_client": related_client or None,
			"description": description or "",
		}
	)
	doc.insert(ignore_permissions=True)
	return doc.as_dict()


@frappe.whitelist()
def get_renewals(status: str | None = None, limit: int = 100):
	"""Returns renewals list."""
	_check_crm_permission()
	filters = {}
	if status and status != "All":
		filters["status"] = status

	return frappe.get_all(
		"Renewal",
		filters=filters,
		fields=[
			"name",
			"client",
			"client_name",
			"family",
			"product_name",
			"renewal_date",
			"relationship_manager",
			"status",
			"notes",
		],
		order_by="renewal_date asc",
		limit_page_length=int(limit),
	)


@frappe.whitelist(methods=["POST"])
def trigger_welcome_email(lead_name: str):
	"""Dispatches welcome email to the lead."""
	_check_crm_permission()
	return lifecycle_api.send_welcome_message(lead_name)


@frappe.whitelist(methods=["POST"])
def trigger_risk_profiler(lead_name: str):
	"""Dispatches Risk Profiler link to the lead."""
	_check_crm_permission()
	return lifecycle_api.send_risk_profiler(lead_name)


@frappe.whitelist(methods=["POST"])
def trigger_onboarding_and_profiler(lead_name: str):
	"""Dispatches onboarding form and risk profiler link to the lead."""
	_check_crm_permission()
	return lifecycle_api.send_onboarding_and_risk_profiler(lead_name)


@frappe.whitelist(methods=["POST"])
def trigger_convert_to_client(lead_name: str):
	"""Converts qualified lead to a full client."""
	_check_crm_permission()
	return lifecycle_api.convert_lead_to_client(lead_name)


@frappe.whitelist(allow_guest=True, rate_limit=None, methods=["POST"])  # fmt: skip # nosemgrep: guest-whitelisted-method - logout allows guest
def crm_logout():
	"""Logs out the user from Frappe Desk and CRM session, deleting the session from DB and cache."""
	if frappe.session and frappe.session.user != "Guest":
		if getattr(frappe.local, "login_manager", None):
			frappe.local.login_manager.logout()
		frappe.db.commit()  # nosemgrep: frappe-manual-commit - session cleanup
	return {"status": "ok", "message": "Logged out successfully"}


@frappe.whitelist(methods=["POST"])
def delete_crm_lead(lead_name: str):
	"""Deletes a lead and its associated interactions and tasks."""
	_check_crm_permission()
	if not lead_name or not frappe.db.exists("Lead", lead_name):
		frappe.throw(_("Lead not found"))

	# Delete linked interactions and tasks
	frappe.db.delete("CRM Interaction", {"related_lead": lead_name})
	frappe.db.delete("Task", {"related_lead": lead_name})

	# Delete the Lead document
	frappe.delete_doc("Lead", lead_name, ignore_permissions=True, force=True)
	frappe.db.commit()  # nosemgrep: frappe-manual-commit - lead deletion

	return {"status": "ok", "message": f"Lead {lead_name} deleted successfully"}


@frappe.whitelist(methods=["POST"])
def generate_crm_form_link(
	reference_doctype: str,
	reference_name: str,
	workflow_type: str,
	expires_in_days: int = 7,
	send_email: int = 1,
	custom_message: str | None = None,
):
	"""Generates a secure, expiring form link for Risk Profiler, Onboarding, or Combined workflow and sends email."""
	_check_crm_permission()
	import dhanada.form_workflow_api as form_workflow_api

	return form_workflow_api.generate_form_workflow_link(
		reference_doctype=reference_doctype,
		reference_name=reference_name,
		workflow_type=workflow_type,
		expires_in_days=expires_in_days,
		send_email=send_email,
		custom_message=custom_message,
	)


@frappe.whitelist(methods=["POST"])
def send_crm_form_email(token: str, custom_message: str | None = None):
	"""Dispatches the generated form workflow link to customer email address."""
	_check_crm_permission()
	import dhanada.form_workflow_api as form_workflow_api

	return form_workflow_api.send_form_workflow_email(
		token=token,
		custom_message=custom_message,
	)


@frappe.whitelist(methods=["POST"])
def send_crm_email(
	doctype: str,
	name: str,
	subject: str,
	content: str,
	cc: str | None = None,
	bcc: str | None = None,
	in_reply_to: str | None = None,
):
	"""
	Composes and sends an in-app email to a Lead or Client via Frappe's email infrastructure.
	Associates the resulting Communication with the record.
	"""
	_check_crm_permission()

	if doctype not in ("Lead", "Client"):
		frappe.throw(_("Invalid DocType for email composition."), frappe.ValidationError)

	if not frappe.db.exists(doctype, name):
		frappe.throw(_("{0} '{1}' not found.").format(doctype, name), frappe.DoesNotExistError)

	if not frappe.has_permission(doctype, "write", doc=name):
		frappe.throw(_("Permission denied to send email to {0}.").format(name), frappe.PermissionError)

	doc = frappe.get_doc(doctype, name)
	recipient_email = (getattr(doc, "email", None) or "").strip()
	if not recipient_email or "@" not in recipient_email:
		frappe.throw(
			_("The selected {0} does not have a valid email address.").format(doctype),
			frappe.ValidationError,
		)

	if not subject or not str(subject).strip():
		frappe.throw(_("Subject is required."), frappe.MandatoryError)

	if not content or not str(content).strip():
		frappe.throw(_("Message content is required."), frappe.MandatoryError)

	cc_list = [c.strip() for c in cc.split(",") if c.strip() and "@" in c] if cc else None
	bcc_list = [b.strip() for b in bcc.split(",") if b.strip() and "@" in b] if bcc else None

	sender = (
		getattr(frappe.session, "user", None)
		if frappe.session and "@" in (frappe.session.user or "")
		else None
	) or "advisor@knaps.in"

	# Create linked Communication record
	comm = frappe.get_doc(
		{
			"doctype": "Communication",
			"communication_type": "Communication",
			"communication_medium": "Email",
			"sent_or_received": "Sent",
			"sender": sender,
			"recipients": recipient_email,
			"cc": cc,
			"bcc": bcc,
			"subject": str(subject).strip(),
			"content": content,
			"reference_doctype": doctype,
			"reference_name": name,
			"in_reply_to": in_reply_to,
		}
	)
	comm.flags.ignore_permissions = True
	comm.insert()

	# Send via Frappe email infrastructure
	frappe.sendmail(
		recipients=[recipient_email],
		cc=cc_list,
		bcc=bcc_list,
		subject=str(subject).strip(),
		content=content,
		reference_doctype=doctype,
		reference_name=name,
		in_reply_to=in_reply_to,
		communication=comm.name,
		delayed=False,
		now=True,
	)

	comm_name = comm.name

	# Update contact timestamp
	frappe.db.set_value(doctype, name, "last_contacted_on", now_datetime())
	frappe.db.set_value(doctype, name, "last_contacted_by", frappe.session.user)
	frappe.db.commit()  # nosemgrep: frappe-manual-commit - update last contacted timestamp

	return {
		"status": "success",
		"message": _("Email sent successfully."),
		"recipient": recipient_email,
		"communication": comm_name,
	}


@frappe.whitelist()
def get_crm_whatsapp_conversations(doctype: str, name: str, page: int = 1, page_length: int = 50):
	"""Retrieves WhatsApp conversation history for a Lead or Client."""
	_check_crm_permission()
	import dhanada.whatsapp_api as whatsapp_api

	return whatsapp_api.get_crm_whatsapp_conversations(doctype, name, page=page, page_length=page_length)


@frappe.whitelist(methods=["POST"])
def send_crm_whatsapp_message(
	doctype: str,
	name: str,
	message: str | None = None,
	template_name: str | None = None,
	template_params: list | dict | str | None = None,
):
	"""Sends an outbound WhatsApp message or approved template to a Lead or Client."""
	_check_crm_permission()
	import dhanada.whatsapp_api as whatsapp_api

	params = template_params
	if isinstance(template_params, str):
		try:
			params = json.loads(template_params)
		except Exception:
			params = [template_params]

	return whatsapp_api.send_crm_whatsapp_message(
		doctype=doctype,
		name=name,
		message=message,
		template_name=template_name,
		template_params=params,
	)


# -------------------------------------------------------------
# APPOINTMENT MANAGEMENT RE-EXPORTS FOR CRM
# -------------------------------------------------------------
from dhanada.appointment_api import (
	cancel_appointment,
	create_crm_appointment,
	get_appointment_dashboard_stats,
	get_appointment_details,
	get_appointments,
	reschedule_appointment,
	update_appointment_status,
)

# -------------------------------------------------------------
# CENTRAL CLIENT, FAMILY, NOMINEE & INVESTMENT RELATIONSHIP APIs
# -------------------------------------------------------------

INVESTMENT_PARENT_TYPES = {
	"MF Folio": {
		"label": "MF Folio",
		"category": "Mutual Fund",
		"provider_field": "amc",
		"ref_field": "folio_number",
		"amount_field": None,
		"status_field": None,
	},
	"Fixed Investment": {
		"label": "Fixed Investment",
		"category": "Fixed Investment",
		"provider_field": "provider",
		"ref_field": "account_number",
		"amount_field": "amount",
		"status_field": "status",
	},
	"Post Office Investment": {
		"label": "Post Office Investment",
		"category": "Post Office",
		"provider_field": "scheme_name",
		"ref_field": "account_number",
		"amount_field": "amount",
		"status_field": "status",
	},
	"Demat Account": {
		"label": "Demat Account",
		"category": "Demat",
		"provider_field": "company_name",
		"ref_field": "demat_account_number",
		"amount_field": None,
		"status_field": "status",
	},
	"Insurance Policy": {
		"label": "Insurance Policy",
		"category": "Insurance",
		"provider_field": "provider",
		"ref_field": "policy_number",
		"amount_field": "sum_assured",
		"status_field": "status",
	},
	"SIF Folio": {
		"label": "SIF Folio",
		"category": "SIF",
		"provider_field": "amc",
		"ref_field": "folio_number",
		"amount_field": None,
		"status_field": "status",
	},
	"SIF Investment": {
		"label": "SIF Investment",
		"category": "SIF",
		"provider_field": "amc",
		"ref_field": "folio_number",
		"amount_field": "investment_amount",
		"status_field": "status",
	},
	"PMS Investment": {
		"label": "PMS Investment",
		"category": "PMS",
		"provider_field": "provider",
		"ref_field": "account_number",
		"amount_field": "investment_amount",
		"status_field": "status",
	},
	"NPS Account": {
		"label": "NPS Account",
		"category": "NPS",
		"provider_field": "pfm",
		"ref_field": "pran",
		"amount_field": "contribution_amount",
		"status_field": "status",
	},
	"AIF Investment": {
		"label": "AIF Investment",
		"category": "AIF",
		"provider_field": "provider",
		"ref_field": "fund_name",
		"amount_field": "commitment_amount",
		"status_field": "status",
	},
}


def _resolve_live_client_status(client_id: str | None) -> tuple[str | None, str]:
	if not client_id:
		return None, "Not a Client"
	client_row = frappe.db.get_value(
		"Client",
		client_id,
		["name", "client_name", "status"],
		as_dict=True,
	)
	if not client_row:
		return None, "Not a Client"
	return client_row.client_name, client_row.status or "Active"


def _enrich_family_members(family_doc) -> list[dict]:
	rows = []
	for row in family_doc.get("family_members") or []:
		m_type = row.member_type or "Client"
		m_contact = row.member_contact
		info = {
			"name": row.name,
			"member_type": m_type,
			"member_contact": m_contact,
			"relation": row.relation,
			"display_name": m_contact or "Unknown",
			"dob": None,
			"pan": "",
			"mobile_no": "",
			"email": "",
			"gender": "",
			"linked_client": None,
			"linked_client_name": None,
			"client_status": "Not a Client",
			"can_convert": False,
		}
		if m_type == "Client" and m_contact and frappe.db.exists("Client", m_contact):
			c = frappe.db.get_value(
				"Client",
				m_contact,
				["name", "client_name", "status", "dob", "pan", "primary_mobile", "primary_email", "gender"],
				as_dict=True,
			)
			if c:
				info.update(
					{
						"display_name": c.client_name or m_contact,
						"dob": str(c.dob) if c.dob else None,
						"pan": c.pan or "",
						"mobile_no": c.primary_mobile or "",
						"email": c.primary_email or "",
						"gender": c.gender or "",
						"linked_client": c.name,
						"linked_client_name": c.client_name,
						"client_status": c.status or "Active",
						"can_convert": False,
					}
				)
		elif m_type == "Family Member" and m_contact and frappe.db.exists("Family Member", m_contact):
			fm = frappe.db.get_value(
				"Family Member",
				m_contact,
				["name", "member_name", "dob", "pan", "mobile_no", "email", "relation", "client", "status"],
				as_dict=True,
			)
			if fm:
				linked_client = fm.client if fm.client and frappe.db.exists("Client", fm.client) else None
				linked_name, live_status = _resolve_live_client_status(linked_client)
				info.update(
					{
						"display_name": fm.member_name or m_contact,
						"dob": str(fm.dob) if fm.dob else None,
						"pan": fm.pan or "",
						"mobile_no": fm.mobile_no or "",
						"email": fm.email or "",
						"relation": row.relation or fm.relation or "",
						"linked_client": linked_client,
						"linked_client_name": linked_name,
						"client_status": live_status,
						"can_convert": not bool(linked_client),
					}
				)
		rows.append(info)
	return rows


def _get_client_family_context(client_name: str) -> list[dict]:
	family_names = set(frappe.get_all("Family", filters={"family_head": client_name}, pluck="name") or [])
	direct_entries = (
		frappe.get_all(
			"Family Member Entry",
			filters={"member_type": "Client", "member_contact": client_name},
			pluck="parent",
		)
		or []
	)
	family_names.update(direct_entries)

	linked_fm_ids = frappe.get_all("Family Member", filters={"client": client_name}, pluck="name") or []
	if linked_fm_ids:
		fm_entries = (
			frappe.get_all(
				"Family Member Entry",
				filters={"member_type": "Family Member", "member_contact": ["in", linked_fm_ids]},
				pluck="parent",
			)
			or []
		)
		family_names.update(fm_entries)

	results = []
	for fname in sorted(family_names):
		if not frappe.db.exists("Family", fname):
			continue
		fam = frappe.get_doc("Family", fname)
		head_name, head_status = _resolve_live_client_status(fam.family_head)
		enriched_members = _enrich_family_members(fam)
		my_relation = "Family Head" if fam.family_head == client_name else ""
		if not my_relation:
			for m in enriched_members:
				if m.get("linked_client") == client_name:
					my_relation = m.get("relation") or "Member"
					break
		results.append(
			{
				"name": fam.name,
				"family_name": fam.family_name,
				"family_head": fam.family_head,
				"family_head_name": head_name or fam.family_head,
				"family_head_status": head_status,
				"my_relation": my_relation,
				"members": enriched_members,
			}
		)
	return results


def _get_person_nominee_appearances(
	client_name: str | None = None, nominee_name: str | None = None
) -> list[dict]:
	targets: list[tuple[str, str]] = []
	if client_name:
		targets.append(("Client", client_name))
		linked_noms = frappe.get_all("Nominee", filters={"client": client_name}, pluck="name") or []
		for nom_id in linked_noms:
			targets.append(("Nominee", nom_id))
	if nominee_name:
		targets.append(("Nominee", nominee_name))
		nom_client = frappe.db.get_value("Nominee", nominee_name, "client")
		if nom_client:
			targets.append(("Client", nom_client))

	if not targets:
		return []

	seen = set()
	appearances = []
	for n_type, n_name in set(targets):
		entries = frappe.get_all(
			"Nominee Entry",
			filters={"nominee_type": n_type, "nominee_name": n_name},
			fields=["name", "parenttype", "parent", "relation", "share_percent", "is_minor"],
		)
		for entry in entries:
			if entry.parenttype not in INVESTMENT_PARENT_TYPES:
				continue
			key = (entry.parenttype, entry.parent, entry.name)
			if key in seen:
				continue
			seen.add(key)

			meta = INVESTMENT_PARENT_TYPES[entry.parenttype]
			dt_fields = {f.fieldname for f in frappe.get_meta(entry.parenttype).fields}
			parent_fields = ["name", "client", meta["provider_field"]]
			if "client_name" in dt_fields:
				parent_fields.append("client_name")
			if meta["ref_field"]:
				parent_fields.append(meta["ref_field"])
			if meta["amount_field"]:
				parent_fields.append(meta["amount_field"])
			if meta["status_field"]:
				parent_fields.append(meta["status_field"])

			parent_doc = frappe.db.get_value(entry.parenttype, entry.parent, parent_fields, as_dict=True)
			if not parent_doc:
				continue

			investor_name = parent_doc.get("client_name") or (
				frappe.db.get_value("Client", parent_doc.client, "client_name")
				if parent_doc.get("client")
				else ""
			)
			appearances.append(
				{
					"entry_name": entry.name,
					"parenttype": entry.parenttype,
					"parent": entry.parent,
					"category": meta["category"],
					"investor_client": parent_doc.get("client"),
					"investor_name": investor_name or parent_doc.get("client") or "—",
					"provider": parent_doc.get(meta["provider_field"]) or "",
					"reference_no": parent_doc.get(meta["ref_field"]) if meta["ref_field"] else entry.parent,
					"amount": parent_doc.get(meta["amount_field"]) if meta["amount_field"] else None,
					"status": parent_doc.get(meta["status_field"]) if meta["status_field"] else "Active",
					"relation": entry.relation or "",
					"share_percent": float(entry.share_percent) if entry.share_percent is not None else 0,
					"as_type": n_type,
					"as_record": n_name,
				}
			)
	return appearances


def _get_client_nominees(client_name: str) -> list[dict]:
	"""Returns all Nominees assigned across the given Client's own investments and insurance policies."""
	if not client_name:
		return []

	client_cache: dict[str, dict | None] = {}
	nominee_cache: dict[str, dict | None] = {}
	rows: list[dict] = []

	for doctype, meta in INVESTMENT_PARENT_TYPES.items():
		dt_fields = {f.fieldname for f in frappe.get_meta(doctype).fields}
		parent_fields = ["name", meta["provider_field"]]
		if meta["ref_field"]:
			parent_fields.append(meta["ref_field"])
		if meta["status_field"]:
			parent_fields.append(meta["status_field"])

		if doctype == "Insurance Policy" and "proposer" in dt_fields:
			docs = frappe.get_all(
				doctype,
				or_filters=[
					[doctype, "proposer", "=", client_name],
					[doctype, "client", "=", client_name],
				],
				fields=parent_fields,
			)
		else:
			docs = frappe.get_all(doctype, filters={"client": client_name}, fields=parent_fields)

		if not docs:
			continue

		doc_map = {d.name: d for d in docs}
		entries = frappe.get_all(
			"Nominee Entry",
			filters={"parenttype": doctype, "parent": ["in", list(doc_map.keys())]},
			fields=[
				"name",
				"parent",
				"nominee_type",
				"nominee_name",
				"relation",
				"share_percent",
				"is_minor",
			],
			order_by="idx asc",
		)
		for entry in entries:
			parent_doc = doc_map.get(entry.parent)
			if not parent_doc:
				continue

			n_type = entry.nominee_type or "Client"
			n_id = entry.nominee_name
			display_name = n_id or "Unknown"
			client_status = "Not a Client"
			linked_client = None
			can_convert = False
			dob = None
			pan = ""
			mobile_no = ""
			email = ""

			if n_type == "Client" and n_id:
				if n_id not in client_cache:
					client_cache[n_id] = frappe.db.get_value(
						"Client",
						n_id,
						["name", "client_name", "status", "dob", "pan", "primary_mobile", "primary_email"],
						as_dict=True,
					)
				c = client_cache[n_id]
				if c:
					display_name = c.client_name or c.name
					client_status = c.status or "Active"
					linked_client = c.name
					dob = str(c.dob) if c.dob else None
					pan = c.pan or ""
					mobile_no = c.primary_mobile or ""
					email = c.primary_email or ""
			elif n_type == "Nominee" and n_id:
				if n_id not in nominee_cache:
					nominee_cache[n_id] = frappe.db.get_value(
						"Nominee",
						n_id,
						["name", "nominee_name", "status", "client", "dob", "pan", "mobile_no", "email"],
						as_dict=True,
					)
				nom = nominee_cache[n_id]
				if nom:
					display_name = nom.nominee_name or nom.name
					linked_client = (
						nom.client if nom.client and frappe.db.exists("Client", nom.client) else None
					)
					_, client_status = _resolve_live_client_status(linked_client)
					can_convert = not bool(linked_client)
					dob = str(nom.dob) if nom.dob else None
					pan = nom.pan or ""
					mobile_no = nom.mobile_no or ""
					email = nom.email or ""

			rows.append(
				{
					"entry_name": entry.name,
					"parenttype": doctype,
					"parent": entry.parent,
					"category": meta["category"],
					"provider": parent_doc.get(meta["provider_field"]) or "",
					"reference_no": parent_doc.get(meta["ref_field"]) if meta["ref_field"] else entry.parent,
					"nominee_type": n_type,
					"nominee_name": n_id,
					"display_name": display_name,
					"relation": entry.relation or "",
					"share_percent": float(entry.share_percent) if entry.share_percent is not None else 0,
					"is_minor": bool(entry.is_minor),
					"client_status": client_status,
					"linked_client": linked_client,
					"can_convert": can_convert,
					"dob": dob,
					"pan": pan,
					"mobile_no": mobile_no,
					"email": email,
				}
			)

	return rows


def _get_client_portfolio(client_name: str) -> dict:
	mf_folios = frappe.get_all(
		"MF Folio",
		filters={"client": client_name},
		fields=["name", "folio_number", "amc", "holding_type", "through_us", "creation"],
		order_by="creation desc",
	)
	fixed_investments = frappe.get_all(
		"Fixed Investment",
		filters={"client": client_name},
		fields=[
			"name",
			"account_number",
			"investment_type",
			"provider",
			"amount",
			"roi",
			"period",
			"start_date",
			"maturity_date",
			"status",
			"holding_type",
		],
		order_by="creation desc",
	)
	po_investments = frappe.get_all(
		"Post Office Investment",
		filters={"client": client_name},
		fields=[
			"name",
			"account_number",
			"scheme_name",
			"amount",
			"roi",
			"period",
			"start_date",
			"maturity_date",
			"status",
			"holding_type",
		],
		order_by="creation desc",
	)
	demat_accounts = frappe.get_all(
		"Demat Account",
		filters={"client": client_name},
		fields=[
			"name",
			"company_name",
			"dp_type",
			"dp_id",
			"client_id",
			"demat_account_number",
			"status",
			"holding_type",
		],
		order_by="creation desc",
	)
	insurance_policies = frappe.get_all(
		"Insurance Policy",
		or_filters=[
			["Insurance Policy", "proposer", "=", client_name],
			["Insurance Policy", "client", "=", client_name],
		],
		fields=[
			"name",
			"policy_number",
			"insurance_type",
			"provider",
			"sum_assured",
			"premium",
			"status",
			"start_date",
			"maturity_date",
		],
		order_by="creation desc",
	)
	service_requests = frappe.get_all(
		"Service Request",
		filters={"service_entity": "Client", "service_item": client_name},
		fields=["name", "type", "status", "entry_date", "creation"],
		order_by="creation desc",
	)

	sif_investments = frappe.get_all(
		"SIF Folio",
		filters={"client": client_name},
		fields=["name", "amc", "folio_number", "holding_type", "status", "creation"],
		order_by="creation desc",
	)
	pms_investments = frappe.get_all(
		"PMS Investment",
		filters={"client": client_name},
		fields=[
			"name",
			"provider",
			"strategy_name",
			"account_number",
			"investment_amount",
			"status",
			"creation",
		],
		order_by="creation desc",
	)
	nps_accounts = frappe.get_all(
		"NPS Account",
		filters={"client": client_name},
		fields=["name", "pran", "tier", "pfm", "contribution_amount", "status", "creation"],
		order_by="creation desc",
	)
	aif_investments = frappe.get_all(
		"AIF Investment",
		filters={"client": client_name},
		fields=["name", "provider", "fund_name", "aif_category", "commitment_amount", "status", "creation"],
		order_by="creation desc",
	)

	total_invested = (
		sum(float(x.get("amount") or 0) for x in fixed_investments)
		+ sum(float(x.get("amount") or 0) for x in po_investments)
		+ sum(float(x.get("investment_amount") or 0) for x in sif_investments)
		+ sum(float(x.get("investment_amount") or 0) for x in pms_investments)
		+ sum(float(x.get("contribution_amount") or 0) for x in nps_accounts)
		+ sum(float(x.get("commitment_amount") or 0) for x in aif_investments)
	)
	return {
		"mf_folios": mf_folios,
		"fixed_investments": fixed_investments,
		"po_investments": po_investments,
		"demat_accounts": demat_accounts,
		"insurance_policies": insurance_policies,
		"sif_investments": sif_investments,
		"pms_investments": pms_investments,
		"nps_accounts": nps_accounts,
		"aif_investments": aif_investments,
		"service_requests": service_requests,
		"total_count": (
			len(mf_folios)
			+ len(fixed_investments)
			+ len(po_investments)
			+ len(demat_accounts)
			+ len(insurance_policies)
			+ len(sif_investments)
			+ len(pms_investments)
			+ len(nps_accounts)
			+ len(aif_investments)
		),
		"total_tracked_amount": total_invested,
	}


@frappe.whitelist()
def get_crm_identity_masters():
	"""Returns master dropdown options for Clients, Families, Nominees, and Investments."""
	_check_crm_permission()
	return {
		"relations": frappe.get_all("Relation", pluck="name", order_by="name asc"),
		"classifications": frappe.get_all(
			"Client Classification",
			fields=["name", "type"],
			order_by="name asc",
		),
		"holding_types": frappe.get_all("Holding Type", pluck="name", order_by="name asc"),
		"genders": [g for g in ("Male", "Female", "Other") if frappe.db.exists("Gender", g)],
		"providers": frappe.get_all(
			"Product Provider",
			fields=["name", "provider_name", "product"],
			order_by="provider_name asc",
		),
		"po_schemes": frappe.get_all(
			"PO Scheme Info",
			fields=["name", "scheme_name", "scheme_code"],
			order_by="name asc",
		),
		"insurance_types": frappe.get_all("Insurance Type", pluck="name", order_by="name asc"),
	}


@frappe.whitelist(methods=["POST"])
def create_crm_client(payload: dict | str | None = None):
	"""Create a new Client via standard validations and trigger identity sync across Family Member & Nominee."""
	_check_crm_permission()
	if not frappe.has_permission("Client", "create"):
		frappe.throw(_("You do not have permission to create a Client."), frappe.PermissionError)

	data = json.loads(payload) if isinstance(payload, str) else (payload or {})
	source_doctype = data.pop("source_doctype", None)
	source_name = data.pop("source_name", None)

	client_fields = {
		"doctype": "Client",
		"type": data.get("type") or "Individual",
		"client_name": (data.get("client_name") or "").strip(),
		"classification": data.get("classification") or "Resident Individual",
		"status": data.get("status") or "Active",
		"dob": data.get("dob") or None,
		"incorporation_date": data.get("incorporation_date") or None,
		"gender": data.get("gender") or None,
		"occupation": data.get("occupation") or None,
		"pep_status": data.get("pep_status") or None,
		"address_type": data.get("address_type") or None,
		"is_npo": 1 if data.get("is_npo") else 0,
		"npo_darpan_reg_no": (data.get("npo_darpan_reg_no") or "").strip() or None,
		"net_worth": float(data.get("net_worth") or 0) if data.get("net_worth") else 0,
		"net_worth_as_on": data.get("net_worth_as_on") or None,
		"entity_forex_service": 1 if data.get("entity_forex_service") else 0,
		"entity_money_lending": 1 if data.get("entity_money_lending") else 0,
		"entity_gaming_service": 1 if data.get("entity_gaming_service") else 0,
		"ubos": [
			{
				"ubo_type": (u.get("ubo_type") if isinstance(u, dict) else None) or "Client",
				"ubo": u.get("ubo") if isinstance(u, dict) else u,
			}
			for u in (data.get("ubos") or [])
			if (u.get("ubo") if isinstance(u, dict) else u)
		],
		"pan": (data.get("pan") or "").strip().upper(),
		"primary_mobile": (data.get("primary_mobile") or "").strip(),
		"alternate_mobile_no": (data.get("alternate_mobile_no") or "").strip() or None,
		"primary_email": (data.get("primary_email") or "").strip(),
		"address_line1": (data.get("address_line1") or "").strip(),
		"city": (data.get("city") or "").strip(),
		"state": (data.get("state") or "").strip(),
		"pincode": (data.get("pincode") or "").strip(),
		"notes": (data.get("notes") or "").strip(),
		"family": data.get("family") or None,
		"family_role": data.get("family_role") or None,
	}

	client_doc = frappe.get_doc(client_fields)
	client_doc.insert()

	def _create_client_address(line1, line2, city, state, pincode, country, is_primary):
		if not (line1 or city):
			return
		frappe.get_doc(
			{
				"doctype": "Address",
				"address_title": client_doc.client_name,
				"address_type": "Personal" if is_primary else "Other",
				"address_line1": (line1 or city or "").strip(),
				"address_line2": (line2 or "").strip() or None,
				"city": (city or "").strip() or "-",
				"state": (state or "").strip() or None,
				"pincode": (pincode or "").strip() or None,
				"country": (country or "India").strip(),
				"is_primary_address": 1 if is_primary else 0,
				"links": [{"link_doctype": "Client", "link_name": client_doc.name}],
			}
		).insert(ignore_permissions=True)

	_create_client_address(
		data.get("address_line1"),
		data.get("address_line2"),
		data.get("city"),
		data.get("state"),
		data.get("pincode"),
		data.get("country"),
		is_primary=True,
	)
	_create_client_address(
		data.get("sec_address_line1"),
		data.get("sec_address_line2"),
		data.get("sec_city"),
		data.get("sec_state"),
		data.get("sec_pincode"),
		data.get("sec_country"),
		is_primary=False,
	)

	# If converted directly from a specific Family Member / Nominee whose sparse prefill fields didn't match before save,
	# link that originating record explicitly to the newly created Client.
	if (
		source_doctype in ("Family Member", "Nominee", "Beneficiary")
		and source_name
		and frappe.db.exists(source_doctype, source_name)
	):
		src_doc = frappe.get_doc(source_doctype, source_name)
		if not src_doc.client:
			src_doc.client = client_doc.name
			src_doc.client_status = "Active"
			src_doc.save(ignore_permissions=True)
			src_doc.status = client_doc.status or "Active"
			src_doc.save(ignore_permissions=True)
			if source_doctype == "Family Member":
				frappe.db.set_value(
					"Family Member Entry",
					{"member_type": "Family Member", "member_contact": src_doc.name},
					"client_status",
					client_doc.status or "Active",
					update_modified=False,
				)
	elif source_doctype == "Lead" and source_name and frappe.db.exists("Lead", source_name):
		frappe.db.set_value(
			"Lead",
			source_name,
			{
				"converted_client": client_doc.name,
				"client": client_doc.name,
				"status": "Converted",
				"converted_on": frappe.utils.nowdate(),
			},
			update_modified=False,
		)

	return client_doc.as_dict()


@frappe.whitelist()
def get_families(search: str | None = None):
	"""Returns Families with resolved head details and live member Client statuses."""
	_check_crm_permission()
	filters = {}
	if search and search.strip():
		filters["family_name"] = ["like", f"%{search.strip()}%"]

	family_names = frappe.get_all("Family", filters=filters, pluck="name", order_by="creation desc")
	results = []
	for fname in family_names:
		fam = frappe.get_doc("Family", fname)
		head_name, head_status = _resolve_live_client_status(fam.family_head)
		members = _enrich_family_members(fam)
		results.append(
			{
				"name": fam.name,
				"family_name": fam.family_name,
				"family_head": fam.family_head,
				"family_head_name": head_name or fam.family_head,
				"family_head_status": head_status,
				"member_count": len(members),
				"members": members,
				"creation": str(fam.creation),
			}
		)
	return results


@frappe.whitelist()
def get_family_details(family_name: str):
	"""Returns complete Family profile, head info, and enriched Family Members."""
	_check_crm_permission()
	if not frappe.db.exists("Family", family_name):
		frappe.throw(_("Family {0} not found").format(family_name), frappe.DoesNotExistError)

	fam = frappe.get_doc("Family", family_name)
	head_doc = (
		frappe.db.get_value(
			"Client",
			fam.family_head,
			["name", "client_name", "status", "pan", "primary_mobile", "primary_email", "dob", "gender"],
			as_dict=True,
		)
		if fam.family_head and frappe.db.exists("Client", fam.family_head)
		else None
	)
	return {
		"family": {
			"name": fam.name,
			"family_name": fam.family_name,
			"family_head": fam.family_head,
		},
		"head_client": head_doc,
		"members": _enrich_family_members(fam),
	}


@frappe.whitelist(methods=["POST"])
def create_crm_family(family_name: str, family_head: str, members: list | str | None = None):
	"""Creates a Family linking a Client head and one or more Client / Family Member entries."""
	_check_crm_permission()
	if not frappe.has_permission("Family", "create"):
		frappe.throw(_("You do not have permission to create a Family."), frappe.PermissionError)

	member_rows = json.loads(members) if isinstance(members, str) else (members or [])
	fam = frappe.get_doc(
		{
			"doctype": "Family",
			"family_name": (family_name or "").strip(),
			"family_head": family_head,
			"family_members": [
				{
					"member_type": m.get("member_type") or "Family Member",
					"member_contact": m.get("member_contact"),
					"relation": m.get("relation") or "Spouse",
				}
				for m in member_rows
				if m.get("member_contact")
			],
		}
	)
	fam.insert()
	return get_family_details(fam.name)


@frappe.whitelist(methods=["POST"])
def add_family_member_entry(family_name: str, member_type: str, member_contact: str, relation: str):
	"""Adds an existing Client or Family Member to a Family."""
	_check_crm_permission()
	if not frappe.has_permission("Family", "write"):
		frappe.throw(_("You do not have permission to update Family."), frappe.PermissionError)
	fam = frappe.get_doc("Family", family_name)
	fam.append(
		"family_members",
		{
			"member_type": member_type or "Family Member",
			"member_contact": member_contact,
			"relation": relation,
		},
	)
	fam.save()
	return get_family_details(fam.name)


@frappe.whitelist()
def get_family_members(search: str | None = None):
	"""Lists standalone Family Member records enriched with live linked Client status and Family names."""
	_check_crm_permission()
	or_filters = None
	if search and search.strip():
		s = f"%{search.strip()}%"
		or_filters = [
			["Family Member", "member_name", "like", s],
			["Family Member", "pan", "like", s],
			["Family Member", "mobile_no", "like", s],
			["Family Member", "email", "like", s],
		]

	from dhanada.knaps_crm.relation_resolver import get_person_relationships

	rows = frappe.get_all(
		"Family Member",
		or_filters=or_filters,
		fields=["name", "member_name", "dob", "status", "client", "pan", "mobile_no", "email"],
		order_by="creation desc",
	)
	for r in rows:
		linked_client = r.client if r.client and frappe.db.exists("Client", r.client) else None
		linked_name, live_status = _resolve_live_client_status(linked_client)
		r["linked_client"] = linked_client
		r["linked_client_name"] = linked_name
		r["status"] = live_status
		r["can_convert"] = not bool(linked_client)
		r["dob"] = str(r.dob) if r.dob else None
		r["relationships"] = get_person_relationships("Family Member", r.name)

		parent_fams = frappe.get_all(
			"Family Member Entry",
			filters={"member_type": "Family Member", "member_contact": r.name},
			pluck="parent",
		)
		r["families"] = (
			frappe.get_all(
				"Family",
				filters={"name": ["in", parent_fams]},
				fields=["name", "family_name"],
			)
			if parent_fams
			else []
		)
	return rows


@frappe.whitelist(methods=["POST"])
def create_crm_family_member(payload: dict | str | None = None):
	"""Creates a standalone Family Member record (auto-syncs to Client if strong identity match exists)."""
	_check_crm_permission()
	if not frappe.has_permission("Family Member", "create"):
		frappe.throw(_("You do not have permission to create Family Member."), frappe.PermissionError)

	data = json.loads(payload) if isinstance(payload, str) else (payload or {})
	doc_dict = {
		"doctype": "Family Member",
		"member_name": (data.get("member_name") or "").strip(),
		"dob": data.get("dob") or None,
		"pan": (data.get("pan") or "").strip().upper(),
		"mobile_no": (data.get("mobile_no") or "").strip(),
		"email": (data.get("email") or "").strip(),
	}
	relationships = list(data.get("relationships") or [])
	if data.get("client") and data.get("relation"):
		relationships.append({"client": data["client"], "relation": data["relation"]})
	if relationships:
		doc_dict["relationships"] = [
			{"client": r["client"], "relation": r["relation"]}
			for r in relationships
			if r.get("client") and r.get("relation")
		]
	doc = frappe.get_doc(doc_dict)
	doc.insert()
	return doc.as_dict()


@frappe.whitelist()
def get_nominees(search: str | None = None):
	"""Lists Nominee records enriched with live Client status and nomination appearance counts."""
	_check_crm_permission()
	or_filters = None
	if search and search.strip():
		s = f"%{search.strip()}%"
		or_filters = [
			["Nominee", "nominee_name", "like", s],
			["Nominee", "pan", "like", s],
			["Nominee", "mobile_no", "like", s],
			["Nominee", "email", "like", s],
		]

	from dhanada.knaps_crm.relation_resolver import get_person_relationships

	rows = frappe.get_all(
		"Nominee",
		or_filters=or_filters,
		fields=["name", "nominee_name", "dob", "status", "client", "pan", "mobile_no", "email"],
		order_by="creation desc",
	)
	for r in rows:
		linked_client = r.client if r.client and frappe.db.exists("Client", r.client) else None
		linked_name, live_status = _resolve_live_client_status(linked_client)
		r["linked_client"] = linked_client
		r["linked_client_name"] = linked_name
		r["status"] = live_status
		r["can_convert"] = not bool(linked_client)
		r["dob"] = str(r.dob) if r.dob else None
		r["relationships"] = get_person_relationships("Nominee", r.name)
		r["nomination_count"] = frappe.db.count(
			"Nominee Entry",
			{"nominee_type": "Nominee", "nominee_name": r.name},
		)
	return rows


@frappe.whitelist()
def get_nominee_details(nominee_name: str):
	"""Returns detailed Nominee profile, live Client link/status, and investments where nominated."""
	_check_crm_permission()
	if not frappe.db.exists("Nominee", nominee_name):
		frappe.throw(_("Nominee {0} not found").format(nominee_name), frappe.DoesNotExistError)

	nom = frappe.get_doc("Nominee", nominee_name)
	linked_client = nom.client if nom.client and frappe.db.exists("Client", nom.client) else None
	linked_name, live_status = _resolve_live_client_status(linked_client)

	from dhanada.knaps_crm.relation_resolver import get_person_relationships

	return {
		"nominee": {
			"name": nom.name,
			"nominee_name": nom.nominee_name,
			"dob": str(nom.dob) if nom.dob else None,
			"relationships": get_person_relationships("Nominee", nom.name),
			"pan": nom.pan or "",
			"mobile_no": nom.mobile_no or "",
			"email": nom.email or "",
			"client": linked_client,
			"linked_client_name": linked_name,
			"status": live_status,
			"can_convert": not bool(linked_client),
		},
		"appearances": _get_person_nominee_appearances(nominee_name=nom.name),
	}


@frappe.whitelist(methods=["POST"])
def create_crm_nominee(payload: dict | str | None = None):
	"""Creates a standalone Nominee record (auto-syncs to Client if strong identity match exists)."""
	_check_crm_permission()
	if not frappe.has_permission("Nominee", "create"):
		frappe.throw(_("You do not have permission to create Nominee."), frappe.PermissionError)

	data = json.loads(payload) if isinstance(payload, str) else (payload or {})
	doc_dict = {
		"doctype": "Nominee",
		"nominee_name": (data.get("nominee_name") or "").strip(),
		"dob": data.get("dob") or None,
		"pan": (data.get("pan") or "").strip().upper(),
		"mobile_no": (data.get("mobile_no") or "").strip(),
		"email": (data.get("email") or "").strip(),
	}
	relationships = list(data.get("relationships") or [])
	if data.get("client") and data.get("relation"):
		relationships.append({"client": data["client"], "relation": data["relation"]})
	if relationships:
		doc_dict["relationships"] = [
			{"client": r["client"], "relation": r["relation"]}
			for r in relationships
			if r.get("client") and r.get("relation")
		]
	doc = frappe.get_doc(doc_dict)
	doc.insert()
	return doc.as_dict()


@frappe.whitelist(methods=["POST"])
def upsert_person_relationship(person_type: str, person_name: str, client: str, relation: str):
	"""Add or update a Client-specific relationship on a Nominee or Family Member."""
	_check_crm_permission()
	if person_type not in ("Nominee", "Family Member"):
		frappe.throw(_("Invalid person type: {0}").format(person_type), frappe.ValidationError)
	if not frappe.has_permission(person_type, "write"):
		frappe.throw(
			_("You do not have permission to update {0}.").format(person_type), frappe.PermissionError
		)
	from dhanada.knaps_crm.relation_resolver import (
		get_person_relationships,
		upsert_client_person_relationship,
	)

	upsert_client_person_relationship(person_type, person_name, client, relation)
	return {"relationships": get_person_relationships(person_type, person_name)}


@frappe.whitelist()
def check_nominee_selection(investor_client: str = "", nominee_type: str = "Client", nominee_name: str = ""):
	"""Combined check for investment nominee selection: blocks self-nomination and auto-resolves relationship."""
	_check_crm_permission()
	from dhanada.knaps_crm.client_sync import is_same_person
	from dhanada.knaps_crm.relation_resolver import get_person_relationships, resolve_relationship

	if is_same_person(investor_client, nominee_type, nominee_name):
		return {
			"is_self": True,
			"message": _("An investor cannot be their own nominee. Please select another person."),
			"found": False,
			"relation": None,
			"relationships": get_person_relationships(nominee_type, nominee_name),
		}

	rel = resolve_relationship(
		primary_client=investor_client,
		target_type=nominee_type,
		target_name=nominee_name,
	)
	return {
		"is_self": False,
		"found": bool(rel.get("found")),
		"relation": rel.get("relation"),
		"relationships": get_person_relationships(nominee_type, nominee_name),
	}


@frappe.whitelist()
def get_crm_investments(
	client_name: str | None = None, category: str | None = None, search: str | None = None
):
	"""Lists unified Investment & Insurance records across Mutual Funds, FD, Post Office, Demat & Insurance."""
	_check_crm_permission()
	client_names_map = {
		c.name: c.client_name for c in frappe.get_all("Client", fields=["name", "client_name"])
	}
	nominee_labels = {
		n.name: n.nominee_name for n in frappe.get_all("Nominee", fields=["name", "nominee_name"])
	}

	items = []
	for doctype, meta in INVESTMENT_PARENT_TYPES.items():
		if category and category != "All" and meta["category"] != category:
			continue
		filters = {}
		if client_name:
			filters["client"] = client_name

		dt_fields = {f.fieldname for f in frappe.get_meta(doctype).fields}
		fields = ["name", "client", "creation", meta["provider_field"]]
		if "client_name" in dt_fields:
			fields.append("client_name")
		if meta["ref_field"]:
			fields.append(meta["ref_field"])
		if meta["amount_field"]:
			fields.append(meta["amount_field"])
		if meta["status_field"]:
			fields.append(meta["status_field"])
		if "holding_type" in dt_fields:
			fields.append("holding_type")
		if doctype == "Insurance Policy":
			fields.extend(["proposer", "insurance_type", "premium"])
		if doctype == "Fixed Investment":
			fields.extend(["investment_type", "maturity_date"])
		if doctype == "Post Office Investment":
			fields.append("maturity_date")

		docs = frappe.get_all(doctype, filters=filters, fields=fields, order_by="creation desc")
		doc_names = [d.name for d in docs]
		nominee_rows_by_parent = {}
		if doc_names:
			nom_entries = frappe.get_all(
				"Nominee Entry",
				filters={"parenttype": doctype, "parent": ["in", doc_names]},
				fields=["parent", "nominee_type", "nominee_name", "relation", "share_percent"],
				order_by="idx asc",
			)
			for ne in nom_entries:
				display = (
					client_names_map.get(ne.nominee_name, ne.nominee_name)
					if ne.nominee_type == "Client"
					else nominee_labels.get(ne.nominee_name, ne.nominee_name)
				)
				nominee_rows_by_parent.setdefault(ne.parent, []).append(
					{
						"nominee_type": ne.nominee_type,
						"nominee_name": ne.nominee_name,
						"display_name": display,
						"relation": ne.relation,
						"share_percent": float(ne.share_percent) if ne.share_percent is not None else 0,
					}
				)

		for d in docs:
			holder_id = d.get("client") or d.get("proposer")
			holder_name = d.get("client_name") or client_names_map.get(holder_id, holder_id or "—")
			provider = d.get(meta["provider_field"]) or ""
			ref_no = (d.get(meta["ref_field"]) if meta["ref_field"] else None) or d.name
			row = {
				"doctype": doctype,
				"category": meta["category"],
				"name": d.name,
				"reference_no": ref_no,
				"client": holder_id,
				"client_name": holder_name,
				"provider": provider,
				"holding_type": d.get("holding_type") or "Single",
				"amount": d.get(meta["amount_field"]) if meta["amount_field"] else None,
				"premium": d.get("premium"),
				"sub_type": d.get("investment_type") or d.get("insurance_type") or meta["category"],
				"status": (d.get(meta["status_field"]) if meta["status_field"] else None) or "Active",
				"maturity_date": str(d.maturity_date) if d.get("maturity_date") else None,
				"nominees": nominee_rows_by_parent.get(d.name, []),
				"creation": str(d.creation),
			}
			if search and search.strip():
				q = search.strip().lower()
				haystack = f"{row['name']} {row['reference_no']} {row['client_name']} {row['provider']} {row['category']}".lower()
				if q not in haystack:
					continue
			items.append(row)

	items.sort(key=lambda x: x["creation"], reverse=True)
	return items


def _resolve_nominee_contact_info(n_type: str, n_id: str | None) -> dict:
	"""Resolve display metadata and live Client status for a Nominee Entry target."""
	info = {
		"display_name": n_id or "Unknown",
		"client_status": "Not a Client",
		"linked_client": None,
		"pan": "",
		"mobile_no": "",
		"email": "",
	}
	if not n_id:
		return info

	if n_type == "Client":
		c = frappe.db.get_value(
			"Client",
			n_id,
			["name", "client_name", "status", "pan", "primary_mobile", "primary_email"],
			as_dict=True,
		)
		if c:
			info.update(
				{
					"display_name": c.client_name or c.name,
					"client_status": c.status or "Active",
					"linked_client": c.name,
					"pan": c.pan or "",
					"mobile_no": c.primary_mobile or "",
					"email": c.primary_email or "",
				}
			)
	elif n_type == "Nominee":
		nom = frappe.db.get_value(
			"Nominee",
			n_id,
			["name", "nominee_name", "client", "pan", "mobile_no", "email"],
			as_dict=True,
		)
		if nom:
			linked_client = nom.client if nom.client and frappe.db.exists("Client", nom.client) else None
			_linked_name, live_status = _resolve_live_client_status(linked_client)
			info.update(
				{
					"display_name": nom.nominee_name or nom.name,
					"client_status": live_status,
					"linked_client": linked_client,
					"pan": nom.pan or "",
					"mobile_no": nom.mobile_no or "",
					"email": nom.email or "",
				}
			)
	return info


def _serialize_scalar_field(doc, df) -> dict:
	"""Serialize a single visible DocType field with resolved Link label."""
	raw = doc.get(df.fieldname)
	display_value = raw
	link_doctype = None
	link_name = None

	if df.fieldtype == "Link" and raw:
		if df.options == "Client":
			resolved_name, _live_status = _resolve_live_client_status(raw)
			display_value = resolved_name or raw
			link_doctype = "Client"
			link_name = raw
		elif df.options:
			try:
				link_meta = frappe.get_meta(df.options)
				title_field = link_meta.title_field
				if title_field and title_field != "name":
					display_value = frappe.db.get_value(df.options, raw, title_field) or raw
			except Exception:
				pass
	elif df.fieldtype in ("Date", "Datetime") and raw:
		display_value = str(raw)
		raw = str(raw)
	elif df.fieldtype == "Check":
		raw = 1 if raw else 0
		display_value = "Yes" if raw else "No"
	elif df.fieldtype in ("Currency", "Float", "Percent", "Int") and raw is not None and raw != "":
		try:
			num_val = int(raw) if df.fieldtype == "Int" else float(raw)
			raw = num_val
			display_value = num_val
		except (ValueError, TypeError):
			pass

	return {
		"fieldname": df.fieldname,
		"label": _(df.label or df.fieldname.replace("_", " ").title()),
		"fieldtype": df.fieldtype,
		"value": raw,
		"display_value": display_value,
		"link_doctype": link_doctype,
		"link_name": link_name,
	}


@frappe.whitelist()
def get_crm_investment_details(investment_doctype: str, investment_name: str):
	"""Returns full DocType fields, holders, nominees, and child tables for an investment/policy record."""
	_check_crm_permission()
	if investment_doctype not in INVESTMENT_PARENT_TYPES:
		frappe.throw(_("Unsupported investment type: {0}").format(investment_doctype))
	if not frappe.db.exists(investment_doctype, investment_name):
		frappe.throw(
			_("{0} '{1}' not found.").format(investment_doctype, investment_name),
			frappe.DoesNotExistError,
		)

	doc = frappe.get_doc(investment_doctype, investment_name)
	if not frappe.has_permission(investment_doctype, "read", doc):
		frappe.throw(
			_("You do not have permission to view {0} '{1}'.").format(investment_doctype, investment_name),
			frappe.PermissionError,
		)

	type_meta = INVESTMENT_PARENT_TYPES[investment_doctype]
	dt_meta = frappe.get_meta(investment_doctype)

	layout_types = {"Section Break", "Column Break", "Tab Break", "HTML", "Button", "Heading"}
	table_types = {"Table", "Table MultiSelect"}
	skip_fields = {"amended_from", "naming_series", "client_name"}

	sections = []
	current_section = {
		"title": "Insurance Overview" if investment_doctype == "Insurance Policy" else "Investment Overview",
		"fields": [],
	}
	extra_tables = []
	current_tab = None
	insurance_type = doc.get("insurance_type") if investment_doctype == "Insurance Policy" else None
	insurance_tab_types = {
		"life_tab": "Life Insurance",
		"health_tab": "Health Insurance",
		"vehicle_tab": "Vehicle Insurance",
	}

	def _is_hidden_insurance_tab() -> bool:
		if investment_doctype != "Insurance Policy" or not current_tab:
			return False
		expected = insurance_tab_types.get(current_tab)
		return bool(expected and insurance_type != expected)

	for df in dt_meta.fields:
		if df.hidden:
			continue
		if df.fieldtype == "Tab Break":
			if current_section["fields"]:
				sections.append(current_section)
			current_tab = df.fieldname
			current_section = {
				"title": _(df.label) if df.label else "Additional Details",
				"fields": [],
			}
			continue
		if df.fieldtype == "Section Break":
			if current_section["fields"]:
				sections.append(current_section)
			current_section = {
				"title": _(df.label) if df.label else "Additional Details",
				"fields": [],
			}
			continue
		if _is_hidden_insurance_tab():
			continue
		if df.fieldtype in layout_types or df.fieldname in skip_fields:
			continue
		if df.fieldtype in table_types:
			if df.fieldname in ("holders", "nominees"):
				continue
			rows = doc.get(df.fieldname) or []
			if rows and df.options:
				child_meta = frappe.get_meta(df.options)
				cols = [
					cf
					for cf in child_meta.fields
					if not cf.hidden and cf.fieldtype not in layout_types and cf.fieldtype not in table_types
				]
				extra_tables.append(
					{
						"fieldname": df.fieldname,
						"label": _(df.label or df.fieldname.replace("_", " ").title()),
						"columns": [
							{
								"fieldname": cf.fieldname,
								"label": _(cf.label or cf.fieldname),
								"fieldtype": cf.fieldtype,
							}
							for cf in cols
						],
						"rows": [
							{cf.fieldname: _serialize_scalar_field(r, cf)["display_value"] for cf in cols}
							for r in rows
						],
					}
				)
			continue

		serialized = _serialize_scalar_field(doc, df)
		current_section["fields"].append(serialized)

	if current_section["fields"]:
		sections.append(current_section)

	holder_id = doc.get("client") or doc.get("proposer")
	client_display, client_status = _resolve_live_client_status(holder_id)

	holders_out = []
	for h in doc.get("holders") or []:
		h_id = h.get("holder") if isinstance(h, dict) else getattr(h, "holder", None)
		if not h_id:
			continue
		h_name, h_status = _resolve_live_client_status(h_id)
		holders_out.append({"client": h_id, "client_name": h_name or h_id, "status": h_status})

	guardian_id = doc.get("guardian")
	guardian_out = None
	if guardian_id:
		g_name, g_status = _resolve_live_client_status(guardian_id)
		guardian_out = {"client": guardian_id, "client_name": g_name or guardian_id, "status": g_status}

	nominees_out = []
	for ne in doc.get("nominees") or []:
		n_type = ne.get("nominee_type") or "Client"
		n_id = ne.get("nominee_name")
		contact = _resolve_nominee_contact_info(n_type, n_id)
		nominees_out.append(
			{
				"nominee_type": n_type,
				"nominee_name": n_id,
				"relation": ne.get("relation") or "",
				"share_percent": float(ne.get("share_percent")) if ne.get("share_percent") is not None else 0,
				"is_minor": bool(ne.get("is_minor")),
				"guardian_name": ne.get("guardian_name") or "",
				"guardian_relation": ne.get("guardian_relation") or "",
				**contact,
			}
		)

	ref_no = (doc.get(type_meta["ref_field"]) if type_meta["ref_field"] else None) or doc.name
	amount_val = doc.get(type_meta["amount_field"]) if type_meta["amount_field"] else None

	return {
		"doctype": investment_doctype,
		"doctype_label": type_meta["label"],
		"category": type_meta["category"],
		"name": doc.name,
		"reference_no": ref_no,
		"provider": doc.get(type_meta["provider_field"]) or "",
		"holding_type": doc.get("holding_type") or "Single",
		"amount": float(amount_val) if amount_val not in (None, "") else None,
		"premium": float(doc.get("premium")) if doc.get("premium") not in (None, "") else None,
		"status": (doc.get(type_meta["status_field"]) if type_meta["status_field"] else None) or "Active",
		"client": holder_id,
		"client_name": doc.get("client_name") or client_display or holder_id or "N/A",
		"client_status": client_status,
		"guardian": guardian_out,
		"holders": holders_out,
		"nominees": nominees_out,
		"sections": sections,
		"extra_tables": extra_tables,
		"creation": str(doc.creation),
		"modified": str(doc.modified),
	}


def _resolve_family_member_nominee(fm_name: str, resolved_relation: str = "") -> tuple[str, str]:
	"""Map a selected Family Member into a valid Nominee Entry target (Client or Nominee) sharing Party."""
	fm = frappe.db.get_value(
		"Family Member",
		fm_name,
		["name", "member_name", "client", "party", "pan", "dob", "mobile_no", "email", "relation"],
		as_dict=True,
	)
	if not fm:
		frappe.throw(_("Family Member '{0}' does not exist.").format(fm_name), frappe.DoesNotExistError)

	if fm.client and frappe.db.exists("Client", fm.client):
		return "Client", fm.client

	existing_nom = None
	if fm.party:
		existing_nom = frappe.db.get_value("Nominee", {"party": fm.party}, "name")
	if not existing_nom and fm.pan:
		existing_nom = frappe.db.get_value("Nominee", {"pan": fm.pan}, "name")
	if existing_nom:
		return "Nominee", existing_nom

	nom_payload = {
		"doctype": "Nominee",
		"nominee_name": fm.member_name or fm.name,
		"relation": resolved_relation or fm.relation or "",
	}
	if fm.dob:
		nom_payload["dob"] = fm.dob
	if fm.pan:
		nom_payload["pan"] = fm.pan
	if fm.mobile_no:
		nom_payload["mobile_no"] = fm.mobile_no
	if fm.email:
		nom_payload["email"] = fm.email
	if fm.party:
		nom_payload["party"] = fm.party

	nom_doc = frappe.get_doc(nom_payload)
	nom_doc.insert()
	if nom_doc.client and frappe.db.exists("Client", nom_doc.client):
		return "Client", nom_doc.client
	return "Nominee", nom_doc.name


def _prepare_nominee_entries(client_id: str | None, raw_nominees: list) -> list[dict]:
	"""Normalize nominee rows, auto-resolve missing relations, default single omitted share to 100%, and validate total == 100%."""
	from dhanada.knaps_crm.client_sync import validate_no_self_nomination, validate_nominee_shares
	from dhanada.knaps_crm.relation_resolver import (
		resolve_relationship,
		upsert_client_person_relationship,
	)

	valid_rows = [n for n in (raw_nominees or []) if n.get("nominee_name")]
	if not valid_rows:
		return []

	is_single = len(valid_rows) == 1
	nominee_list: list[dict] = []
	for nom in valid_rows:
		n_type = nom.get("nominee_type") or "Client"
		n_name = nom["nominee_name"]
		rel = (nom.get("relation") or "").strip()
		if not rel and client_id:
			resolved = resolve_relationship(primary_client=client_id, target_type=n_type, target_name=n_name)
			if resolved.get("found") and resolved.get("relation"):
				rel = resolved["relation"]
		elif rel and client_id and n_type in ("Nominee", "Family Member"):
			upsert_client_person_relationship(n_type, n_name, client_id, rel)

		if client_id:
			validate_no_self_nomination(
				client_id, [frappe._dict({"nominee_type": n_type, "nominee_name": n_name})]
			)

		if n_type == "Family Member":
			n_type, n_name = _resolve_family_member_nominee(n_name, resolved_relation=rel)

		raw_share = nom.get("share_percent")
		if is_single and raw_share in (None, ""):
			share_val = 100.0
		elif raw_share in (None, ""):
			share_val = 0.0
		else:
			try:
				share_val = float(raw_share)
			except (ValueError, TypeError):
				frappe.throw(
					_("Invalid nominee share percentage: {0}.").format(raw_share),
					frappe.ValidationError,
				)

		nom_entry = {
			"nominee_type": n_type,
			"nominee_name": n_name,
			"relation": rel,
			"share_percent": share_val,
		}
		if nom.get("guardian_name"):
			nom_entry["guardian_name"] = nom["guardian_name"]
		if nom.get("guardian_relation"):
			nom_entry["guardian_relation"] = nom["guardian_relation"]
		nominee_list.append(nom_entry)

	if client_id:
		validate_no_self_nomination(client_id, [frappe._dict(entry) for entry in nominee_list])
	validate_nominee_shares(nominee_list)
	return nominee_list


@frappe.whitelist(methods=["POST"])
def create_crm_investment(investment_doctype: str, payload: dict | str | None = None):
	"""Creates an Investment or Insurance record with total-100% nominee share & self-nomination validation."""
	_check_crm_permission()
	if investment_doctype not in INVESTMENT_PARENT_TYPES:
		frappe.throw(_("Unsupported investment type: {0}").format(investment_doctype))
	if not frappe.has_permission(investment_doctype, "create"):
		frappe.throw(
			_("You do not have permission to create {0}.").format(investment_doctype),
			frappe.PermissionError,
		)

	data = json.loads(payload) if isinstance(payload, str) else (payload or {})
	doc_dict = {"doctype": investment_doctype}

	client_id = data.get("client")
	doc_dict["client"] = client_id
	if client_id and frappe.db.exists("Client", client_id):
		client_info = frappe.db.get_value(
			"Client", client_id, ["client_name", "classification"], as_dict=True
		)
		if client_info:
			doc_dict["client_name"] = client_info.client_name
			if "client_classification" in [f.fieldname for f in frappe.get_meta(investment_doctype).fields]:
				doc_dict["client_classification"] = client_info.classification

	if "holding_type" in [f.fieldname for f in frappe.get_meta(investment_doctype).fields]:
		doc_dict["holding_type"] = data.get("holding_type") or "Single"
	if "through_us" in [f.fieldname for f in frappe.get_meta(investment_doctype).fields]:
		doc_dict["through_us"] = 1 if data.get("through_us", True) else 0
	if data.get("guardian"):
		doc_dict["guardian"] = data.get("guardian")

	if data.get("holders"):
		doc_dict["holders"] = [
			{"holder": h.get("holder") or h}
			for h in data["holders"]
			if (h.get("holder") if isinstance(h, dict) else h)
		]

	nominee_entries = _prepare_nominee_entries(client_id, data.get("nominees"))
	if not nominee_entries:
		frappe.throw(
			_("Please add at least one nominee before creating an investment."), frappe.MandatoryError
		)
	doc_dict["nominees"] = nominee_entries

	if investment_doctype == "MF Folio":
		doc_dict["amc"] = data.get("amc") or data.get("provider")
		doc_dict["is_existing_folio"] = 1 if data.get("is_existing_folio") else 0
		if data.get("folio_number"):
			doc_dict["folio_number"] = str(data["folio_number"]).strip()
		if data.get("folio_check_digits") not in (None, ""):
			doc_dict["folio_check_digits"] = int(data["folio_check_digits"])
	elif investment_doctype == "Fixed Investment":
		doc_dict["investment_type"] = data.get("investment_type") or "FD"
		doc_dict["investment_mode"] = data.get("investment_mode") or "Cumulative"
		doc_dict["provider"] = data.get("provider")
		doc_dict["amount"] = float(data.get("amount") or 0)
		doc_dict["period"] = int(data.get("period") or 12)
		doc_dict["roi"] = float(data.get("roi") or 0) if data.get("roi") else None
		doc_dict["fd_status"] = data.get("fd_status") or "Not Created"
		if data.get("scheme_name"):
			doc_dict["scheme_name"] = data["scheme_name"]
		if data.get("account_number"):
			doc_dict["account_number"] = data["account_number"]
	elif investment_doctype == "Post Office Investment":
		doc_dict["scheme_name"] = data.get("scheme_name")
		doc_dict["amount"] = float(data.get("amount") or 0)
		doc_dict["period"] = int(data.get("period") or 60)
		doc_dict["roi"] = float(data.get("roi") or 0) if data.get("roi") else None
		doc_dict["passbook_status"] = data.get("passbook_status") or "Not Created"
		if data.get("submit_branch"):
			doc_dict["submit_branch"] = data["submit_branch"]
		if data.get("account_number"):
			doc_dict["account_number"] = data["account_number"]
	elif investment_doctype == "Demat Account":
		doc_dict["company_name"] = data.get("company_name") or data.get("provider")
		doc_dict["dp_type"] = data.get("dp_type") or "CDSL"
		doc_dict["dp_id"] = data.get("dp_id")
		if data.get("client_id"):
			doc_dict["client_id"] = data["client_id"]
	elif investment_doctype == "Insurance Policy":
		doc_dict["proposer"] = data.get("proposer") or client_id
		doc_dict["is_for_self"] = 1 if data.get("is_for_self", True) else 0
		doc_dict["is_existing_policy"] = 1 if data.get("is_existing_policy") else 0
		doc_dict["insurance_type"] = data.get("insurance_type")
		doc_dict["provider"] = data.get("provider")
		doc_dict["sum_assured"] = float(data.get("sum_assured") or 0)
		doc_dict["premium"] = float(data.get("premium") or 0)
		doc_dict["period"] = int(data.get("period") or 1)
		doc_dict["period_type"] = data.get("period_type") or "Years"
		if data.get("policy_number"):
			doc_dict["policy_number"] = str(data["policy_number"]).strip()
		if data.get("start_date"):
			doc_dict["start_date"] = data["start_date"]
		if data.get("life_plan_name"):
			doc_dict["life_plan_name"] = str(data["life_plan_name"]).strip()
		if data.get("ppt") not in (None, ""):
			doc_dict["ppt"] = int(data["ppt"])
		if data.get("premium_mode"):
			doc_dict["premium_mode"] = data["premium_mode"]
		if data.get("health_plan_name"):
			doc_dict["health_plan_name"] = str(data["health_plan_name"]).strip()
		if data.get("health_type"):
			doc_dict["health_type"] = data["health_type"]
		if data.get("members"):
			doc_dict["members"] = [
				{
					"member_name": m.get("member_name") or m,
					"sum_assured": float(m.get("sum_assured") or doc_dict["sum_assured"])
					if isinstance(m, dict)
					else doc_dict["sum_assured"],
				}
				for m in data["members"]
				if (m.get("member_name") if isinstance(m, dict) else m)
			]
		elif data.get("health_type") in ("Floater", "Multi-Individual") and client_id:
			doc_dict["members"] = [{"member_name": client_id, "sum_assured": doc_dict["sum_assured"]}]
		if data.get("vehicle_number"):
			doc_dict["vehicle_number"] = str(data["vehicle_number"]).strip().upper()
		if data.get("vehicle_type"):
			doc_dict["vehicle_type"] = data["vehicle_type"]
		if data.get("desciption"):
			doc_dict["desciption"] = data["desciption"]
	elif investment_doctype == "SIF Folio":
		doc_dict["amc"] = data.get("amc") or data.get("provider")
		if data.get("folio_number"):
			doc_dict["folio_number"] = str(data["folio_number"]).strip()
		doc_dict["status"] = data.get("status") or "Active"
	elif investment_doctype == "SIF Investment":
		doc_dict["amc"] = data.get("amc") or data.get("provider")
		doc_dict["scheme_plan"] = data.get("scheme_plan")
		doc_dict["folio_number"] = data.get("folio_number")
		doc_dict["plan_type"] = data.get("plan_type") or "Regular"
		doc_dict["option_type"] = data.get("option_type") or "Growth"
		doc_dict["investment_amount"] = float(data.get("investment_amount") or 0)
		if data.get("investment_date"):
			doc_dict["investment_date"] = data["investment_date"]
		doc_dict["status"] = data.get("status") or "Active"
	elif investment_doctype == "PMS Investment":
		doc_dict["provider"] = data.get("provider")
		doc_dict["strategy_name"] = data.get("strategy_name")
		doc_dict["account_number"] = data.get("account_number")
		doc_dict["investment_amount"] = float(data.get("investment_amount") or 0)
		doc_dict["current_value"] = float(data.get("current_value") or 0)
		if data.get("start_date"):
			doc_dict["start_date"] = data["start_date"]
		doc_dict["status"] = data.get("status") or "Active"
	elif investment_doctype == "NPS Account":
		doc_dict["pran"] = data.get("pran")
		doc_dict["tier"] = data.get("tier") or "Tier I"
		doc_dict["pfm"] = data.get("pfm")
		doc_dict["investment_choice"] = data.get("investment_choice") or "Auto Choice"
		if data.get("auto_choice_lifecycle"):
			doc_dict["auto_choice_lifecycle"] = data["auto_choice_lifecycle"]
		doc_dict["contribution_amount"] = float(data.get("contribution_amount") or 0)
		if data.get("opening_date"):
			doc_dict["opening_date"] = data["opening_date"]
		doc_dict["status"] = data.get("status") or "Active"
	elif investment_doctype == "AIF Investment":
		doc_dict["provider"] = data.get("provider")
		doc_dict["fund_name"] = data.get("fund_name")
		doc_dict["aif_category"] = data.get("aif_category") or "Category II"
		doc_dict["commitment_amount"] = float(data.get("commitment_amount") or 0)
		doc_dict["drawdown_amount"] = float(data.get("drawdown_amount") or 0)
		doc_dict["current_value"] = float(data.get("current_value") or 0)
		if data.get("commitment_date"):
			doc_dict["commitment_date"] = data["commitment_date"]
		doc_dict["status"] = data.get("status") or "Active"

	doc = frappe.get_doc(doc_dict)
	doc.insert()
	return doc.as_dict()


@frappe.whitelist(methods=["POST"])
def assign_investment_nominee(
	investment_doctype: str,
	investment_name: str,
	nominee_type: str = "Client",
	nominee_name: str = "",
	relation: str = "",
	share_percent: float | int | str | None = None,
	nominees: list | str | None = None,
):
	"""Assigns one or more nominees to an existing Investment/Policy enforcing total share == 100% and self-nomination guard."""
	_check_crm_permission()
	if investment_doctype not in INVESTMENT_PARENT_TYPES:
		frappe.throw(_("Unsupported investment type: {0}").format(investment_doctype))
	if not frappe.has_permission(investment_doctype, "write"):
		frappe.throw(
			_("You do not have permission to update {0}.").format(investment_doctype),
			frappe.PermissionError,
		)

	doc = frappe.get_doc(investment_doctype, investment_name)

	if nominees is not None:
		raw_list = json.loads(nominees) if isinstance(nominees, str) else nominees
	else:
		if not nominee_name:
			frappe.throw(_("Nominee is required."), frappe.MandatoryError)
		raw_list = [
			{
				"nominee_type": nominee_type or "Client",
				"nominee_name": nominee_name,
				"relation": relation,
				"share_percent": share_percent,
			}
		]

	if not raw_list:
		frappe.throw(_("At least one nominee is required."), frappe.MandatoryError)

	nominee_entries = _prepare_nominee_entries(doc.client, raw_list)
	for entry in nominee_entries:
		if not entry.get("relation"):
			frappe.throw(_("Relationship is required for every nominee."), frappe.MandatoryError)

	doc.set("nominees", nominee_entries)
	doc.save()

	first = nominee_entries[0]
	return {
		"parenttype": investment_doctype,
		"parent": doc.name,
		"client": doc.client,
		"nominee_type": first["nominee_type"],
		"nominee_name": first["nominee_name"],
		"relation": first["relation"],
		"share_percent": first["share_percent"],
		"nominees": nominee_entries,
	}


@frappe.whitelist()
def get_crm_beneficiaries():
	"""List all Beneficiary records for UBO selection and Beneficiary management."""
	_check_crm_permission()
	return frappe.get_all(
		"Beneficiary",
		fields=[
			"name",
			"beneficiary_name",
			"pan",
			"dob",
			"mobile_no",
			"email",
			"party",
			"client",
			"client_status",
		],
		order_by="creation desc",
	)


@frappe.whitelist()
def create_crm_beneficiary(payload: dict | str | None = None):
	"""Create a standalone Beneficiary record (resolving/creating Party first via before_insert)."""
	_check_crm_permission()
	data = json.loads(payload) if isinstance(payload, str) else (payload or {})
	doc = frappe.get_doc(
		{
			"doctype": "Beneficiary",
			"beneficiary_name": (data.get("beneficiary_name") or "").strip(),
			"pan": (data.get("pan") or "").strip().upper() or None,
			"dob": data.get("dob") or None,
			"mobile_no": (data.get("mobile_no") or "").strip() or None,
			"email": (data.get("email") or "").strip() or None,
		}
	)
	doc.insert()
	return doc.as_dict()


_MERGE_LINK_TARGETS = [
	("MF Folio", "client"),
	("SIF Folio", "client"),
	("SIF Investment", "client"),
	("Fixed Investment", "client"),
	("Post Office Investment", "client"),
	("Demat Account", "client"),
	("Insurance Policy", "client"),
	("Insurance Policy", "proposer"),
	("PMS Investment", "client"),
	("NPS Account", "client"),
	("AIF Investment", "client"),
	("Renewal", "client"),
	("Lead", "converted_client"),
	("Lead", "client"),
	("Task", "related_client"),
	("CRM Interaction", "related_client"),
	("Risk Profiler Submission", "client"),
	("Client Onboarding Submission", "client"),
	("Appointment", "client"),
	("Nominee", "client"),
	("Family Member", "client"),
]

_CLIENT_MERGEABLE_SCALAR_FIELDS = (
	"label",
	"pan",
	"dob",
	"incorporation_date",
	"pob",
	"primary_mobile",
	"whatsapp_number",
	"alternate_mobile_no",
	"primary_email",
	"gender",
	"proprietor",
	"client_image",
	"client_owner",
	"acquisition_source",
	"onboarding_date",
	"lead",
	"family",
	"family_role",
	"organization",
	"notes",
	"latest_remark",
	"last_contacted_on",
	"last_contacted_by",
	"investor_category",
	"risk_profile",
	"investment_objectives",
	"investment_horizon",
	"investment_experience",
	"occupation",
	"pep_status",
	"address_type",
	"npo_darpan_reg_no",
	"net_worth_as_on",
)

_CLIENT_MERGEABLE_NUMERIC_FIELDS = ("investment_capacity", "net_worth")

_SUBMISSION_MERGEABLE_FIELDS = (
	"lead",
	"full_name",
	"first_name",
	"last_name",
	"salutation",
	"email",
	"mobile_no",
	"alternate_mobile_no",
	"pan",
	"pan_verification_status",
	"dob",
	"gender",
	"address_line1",
	"address_line2",
	"city",
	"state",
	"pincode",
	"country",
	"investor_category",
	"investment_horizon",
	"investment_experience",
	"investment_capacity",
	"investment_objectives",
	"income_slab",
	"place_of_birth",
	"occupation",
	"nominee_name",
	"nominee_relationship",
	"nominee_dob",
	"statement_name",
	"nominee_id_type",
	"nominee_id_number",
	"nominee_mobile",
	"nominee_email",
	"nominee_address",
	"guardian_name",
	"guardian_relationship",
	"guardian_pan",
	"bank_entry_method",
	"bank_name",
	"bank_account_no",
	"bank_ifsc",
	"bank_proof_file",
)


def _is_merge_field_empty(val, numeric: bool = False) -> bool:
	if val is None:
		return True
	if isinstance(val, str):
		return val.strip() == ""
	if numeric:
		try:
			return float(val) == 0.0
		except (TypeError, ValueError):
			return True
	return False


def _norm_merge_phone_digits(val: str | None) -> str:
	if not val:
		return ""
	digits = "".join(ch for ch in str(val) if ch.isdigit())
	return digits[-10:] if len(digits) >= 10 else digits


@frappe.whitelist()
def check_duplicate_clients(
	client_name: str | None = None,
	pan: str | None = None,
	primary_mobile: str | None = None,
	primary_email: str | None = None,
	dob: str | None = None,
):
	"""Return potential duplicate non-merged clients without blocking creation."""
	_check_crm_permission()
	or_filters = []
	if pan and pan.strip():
		or_filters.append(["pan", "=", pan.strip().upper()])
	if primary_mobile and primary_mobile.strip():
		or_filters.append(["primary_mobile", "like", f"%{primary_mobile.strip()[-10:]}%"])
	if primary_email and primary_email.strip():
		or_filters.append(["primary_email", "=", primary_email.strip().lower()])
	if client_name and client_name.strip():
		or_filters.append(["client_name", "like", f"%{client_name.strip()}%"])
	if not or_filters:
		return []
	return frappe.get_all(
		"Client",
		filters={"is_merged": 0},
		or_filters=or_filters,
		fields=[
			"name",
			"client_name",
			"type",
			"classification",
			"pan",
			"primary_mobile",
			"primary_email",
			"dob",
		],
		limit_page_length=10,
	)


@frappe.whitelist()
def merge_clients(source_client: str, target_client: str):
	"""Reversibly merge source_client into target_client, filling empty primary fields and appending investments/insurance."""
	_check_crm_permission()
	if not frappe.has_permission("Client", "write"):
		frappe.throw(_("You do not have permission to merge Clients."), frappe.PermissionError)
	if not source_client or not target_client:
		frappe.throw(_("Both source and primary clients are required."), frappe.ValidationError)
	if source_client == target_client:
		frappe.throw(_("Cannot merge a Client into itself."), frappe.ValidationError)

	src = frappe.get_doc("Client", source_client)
	tgt = frappe.get_doc("Client", target_client)

	if getattr(src, "is_merged", 0):
		frappe.throw(_("Client {0} is already merged.").format(source_client), frappe.ValidationError)
	if getattr(tgt, "is_merged", 0):
		frappe.throw(
			_("Target Client {0} is already merged into another client.").format(target_client),
			frappe.ValidationError,
		)
	if src.pan and tgt.pan and src.pan.strip().upper() != tgt.pan.strip().upper():
		frappe.throw(
			_("Cannot merge Clients with conflicting PANs ({0} vs {1}).").format(src.pan, tgt.pan),
			frappe.ValidationError,
		)

	# Snapshot source before marking merged and backfill target empty fields (keeping primary values first).
	src_snapshot = {
		"name": src.name,
		"client_name": src.client_name,
		"type": src.type,
		"classification": src.classification,
		"pan": src.pan,
		"dob": str(src.dob) if src.dob else None,
		"incorporation_date": str(src.incorporation_date)
		if getattr(src, "incorporation_date", None)
		else None,
		"primary_mobile": src.primary_mobile,
		"primary_email": src.primary_email,
	}

	# Mark source as merged first so Client.validate_pan() does not flag source as a live duplicate if PAN is copied.
	frappe.db.set_value(
		"Client",
		source_client,
		{"is_merged": 1, "merged_into": target_client},
		update_modified=False,
	)

	target_prev_scalars = {}
	tgt_had_empty_pan = _is_merge_field_empty(tgt.get("pan"))
	tgt_had_empty_phone_table = not bool(tgt.get("phone_numbers"))
	tgt_had_empty_email_table = not bool(tgt.get("email_addresses"))

	for fieldname in _CLIENT_MERGEABLE_SCALAR_FIELDS:
		if not tgt.meta.has_field(fieldname) or not src.meta.has_field(fieldname):
			continue
		tgt_val = tgt.get(fieldname)
		src_val = src.get(fieldname)
		if _is_merge_field_empty(tgt_val) and not _is_merge_field_empty(src_val):
			target_prev_scalars[fieldname] = str(tgt_val) if hasattr(tgt_val, "isoformat") else tgt_val
			tgt.set(fieldname, src_val)

	for fieldname in _CLIENT_MERGEABLE_NUMERIC_FIELDS:
		if not tgt.meta.has_field(fieldname) or not src.meta.has_field(fieldname):
			continue
		tgt_val = tgt.get(fieldname)
		src_val = src.get(fieldname)
		if _is_merge_field_empty(tgt_val, numeric=True) and not _is_merge_field_empty(src_val, numeric=True):
			target_prev_scalars[fieldname] = tgt_val
			tgt.set(fieldname, src_val)

	if tgt_had_empty_pan and src.get("pan") and src.get("pan_verification_status"):
		if tgt.get("pan_verification_status") in (None, "", "Unverified"):
			target_prev_scalars["pan_verification_status"] = tgt.get("pan_verification_status")
			tgt.pan_verification_status = src.pan_verification_status

	if _is_merge_field_empty(tgt.get("alternate_mobile_no")) and src.get("primary_mobile"):
		if _norm_merge_phone_digits(src.primary_mobile) != _norm_merge_phone_digits(
			tgt.get("primary_mobile")
		):
			target_prev_scalars["alternate_mobile_no"] = tgt.get("alternate_mobile_no")
			tgt.alternate_mobile_no = src.primary_mobile

	# Append additional distinct phone numbers from source without overriding primary number.
	existing_phone_keys = {
		_norm_merge_phone_digits(r.phone) for r in (tgt.get("phone_numbers") or []) if r.phone
	}
	if tgt_had_empty_phone_table and tgt.get("primary_mobile"):
		pm_key = _norm_merge_phone_digits(tgt.primary_mobile)
		tgt.append(
			"phone_numbers",
			{
				"phone": tgt.primary_mobile,
				"is_primary_phone": 1,
				"is_primary_whatsapp": 1 if getattr(tgt, "is_whatsapp_no", 0) else 0,
			},
		)
		existing_phone_keys.add(pm_key)

	added_phones = []
	src_phone_candidates = [r.phone for r in (src.get("phone_numbers") or []) if r.phone] + [
		src.get("primary_mobile"),
		src.get("whatsapp_number"),
		src.get("alternate_mobile_no"),
	]
	for raw_phone in src_phone_candidates:
		if not raw_phone or raw_phone == "+91-":
			continue
		pkey = _norm_merge_phone_digits(raw_phone)
		if pkey and pkey not in existing_phone_keys:
			existing_phone_keys.add(pkey)
			tgt.append(
				"phone_numbers",
				{"phone": raw_phone, "is_primary_phone": 0, "is_primary_whatsapp": 0},
			)
			added_phones.append(raw_phone)

	# Append additional distinct email addresses from source without overriding primary email.
	existing_emails = {
		str(r.email_id).strip().lower() for r in (tgt.get("email_addresses") or []) if r.email_id
	}
	if tgt_had_empty_email_table and tgt.get("primary_email"):
		pe = str(tgt.primary_email).strip().lower()
		tgt.append("email_addresses", {"email_id": pe, "is_primary": 1})
		existing_emails.add(pe)

	added_emails = []
	src_email_candidates = [r.email_id for r in (src.get("email_addresses") or []) if r.email_id] + [
		src.get("primary_email")
	]
	for raw_email in src_email_candidates:
		if not raw_email or not str(raw_email).strip():
			continue
		em = str(raw_email).strip().lower()
		if em not in existing_emails:
			existing_emails.add(em)
			tgt.append("email_addresses", {"email_id": em, "is_primary": 0})
			added_emails.append(em)

	added_ubos = []
	if tgt.type == "Organization" and tgt.classification != "Hindu Undivided Family (HUF)":
		existing_ubos = {(r.ubo_type or "Client", r.ubo) for r in (tgt.get("ubos") or []) if r.ubo}
		for row in src.get("ubos") or []:
			if not row.ubo or row.ubo == tgt.name:
				continue
			key = (getattr(row, "ubo_type", None) or "Client", row.ubo)
			if key not in existing_ubos:
				existing_ubos.add(key)
				tgt.append("ubos", {"ubo_type": key[0], "ubo": key[1]})
				added_ubos.append({"ubo_type": key[0], "ubo": key[1]})

	if target_prev_scalars or added_phones or added_emails or added_ubos:
		tgt.save(ignore_permissions=True)

	# Backfill empty fields on Primary Client's Client Onboarding Submission (if both exist).
	tgt_sub = _get_client_submission_doc(target_client, tgt)
	src_sub = _get_client_submission_doc(source_client, src)
	target_submission_prev = {}
	if tgt_sub and src_sub and tgt_sub.name != src_sub.name:
		sub_prev_fields = {}
		for fname in _SUBMISSION_MERGEABLE_FIELDS:
			if not tgt_sub.meta.has_field(fname) or not src_sub.meta.has_field(fname):
				continue
			tval = tgt_sub.get(fname)
			sval = src_sub.get(fname)
			if _is_merge_field_empty(tval) and not _is_merge_field_empty(sval):
				sub_prev_fields[fname] = str(tval) if hasattr(tval, "isoformat") else tval
				tgt_sub.set(fname, sval)
		if sub_prev_fields:
			tgt_sub.save(ignore_permissions=True)
			target_submission_prev = {"name": tgt_sub.name, "fields": sub_prev_fields}

	# Check primary Address before moving source Address Dynamic Links.
	tgt_addresses = _get_client_linked_addresses(target_client)
	src_addresses = _get_client_linked_addresses(source_client)
	target_address_prev = {}
	demoted_primary_addresses = []
	if tgt_addresses and src_addresses:
		tgt_primary = tgt_addresses[0]
		src_primary = src_addresses[0]
		addr_updates = {}
		addr_prev = {}
		for af in ("address_line1", "address_line2", "city", "state", "pincode", "country"):
			t_aval = tgt_primary.get(af)
			s_aval = src_primary.get(af)
			t_empty = _is_merge_field_empty(t_aval) or (af == "city" and str(t_aval).strip() == "-")
			s_empty = _is_merge_field_empty(s_aval) or (af == "city" and str(s_aval).strip() == "-")
			if t_empty and not s_empty:
				addr_prev[af] = t_aval
				addr_updates[af] = s_aval
		if addr_updates:
			frappe.db.set_value("Address", tgt_primary["name"], addr_updates, update_modified=False)
			target_address_prev = {"name": tgt_primary["name"], "fields": addr_prev}

		if tgt_primary.get("is_primary_address"):
			for s_addr in src_addresses:
				if s_addr.get("is_primary_address"):
					frappe.db.set_value(
						"Address", s_addr["name"], "is_primary_address", 0, update_modified=False
					)
					demoted_primary_addresses.append(s_addr["name"])

	moved_links = []
	for dt, field in _MERGE_LINK_TARGETS:
		if not frappe.db.exists("DocType", dt):
			continue
		meta = frappe.get_meta(dt)
		if not meta.has_field(field):
			continue
		rows = frappe.get_all(dt, filters={field: source_client}, pluck="name")
		label_field = None
		if field == "client" and meta.has_field("client_name"):
			label_field = "client_name"
		elif field == "proposer" and meta.has_field("proposer_name"):
			label_field = "proposer_name"

		for rname in rows:
			entry = {"doctype": dt, "name": rname, "field": field, "prev": source_client}
			if label_field:
				entry["prev_label_field"] = label_field
				entry["prev_label_value"] = frappe.db.get_value(dt, rname, label_field)
				frappe.db.set_value(
					dt,
					rname,
					{field: target_client, label_field: tgt.client_name},
					update_modified=False,
				)
			else:
				frappe.db.set_value(dt, rname, field, target_client, update_modified=False)
			moved_links.append(entry)

	# Append Service Requests linked via Dynamic Link fields (service_entity='Client', service_item=source_client)
	if frappe.db.exists("DocType", "Service Request"):
		sr_names = frappe.get_all(
			"Service Request",
			filters={"service_entity": "Client", "service_item": source_client},
			pluck="name",
		)
		for sr_name in sr_names:
			frappe.db.set_value(
				"Service Request", sr_name, "service_item", target_client, update_modified=False
			)
			moved_links.append(
				{
					"doctype": "Service Request",
					"name": sr_name,
					"field": "service_item",
					"prev": source_client,
				}
			)

	# Append Guardian / Joint Holder / Insurance Member references on investments & insurance
	for dt in ("MF Folio", "Fixed Investment", "Post Office Investment"):
		if frappe.db.exists("DocType", dt) and frappe.get_meta(dt).has_field("guardian"):
			g_rows = frappe.get_all(dt, filters={"guardian": source_client}, fields=["name", "client"])
			for grow in g_rows:
				if grow.client == target_client:
					continue
				frappe.db.set_value(dt, grow.name, "guardian", target_client, update_modified=False)
				moved_links.append(
					{"doctype": dt, "name": grow.name, "field": "guardian", "prev": source_client}
				)

	if frappe.db.exists("DocType", "Investment Joint Holder"):
		jh_rows = frappe.get_all(
			"Investment Joint Holder",
			filters={"holder": source_client},
			fields=["name", "parenttype", "parent"],
		)
		for jh in jh_rows:
			parent_client = (
				frappe.db.get_value(jh.parenttype, jh.parent, "client")
				if jh.parenttype and jh.parent
				else None
			)
			if parent_client == target_client:
				continue
			if frappe.db.exists(
				"Investment Joint Holder",
				{"parenttype": jh.parenttype, "parent": jh.parent, "holder": target_client},
			):
				continue
			frappe.db.set_value(
				"Investment Joint Holder", jh.name, "holder", target_client, update_modified=False
			)
			moved_links.append(
				{
					"doctype": "Investment Joint Holder",
					"name": jh.name,
					"field": "holder",
					"prev": source_client,
				}
			)

	if frappe.db.exists("DocType", "Insurance Member"):
		im_rows = frappe.get_all(
			"Insurance Member",
			filters={"member_name": source_client},
			fields=["name", "parenttype", "parent"],
		)
		for im in im_rows:
			if frappe.db.exists(
				"Insurance Member",
				{"parenttype": im.parenttype, "parent": im.parent, "member_name": target_client},
			):
				continue
			frappe.db.set_value(
				"Insurance Member", im.name, "member_name", target_client, update_modified=False
			)
			moved_links.append(
				{
					"doctype": "Insurance Member",
					"name": im.name,
					"field": "member_name",
					"prev": source_client,
				}
			)

	# Move Address & Contact Dynamic Links
	for parenttype in ("Address", "Contact"):
		dl_names = frappe.get_all(
			"Dynamic Link",
			filters={"link_doctype": "Client", "link_name": source_client, "parenttype": parenttype},
			pluck="name",
		)
		for dl_name in dl_names:
			frappe.db.set_value("Dynamic Link", dl_name, "link_name", target_client, update_modified=False)
			moved_links.append(
				{"doctype": "Dynamic Link", "name": dl_name, "field": "link_name", "prev": source_client}
			)

	snapshot = {
		"source_client": src_snapshot,
		"moved_links": moved_links,
		"target_prev_scalars": target_prev_scalars,
		"target_added_phones": added_phones,
		"target_added_emails": added_emails,
		"target_added_ubos": added_ubos,
		"target_submission_prev": target_submission_prev,
		"target_address_prev": target_address_prev,
		"demoted_primary_addresses": demoted_primary_addresses,
	}

	log = frappe.get_doc(
		{
			"doctype": "Client Merge Log",
			"primary_client": target_client,
			"merged_client": source_client,
			"status": "Merged",
			"merged_by": frappe.session.user,
			"merged_on": frappe.utils.now_datetime(),
			"snapshot_json": json.dumps(snapshot),
		}
	)
	log.insert(ignore_permissions=True)

	return {
		"merge_log": log.name,
		"primary_client": target_client,
		"merged_client": source_client,
		"moved_count": len(moved_links),
	}


@frappe.whitelist()
def get_merged_clients(primary_client: str):
	"""Return all active merged clients for a primary client."""
	_check_crm_permission()
	logs = frappe.get_all(
		"Client Merge Log",
		filters={"primary_client": primary_client, "status": "Merged"},
		fields=["name", "merged_client", "merged_by", "merged_on", "snapshot_json"],
		order_by="merged_on desc",
	)
	result = []
	for l in logs:
		snap = json.loads(l.snapshot_json or "{}")
		result.append(
			{
				"merge_log": l.name,
				"merged_client": l.merged_client,
				"merged_by": l.merged_by,
				"merged_on": str(l.merged_on),
				"details": snap.get("source_client") or {},
				"moved_count": len(snap.get("moved_links") or []),
			}
		)
	return result


@frappe.whitelist()
def demerge_client(merge_log: str):
	"""Restore a merged client, its originally moved linked records, and revert backfilled primary fields."""
	_check_crm_permission()
	if not frappe.has_permission("Client", "write"):
		frappe.throw(_("You do not have permission to de-merge Clients."), frappe.PermissionError)

	log = frappe.get_doc("Client Merge Log", merge_log)
	if log.status != "Merged":
		frappe.throw(_("This merge record has already been de-merged."), frappe.ValidationError)

	snap = json.loads(log.snapshot_json or "{}")
	for item in snap.get("moved_links") or []:
		if frappe.db.exists(item["doctype"], item["name"]):
			restore_val = item.get("prev", log.merged_client)
			updates = {item["field"]: restore_val}
			if item.get("prev_label_field"):
				updates[item["prev_label_field"]] = item.get("prev_label_value")
			frappe.db.set_value(item["doctype"], item["name"], updates, update_modified=False)

	for addr_name in snap.get("demoted_primary_addresses") or []:
		if frappe.db.exists("Address", addr_name):
			frappe.db.set_value("Address", addr_name, "is_primary_address", 1, update_modified=False)

	addr_prev = snap.get("target_address_prev") or {}
	if addr_prev.get("name") and addr_prev.get("fields") and frappe.db.exists("Address", addr_prev["name"]):
		frappe.db.set_value("Address", addr_prev["name"], addr_prev["fields"], update_modified=False)

	sub_prev = snap.get("target_submission_prev") or {}
	if (
		sub_prev.get("name")
		and sub_prev.get("fields")
		and frappe.db.exists("Client Onboarding Submission", sub_prev["name"])
	):
		frappe.db.set_value(
			"Client Onboarding Submission", sub_prev["name"], sub_prev["fields"], update_modified=False
		)

	prev_scalars = snap.get("target_prev_scalars") or {}
	added_phones = set(snap.get("target_added_phones") or [])
	added_emails = {str(e).strip().lower() for e in (snap.get("target_added_emails") or [])}
	added_ubos = {
		(u.get("ubo_type") or "Client", u.get("ubo")) for u in (snap.get("target_added_ubos") or [])
	}
	if (prev_scalars or added_phones or added_emails or added_ubos) and frappe.db.exists(
		"Client", log.primary_client
	):
		if prev_scalars:
			frappe.db.set_value("Client", log.primary_client, prev_scalars, update_modified=False)
		if added_phones:
			frappe.db.delete(
				"Client Phone Number",
				{"parent": log.primary_client, "phone": ["in", list(added_phones)], "is_primary_phone": 0},
			)
		if "primary_mobile" in prev_scalars and not prev_scalars["primary_mobile"]:
			frappe.db.delete("Client Phone Number", {"parent": log.primary_client})
		if added_emails:
			frappe.db.delete(
				"Contact Email",
				{"parent": log.primary_client, "email_id": ["in", list(added_emails)], "is_primary": 0},
			)
		if "primary_email" in prev_scalars and not prev_scalars["primary_email"]:
			frappe.db.delete("Contact Email", {"parent": log.primary_client})
		if added_ubos:
			for utype, ubo_id in added_ubos:
				frappe.db.delete(
					"Client UBO",
					{"parent": log.primary_client, "ubo_type": utype, "ubo": ubo_id},
				)

	frappe.db.set_value(
		"Client",
		log.merged_client,
		{"is_merged": 0, "merged_into": None},
		update_modified=False,
	)
	frappe.db.set_value(
		"Client Merge Log",
		log.name,
		{
			"status": "Demerged",
			"demerged_by": frappe.session.user,
			"demerged_on": frappe.utils.now_datetime(),
		},
		update_modified=False,
	)
	return {"restored_client": log.merged_client, "primary_client": log.primary_client}
