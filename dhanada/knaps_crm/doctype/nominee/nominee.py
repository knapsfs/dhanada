import frappe
from frappe import _
from frappe.model.document import Document


class Nominee(Document):
	def validate(self):
		if self.pan:
			self.pan = self.pan.strip().upper()
		from dhanada.knaps_crm.client_sync import sync_record_with_existing_client

		sync_record_with_existing_client(self, "nominee_name")


@frappe.whitelist()
def convert_nominee_to_client(nominee_name: str):
	"""Convert a standalone Nominee record into a Client using standard Client validations."""
	if not frappe.has_permission("Client", "create"):
		frappe.throw(_("You do not have permission to create a Client."), frappe.PermissionError)

	nominee = frappe.get_doc("Nominee", nominee_name)
	if nominee.status == "Active" or nominee.client:
		frappe.throw(
			_("Nominee '{0}' is already linked to Client '{1}'.").format(
				nominee.nominee_name, nominee.client
			),
			frappe.ValidationError,
		)

	# Check for existing Client by exact PAN (never auto-merge by name alone)
	existing_client = None
	if nominee.pan:
		existing_client = frappe.db.get_value("Client", {"pan": nominee.pan}, "name")

	if existing_client:
		nominee.client = existing_client
		nominee.status = "Active"
		nominee.save(ignore_permissions=True)
		return {"status": "linked", "client": existing_client, "nominee": nominee.name}

	client_doc = frappe.get_doc(
		{
			"doctype": "Client",
			"client_name": nominee.nominee_name,
			"classification": "Resident",
			"dob": nominee.dob,
			"pan": nominee.pan or None,
			"primary_mobile": nominee.mobile_no or None,
			"primary_email": nominee.email or None,
		}
	)
	client_doc.insert()

	nominee.client = client_doc.name
	nominee.status = "Active"
	nominee.save(ignore_permissions=True)

	return {"status": "created", "client": client_doc.name, "nominee": nominee.name}
