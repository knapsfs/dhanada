import frappe

REVERSE_RELATIONS = {
	"Husband": "Wife",
	"Wife": "Husband",
	"Spouse": "Spouse",
	"Brother": "Brother",
	"Sister": "Sister",
	"Father": "Son",
	"Mother": "Son",
	"Son": "Father",
	"Daughter": "Father",
	"Grandfather": "Grandson",
	"Grandmother": "Grandson",
	"Grandson": "Grandfather",
	"Granddaughter": "Grandfather",
	"Father-in-Law": "Son-in-Law",
	"Mother-in-Law": "Son-in-Law",
	"Son-in-Law": "Father-in-Law",
	"Daughter-in-Law": "Father-in-Law",
}


def _reverse_relation(rel: str, target_gender: str | None = None) -> str | None:
	if not rel:
		return None
	g = (target_gender or "").strip().lower()
	if rel in ("Father", "Mother"):
		return "Daughter" if g == "female" else "Son"
	if rel in ("Son", "Daughter"):
		return "Mother" if g == "female" else "Father"
	if rel in ("Grandfather", "Grandmother"):
		return "Granddaughter" if g == "female" else "Grandson"
	if rel in ("Grandson", "Granddaughter"):
		return "Grandmother" if g == "female" else "Grandfather"
	if rel in ("Brother", "Sister"):
		return "Sister" if g == "female" else "Brother"
	return REVERSE_RELATIONS.get(rel, rel)


def _find_member_relation_in_family(
	fam_name: str,
	target_type: str | None = None,
	target_name: str | None = None,
	linked_client: str | None = None,
) -> str | None:
	if target_type and target_name:
		rel = frappe.db.get_value(
			"Family Member Entry",
			{"parent": fam_name, "member_type": target_type, "member_contact": target_name},
			"relation",
		)
		if rel:
			return rel
	if linked_client:
		rel = frappe.db.get_value(
			"Family Member Entry",
			{"parent": fam_name, "member_type": "Client", "member_contact": linked_client},
			"relation",
		)
		if rel:
			return rel
		linked_fms = frappe.get_all("Family Member", filters={"client": linked_client}, pluck="name") or []
		if linked_fms:
			rel = frappe.db.get_value(
				"Family Member Entry",
				{
					"parent": fam_name,
					"member_type": "Family Member",
					"member_contact": ["in", linked_fms],
				},
				"relation",
			)
			if rel:
				return rel
	return None


@frappe.whitelist()
def resolve_relationship(primary_client: str = "", target_type: str = "", target_name: str = ""):
	"""Resolve an existing relationship between primary_client and target_type/target_name."""
	if not target_type or not target_name:
		return {"found": False, "relation": None}

	# Resolve target's linked Client if target is Nominee or Family Member
	target_client = (
		target_name if target_type == "Client" else frappe.db.get_value(target_type, target_name, "client")
	)

	# 1. Check if primary_client is Head of a Family containing target
	families_headed = (
		frappe.get_all("Family", filters={"family_head": primary_client}, pluck="name")
		if primary_client
		else []
	)
	for fam_name in families_headed:
		rel = _find_member_relation_in_family(fam_name, target_type, target_name, target_client)
		if rel:
			return {"found": True, "relation": rel}

	# 2. Reverse check: if target is Head of a Family containing primary_client
	if target_client and primary_client:
		target_families = frappe.get_all("Family", filters={"family_head": target_client}, pluck="name")
		for fam_name in target_families:
			rel = _find_member_relation_in_family(fam_name, "Client", primary_client, primary_client)
			if rel:
				target_gender = frappe.db.get_value("Client", target_client, "gender")
				return {"found": True, "relation": _reverse_relation(rel, target_gender)}

	# 3. Check Client Person Relationship on target (or any Nominee/Family Member sharing the same Party)
	if primary_client and target_type in ("Nominee", "Family Member"):
		rel = frappe.db.get_value(
			"Client Person Relationship",
			{
				"parenttype": target_type,
				"parent": target_name,
				"parentfield": "relationships",
				"client": primary_client,
			},
			"relation",
		)
		if rel:
			return {"found": True, "relation": rel}

		party = frappe.db.get_value(target_type, target_name, "party")
		if party:
			for dt in ("Nominee", "Family Member"):
				peers = frappe.get_all(dt, filters={"party": party}, pluck="name") or []
				if peers:
					rel = frappe.db.get_value(
						"Client Person Relationship",
						{
							"parenttype": dt,
							"parent": ["in", peers],
							"parentfield": "relationships",
							"client": primary_client,
						},
						"relation",
					)
					if rel:
						return {"found": True, "relation": rel}

	return {"found": False, "relation": None}


