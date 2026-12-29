# Copyright (c) 2026, KNAPS Private Limited and Contributors
# See license.txt

import frappe
from frappe.tests import IntegrationTestCase
from frappe.tests.utils import FrappeTestCase

from dhanada.knaps_crm.doctype.client.client import Client


class TestClient(FrappeTestCase):
	def setUp(self):
		frappe.db.delete("Client")
		frappe.set_user("Administrator")

	def tearDown(self):
		frappe.set_user("Administrator")
		frappe.db.delete("Client")

	def test_create_individual_client_success(self):
		client = frappe.get_doc(
			{
				"doctype": "Client",
				"client_type": "Individual",
				"first_name": "Rajesh",
				"last_name": "Kumar",
				"email": "rajesh.kumar@example.com",
				"mobile_no": "9876543210",
				"pan": "ABCPK1234F",
				"risk_profile": "Moderate",
				"client_status": "Active",
			}
		)
		client.insert()

		self.assertRegex(client.name, r"^CL[A-Z]{4}\d{3}$")
		self.assertEqual(client.client_name, "Rajesh Kumar")
		self.assertEqual(client.pan, "ABCPK1234F")
		self.assertEqual(client.onboarding_date, frappe.utils.today())

	def test_client_requires_client_name(self):
		client = frappe.get_doc(
			{
				"doctype": "Client",
				"type": "Individual",
				"first_name": "",
				"client_name": "",
				"primary_email": "test@example.com",
			}
		)
		with self.assertRaises((frappe.MandatoryError, frappe.ValidationError)):
			client.insert()

	def _create_ubo_resident(self, suffix="1"):
		code = abs(hash(suffix))
		return frappe.get_doc(
			{
				"doctype": "Client",
				"type": "Individual",
				"classification": "Resident",
				"first_name": f"UBO{suffix}",
				"last_name": "Director",
				"primary_email": f"ubo{suffix}@example.com",
				"primary_mobile": f"+9198765{code % 90000 + 10000}",
				"pan": f"UBOPK{code % 9000 + 1000}A",
			}
		).insert()

	def test_create_organization_client_success(self):
		ubo = self._create_ubo_resident("Org")
		client = frappe.get_doc(
			{
				"doctype": "Client",
				"type": "Organization",
				"classification": "Private Limited Company",
				"client_name": "Acme Capital Advisors Pvt Ltd",
				"primary_email": "contact@acmecapital.com",
				"primary_mobile": "+919876543211",
				"pan": "AAACA1234B",
				"status": "Active",
				"ubos": [{"ubo": ubo.name}],
			}
		)
		client.insert()

		self.assertEqual(client.client_name, "Acme Capital Advisors Pvt Ltd")
		self.assertEqual(client.type, "Organization")
		self.assertEqual(client.classification, "Private Limited Company")
		self.assertEqual(len(client.ubos), 1)

	def test_organization_requires_explicit_classification(self):
		client = frappe.get_doc(
			{
				"doctype": "Client",
				"type": "Organization",
				"classification": None,
				"client_name": "Missing Class Corp",
				"primary_email": "corp@example.com",
				"primary_mobile": "9876500107",
			}
		)
		with self.assertRaises((frappe.MandatoryError, frappe.ValidationError)):
			client.insert()

	def test_legacy_family_client_type_maps_to_huf_organization(self):
		karta = self._create_ubo_resident("Huf")
		client = frappe.get_doc(
			{
				"doctype": "Client",
				"client_type": "Family",
				"classification": "Hindu Undivided Family (HUF)",
				"client_name": "Mehta Family HUF",
				"email": "trust@mehta.com",
				"mobile_no": "9876543212",
				"client_status": "Active",
				"ubos": [{"ubo": karta.name}],
			}
		)
		client.insert()

		self.assertEqual(client.client_name, "Mehta Family HUF")
		self.assertEqual(client.type, "Organization")
		self.assertEqual(client.classification, "Hindu Undivided Family (HUF)")

	def test_pan_validation_invalid_format(self):
		client = frappe.get_doc(
			{
				"doctype": "Client",
				"client_type": "Individual",
				"first_name": "Amit",
				"email": "amit@example.com",
				"pan": "INVALID123",
			}
		)
		with self.assertRaises(frappe.ValidationError):
			client.insert()

	def test_pan_validation_duplicate_prevention(self):
		client1 = frappe.get_doc(
			{
				"doctype": "Client",
				"client_type": "Individual",
				"first_name": "Client",
				"last_name": "One",
				"primary_email": "one@example.com",
				"primary_mobile": "9876500101",
				"pan": "ABCPK5678G",
			}
		)
		client1.insert()

		client2 = frappe.get_doc(
			{
				"doctype": "Client",
				"type": "Individual",
				"first_name": "Client",
				"last_name": "Two",
				"primary_email": "two@example.com",
				"primary_mobile": "9876500102",
				"pan": "abcpk5678g",  # Case-insensitive duplicate
			}
		)
		with self.assertRaises(frappe.DuplicateEntryError):
			client2.insert()

	def test_mobile_number_validation(self):
		client = frappe.get_doc(
			{
				"doctype": "Client",
				"client_type": "Individual",
				"first_name": "Suresh",
				"email": "suresh@example.com",
				"mobile_no": "12345",  # Too short
			}
		)
		with self.assertRaises(frappe.ValidationError):
			client.insert()

	def test_permissions(self):
		# Create a client as Administrator
		client = frappe.get_doc(
			{
				"doctype": "Client",
				"client_type": "Individual",
				"first_name": "Perm",
				"last_name": "Test",
				"email": "perm@example.com",
				"mobile_no": "9876543299",
			}
		).insert()

		# Guest should not be allowed to read or create
		frappe.set_user("Guest")
		self.assertFalse(frappe.has_permission("Client", "read", client.name))
		self.assertFalse(frappe.has_permission("Client", "create"))

	def test_minor_auto_classification_for_individual_only(self):
		minor_dob = frappe.utils.add_years(frappe.utils.today(), -10)
		minor_client = frappe.get_doc(
			{
				"doctype": "Client",
				"type": "Individual",
				"first_name": "Aarav",
				"last_name": "Sharma",
				"dob": minor_dob,
				"primary_email": "aarav@example.com",
				"primary_mobile": "9876500103",
			}
		).insert()
		self.assertEqual(minor_client.classification, "Minor")

		org_ubo = self._create_ubo_resident("YoungOrg")
		org_inc_date = frappe.utils.add_years(frappe.utils.today(), -5)
		org_client = frappe.get_doc(
			{
				"doctype": "Client",
				"type": "Organization",
				"classification": "Private Limited Company",
				"client_name": "Young FinTech Pvt Ltd",
				"primary_mobile": "9876500104",
				"incorporation_date": org_inc_date,
				"ubos": [{"ubo": org_ubo.name}],
			}
		).insert()
		self.assertEqual(org_client.classification, "Private Limited Company")

		adult_dob = frappe.utils.add_years(frappe.utils.today(), -25)
		with self.assertRaises(frappe.ValidationError):
			frappe.get_doc(
				{
					"doctype": "Client",
					"type": "Individual",
					"classification": "Minor",
					"first_name": "Adult",
					"last_name": "User",
					"dob": adult_dob,
				}
			).insert()

	def test_pan_entity_type_mismatch_rejected(self):
		with self.assertRaises(frappe.ValidationError):
			frappe.get_doc(
				{
					"doctype": "Client",
					"type": "Individual",
					"classification": "Resident",
					"first_name": "Mismatch",
					"last_name": "User",
					"pan": "AAACA1234B",  # 'C' belongs to Company, not Individual
				}
			).insert()

	def test_sole_proprietor_requires_resident_proprietor(self):
		with self.assertRaises(frappe.MandatoryError):
			frappe.get_doc(
				{
					"doctype": "Client",
					"type": "Individual",
					"classification": "Sole Proprietor",
					"client_name": "Sharma Enterprises",
				}
			).insert()

		resident = frappe.get_doc(
			{
				"doctype": "Client",
				"type": "Individual",
				"classification": "Resident",
				"first_name": "Vikram",
				"last_name": "Sharma",
				"primary_email": "vikram@example.com",
				"primary_mobile": "9876500105",
			}
		).insert()

		sp = frappe.get_doc(
			{
				"doctype": "Client",
				"type": "Individual",
				"classification": "Sole Proprietor",
				"client_name": "Vikram Enterprises",
				"primary_mobile": "9876500106",
				"proprietor": resident.name,
			}
		).insert()
		self.assertEqual(sp.proprietor, resident.name)

	def test_email_and_whatsapp_sync(self):
		client = frappe.get_doc(
			{
				"doctype": "Client",
				"type": "Individual",
				"first_name": "Neha",
				"last_name": "Verma",
				"primary_email": "NEHA.VERMA@EXAMPLE.COM",
				"primary_mobile": "9876501234",
				"is_whatsapp_no": 1,
			}
		).insert()

		self.assertEqual(client.primary_email, "neha.verma@example.com")
		self.assertEqual(client.whatsapp_number, "9876501234")
		self.assertEqual(len(client.email_addresses), 1)
		self.assertEqual(client.email_addresses[0].email_id, "neha.verma@example.com")
		self.assertEqual(client.email_addresses[0].is_primary, 1)
		self.assertEqual(len(client.phone_numbers), 1)
		self.assertEqual(client.phone_numbers[0].phone, "9876501234")
		self.assertEqual(client.phone_numbers[0].is_primary_phone, 1)
		self.assertEqual(client.phone_numbers[0].is_primary_whatsapp, 1)

	def test_phone_numbers_two_way_sync_and_duplicate_prevention(self):
		client = frappe.get_doc(
			{
				"doctype": "Client",
				"type": "Individual",
				"first_name": "Karan",
				"last_name": "Mehta",
				"primary_mobile": "9876500001",
				"is_whatsapp_no": 1,
				"alternate_mobile_no": "9876500002",
			}
		).insert()
		self.assertEqual(len(client.phone_numbers), 2)

		# Switch primary phone & whatsapp via child table on update
		client.phone_numbers[0].is_primary_phone = 0
		client.phone_numbers[0].is_primary_whatsapp = 0
		client.phone_numbers[1].is_primary_phone = 1
		client.phone_numbers[1].is_primary_whatsapp = 1
		client.save()
		self.assertEqual(client.primary_mobile, "9876500002")
		self.assertEqual(client.whatsapp_number, "9876500002")

		# Duplicate phone in table rejected
		client.append("phone_numbers", {"phone": "9876500001"})
		with self.assertRaises(frappe.DuplicateEntryError):
			client.save()

	def test_ubo_validation_rules(self):
		ubo1 = self._create_ubo_resident("U1")
		ubo2 = self._create_ubo_resident("U2")

		# Organization without UBO fails
		with self.assertRaises(frappe.ValidationError):
			frappe.get_doc(
				{
					"doctype": "Client",
					"type": "Organization",
					"classification": "Private Limited Company",
					"client_name": "No UBO Corp",
				}
			).insert()

		# HUF with 2 Kartas fails
		with self.assertRaises(frappe.ValidationError):
			frappe.get_doc(
				{
					"doctype": "Client",
					"type": "Organization",
					"classification": "Hindu Undivided Family (HUF)",
					"client_name": "Two Karta HUF",
					"ubos": [{"ubo": ubo1.name}, {"ubo": ubo2.name}],
				}
			).insert()

		# Duplicate UBO fails
		with self.assertRaises(frappe.DuplicateEntryError):
			frappe.get_doc(
				{
					"doctype": "Client",
					"type": "Organization",
					"classification": "Private Limited Company",
					"client_name": "Dup UBO Corp",
					"ubos": [{"ubo": ubo1.name}, {"ubo": ubo1.name}],
				}
			).insert()


