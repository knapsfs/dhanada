# Copyright (c) 2026, KNAPS Private Limited and Contributors
# See license.txt

import re

import frappe
from frappe.tests import IntegrationTestCase


class TestFamily(IntegrationTestCase):
	def setUp(self):
		frappe.set_user("Administrator")
		self.test_clients = []
		self.client1 = frappe.get_doc(
			{
				"doctype": "Client",
				"type": "Individual",
				"classification": "Resident",
				"first_name": "Ramesh",
				"last_name": "Agarwal",
				"primary_email": "ramesh.agarwal.unique@example.com",
				"primary_mobile": "9876543220",
				"pan": "FAMPY1234A",
				"current_portfolio_value": 5000000,
			}
		).insert()
		self.test_clients.append(self.client1.name)

		self.client2 = frappe.get_doc(
			{
				"doctype": "Client",
				"type": "Individual",
				"classification": "Resident",
				"first_name": "Sunita",
				"last_name": "Agarwal",
				"primary_email": "sunita.agarwal.unique@example.com",
				"primary_mobile": "9876543221",
				"pan": "FAMPY1234B",
				"current_portfolio_value": 2500000,
			}
		).insert()
		self.test_clients.append(self.client2.name)

	def tearDown(self):
		frappe.set_user("Administrator")
		for c in getattr(self, "test_clients", []):
			if frappe.db.exists("Client", c):
				frappe.delete_doc("Client", c, ignore_permissions=True, force=True)

	def test_create_family_success_and_syncs_client(self):
		fam = frappe.get_doc(
			{
				"doctype": "Family",
				"family_name": "Agarwal Family Office",
				"family_head": self.client1.name,
				"family_members": [
					{"member_contact": self.client2.name, "relation": "Spouse"},
				],
			}
		).insert()

		self.assertRegex(fam.name, r"^FAM[A-Z]{3}\d{3}$")

		# Verify Client family link sync
		self.client1.reload()
		self.client2.reload()
		self.assertEqual(self.client1.family, fam.name)
		self.assertEqual(self.client1.family_role, "Head of Family")
		self.assertEqual(self.client2.family, fam.name)
		self.assertEqual(self.client2.family_role, "Spouse")

	def test_family_requires_valid_family_head(self):
		with self.assertRaises((frappe.LinkValidationError, frappe.DoesNotExistError)):
			frappe.get_doc(
				{
					"doctype": "Family",
					"family_name": "Nonexistent Head",
					"family_head": "CL-NONEXISTENT",
					"family_members": [
						{"member_contact": self.client2.name, "relation": "Spouse"},
					],
				}
			).insert()

	def test_family_requires_at_least_one_member(self):
		with self.assertRaises(frappe.ValidationError):
			frappe.get_doc(
				{
					"doctype": "Family",
					"family_name": "Empty Member Family",
					"family_head": self.client1.name,
					"family_members": [],
				}
			).insert()

	def test_family_prevents_duplicate_client_members(self):
		with self.assertRaises(frappe.DuplicateEntryError):
			frappe.get_doc(
				{
					"doctype": "Family",
					"family_name": "Duplicate Member Family",
					"family_head": self.client1.name,
					"family_members": [
						{"member_contact": self.client2.name, "relation": "Spouse"},
						{"member_contact": self.client2.name, "relation": "Daughter"},
					],
				}
			).insert()

	def test_family_prevents_duplicate_family_head_across_families(self):
		frappe.get_doc(
			{
				"doctype": "Family",
				"family_name": "First Family",
				"family_head": self.client1.name,
				"family_members": [
					{"member_contact": self.client2.name, "relation": "Spouse"},
				],
			}
		).insert()

		with self.assertRaises(frappe.UniqueValidationError):
			frappe.get_doc(
				{
					"doctype": "Family",
					"family_name": "Second Family",
					"family_head": self.client1.name,
					"family_members": [
						{"member_contact": self.client2.name, "relation": "Spouse"},
					],
				}
			).insert()