def validate_and_sync_person_relationships(doc):
	"""Prevent duplicate Client entries in relationships and sync across same-Party Nominee/Family Member records."""
	seen_clients = set()
	clean_rows = []
	for row in doc.get("relationships") or []:
		if not row.client:
			continue
		if row.client in seen_clients:
			frappe.throw(
				frappe._("Duplicate relationship for Client '{0}'. Each Client can only appear once.").format(
					row.client
				),
				frappe.ValidationError,
			)
		seen_clients.add(row.client)
		clean_rows.append({"client": row.client, "relation": row.relation})

	if frappe.flags.get("in_person_relationship_sync"):
		return
	party = getattr(doc, "party", None)
	if not party:
		return

	frappe.flags.in_person_relationship_sync = True
	try:
		# If a new record has no relationships yet, inherit from an existing same-Party peer instead of wiping them
		if doc.is_new() and not clean_rows:
			for dt in ("Nominee", "Family Member"):
				peers = frappe.get_all(dt, filters={"party": party}, pluck="name") or []
				for peer_name in peers:
					if dt == doc.doctype and peer_name == doc.name:
						continue
					peer_rels = get_person_relationships(dt, peer_name)
					if peer_rels:
						for r in peer_rels:
							doc.append("relationships", {"client": r["client"], "relation": r["relation"]})
						return

		for dt in ("Nominee", "Family Member"):
			peers = frappe.get_all(dt, filters={"party": party}, pluck="name") or []
			for peer_name in peers:
				if dt == doc.doctype and peer_name == doc.name:
					continue
				peer_doc = frappe.get_doc(dt, peer_name)
				peer_doc.set("relationships", [])
				for r in clean_rows:
					peer_doc.append("relationships", {"client": r["client"], "relation": r["relation"]})
				peer_doc.save(ignore_permissions=True)
	finally:
		frappe.flags.in_person_relationship_sync = False


def get_person_relationships(target_type: str, target_name: str) -> list[dict]:
	"""Return enriched client-specific relationships for a Nominee or Family Member."""
	if target_type not in ("Nominee", "Family Member") or not target_name:
		return []
	rows = frappe.get_all(
		"Client Person Relationship",
		filters={"parenttype": target_type, "parent": target_name, "parentfield": "relationships"},
		fields=["client", "relation"],
		order_by="idx asc",
	)
	for r in rows:
		r["client_name"] = frappe.db.get_value("Client", r["client"], "client_name") or r["client"]
	return rows


def upsert_client_person_relationship(target_type: str, target_name: str, client_id: str, relation: str):
	"""Add or update a Client-specific relationship on a Nominee or Family Member (and sync via Party)."""
	if target_type not in ("Nominee", "Family Member") or not target_name or not client_id or not relation:
		return
	doc = frappe.get_doc(target_type, target_name)
	updated = False
	for row in doc.get("relationships") or []:
		if row.client == client_id:
			if row.relation != relation:
				row.relation = relation
				updated = True
			else:
				return
			break
	if not updated:
		doc.append("relationships", {"client": client_id, "relation": relation})
	doc.save(ignore_permissions=True)
