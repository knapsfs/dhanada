import frappe
from frappe.tests import IntegrationTestCase


class TestNominee(IntegrationTestCase):
	def test_cross_doctype_client_identity_sync(self):
		# 1. Create same person in both Nominee and Family Member (initially Not a Client)
		nominee = frappe.get_doc(
			{
				"doctype": "Nominee",
				"nominee_name": "Anshika Sync Test",
				"dob": "1995-04-10",
				"pan": "ABCPV9999K",
				"mobile_no": "+91-9811122233",
				"email": "anshika.sync@example.com",
			}
		).insert()
		fm = frappe.get_doc(
			{
				"doctype": "Family Member",
				"member_name": "Anshika Sync Test",
				"dob": "1995-04-10",
				"pan": "ABCPV9999K",
				"mobile_no": "+91-9811122233",
				"email": "anshika.sync@example.com",
			}
		).insert()

		self.assertEqual(nominee.status, "Not a Client")
		self.assertEqual(fm.status, "Not a Client")

		# 2. User completes & saves the prefilled New Client form
		client = frappe.get_doc(
			{
				"doctype": "Client",
				"client_name": "Anshika Sync Test",
				"classification": "Resident",
				"dob": "1995-04-10",
				"pan": "ABCPV9999K",
				"primary_mobile": "+91-9811122233",
				"primary_email": "anshika.sync@example.com",
			}
		).insert()

		# 3. Both Nominee and Family Member automatically reflect Active + same Client
		nominee.reload()
		fm.reload()
		self.assertEqual(nominee.client, client.name)
		self.assertEqual(nominee.status, "Active")
		self.assertEqual(fm.client, client.name)
		self.assertEqual(fm.status, "Active")

		# 4. Lifecycle status change on Client propagates to both
		client.status = "Inactive"
		client.save()
		nominee.reload()
		fm.reload()
		self.assertEqual(nominee.status, "Inactive")
		self.assertEqual(fm.status, "Inactive")