class TestCreateCRMClient(IntegrationTestCase):
	def setUp(self):
		frappe.set_user("Administrator")

	def test_create_crm_client_with_resident_individual(self):
		from dhanada.crm_api import create_crm_client

		res = create_crm_client(
			{
				"type": "Individual",
				"client_name": "Neelkanth Test",
				"classification": "Resident Individual",
				"pan": "INVPK6156B",
				"dob": "2000-02-02",
				"gender": "Male",
				"primary_mobile": "9876543219",
				"primary_email": "neelkanth.test@example.com",
			}
		)
		self.assertEqual(res["classification"], "Resident Individual")
		self.assertEqual(res["type"], "Individual")
		self.assertTrue(frappe.db.exists("Client Classification", "Resident Individual"))

	def test_convert_lead_to_client_with_resident_individual(self):
		from dhanada.crm_api import create_crm_client

		lead = frappe.get_doc(
			{
				"doctype": "Lead",
				"lead_name": "Neelkanth Lead",
				"mobile_no": "9876543220",
				"email": "neelkanth.lead@example.com",
				"product_interest": "Mutual Funds",
				"source": "Manual",
				"status": "New",
			}
		).insert(ignore_permissions=True)

		res = create_crm_client(
			{
				"source_doctype": "Lead",
				"source_name": lead.name,
				"type": "Individual",
				"client_name": "Neelkanth Lead",
				"classification": "Resident Individual",
				"pan": "INVPK6157C",
				"dob": "2000-02-02",
				"gender": "Male",
				"primary_mobile": "9876543220",
				"primary_email": "neelkanth.lead@example.com",
			}
		)
		self.assertEqual(res["classification"], "Resident Individual")
		lead.reload()
		self.assertEqual(lead.status, "Converted")
		self.assertEqual(lead.converted_client, res["name"])

	def test_all_tax_status_classifications_exist_for_client_creation(self):
		from dhanada.crm_api import create_crm_client

		ind = create_crm_client(
			{
				"type": "Individual",
				"client_name": "NRI Client Test",
				"classification": "NRI (Repatriable)",
				"pan": "INVPK6158D",
				"dob": "1995-05-15",
				"primary_mobile": "9876543221",
				"primary_email": "nri.test@example.com",
			}
		)
		self.assertEqual(ind["classification"], "NRI (Repatriable)")

		huf = create_crm_client(
			{
				"type": "Organization",
				"client_name": "Sharma HUF Test",
				"classification": "HUF",
				"pan": "AAAHC1234E",
				"primary_mobile": "9876543222",
				"ubos": [{"ubo_type": "Client", "ubo": ind["name"]}],
			}
		)
		self.assertEqual(huf["classification"], "HUF")
		self.assertEqual(huf["type"], "Organization")

	def test_get_client_details_resolves_linked_addresses_and_occupation(self):
		from dhanada.crm_api import (
			create_crm_client,
			get_client_details,
			update_client_onboarding_details,
		)

		created = create_crm_client(
			{
				"type": "Individual",
				"client_name": "Neelam Address Test",
				"classification": "Resident Individual",
				"pan": "INHPY8899H",
				"dob": "1999-01-01",
				"gender": "Female",
				"occupation": "Private Sector",
				"primary_mobile": "8799783799",
				"alternate_mobile_no": "9876543288",
				"primary_email": "neelam.addr@example.com",
				"address_line1": "Dwarka Sector 3",
				"address_line2": "Phase-2 Dwarka",
				"city": "South West Delhi",
				"state": "Delhi",
				"pincode": "110078",
				"country": "India",
				"sec_address_line1": "Dwarka Sector 13",
				"sec_address_line2": "Isckon",
				"sec_city": "South West Delhi",
				"sec_state": "Delhi",
				"sec_pincode": "110076",
				"sec_country": "India",
			}
		)

		details = get_client_details(created["name"])
		client_info = details["client"]
		self.assertEqual(client_info["alternate_mobile_no"], "9876543288")
		self.assertEqual(client_info["address_line1"], "Dwarka Sector 3")
		self.assertEqual(client_info["address_line2"], "Phase-2 Dwarka")
		self.assertEqual(client_info["city"], "South West Delhi")
		self.assertEqual(client_info["state"], "Delhi")
		self.assertEqual(client_info["pincode"], "110078")
		self.assertEqual(client_info["occupation"], "Private Sector")
		self.assertEqual(len(client_info["addresses"]), 2)

		updated = update_client_onboarding_details(
			created["name"],
			{
				"address_line1": "Sector 10 Dwarka",
				"city": "New Delhi",
				"state": "Delhi",
				"pincode": "110075",
				"occupation": "Business",
			},
		)
		self.assertEqual(updated["client"]["address_line1"], "Sector 10 Dwarka")
		self.assertEqual(updated["client"]["city"], "New Delhi")
		self.assertEqual(updated["client"]["occupation"], "Business")

	def test_create_crm_family_member_and_nominee_plain_mobile(self):
		from dhanada.crm_api import create_crm_family_member, create_crm_nominee

		fm = create_crm_family_member(
			{
				"member_name": "Rahul Plain Mobile",
				"relation": "Brother",
				"dob": "2002-02-02",
				"pan": "INVPK3232H",
				"mobile_no": "8799785656",
				"email": "rahul.plain@example.com",
			}
		)
		self.assertEqual(fm["mobile_no"], "8799785656")
		self.assertIn("relationships", fm)

		nom = create_crm_nominee(
			{
				"nominee_name": "Priya Plain Mobile",
				"relation": "Sister",
				"mobile_no": "8799785657",
				"email": "priya.plain@example.com",
			}
		)
		self.assertEqual(nom["mobile_no"], "8799785657")
		self.assertIn("relationships", nom)
