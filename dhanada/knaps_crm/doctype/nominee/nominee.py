import frappe
from frappe import _
from frappe.model.document import Document


class Nominee(Document):
	def validate(self):
		if self.pan:
			self.pan = self.pan.strip().upper()
		self._check_duplicate_nominee()
		from dhanada.knaps_crm.client_sync import sync_record_with_existing_client
		from dhanada.knaps_crm.relation_resolver import validate_and_sync_person_relationships

		sync_record_with_existing_client(self, "nominee_name")
		validate_and_sync_person_relationships(self)

	def _check_duplicate_nominee(self):
		from dhanada.knaps_crm.client_sync import _norm_mobile, _norm_pan, _norm_str

		pan = _norm_pan(self.pan)
		mob = _norm_mobile(self.mobile_no)
		name = _norm_str(self.nominee_name)
		if not pan and not (mob and name):
			return

		existing = frappe.get_all(
			"Nominee",
			filters={"name": ["!=", self.name or ""]},
			fields=["name", "nominee_name", "pan", "mobile_no"],
		)
		for row in existing:
			row_pan = _norm_pan(row.pan)
			row_mob = _norm_mobile(row.mobile_no)
			row_name = _norm_str(row.nominee_name)

			pan_match = bool(pan and row_pan and pan == row_pan)
			mob_name_match = bool(
				mob and row_mob and mob == row_mob and name and row_name and name == row_name
			)
			if pan_match or mob_name_match:
				link = frappe.utils.get_link_to_form("Nominee", row.name)
				frappe.throw(
					_(
						"A Nominee with matching identity already exists: {0} ({1}). "
						"Please reuse the existing Nominee and add a client relationship instead."
					).format(row.nominee_name, link),
					frappe.DuplicateEntryError,
				)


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
