from decimal import Decimal, InvalidOperation

import frappe


def _norm_str(val):
	return str(val).strip().lower() if val else ""


def _norm_pan(val):
	return str(val).strip().upper() if val else ""


def _norm_mobile(val):
	if not val:
		return ""
	digits = "".join(ch for ch in str(val) if ch.isdigit())
	return digits[-10:] if len(digits) >= 10 else digits


def _is_strong_match(c_pan, c_mob, c_email, c_name, c_dob, r_pan, r_mob, r_email, r_name, r_dob):
	if c_pan and r_pan:
		return c_pan == r_pan
	if not c_name or not r_name or c_name != r_name:
		return False
	if c_mob and r_mob and c_mob == r_mob:
		return True
	if c_email and r_email and c_email == r_email:
		return True
	if c_dob and r_dob and str(c_dob) == str(r_dob):
		return True
	return False


def sync_client_identity_across_crm(client_doc):
	"""Synchronize Client existence and lifecycle status across Nominee and Family Member."""
	if frappe.flags.get("in_client_identity_sync"):
		return
	frappe.flags.in_client_identity_sync = True
	try:
		c_pan = _norm_pan(getattr(client_doc, "pan", None))
		c_mob = _norm_mobile(getattr(client_doc, "primary_mobile", None))
		c_email = _norm_str(getattr(client_doc, "primary_email", None))
		c_name = _norm_str(getattr(client_doc, "client_name", None))
		c_dob = getattr(client_doc, "dob", None)
		c_status = getattr(client_doc, "status", None) or "Active"

		# 1. Sync Nominee records
		nominees = frappe.get_all(
			"Nominee",
			fields=["name", "nominee_name", "dob", "pan", "mobile_no", "email", "client", "status"],
		)
		for nom in nominees:
			matched = nom.client == client_doc.name or (
				not nom.client
				and _is_strong_match(
					c_pan,
					c_mob,
					c_email,
					c_name,
					c_dob,
					_norm_pan(nom.pan),
					_norm_mobile(nom.mobile_no),
					_norm_str(nom.email),
					_norm_str(nom.nominee_name),
					nom.dob,
				)
			)
			if matched and (nom.client != client_doc.name or nom.status != c_status):
				frappe.db.set_value(
					"Nominee",
					nom.name,
					{"client": client_doc.name, "status": c_status},
					update_modified=False,
				)

		# 2. Sync Family Member records
		members = frappe.get_all(
			"Family Member",
			fields=["name", "member_name", "dob", "pan", "mobile_no", "email", "client", "status"],
		)
		for fm in members:
			matched = fm.client == client_doc.name or (
				not fm.client
				and _is_strong_match(
					c_pan,
					c_mob,
					c_email,
					c_name,
					c_dob,
					_norm_pan(fm.pan),
					_norm_mobile(fm.mobile_no),
					_norm_str(fm.email),
					_norm_str(fm.member_name),
					fm.dob,
				)
			)
			if matched:
				if fm.client != client_doc.name or fm.status != c_status:
					frappe.db.set_value(
						"Family Member",
						fm.name,
						{"client": client_doc.name, "status": c_status},
						update_modified=False,
					)
				frappe.db.set_value(
					"Family Member Entry",
					{"member_type": "Family Member", "member_contact": fm.name},
					"client_status",
					c_status,
					update_modified=False,
				)

		# 3. Sync Lead conversion if Client was created from a Lead or shares a Party with a Lead
		lead_names = set()
		if getattr(client_doc, "lead", None) and frappe.db.exists("Lead", client_doc.lead):
			lead_names.add(client_doc.lead)
		if getattr(client_doc, "party", None):
			for ln in frappe.get_all("Lead", filters={"party": client_doc.party}, pluck="name"):
				lead_names.add(ln)

		for lead_name in lead_names:
			lead_row = frappe.db.get_value("Lead", lead_name, ["status", "converted_client"], as_dict=True)
			if lead_row and (lead_row.status != "Converted" or not lead_row.converted_client):
				frappe.db.set_value(
					"Lead",
					lead_name,
					{
						"converted_client": client_doc.name,
						"client": client_doc.name,
						"status": "Converted",
						"converted_on": frappe.utils.nowdate(),
					},
					update_modified=False,
				)
	finally:
		frappe.flags.in_client_identity_sync = False


