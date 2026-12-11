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

	def test_self_nomination_blocked_and_other_allowed(self):
		from dhanada.knaps_crm.client_sync import validate_no_self_nomination

		c1 = frappe.get_doc(
			{"doctype": "Client", "client_name": "Investor One", "classification": "Resident", "dob": "1990-01-01", "primary_mobile": "+91-9811100001", "pan": "ABCPV1111A"}
		).insert()
		c2 = frappe.get_doc(
			{"doctype": "Client", "client_name": "Nominee Two", "classification": "Resident", "dob": "1991-01-01", "primary_mobile": "+91-9811100002", "pan": "ABCPV2222B"}
		).insert()
		nom_self = frappe.get_doc(
			{"doctype": "Nominee", "nominee_name": "Investor One", "pan": "ABCPV1111A"}
		).insert()

		# Self-nomination via Client or linked Nominee must fail
		with self.assertRaises(frappe.ValidationError):
			validate_no_self_nomination(c1.name, [frappe._dict({"nominee_type": "Client", "nominee_name": c1.name})])
		with self.assertRaises(frappe.ValidationError):
			validate_no_self_nomination(c1.name, [frappe._dict({"nominee_type": "Nominee", "nominee_name": nom_self.name})])

		# Nominating another person must succeed
		validate_no_self_nomination(c1.name, [frappe._dict({"nominee_type": "Client", "nominee_name": c2.name})])
