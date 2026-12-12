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

	# 3. Fallback: check relation stored directly on Nominee or Family Member record
	if target_type in ("Nominee", "Family Member"):
		direct_rel = frappe.db.get_value(target_type, target_name, "relation")
		if direct_rel:
			return {"found": True, "relation": direct_rel}

	return {"found": False, "relation": None}