def sync_record_with_existing_client(doc, name_field):
	"""On Nominee/Family Member validate, link to an existing Client if a strong match exists."""
	if doc.client and frappe.db.exists("Client", doc.client):
		doc.status = frappe.db.get_value("Client", doc.client, "status") or "Active"
		return

	r_pan = _norm_pan(getattr(doc, "pan", None))
	r_mob = _norm_mobile(getattr(doc, "mobile_no", None))
	r_email = _norm_str(getattr(doc, "email", None))
	r_name = _norm_str(getattr(doc, name_field, None))
	r_dob = getattr(doc, "dob", None)

	if r_pan:
		match = frappe.db.get_value("Client", {"pan": r_pan}, ["name", "status"], as_dict=True)
		if match:
			doc.client = match.name
			doc.status = match.status or "Active"
			return

	if r_name and (r_mob or r_email or r_dob):
		candidates = frappe.get_all(
			"Client",
			filters={"client_name": ["like", getattr(doc, name_field)]},
			fields=["name", "status", "client_name", "dob", "pan", "primary_mobile", "primary_email"],
		)
		for c in candidates:
			if _is_strong_match(
				_norm_pan(c.pan),
				_norm_mobile(c.primary_mobile),
				_norm_str(c.primary_email),
				_norm_str(c.client_name),
				c.dob,
				r_pan,
				r_mob,
				r_email,
				r_name,
				r_dob,
			):
				doc.client = c.name
				doc.status = c.status or "Active"
				return

	doc.status = "Not a Client"


@frappe.whitelist()
def reconcile_all_client_identities():
	"""Reconcile all existing Nominee and Family Member records against existing Clients."""
	clients = frappe.get_all(
		"Client",
		fields=[
			"name",
			"client_name",
			"status",
			"dob",
			"pan",
			"primary_mobile",
			"primary_email",
			"party",
			"lead",
		],
	)
	for c in clients:
		sync_client_identity_across_crm(c)
	frappe.db.commit()
	return {"reconciled_clients": len(clients)}


def is_same_person(investor_client: str, nominee_type: str, nominee_name: str) -> bool:
	if not investor_client or not nominee_name:
		return False
	if nominee_type == "Client":
		return nominee_name == investor_client
	if nominee_type in ("Nominee", "Family Member"):
		name_col = "nominee_name" if nominee_type == "Nominee" else "member_name"
		nom = frappe.db.get_value(
			nominee_type,
			nominee_name,
			["client", name_col, "dob", "pan", "mobile_no", "email"],
			as_dict=True,
		)
		if not nom:
			return False
		if nom.client and nom.client == investor_client:
			return True
		inv = frappe.db.get_value(
			"Client",
			investor_client,
			["client_name", "dob", "pan", "primary_mobile", "primary_email"],
			as_dict=True,
		)
		if not inv:
			return False
		return _is_strong_match(
			_norm_pan(inv.pan),
			_norm_mobile(inv.primary_mobile),
			_norm_str(inv.primary_email),
			_norm_str(inv.client_name),
			inv.dob,
			_norm_pan(nom.pan),
			_norm_mobile(nom.mobile_no),
			_norm_str(nom.email),
			_norm_str(nom.get(name_col)),
			nom.dob,
		)
	return False


def validate_nominee_shares(nominees) -> Decimal:
	"""Validate individual (>0, <=100) and combined (== 100%) nominee share percentages safely using Decimal."""
	if not nominees:
		return Decimal("0")

	total = Decimal("0")
	for row in nominees:
		raw_share = row.get("share_percent") if isinstance(row, dict) else getattr(row, "share_percent", None)
		if raw_share in (None, ""):
			frappe.throw(
				frappe._("Share Percentage is required for every nominee and must be greater than 0%."),
				frappe.ValidationError,
			)
		try:
			share = Decimal(str(round(float(raw_share), 6)))
		except (ValueError, TypeError, InvalidOperation):
			frappe.throw(
				frappe._("Invalid nominee share percentage: {0}.").format(raw_share),
				frappe.ValidationError,
			)
		if share <= 0 or share > 100:
			frappe.throw(
				frappe._("Each nominee's share percentage must be greater than 0% and at most 100%."),
				frappe.ValidationError,
			)
		total += share

	if total != Decimal("100"):
		total_str = f"{total.quantize(Decimal('0.01')).normalize():f}" if total % 1 else str(int(total))
		frappe.throw(
			frappe._("Total share percentage of nominees must equal 100% (currently {0}%).").format(
				total_str
			),
			frappe.ValidationError,
		)
	return total


def validate_no_self_nomination(investor_client: str, nominees) -> None:
	if not investor_client or not nominees:
		return
	for row in nominees:
		n_type = getattr(row, "nominee_type", None) or "Client"
		n_name = getattr(row, "nominee_name", None)
		if is_same_person(investor_client, n_type, n_name):
			frappe.throw(
				frappe._("An investor cannot be their own nominee. Please select another person."),
				frappe.ValidationError,
			)


@frappe.whitelist()
def check_self_nomination(investor_client: str = "", nominee_type: str = "Client", nominee_name: str = ""):
	return {"is_self": is_same_person(investor_client, nominee_type, nominee_name)}
