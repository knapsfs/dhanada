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

	def test_party_shared_across_all_four_doctypes_and_no_orphan_on_fail(self):
		pan = "ABCPV7777Z"
		c = frappe.get_doc(
			{"doctype": "Client", "client_name": "Party Verify User", "classification": "Resident", "dob": "1993-03-03", "primary_mobile": "+91-9877700001", "pan": pan}
		).insert()
		n = frappe.get_doc(
			{"doctype": "Nominee", "nominee_name": "Party Verify User", "dob": "1993-03-03", "mobile_no": "+91-9877700001", "pan": pan}
		).insert()
		fm = frappe.get_doc(
			{"doctype": "Family Member", "member_name": "Party Verify User", "dob": "1993-03-03", "mobile_no": "+91-9877700001", "pan": pan}
		).insert()
		lead = frappe.get_doc(
			{"doctype": "Lead", "lead_name": "Party Verify User", "mobile_no": "+91-9877700001", "email": "pv@example.com", "pan": pan}
		).insert()

		self.assertTrue(c.party)
		self.assertEqual({c.party, n.party, fm.party, lead.party}, {c.party})

		before_cnt = frappe.db.count("Party")
		with self.assertRaises(frappe.MandatoryError):
			frappe.get_doc({"doctype": "Client", "classification": "Resident"}).insert()
		self.assertEqual(frappe.db.count("Party"), before_cnt)

	def test_duplicate_pan_party_reused_without_duplicate(self):
		pan = "ABCPV8888Z"
		p1 = frappe.get_doc({"doctype": "Party", "party_name": "Concurrent User", "pan": pan}).insert()
		with self.assertRaises(frappe.UniqueValidationError):
			frappe.get_doc({"doctype": "Party", "party_name": "Concurrent User", "pan": pan}).insert()
		lead = frappe.get_doc({"doctype": "Lead", "lead_name": "Concurrent User", "pan": pan}).insert()
		self.assertEqual(lead.party, p1.name)

	def test_lead_to_client_conversion_links_lead_and_shares_party(self):
		lead = frappe.get_doc(
			{
				"doctype": "Lead",
				"lead_name": "Lead Convert User",
				"mobile_no": "+91-9877700099",
				"email": "lead.conv@example.com",
				"pan": "ABCPV6666Z",
			}
		).insert()
		client = frappe.get_doc(
			{
				"doctype": "Client",
				"client_name": "Lead Convert User",
				"classification": "Resident",
				"dob": "1994-04-04",
				"primary_mobile": "+91-9877700099",
				"primary_email": "lead.conv@example.com",
				"pan": "ABCPV6666Z",
				"lead": lead.name,
			}
		).insert()
		lead.reload()
		self.assertEqual(lead.status, "Converted")
		self.assertEqual(lead.converted_client, client.name)
		self.assertEqual(lead.party, client.party)

	def test_existing_party_backfills_missing_pan_and_dob_on_client_create(self):
		p = frappe.get_doc(
			{"doctype": "Party", "party_name": "Backfill User", "primary_mobile": "9877700055"}
		).insert()
		self.assertFalse(p.pan)
		self.assertFalse(p.dob)

		c = frappe.get_doc(
			{
				"doctype": "Client",
				"client_name": "Backfill User",
				"classification": "Resident",
				"dob": "1992-08-15",
				"primary_mobile": "+91-9877700055",
				"primary_email": "backfill@example.com",
				"pan": "ABCPV5555Z",
			}
		).insert()
		self.assertEqual(c.party, p.name)
		p.reload()
		self.assertEqual(p.pan, "ABCPV5555Z")
		self.assertEqual(str(p.dob), "1992-08-15")
		self.assertEqual(p.primary_email, "backfill@example.com")

	def test_different_pan_with_same_mobile_creates_separate_party(self):
		c1 = frappe.get_doc(
			{
				"doctype": "Client",
				"client_name": "Same Name User",
				"classification": "Resident",
				"dob": "1990-01-01",
				"primary_mobile": "+91-9899900011",
				"pan": "ABCPV1001A",
			}
		).insert()
		c2 = frappe.get_doc(
			{
				"doctype": "Client",
				"client_name": "Same Name User",
				"classification": "Resident",
				"dob": "1990-01-01",
				"primary_mobile": "+91-9899900011",
				"pan": "ABCPV1001B",
			}
		).insert()
		self.assertNotEqual(c1.party, c2.party)
