# Copyright (c) 2026, KNAPS Private Limited and contributors
# For license information, please see license.txt

import random
import re
import string

import frappe
from frappe import _
from frappe.contacts.address_and_contact import (
	delete_contact_and_address,
	load_address_and_contact,
)
from frappe.model.document import Document
from frappe.model.naming import make_autoname
from frappe.utils import getdate, nowdate, today, validate_email_address

PAN_REGEX = re.compile(r"^[A-Z]{5}[0-9]{4}[A-Z]{1}$")
PHONE_REGEX = re.compile(r"^\+?[0-9]{10,15}$")

INDIVIDUAL_CLASSIFICATIONS = (
	"Resident Individual",
	"Resident Minor",
	"NRI (Repatriable)",
	"NRI (Non Repatriable)",
	"NRI - Minor (Repatriable)",
	"NRI - Minor (Non Repatriable)",
	"PIO",
	"Sole Proprietor",
	"Resident",
	"Non Resident Indian (NRI)",
	"Minor",
	"NRI",
)

ORGANIZATION_CLASSIFICATIONS = (
	"Hindu Undivided Family (HUF)",
	"HUF",
	"Private Limited Company",
	"Public Limited Company",
	"One Person Company",
	"Non-Profit Company",
	"Producer Company",
	"Nidhi Company",
	"Government Owned Company",
	"Limited Liability Partnership (LLP)",
	"LLP",
	"Partnership Firm",
	"Public Charitable Trust",
	"Private Trust",
	"Religious Trust",
	"Employee Welfare Trust",
	"Provident Fund Trust",
	"Trust",
	"AOP",
	"NPO",
	"Bank & Institutions",
	"BOI",
	"NGO",
	"Gratuity Fund",
	"Government Body",
	"FOF",
	"Body Corporate",
	"FII/FPI",
	"Pension & Retirement Fund",
	"Society",
	"NPS Trust",
	"Others",
)

MINOR_CLASSIFICATIONS = (
	"Minor",
	"Resident Minor",
	"NRI - Minor (Repatriable)",
	"NRI - Minor (Non Repatriable)",
)

CLASSIFICATION_TO_PAN_CODES = {
	"Resident Individual": {"P"},
	"Resident Minor": {"P"},
	"NRI (Repatriable)": {"P"},
	"NRI (Non Repatriable)": {"P"},
	"NRI - Minor (Repatriable)": {"P"},
	"NRI - Minor (Non Repatriable)": {"P"},
	"PIO": {"P"},
	"Resident": {"P"},
	"Non Resident Indian (NRI)": {"P"},
	"Minor": {"P"},
	"Sole Proprietor": {"P"},
	"Hindu Undivided Family (HUF)": {"H"},
	"HUF": {"H"},
	"Private Limited Company": {"C"},
	"Public Limited Company": {"C"},
	"One Person Company": {"C"},
	"Non-Profit Company": {"C"},
	"Producer Company": {"C"},
	"Nidhi Company": {"C"},
	"Government Owned Company": {"C"},
	"Body Corporate": {"C"},
	"Limited Liability Partnership (LLP)": {"E", "F"},
	"LLP": {"E", "F"},
	"Partnership Firm": {"F"},
	"Public Charitable Trust": {"T"},
	"Private Trust": {"T"},
	"Religious Trust": {"T"},
	"Employee Welfare Trust": {"T"},
	"Provident Fund Trust": {"T"},
	"Trust": {"T"},
	"Gratuity Fund": {"T"},
	"Pension & Retirement Fund": {"T"},
	"NPS Trust": {"T"},
}


def _calculate_age(dob_val) -> int:
	dob_date = getdate(dob_val)
	ref_date = getdate(nowdate())
	return ref_date.year - dob_date.year - ((ref_date.month, ref_date.day) < (dob_date.month, dob_date.day))


