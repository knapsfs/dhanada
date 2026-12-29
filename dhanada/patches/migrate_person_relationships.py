import frappe


def execute():
	"""Migrate legacy static relation values on Nominee and Family Member to Client Person Relationship."""
	if not frappe.db.exists("DocType", "Client Person Relationship"):
		return

	# 1. Migrate Nominee.relation -> Client Person Relationship via investment Nominee Entry parents
	if frappe.db.has_column("Nominee", "relation"):
		nominees = frappe.db.sql(
			"SELECT name, relation FROM `tabNominee` WHERE IFNULL(relation, '') != ''",
			as_dict=True,
		)
		for nom in nominees:
			entries = frappe.get_all(
				"Nominee Entry",
				filters={"nominee_type": "Nominee", "nominee_name": nom.name},
				fields=["parenttype", "parent"],
			)
			for entry in entries:
				if not entry.parenttype or not entry.parent:
					continue
				if not frappe.db.has_column(entry.parenttype, "client"):
					continue
				client_id = frappe.db.get_value(entry.parenttype, entry.parent, "client")
				if client_id and frappe.db.exists("Client", client_id):
					_ensure_relationship("Nominee", nom.name, client_id, nom.relation)

	# 2. Migrate Family Member.relation -> Client Person Relationship via Family.family_head
	if frappe.db.has_column("Family Member", "relation"):
		members = frappe.db.sql(
			"SELECT name, relation FROM `tabFamily Member` WHERE IFNULL(relation, '') != ''",
			as_dict=True,
		)
		for fm in members:
			fam_names = frappe.get_all(
				"Family Member Entry",
				filters={"member_type": "Family Member", "member_contact": fm.name},
				pluck="parent",
			)
			for fam_name in fam_names:
				head_client = frappe.db.get_value("Family", fam_name, "family_head")
				if head_client and frappe.db.exists("Client", head_client):
					_ensure_relationship("Family Member", fm.name, head_client, fm.relation)


def _ensure_relationship(parenttype: str, parent: str, client_id: str, relation: str):
	exists = frappe.db.exists(
		"Client Person Relationship",
		{
			"parenttype": parenttype,
			"parent": parent,
			"parentfield": "relationships",
			"client": client_id,
		},
	)
	if exists:
		return
	doc = frappe.get_doc(parenttype, parent)
	doc.append("relationships", {"client": client_id, "relation": relation})
	doc.save(ignore_permissions=True)
