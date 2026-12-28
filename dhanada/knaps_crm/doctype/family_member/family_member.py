import frappe
from frappe import _
from frappe.model.document import Document


class FamilyMember(Document):
	def validate(self):
		if self.pan:
			self.pan = self.pan.strip().upper()
		from dhanada.knaps_crm.client_sync import sync_record_with_existing_client
		from dhanada.knaps_crm.relation_resolver import validate_and_sync_person_relationships

		sync_record_with_existing_client(self, "member_name")
		validate_and_sync_person_relationships(self)


@frappe.whitelist()
def convert_family_member_to_client(family_member_name: str):
	"""Convert a standalone Family Member record into a Client using standard Client validations."""
	if not frappe.has_permission("Client", "create"):
		frappe.throw(_("You do not have permission to create a Client."), frappe.PermissionError)

	fm = frappe.get_doc("Family Member", family_member_name)
	if fm.status == "Active" or fm.client:
		frappe.throw(
			_("Family Member '{0}' is already linked to Client '{1}'.").format(fm.member_name, fm.client),
			frappe.ValidationError,
		)

	existing_client = None
	if fm.pan:
		existing_client = frappe.db.get_value("Client", {"pan": fm.pan}, "name")

	if existing_client:
		fm.client = existing_client
		fm.status = "Active"
		fm.save(ignore_permissions=True)
		return {"status": "linked", "client": existing_client, "family_member": fm.name}

	client_doc = frappe.get_doc(
		{
			"doctype": "Client",
			"client_name": fm.member_name,
			"classification": "Resident",
			"dob": fm.dob,
			"pan": fm.pan or None,
			"primary_mobile": fm.mobile_no or None,
			"primary_email": fm.email or None,
		}
	)
	client_doc.insert()

	fm.client = client_doc.name
	fm.status = "Active"
	fm.save(ignore_permissions=True)

	return {"status": "created", "client": client_doc.name, "family_member": fm.name}