class Client(Document):
	def onload(self):
		load_address_and_contact(self)

	def on_trash(self):
		delete_contact_and_address("Client", self.name)

	def after_insert(self):
		from dhanada.knaps_crm.client_sync import sync_client_identity_across_crm

		sync_client_identity_across_crm(self)

	def on_update(self):
		from dhanada.knaps_crm.client_sync import sync_client_identity_across_crm

		sync_client_identity_across_crm(self)

	def autoname(self):
		random_letters = "".join(random.choices(string.ascii_uppercase, k=4))
		self.name = make_autoname(f"CL{random_letters}.###")

	def before_validate(self):
		self._apply_legacy_field_aliases()
		self._apply_classification_defaults()

	def before_save(self):
		self.update_classification_for_individuals()

	def validate(self):
		self.validate_client_name_and_type()
		self.validate_dates()
		self.validate_sole_proprietor()
		self.validate_ubos()
		self.validate_pan()
		self.validate_investor_type_fields()
		self.validate_primary_email()
		self.validate_phone_numbers()
		self.validate_relationships()
		self.set_default_values()

	def _apply_legacy_field_aliases(self):
		# Compatibility for callers passing pre-WMS field names
		if not self.primary_email and getattr(self, "email", None):
			self.primary_email = self.email
		if not self.primary_mobile and getattr(self, "mobile_no", None):
			self.primary_mobile = self.mobile_no
		if getattr(self, "client_type", None) and (not self.type or self.type == "Individual"):
			legacy_type = self.client_type
			if legacy_type in ("Family", "Family Office"):
				self.type = "Organization"
				if not self.classification:
					self.classification = "Hindu Undivided Family (HUF)"
			else:
				self.type = legacy_type
		if not self.status and getattr(self, "client_status", None):
			legacy_status = self.client_status
			self.status = (
				"Inactive"
				if legacy_status == "Closed"
				else ("Active" if legacy_status == "Prospect" else legacy_status)
			)

	def _apply_classification_defaults(self):
		if not self.type:
			self.type = "Individual"
		if self.type == "Individual" and not self.classification:
			self.classification = "Resident"

	def validate_relationships(self):
		if self.organization:
			org_type = frappe.db.get_value("Client", self.organization, "type")
			if not org_type:
				frappe.throw(
					_("Linked Organization Client '{0}' does not exist.").format(self.organization),
					frappe.DoesNotExistError,
				)
			if org_type != "Organization":
				frappe.throw(
					_("Client '{0}' cannot be set as Organization because its type is '{1}'.").format(
						self.organization, org_type
					),
					frappe.ValidationError,
				)

		if self.family and not frappe.db.exists("Family", self.family):
			frappe.throw(
				_("Linked Family '{0}' does not exist.").format(self.family), frappe.DoesNotExistError
			)

	def validate_client_name_and_type(self):
		if self.classification and not self.type:
			if self.classification in INDIVIDUAL_CLASSIFICATIONS:
				self.type = "Individual"
			elif self.classification in ORGANIZATION_CLASSIFICATIONS:
				self.type = "Organization"
			else:
				class_type = frappe.db.get_value("Client Classification", self.classification, "type")
				self.type = "Individual" if class_type == "Individual" else "Organization"

		if not self.classification:
			frappe.throw(
				_("Classification is required for {0} clients.").format(self.type or "Client"),
				frappe.MandatoryError,
			)

		if self.type == "Organization" and self.classification in INDIVIDUAL_CLASSIFICATIONS:
			frappe.throw(
				_("Classification '{0}' is not valid for Organization clients.").format(self.classification),
				frappe.ValidationError,
			)

		if self.type == "Individual" and self.classification not in INDIVIDUAL_CLASSIFICATIONS:
			frappe.throw(
				_("Classification '{0}' is not valid for Individual clients.").format(self.classification),
				frappe.ValidationError,
			)

		if not (self.client_name and self.client_name.strip()):
			fn = (getattr(self, "first_name", None) or "").strip()
			ln = (getattr(self, "last_name", None) or "").strip()
			if fn:
				self.client_name = f"{fn} {ln}".strip()
			elif self.type == "Individual":
				frappe.throw(_("Client Name is mandatory"), frappe.MandatoryError)
			else:
				frappe.throw(
					_("Client Name is required for {0} clients").format(self.type),
					frappe.MandatoryError,
				)
		self.client_name = self.client_name.strip()

		if len(self.client_name) < 3:
			frappe.throw(_("Client Name must be at least 3 characters long"), frappe.ValidationError)

	def validate_dates(self):
		today_date = getdate(nowdate())
		if self.dob and getdate(self.dob) > today_date:
			frappe.throw(_("Date of Birth cannot be in the future."), frappe.ValidationError)
		if self.incorporation_date and getdate(self.incorporation_date) > today_date:
			frappe.throw(_("Date of Incorporation cannot be in the future."), frappe.ValidationError)

	def update_classification_for_individuals(self):
		if self.dob and self.type == "Individual" and self.classification != "Sole Proprietor":
			age = _calculate_age(self.dob)
			if age < 18:
				if self.classification not in MINOR_CLASSIFICATIONS:
					self.classification = "Minor"
					frappe.msgprint(_("Classification updated to Minor based on age."))
			elif age >= 18 and self.classification in MINOR_CLASSIFICATIONS:
				frappe.throw(_("Minor cannot be 18 years or older."), frappe.ValidationError)

	def validate_sole_proprietor(self):
		if self.type == "Individual" and self.classification == "Sole Proprietor":
			if not self.proprietor:
				frappe.throw(
					_("Proprietor Details are mandatory for Sole Proprietorship."),
					frappe.MandatoryError,
				)
			if self.name and self.proprietor == self.name:
				frappe.throw(
					_("A Sole Proprietor cannot reference itself as Proprietor."),
					frappe.ValidationError,
				)
			prop_data = frappe.db.get_value(
				"Client", self.proprietor, ["type", "classification"], as_dict=True
			)
			if not prop_data:
				frappe.throw(
					_("Proprietor Client '{0}' does not exist.").format(self.proprietor),
					frappe.DoesNotExistError,
				)
			if prop_data.type != "Individual" or prop_data.classification not in (
				"Resident",
				"Resident Individual",
			):
				frappe.throw(
					_("Proprietor '{0}' must be an Individual Resident client.").format(self.proprietor),
					frappe.ValidationError,
				)

	def validate_ubos(self):
		if self.type != "Organization":
			return

		ubos = self.get("ubos") or []
		if self.classification == "Hindu Undivided Family (HUF)":
			if len(ubos) != 1:
				frappe.throw(
					_("Enter single karta details for the HUF"),
					frappe.ValidationError,
				)
		elif len(ubos) < 1:
			frappe.throw(
				_("At least one beneficiary required for Organization Clients"),
				frappe.ValidationError,
			)

		seen_ubos = set()
		for row in ubos:
			if not row.ubo:
				frappe.throw(
					_("Ultimate Beneficiary Owner is required in UBOs table."), frappe.MandatoryError
				)
			if self.name and row.ubo == self.name:
				frappe.throw(_("A Client cannot be listed as its own UBO."), frappe.ValidationError)
			if row.ubo in seen_ubos:
				frappe.throw(
					_("Duplicate Ultimate Beneficiary Owner: {0}").format(row.ubo),
					frappe.DuplicateEntryError,
				)
			seen_ubos.add(row.ubo)

			ubo_type = getattr(row, "ubo_type", None) or "Client"
			if ubo_type == "Beneficiary":
				if not frappe.db.exists("Beneficiary", row.ubo):
					frappe.throw(
						_("UBO Beneficiary '{0}' does not exist.").format(row.ubo),
						frappe.DoesNotExistError,
					)
				continue

			ubo_data = frappe.db.get_value("Client", row.ubo, ["type", "classification"], as_dict=True)
			if not ubo_data:
				frappe.throw(
					_("UBO Client '{0}' does not exist.").format(row.ubo),
					frappe.DoesNotExistError,
				)
			if ubo_data.type != "Individual" or ubo_data.classification == "Sole Proprietor":
				frappe.throw(
					_("UBO '{0}' must be an Individual client who is not a Sole Proprietor.").format(row.ubo),
					frappe.ValidationError,
				)

	def validate_investor_type_fields(self):
		if self.type not in ("Individual", "Organization"):
			frappe.throw(_("Investor Type must be Individual or Organization."), frappe.ValidationError)
		if not self.classification:
			frappe.throw(_("Tax Status / Classification is required."), frappe.ValidationError)

		ind_allowed = {
			"Resident Individual",
			"Resident Minor",
			"NRI (Repatriable)",
			"NRI (Non Repatriable)",
			"NRI - Minor (Repatriable)",
			"NRI - Minor (Non Repatriable)",
			"PIO",
			"Sole Proprietor",
			"Resident",
			"Minor",
			"Non Resident Indian (NRI)",
			"NRI",
		}
		org_allowed = {
			"Partnership Firm",
			"Private Limited Company",
			"AOP",
			"NPO",
			"Bank & Institutions",
			"HUF",
			"Public Limited Company",
			"BOI",
			"NGO",
			"Gratuity Fund",
			"LLP",
			"Government Body",
			"FOF",
			"Trust",
			"Body Corporate",
			"FII/FPI",
			"Pension & Retirement Fund",
			"Society",
			"NPS Trust",
			"Others",
			"Hindu Undivided Family (HUF)",
		}
		if self.type == "Individual" and self.classification not in ind_allowed:
			frappe.throw(
				_("Invalid Individual Tax Status '{0}'.").format(self.classification),
				frappe.ValidationError,
			)
		if self.type == "Organization" and self.classification not in org_allowed:
			frappe.throw(
				_("Invalid Organisation Tax Status '{0}'.").format(self.classification),
				frappe.ValidationError,
			)
		if self.type == "Individual":
			if not self.dob:
				frappe.throw(_("Date of Birth is required for Individual clients."), frappe.MandatoryError)
			self.is_npo = 0
			self.npo_darpan_reg_no = None
			self.entity_forex_service = 0
			self.entity_money_lending = 0
			self.entity_gaming_service = 0
		elif self.type == "Organization":
			self.occupation = None

	def validate_pan(self):
		if not self.is_new():
			db_pan = frappe.db.get_value("Client", self.name, "pan")
			if db_pan and (self.pan or "").strip().upper() != db_pan.strip().upper():
				frappe.throw(
					_("PAN Number cannot be changed after Client creation."),
					frappe.ValidationError,
				)

		if not self.pan:
			return

		normalized_pan = self.pan.strip().upper()
		if not PAN_REGEX.match(normalized_pan):
			frappe.throw(
				_(
					"Invalid PAN format '{0}'. PAN must be exactly 10 alphanumeric characters (e.g., ABCDE1234F)."
				).format(normalized_pan),
				frappe.ValidationError,
			)

		self.pan = normalized_pan

		expected_codes = CLASSIFICATION_TO_PAN_CODES.get(self.classification)
		if expected_codes:
			actual_code = self.pan[3]
			if actual_code not in expected_codes:
				expected_str = "/".join(sorted(expected_codes))
				frappe.throw(
					_(
						"PAN does not match classification '{0}'. The 4th character should be '{1}', but found '{2}'."
					).format(self.classification, expected_str, actual_code),
					frappe.ValidationError,
				)

		duplicate_filter = {"pan": self.pan}
		if self.name and not self.is_new():
			duplicate_filter["name"] = ["!=", self.name]

		duplicate_client = frappe.db.get_value("Client", duplicate_filter, "name")
		if duplicate_client:
			frappe.throw(
				_("Another Client ({0}) is already registered with PAN {1}.").format(
					duplicate_client, self.pan
				),
				frappe.DuplicateEntryError,
			)

	def validate_primary_email(self):
		if self.primary_email:
			self.primary_email = self.primary_email.strip().lower()
			validate_email_address(self.primary_email, throw=True)

		db_primary_email = (
			frappe.db.get_value(self.doctype, self.name, "primary_email") if not self.is_new() else None
		)
		if not self.email_addresses:
			if db_primary_email and not self.primary_email:
				return
			if self.primary_email:
				self.append(
					"email_addresses",
					{
						"email_id": self.primary_email,
						"is_primary": 1,
					},
				)
		else:
			primary_rows = [e for e in self.email_addresses if e.is_primary]
			if len(primary_rows) != 1:
				frappe.throw(
					_("There must be exactly One primary email in the table."),
					frappe.ValidationError,
				)
			table_primary = (primary_rows[0].email_id or "").strip().lower()
			if table_primary:
				validate_email_address(table_primary, throw=True)
				if table_primary != (self.primary_email or "").strip().lower():
					self.primary_email = table_primary

	def validate_phone_numbers(self):
		self._normalize_numbers()
		self.validate_unique_phone_numbers()

		if self.is_new():
			self._build_phone_table_from_fields()
		else:
			self._sync_phone_fields_and_table()

	def _normalize_numbers(self):
		if self.primary_mobile == "+91-":
			self.primary_mobile = None
		if self.whatsapp_number == "+91-":
			self.whatsapp_number = None

		if self.primary_mobile:
			self.primary_mobile = self._clean_and_validate_phone(self.primary_mobile, "Primary Mobile")
		if self.alternate_mobile_no:
			self.alternate_mobile_no = self._clean_and_validate_phone(
				self.alternate_mobile_no, "Alternate Mobile No"
			)
		if self.whatsapp_number:
			self.whatsapp_number = self._clean_and_validate_phone(self.whatsapp_number, "Whatsapp Number")

	def validate_unique_phone_numbers(self):
		seen = set()
		for row in self.get("phone_numbers") or []:
			raw_phone = (row.phone or "").strip()
			if not raw_phone:
				continue
			phone = self._clean_and_validate_phone(raw_phone, "Phone Number")
			row.phone = phone
			if phone in seen:
				frappe.throw(
					_("Duplicate Phone Number: {0}").format(frappe.bold(phone)),
					frappe.DuplicateEntryError,
				)
			seen.add(phone)

	def _build_phone_table_from_fields(self):
		# If caller explicitly populated phone_numbers on insert, validate & sync from table
		if self.get("phone_numbers"):
			self._sync_primary_phone(self.phone_numbers)
			self._sync_whatsapp_from_table(self.phone_numbers)
			return

		pm = (self.primary_mobile or "").strip()
		wa = (self.whatsapp_number or "").strip()
		alt = (self.alternate_mobile_no or "").strip()
		is_wa_primary = bool(self.is_whatsapp_no)
		added = set()

		if pm:
			if is_wa_primary:
				self.whatsapp_number = pm
				self._add_phone_row(pm, phone=1, wa=1)
				added.add(pm)
			else:
				if wa:
					if pm == wa:
						self.is_whatsapp_no = 1
						self._add_phone_row(pm, phone=1, wa=1)
						added.add(pm)
					else:
						self._add_phone_row(pm, phone=1)
						self._add_phone_row(wa, wa=1)
						added.update({pm, wa})
				else:
					self._add_phone_row(pm, phone=1)
					added.add(pm)
		elif wa:
			self.primary_mobile = wa
			self.is_whatsapp_no = 1
			self._add_phone_row(wa, phone=1, wa=1)
			added.add(wa)

		if alt and alt not in added:
			self._add_phone_row(alt)

	def _sync_phone_fields_and_table(self):
		table = list(self.get("phone_numbers") or [])
		if not table:
			db_primary_exists = bool(frappe.db.get_value(self.doctype, self.name, "primary_mobile"))
			if db_primary_exists:
				self.primary_mobile = None
				self.whatsapp_number = None
				self.is_whatsapp_no = 0
			else:
				self._build_phone_table_from_fields()
			return

		self._sync_primary_phone(table)
		self._sync_whatsapp_from_table(table)

	def _sync_primary_phone(self, table):
		primary_rows = [r for r in table if r.is_primary_phone]
		if len(primary_rows) != 1:
			frappe.throw(
				_("There must be exactly {0} Primary Number in the table.").format(frappe.bold(_("One"))),
				frappe.ValidationError,
			)
		table_primary = (primary_rows[0].phone or "").strip()
		if (self.primary_mobile or "").strip() != table_primary:
			self.primary_mobile = table_primary

	def _sync_whatsapp_from_table(self, table):
		whatsapp_rows = [r for r in table if r.is_primary_whatsapp]
		db_has_whatsapp = bool(
			frappe.db.get_value(self.doctype, self.name, "whatsapp_number") if not self.is_new() else False
		)

		if db_has_whatsapp:
			if not whatsapp_rows:
				self.whatsapp_number = None
				self.is_whatsapp_no = 0
				return
			if len(whatsapp_rows) != 1:
				frappe.throw(
					_("There must be exactly {0} Primary Whatsapp in the table.").format(
						frappe.bold(_("One"))
					),
					frappe.ValidationError,
				)
			table_wa = (whatsapp_rows[0].phone or "").strip()
			if table_wa != (self.whatsapp_number or "").strip():
				self.whatsapp_number = table_wa
			self.is_whatsapp_no = int(self.whatsapp_number == self.primary_mobile)
			return

		if not whatsapp_rows:
			if self.is_whatsapp_no and self.primary_mobile:
				self.whatsapp_number = self.primary_mobile
				self._mark_phone_whatsapp(self.whatsapp_number, table)
			elif self.whatsapp_number:
				self._mark_phone_whatsapp(self.whatsapp_number, table)
			return

		if len(whatsapp_rows) != 1:
			frappe.throw(
				_("There must be exactly {0} Primary Whatsapp in the table.").format(frappe.bold(_("One"))),
				frappe.ValidationError,
			)
		table_wa = (whatsapp_rows[0].phone or "").strip()
		self.whatsapp_number = table_wa
		self._mark_phone_whatsapp(table_wa, table)
		self.is_whatsapp_no = int(self.whatsapp_number == self.primary_mobile)

	def _add_phone_row(self, number, phone=0, wa=0):
		self.append(
			"phone_numbers",
			{
				"phone": number,
				"is_primary_phone": phone,
				"is_primary_whatsapp": wa,
			},
		)

	def _mark_phone_whatsapp(self, number, table):
		found = False
		for row in table:
			row_no = (row.phone or "").strip()
			row.is_primary_whatsapp = int(row_no == number)
			if row_no == number:
				found = True
		if not found:
			self._add_phone_row(number, wa=1)

	def _clean_and_validate_phone(self, phone_str: str, label: str) -> str:
		cleaned = re.sub(r"[\s\-\(\)]", "", phone_str.strip())
		if not PHONE_REGEX.match(cleaned):
			frappe.throw(
				_("Invalid {0} format '{1}'. Must be a valid phone number with 10 to 15 digits.").format(
					label, phone_str
				),
				frappe.ValidationError,
			)
		return cleaned

	def set_default_values(self):
		if not self.onboarding_date:
			self.onboarding_date = today()

		if not self.client_owner and frappe.session and frappe.session.user != "Guest":
			self.client_owner = frappe.session.user
