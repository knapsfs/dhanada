import frappe

from dhanada.knaps_crm.client_sync import _is_strong_match, _norm_mobile, _norm_pan, _norm_str


def _extract_identity(doc):
	dt = doc.doctype
	if dt == "Client":
		name = getattr(doc, "client_name", None)
		ptype = (
			"Individual" if (getattr(doc, "type", None) or "Individual") == "Individual" else "Organization"
		)
		dob = getattr(doc, "dob", None) if ptype == "Individual" else None
		doi = getattr(doc, "date_of_incorporation", None) if ptype == "Organization" else None
		gender = getattr(doc, "gender", None) if ptype == "Individual" else None
		pan = getattr(doc, "pan", None)
		mob = getattr(doc, "primary_mobile", None) or getattr(doc, "mobile_no", None)
		email = getattr(doc, "primary_email", None) or getattr(doc, "email", None)
	elif dt == "Nominee":
		name = getattr(doc, "nominee_name", None)
		ptype = "Individual"
		dob = getattr(doc, "dob", None)
		doi = None
		gender = getattr(doc, "gender", None)
		pan = getattr(doc, "pan", None)
		mob = getattr(doc, "mobile_no", None)
		email = getattr(doc, "email", None)
	elif dt == "Family Member":
		name = getattr(doc, "member_name", None)
		ptype = "Individual"
		dob = getattr(doc, "dob", None)
		doi = None
		gender = getattr(doc, "gender", None)
		pan = getattr(doc, "pan", None)
		mob = getattr(doc, "mobile_no", None)
		email = getattr(doc, "email", None)
	elif dt == "Beneficiary":
		name = getattr(doc, "beneficiary_name", None)
		ptype = "Individual"
		dob = getattr(doc, "dob", None)
		doi = None
		gender = None
		pan = getattr(doc, "pan", None)
		mob = getattr(doc, "mobile_no", None)
		email = getattr(doc, "email", None)
	else:  # Lead
		name = getattr(doc, "lead_name", None) or getattr(doc, "first_name", None)
		ptype = "Individual"
		dob = getattr(doc, "dob", None)
		doi = None
		gender = getattr(doc, "gender", None)
		pan = getattr(doc, "pan", None)
		mob = getattr(doc, "mobile_no", None)
		email = getattr(doc, "email", None)
	return (name or "").strip(), ptype, dob, doi, gender, _norm_pan(pan), _norm_mobile(mob), _norm_str(email)


def _backfill_party_fields(party_name, name, ptype, dob, doi, gender, pan, mob, email):
	"""Populate missing identity fields on an existing Party without overwriting valid data."""
	if not party_name:
		return
	updates = {}
	existing = frappe.db.get_value(
		"Party",
		party_name,
		[
			"party_name",
			"party_type",
			"dob",
			"date_of_incorporation",
			"gender",
			"pan",
			"primary_mobile",
			"primary_email",
		],
		as_dict=True,
	)
	if not existing:
		return
	if not existing.party_name and name:
		updates["party_name"] = name
	if not existing.party_type and ptype:
		updates["party_type"] = ptype
	if not existing.dob and dob:
		updates["dob"] = dob
	if not existing.date_of_incorporation and doi:
		updates["date_of_incorporation"] = doi
	if not existing.gender and gender:
		updates["gender"] = gender
	if not existing.pan and pan and not frappe.db.exists("Party", {"pan": pan, "name": ["!=", party_name]}):
		updates["pan"] = pan
	if not existing.primary_mobile and mob:
		updates["primary_mobile"] = mob
	if not existing.primary_email and email:
		updates["primary_email"] = email
	if updates:
		frappe.db.set_value("Party", party_name, updates, update_modified=False)


def resolve_or_create_party(doc, method=None):
	"""Before-insert hook for Client, Nominee, Family Member, and Beneficiary to attach a canonical Party."""
	if doc.doctype == "Lead":
		return
	name, ptype, dob, doi, gender, pan, mob, email = _extract_identity(doc)
	if getattr(doc, "party", None) and frappe.db.exists("Party", doc.party):
		_backfill_party_fields(doc.party, name, ptype, dob, doi, gender, pan, mob, email)
		return

	if not name:
		return

	# 1. Strong match by PAN
	if pan:
		existing = frappe.db.get_value("Party", {"pan": pan}, "name")
		if existing:
			doc.party = existing
			_backfill_party_fields(existing, name, ptype, dob, doi, gender, pan, mob, email)
			return

	# 2. Strong match by normalized name + (mobile / email / dob)
	if mob or email or dob:
		candidates = frappe.get_all(
			"Party",
			filters={"party_name": ["like", name]},
			fields=["name", "party_name", "dob", "pan", "primary_mobile", "primary_email"],
		)
		for p in candidates:
			if _is_strong_match(
				_norm_pan(p.pan),
				_norm_mobile(p.primary_mobile),
				_norm_str(p.primary_email),
				_norm_str(p.party_name),
				p.dob,
				pan,
				mob,
				email,
				_norm_str(name),
				dob,
			):
				doc.party = p.name
				_backfill_party_fields(p.name, name, ptype, dob, doi, gender, pan, mob, email)
				return

	# 3. Create new Party
	party = frappe.get_doc(
		{
			"doctype": "Party",
			"party_name": name,
			"party_type": ptype,
			"dob": dob,
			"date_of_incorporation": doi,
			"gender": gender or None,
			"pan": pan or None,
			"primary_mobile": mob or None,
			"primary_email": email or None,
		}
	)
	party.insert(ignore_permissions=True)
	doc.party = party.name


def backfill_existing_parties():
	"""Safely link existing Client, Nominee, Family Member, and Lead records to Party."""
	count = 0
	for dt in ("Client", "Nominee", "Family Member", "Lead"):
		names = frappe.get_all(dt, filters={"party": ["is", "not set"]}, pluck="name")
		for n in names:
			doc = frappe.get_doc(dt, n)
			resolve_or_create_party(doc)
			if doc.party:
				frappe.db.set_value(dt, n, "party", doc.party, update_modified=False)
				count += 1
	frappe.db.commit()
	return {"linked": count}
