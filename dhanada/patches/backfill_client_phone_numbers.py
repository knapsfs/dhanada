# Copyright (c) 2026, KNAPS Private Limited and contributors
# For license information, please see license.txt

import re

import frappe


def _clean_phone(raw: str | None) -> str:
	if not raw:
		return ""
	val = raw.strip()
	if not val or val == "+91-":
		return ""
	return re.sub(r"[\s\-\(\)]", "", val)


def execute():
	if not frappe.db.table_exists("Client") or not frappe.db.table_exists("Client Phone Number"):
		return

	clients = frappe.db.get_all(
		"Client",
		fields=["name", "primary_mobile", "whatsapp_number", "is_whatsapp_no", "alternate_mobile_no"],
	)

	for c in clients:
		existing_rows = frappe.db.get_all(
			"Client Phone Number",
			filters={"parent": c.name, "parenttype": "Client", "parentfield": "phone_numbers"},
			fields=["name", "phone", "is_primary_phone", "is_primary_whatsapp"],
		)
		existing_phones = {_clean_phone(r.phone) for r in existing_rows if _clean_phone(r.phone)}
		has_primary = any(r.is_primary_phone for r in existing_rows)
		has_wa = any(r.is_primary_whatsapp for r in existing_rows)

		pm = _clean_phone(c.primary_mobile)
		wa = _clean_phone(c.whatsapp_number)
		alt = _clean_phone(c.alternate_mobile_no)

		if not wa and pm and c.is_whatsapp_no:
			wa = pm

		candidates = []
		if pm:
			candidates.append((pm, 1 if not has_primary else 0, 1 if (not has_wa and pm == wa) else 0))
			if not has_primary:
				has_primary = True
			if pm == wa:
				has_wa = True

		if wa and wa != pm:
			candidates.append((wa, 1 if not has_primary else 0, 1 if not has_wa else 0))
			if not has_primary:
				has_primary = True
			has_wa = True

		if alt and alt not in {pm, wa}:
			candidates.append((alt, 0, 0))

		next_idx = len(existing_rows) + 1
		for phone, is_prim, is_wa in candidates:
			if phone in existing_phones:
				continue
			frappe.get_doc(
				{
					"doctype": "Client Phone Number",
					"parent": c.name,
					"parenttype": "Client",
					"parentfield": "phone_numbers",
					"idx": next_idx,
					"phone": phone,
					"is_primary_phone": is_prim,
					"is_primary_whatsapp": is_wa,
				}
			).insert(ignore_permissions=True)
			existing_phones.add(phone)
			next_idx += 1
