# Copyright (c) 2026, KNAPS Private Limited and contributors
# For license information, please see license.txt

import random
import string

import frappe
from frappe import _
from frappe.model.document import Document
from frappe.model.naming import make_autoname


class Family(Document):
	def autoname(self):
		random_letters = "".join(random.choices(string.ascii_uppercase, k=3))
		self.name = make_autoname(f"FAM{random_letters}.###")

	def validate(self):
		self.validate_family_name()
		self.validate_family_head()
		self.validate_members()

	def validate_family_name(self):
		if self.family_name:
			self.family_name = self.family_name.strip()

	def validate_family_head(self):
		if not self.family_head:
			frappe.throw(_("Family Head is required for Family."), frappe.MandatoryError)

		if not frappe.db.exists("Client", self.family_head):
			frappe.throw(
				_("Family Head Client '{0}' does not exist.").format(self.family_head),
				frappe.DoesNotExistError,
			)

	def _validate_member_in_another_family(self):
		for family_member in self.family_members:
			if not family_member.member_contact:
				continue

			member_title = (
				frappe.db.get_value("Client", family_member.member_contact, "client_name")
				or family_member.member_contact
			)

			existing_members = frappe.get_all(
				"Family Member Entry",
				filters={
					"member_contact": family_member.member_contact,
					"parent": ["!=", self.name or ""],
				},
				fields=["parent"],
				distinct=True,
			)

			if existing_members:
				family_ids = [f.parent for f in existing_members]
				families = frappe.get_all(
					"Family",
					filters={"name": ["in", family_ids]},
					fields=["name", "family_name"],
				)
				family_titles = [f.get("family_name") or f.name for f in families]

				frappe.msgprint(
					_("Member {0} is also part of {1}.").format(
						frappe.bold(member_title),
						frappe.bold(", ".join(family_titles)),
					)
				)

	def validate_members(self):
		if not self.family_members:
			frappe.throw(_("Cannot create a family without any family members."))

		seen_members = set()
		for index, family_member in enumerate(self.family_members):
			if not family_member.member_contact:
				frappe.throw(
					_("All family members must be linked to a client. Missing link for row {0}.").format(
						index + 1
					)
				)

			if not family_member.member_type:
				family_member.member_type = "Client"
			from dhanada.knaps_crm.client_sync import is_same_person

			if self.family_head and is_same_person(
				self.family_head, family_member.member_type, family_member.member_contact
			):
				frappe.throw(
					_("Family Head cannot also be a member of the same Family."),
					frappe.ValidationError,
				)
			if family_member.member_type == "Client":
				family_member.client_status = "Active"
			elif family_member.member_type == "Family Member":
				family_member.client_status = (
					frappe.db.get_value("Family Member", family_member.member_contact, "status")
					or "Not a Client"
				)

			key = (family_member.member_type, family_member.member_contact)
			if key in seen_members:
				frappe.throw(
					_("Same family member cannot be added multiple times: {0}").format(
						family_member.member_contact
					),
					frappe.DuplicateEntryError,
				)

			seen_members.add(key)

		self._validate_member_in_another_family()

	def on_update(self):
		if self.family_head:
			frappe.db.set_value(
				"Client",
				self.family_head,
				{
					"family": self.name,
					"family_role": "Head of Family",
				},
			)
		if self.family_members:
			for m in self.family_members:
				if m.member_contact and (m.member_type or "Client") == "Client":
					frappe.db.set_value(
						"Client",
						m.member_contact,
						{
							"family": self.name,
							"family_role": m.relation or "Member",
						},
					)
