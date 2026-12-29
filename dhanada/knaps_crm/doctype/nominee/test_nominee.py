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
			{
				"doctype": "Client",
				"client_name": "Investor One",
				"classification": "Resident",
				"dob": "1990-01-01",
				"primary_mobile": "+91-9811100001",
				"pan": "ABCPV1111A",
			}
		).insert()
		c2 = frappe.get_doc(
			{
				"doctype": "Client",
				"client_name": "Nominee Two",
				"classification": "Resident",
				"dob": "1991-01-01",
				"primary_mobile": "+91-9811100002",
				"pan": "ABCPV2222B",
			}
		).insert()
		nom_self = frappe.get_doc(
			{"doctype": "Nominee", "nominee_name": "Investor One", "pan": "ABCPV1111A"}
		).insert()

		# Self-nomination via Client or linked Nominee must fail
		with self.assertRaises(frappe.ValidationError):
			validate_no_self_nomination(
				c1.name, [frappe._dict({"nominee_type": "Client", "nominee_name": c1.name})]
			)
		with self.assertRaises(frappe.ValidationError):
			validate_no_self_nomination(
				c1.name, [frappe._dict({"nominee_type": "Nominee", "nominee_name": nom_self.name})]
			)

		# Nominating another person must succeed
		validate_no_self_nomination(
			c1.name, [frappe._dict({"nominee_type": "Client", "nominee_name": c2.name})]
		)

	def test_party_shared_across_all_four_doctypes_and_no_orphan_on_fail(self):
		pan = "ABCPV7777Z"
		c = frappe.get_doc(
			{
				"doctype": "Client",
				"client_name": "Party Verify User",
				"classification": "Resident",
				"dob": "1993-03-03",
				"primary_mobile": "+91-9877700001",
				"pan": pan,
			}
		).insert()
		n = frappe.get_doc(
			{
				"doctype": "Nominee",
				"nominee_name": "Party Verify User",
				"dob": "1993-03-03",
				"mobile_no": "+91-9877700001",
				"pan": pan,
			}
		).insert()
		fm = frappe.get_doc(
			{
				"doctype": "Family Member",
				"member_name": "Party Verify User",
				"dob": "1993-03-03",
				"mobile_no": "+91-9877700001",
				"pan": pan,
			}
		).insert()
		lead = frappe.get_doc(
			{
				"doctype": "Lead",
				"lead_name": "Party Verify User",
				"mobile_no": "+91-9877700001",
				"email": "pv@example.com",
				"pan": pan,
			}
		).insert()

		self.assertTrue(c.party)
		self.assertEqual({c.party, n.party, fm.party}, {c.party})
		self.assertIsNone(lead.party)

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
		self.assertIsNone(lead.party)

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
		self.assertEqual(client.lead, lead.name)
		self.assertIsNone(lead.party)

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

	def _ensure_investment_masters(self):
		if not frappe.db.exists("Relation", "Spouse"):
			frappe.get_doc({"doctype": "Relation", "relation": "Spouse"}).insert(ignore_permissions=True)
		if not frappe.db.exists("Relation", "Son"):
			frappe.get_doc({"doctype": "Relation", "relation": "Son"}).insert(ignore_permissions=True)
		if not frappe.db.exists("Relation", "Daughter"):
			frappe.get_doc({"doctype": "Relation", "relation": "Daughter"}).insert(ignore_permissions=True)
		if not frappe.db.exists("Holding Type", "Single"):
			frappe.get_doc({"doctype": "Holding Type", "holding_type": "Single"}).insert(
				ignore_permissions=True
			)
		if not frappe.db.exists("Product", "Mutual Fund"):
			frappe.get_doc({"doctype": "Product", "product_name": "Mutual Fund"}).insert(
				ignore_permissions=True
			)
		if not frappe.db.exists("Product", "Fixed Income"):
			frappe.get_doc({"doctype": "Product", "product_name": "Fixed Income"}).insert(
				ignore_permissions=True
			)
		amc = frappe.db.get_value("Product Provider", {"product": "Mutual Fund"}, "name")
		if not amc:
			amc = (
				frappe.get_doc(
					{
						"doctype": "Product Provider",
						"provider_name": "Test Share Mutual Fund",
						"product": "Mutual Fund",
					}
				)
				.insert(ignore_permissions=True)
				.name
			)
		fi_provider = frappe.db.get_value("Product Provider", {"product": "Fixed Income"}, "name")
		if not fi_provider:
			fi_provider = (
				frappe.get_doc(
					{
						"doctype": "Product Provider",
						"provider_name": "Test Fixed Income Corp",
						"product": "Fixed Income",
					}
				)
				.insert(ignore_permissions=True)
				.name
			)
		return amc, fi_provider

	def test_nominee_share_percentage_doctype_validation(self):
		from dhanada.knaps_crm.client_sync import validate_nominee_shares

		amc, fi_provider = self._ensure_investment_masters()
		investor = frappe.get_doc(
			{
				"doctype": "Client",
				"client_name": "Share Test Investor",
				"classification": "Resident",
				"dob": "1985-05-05",
				"primary_mobile": "+91-9811130001",
				"pan": "ABCPV3001A",
			}
		).insert()
		nom1 = frappe.get_doc(
			{"doctype": "Nominee", "nominee_name": "Share Nominee One", "pan": "ABCPV3002B"}
		).insert()
		nom2 = frappe.get_doc(
			{"doctype": "Nominee", "nominee_name": "Share Nominee Two", "pan": "ABCPV3003C"}
		).insert()
		nom3 = frappe.get_doc(
			{"doctype": "Nominee", "nominee_name": "Share Nominee Three", "pan": "ABCPV3004D"}
		).insert()

		# Scenario 1: One nominee with 100% -> PASS (MF Folio)
		mf1 = frappe.get_doc(
			{
				"doctype": "MF Folio",
				"client": investor.name,
				"amc": amc,
				"holding_type": "Single",
				"folio_number": "88001101",
				"nominees": [
					{
						"nominee_type": "Nominee",
						"nominee_name": nom1.name,
						"relation": "Spouse",
						"share_percent": 100,
					}
				],
			}
		).insert()
		self.assertEqual(mf1.nominees[0].share_percent, 100)

		# Scenario 2: Two nominees with 50% each -> PASS (MF Folio)
		mf2 = frappe.get_doc(
			{
				"doctype": "MF Folio",
				"client": investor.name,
				"amc": amc,
				"holding_type": "Single",
				"folio_number": "88001102",
				"nominees": [
					{
						"nominee_type": "Nominee",
						"nominee_name": nom1.name,
						"relation": "Spouse",
						"share_percent": 50,
					},
					{
						"nominee_type": "Nominee",
						"nominee_name": nom2.name,
						"relation": "Son",
						"share_percent": 50,
					},
				],
			}
		).insert()
		self.assertEqual(len(mf2.nominees), 2)

		# Scenario 3: Two nominees with 60% + 40% -> PASS (Fixed Investment)
		fi1 = frappe.get_doc(
			{
				"doctype": "Fixed Investment",
				"client": investor.name,
				"investment_type": "FD",
				"investment_mode": "Cumulative",
				"provider": fi_provider,
				"holding_type": "Single",
				"amount": 100000,
				"period": 12,
				"fd_status": "Not Created",
				"nominees": [
					{
						"nominee_type": "Nominee",
						"nominee_name": nom1.name,
						"relation": "Spouse",
						"share_percent": 60,
					},
					{
						"nominee_type": "Nominee",
						"nominee_name": nom2.name,
						"relation": "Son",
						"share_percent": 40,
					},
				],
			}
		).insert()
		self.assertEqual([n.share_percent for n in fi1.nominees], [60, 40])

		# Scenario 4: Three nominees with 40% + 30% + 30% + decimal 33.33 + 33.33 + 33.34 -> PASS
		mf3 = frappe.get_doc(
			{
				"doctype": "MF Folio",
				"client": investor.name,
				"amc": amc,
				"holding_type": "Single",
				"folio_number": "88001103",
				"nominees": [
					{
						"nominee_type": "Nominee",
						"nominee_name": nom1.name,
						"relation": "Spouse",
						"share_percent": 40,
					},
					{
						"nominee_type": "Nominee",
						"nominee_name": nom2.name,
						"relation": "Son",
						"share_percent": 30,
					},
					{
						"nominee_type": "Nominee",
						"nominee_name": nom3.name,
						"relation": "Daughter",
						"share_percent": 30,
					},
				],
			}
		).insert()
		self.assertEqual(len(mf3.nominees), 3)
		self.assertEqual(
			str(
				validate_nominee_shares(
					[{"share_percent": 33.33}, {"share_percent": 33.33}, {"share_percent": 33.34}]
				)
			),
			"100.00",
		)

		# Scenario 5: Total below 100% -> blocked
		with self.assertRaises(frappe.ValidationError):
			frappe.get_doc(
				{
					"doctype": "MF Folio",
					"client": investor.name,
					"amc": amc,
					"holding_type": "Single",
					"folio_number": "88001104",
					"nominees": [
						{
							"nominee_type": "Nominee",
							"nominee_name": nom1.name,
							"relation": "Spouse",
							"share_percent": 50,
						},
						{
							"nominee_type": "Nominee",
							"nominee_name": nom2.name,
							"relation": "Son",
							"share_percent": 40,
						},
					],
				}
			).insert()

		# Scenario 6: Total above 100% -> blocked
		with self.assertRaises(frappe.ValidationError):
			frappe.get_doc(
				{
					"doctype": "Fixed Investment",
					"client": investor.name,
					"investment_type": "FD",
					"investment_mode": "Cumulative",
					"provider": fi_provider,
					"holding_type": "Single",
					"amount": 100000,
					"period": 12,
					"fd_status": "Not Created",
					"nominees": [
						{
							"nominee_type": "Nominee",
							"nominee_name": nom1.name,
							"relation": "Spouse",
							"share_percent": 60,
						},
						{
							"nominee_type": "Nominee",
							"nominee_name": nom2.name,
							"relation": "Son",
							"share_percent": 50,
						},
					],
				}
			).insert()

	def test_crm_api_nominee_share_validation(self):
		from dhanada.crm_api import assign_investment_nominee, create_crm_investment

		amc, _fi = self._ensure_investment_masters()
		investor = frappe.get_doc(
			{
				"doctype": "Client",
				"client_name": "API Share Investor",
				"classification": "Resident",
				"dob": "1984-04-04",
				"primary_mobile": "+91-9811131001",
				"pan": "ABCPV3101A",
			}
		).insert()
		nom1 = frappe.get_doc(
			{"doctype": "Nominee", "nominee_name": "API Nominee One", "pan": "ABCPV3102B"}
		).insert()
		nom2 = frappe.get_doc(
			{"doctype": "Nominee", "nominee_name": "API Nominee Two", "pan": "ABCPV3103C"}
		).insert()

		# Single nominee with omitted share_percent defaults to 100%
		created_single = create_crm_investment(
			"MF Folio",
			{
				"client": investor.name,
				"amc": amc,
				"holding_type": "Single",
				"folio_number": "88002201",
				"nominees": [{"nominee_type": "Nominee", "nominee_name": nom1.name, "relation": "Spouse"}],
			},
		)
		self.assertEqual(created_single["nominees"][0]["share_percent"], 100)

		# Multiple nominees 60% + 40% via API -> PASS
		created_multi = create_crm_investment(
			"MF Folio",
			{
				"client": investor.name,
				"amc": amc,
				"holding_type": "Single",
				"folio_number": "88002202",
				"nominees": [
					{
						"nominee_type": "Nominee",
						"nominee_name": nom1.name,
						"relation": "Spouse",
						"share_percent": 60,
					},
					{
						"nominee_type": "Nominee",
						"nominee_name": nom2.name,
						"relation": "Son",
						"share_percent": 40,
					},
				],
			},
		)
		self.assertEqual([n["share_percent"] for n in created_multi["nominees"]], [60, 40])

		# API rejects invalid totals (single 80%, multi 40+40, multi 60+50)
		with self.assertRaises(frappe.ValidationError):
			create_crm_investment(
				"MF Folio",
				{
					"client": investor.name,
					"amc": amc,
					"holding_type": "Single",
					"folio_number": "88002203",
					"nominees": [
						{
							"nominee_type": "Nominee",
							"nominee_name": nom1.name,
							"relation": "Spouse",
							"share_percent": 80,
						}
					],
				},
			)
		with self.assertRaises(frappe.ValidationError):
			assign_investment_nominee(
				"MF Folio",
				created_single["name"],
				nominees=[
					{
						"nominee_type": "Nominee",
						"nominee_name": nom1.name,
						"relation": "Spouse",
						"share_percent": 40,
					},
					{
						"nominee_type": "Nominee",
						"nominee_name": nom2.name,
						"relation": "Son",
						"share_percent": 40,
					},
				],
			)
		with self.assertRaises(frappe.ValidationError):
			assign_investment_nominee(
				"MF Folio",
				created_single["name"],
				nominees=[
					{
						"nominee_type": "Nominee",
						"nominee_name": nom1.name,
						"relation": "Spouse",
						"share_percent": 70,
					},
					{
						"nominee_type": "Nominee",
						"nominee_name": nom2.name,
						"relation": "Son",
						"share_percent": 50,
					},
				],
			)

		# Valid update via assign_investment_nominee (50 + 50)
		updated = assign_investment_nominee(
			"MF Folio",
			created_single["name"],
			nominees=[
				{
					"nominee_type": "Nominee",
					"nominee_name": nom1.name,
					"relation": "Spouse",
					"share_percent": 50,
				},
				{
					"nominee_type": "Nominee",
					"nominee_name": nom2.name,
					"relation": "Son",
					"share_percent": 50,
				},
			],
		)
		self.assertEqual([n["share_percent"] for n in updated["nominees"]], [50, 50])

	def test_crm_api_family_member_nominee_resolution(self):
		from dhanada.crm_api import create_crm_investment

		amc, _fi = self._ensure_investment_masters()
		investor = frappe.get_doc(
			{
				"doctype": "Client",
				"client_name": "Family Nom Investor",
				"classification": "Resident",
				"dob": "1986-06-06",
				"primary_mobile": "+91-9811141001",
				"pan": "ABCPV4101A",
			}
		).insert()
		spouse_client = frappe.get_doc(
			{
				"doctype": "Client",
				"client_name": "Family Nom Spouse",
				"classification": "Resident",
				"dob": "1988-08-08",
				"primary_mobile": "+91-9811141002",
				"pan": "ABCPV4102B",
			}
		).insert()
		fm_linked = frappe.get_doc(
			{
				"doctype": "Family Member",
				"member_name": "Family Nom Spouse",
				"dob": "1988-08-08",
				"mobile_no": "+91-9811141002",
				"pan": "ABCPV4102B",
			}
		).insert()
		fm_unlinked = frappe.get_doc(
			{
				"doctype": "Family Member",
				"member_name": "Family Nom Sister",
				"dob": "1992-02-02",
				"mobile_no": "+91-9811141003",
				"pan": "ABCPV4103C",
			}
		).insert()
		fm_self = frappe.get_doc(
			{
				"doctype": "Family Member",
				"member_name": "Family Nom Investor",
				"dob": "1986-06-06",
				"mobile_no": "+91-9811141001",
				"pan": "ABCPV4101A",
			}
		).insert()

		frappe.get_doc(
			{
				"doctype": "Family",
				"family_name": "Family Nom Resolve Group",
				"family_head": investor.name,
				"family_members": [
					{
						"member_type": "Family Member",
						"member_contact": fm_linked.name,
						"relation": "Spouse",
					},
					{
						"member_type": "Family Member",
						"member_contact": fm_unlinked.name,
						"relation": "Sister",
					},
				],
			}
		).insert()

		created = create_crm_investment(
			"MF Folio",
			{
				"client": investor.name,
				"amc": amc,
				"holding_type": "Single",
				"folio_number": "88003301",
				"nominees": [
					{
						"nominee_type": "Family Member",
						"nominee_name": fm_linked.name,
						"share_percent": 60,
					},
					{
						"nominee_type": "Family Member",
						"nominee_name": fm_unlinked.name,
						"share_percent": 40,
					},
				],
			},
		)
		nom_rows = created["nominees"]
		self.assertEqual(len(nom_rows), 2)
		self.assertEqual(nom_rows[0]["nominee_type"], "Client")
		self.assertEqual(nom_rows[0]["nominee_name"], spouse_client.name)
		self.assertEqual(nom_rows[0]["relation"], "Spouse")
		self.assertEqual(nom_rows[0]["share_percent"], 60)

		self.assertEqual(nom_rows[1]["nominee_type"], "Nominee")
		self.assertEqual(nom_rows[1]["relation"], "Sister")
		self.assertEqual(nom_rows[1]["share_percent"], 40)
		linked_nom_party = frappe.db.get_value("Nominee", nom_rows[1]["nominee_name"], "party")
		self.assertEqual(linked_nom_party, fm_unlinked.party)

		# Re-using the same unlinked Family Member reuses the same Party-linked Nominee
		nom_count_before = frappe.db.count("Nominee")
		created_reuse = create_crm_investment(
			"MF Folio",
			{
				"client": investor.name,
				"amc": amc,
				"holding_type": "Single",
				"folio_number": "88003302",
				"nominees": [
					{
						"nominee_type": "Family Member",
						"nominee_name": fm_unlinked.name,
						"share_percent": 100,
					}
				],
			},
		)
		self.assertEqual(created_reuse["nominees"][0]["nominee_name"], nom_rows[1]["nominee_name"])
		self.assertEqual(frappe.db.count("Nominee"), nom_count_before)

		# Self-nomination through a Family Member record matching Investor must be blocked
		with self.assertRaises(frappe.ValidationError):
			create_crm_investment(
				"MF Folio",
				{
					"client": investor.name,
					"amc": amc,
					"holding_type": "Single",
					"folio_number": "88003303",
					"nominees": [
						{
							"nominee_type": "Family Member",
							"nominee_name": fm_self.name,
							"share_percent": 100,
						}
					],
				},
			)

	def test_crm_api_get_investment_details(self):
		from dhanada.crm_api import create_crm_investment, get_crm_investment_details

		amc, fi_provider = self._ensure_investment_masters()
		investor = frappe.get_doc(
			{
				"doctype": "Client",
				"client_name": "Inv Detail Client",
				"classification": "Resident",
				"dob": "1985-05-05",
				"primary_mobile": "+91-9811151001",
				"pan": "ABCPV5101A",
			}
		).insert()
		joint_client = frappe.get_doc(
			{
				"doctype": "Client",
				"client_name": "Inv Detail Joint",
				"classification": "Resident",
				"dob": "1987-07-07",
				"primary_mobile": "+91-9811151002",
				"pan": "ABCPV5102B",
			}
		).insert()
		nom = frappe.get_doc(
			{"doctype": "Nominee", "nominee_name": "Inv Detail Nominee", "pan": "ABCPV5103C"}
		).insert()

		created_mf = create_crm_investment(
			"MF Folio",
			{
				"client": investor.name,
				"amc": amc,
				"holding_type": "Joint",
				"folio_number": "99004401",
				"holders": [{"holder": joint_client.name}],
				"nominees": [
					{
						"nominee_type": "Nominee",
						"nominee_name": nom.name,
						"relation": "Brother",
						"share_percent": 100,
					}
				],
			},
		)
		detail_mf = get_crm_investment_details("MF Folio", created_mf["name"])
		self.assertEqual(detail_mf["doctype"], "MF Folio")
		self.assertEqual(detail_mf["client"], investor.name)
		self.assertEqual(detail_mf["client_name"], "Inv Detail Client")
		self.assertEqual(detail_mf["holding_type"], "Joint")
		self.assertEqual(len(detail_mf["holders"]), 1)
		self.assertEqual(detail_mf["holders"][0]["client_name"], "Inv Detail Joint")
		self.assertEqual(len(detail_mf["nominees"]), 1)
		self.assertEqual(detail_mf["nominees"][0]["display_name"], "Inv Detail Nominee")
		self.assertEqual(detail_mf["nominees"][0]["share_percent"], 100)
		self.assertTrue(len(detail_mf["sections"]) >= 1)
		flat_fields = {f["fieldname"]: f for s in detail_mf["sections"] for f in s["fields"]}
		self.assertEqual(flat_fields["amc"]["display_value"], amc)
		self.assertEqual(flat_fields["folio_number"]["display_value"], "99004401")

		created_fi = create_crm_investment(
			"Fixed Investment",
			{
				"client": investor.name,
				"provider": fi_provider,
				"investment_type": "FD",
				"investment_mode": "Cumulative",
				"amount": 150000,
				"period": 36,
				"roi": 7.75,
				"nominees": [
					{
						"nominee_type": "Nominee",
						"nominee_name": nom.name,
						"relation": "Brother",
						"share_percent": 100,
					}
				],
			},
		)
		detail_fi = get_crm_investment_details("Fixed Investment", created_fi["name"])
		self.assertEqual(detail_fi["category"], "Fixed Investment")
		self.assertEqual(detail_fi["amount"], 150000.0)
		fi_fields = {f["fieldname"]: f for s in detail_fi["sections"] for f in s["fields"]}
		self.assertEqual(fi_fields["roi"]["display_value"], 7.75)
