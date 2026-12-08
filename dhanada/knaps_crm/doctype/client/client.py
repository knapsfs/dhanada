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


class Client(Document):
	def onload(self):
		load_address_and_contact(self)

	def on_trash(self):
		delete_contact_and_address("Client", self.name)

	def autoname(self):
		random_letters = "".join(random.choices(string.ascii_uppercase, k=4))
		self.name = make_autoname(f"CL{random_letters}.###")

	def before_validate(self):
		self._apply_legacy_field_aliases()

	def validate(self):
		self.validate_client_name_and_type()
		self.validate_dob()
		self.validate_sole_proprietor()
		self.validate_pan()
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
			self.type = self.client_type
		if not self.status and getattr(self, "client_status", None):
			legacy_status = self.client_status
			self.status = "Inactive" if legacy_status == "Closed" else (
				"Active" if legacy_status == "Prospect" else legacy_status
			)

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
		if not self.type:
			self.type = "Individual"
		if not self.classification:
			self.classification = "Resident" if self.type == "Individual" else self.type

		if self.type == "Individual":
			if not (self.client_name and self.client_name.strip()):
				if self.first_name and self.first_name.strip():
					self.first_name = self.first_name.strip()
					if self.last_name:
						self.last_name = self.last_name.strip()
					self.client_name = f"{self.first_name} {self.last_name or ''}".strip()
				else:
					frappe.throw(_("Client Name is mandatory"), frappe.MandatoryError)
			else:
				self.client_name = self.client_name.strip()
				if self.first_name:
					self.first_name = self.first_name.strip()
				if self.last_name:
					self.last_name = self.last_name.strip()
		else:
			if not (self.client_name and self.client_name.strip()):
				frappe.throw(
					_("Client Name is required for {0} clients").format(self.type),
					frappe.MandatoryError,
				)
			self.client_name = self.client_name.strip()

		if len(self.client_name) < 3:
			frappe.throw(_("Client Name must be at least 3 characters long"), frappe.ValidationError)

	def validate_dob(self):
		if self.dob:
			if getdate(self.dob) > getdate(nowdate()):
				frappe.throw(
					_("Date of Birth/Incorporation cannot be in the future."),
					frappe.ValidationError,
				)

	def validate_sole_proprietor(self):
		if self.type == "Individual" and self.classification == "Sole Proprietor":
			if not self.proprietor:
				frappe.throw(
					_("Proprietor Details are mandatory for Sole Proprietorship."),
					frappe.MandatoryError,
				)

	def validate_pan(self):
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
			frappe.db.get_value(self.doctype, self.name, "primary_email")
			if not self.is_new()
			else None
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

		if self.is_whatsapp_no and self.primary_mobile:
			self.whatsapp_number = self.primary_mobile
		elif self.whatsapp_number:
			self.whatsapp_number = self._clean_and_validate_phone(
				self.whatsapp_number, "Whatsapp Number"
			)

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
