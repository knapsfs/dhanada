# Copyright (c) 2025, KNAPS and contributors
# For license information, please see license.txt

import frappe
from frappe import _
from frappe.model.document import Document

from dhanada.knaps_utils import calculate_age


class DematAccount(Document):
	# begin: auto-generated types
	# This code is auto-generated. Do not modify anything in this block.

	from typing import TYPE_CHECKING

	if TYPE_CHECKING:
		from frappe.types import DF
		from wms.wms_core.doctype.wms_nominee.wms_nominee import WMSNominee
		from wms.wms_investment.doctype.wms_investment_holder.wms_investment_holder import WMSInvestmentHolder

		bank_account_number: DF.Data | None
		client: DF.Link
		client_id: DF.Data | None
		company_name: DF.Link
		demat_account_number: DF.Data | None
		dp_id: DF.Data
		dp_type: DF.Literal["CDSL", "NSDL"]
		holders: DF.Table[WMSInvestmentHolder]
		holding_type: DF.Link
		is_existing_demat: DF.Check
		nominees: DF.Table[WMSNominee]
		registered_bank: DF.Link | None
		status: DF.Literal["Opening Request", "Opened", "Request with DP", "Client Dependency"]
		through_us: DF.Check
		trading_id: DF.Data | None
	# end: auto-generated types
	pass

	def before_naming(self):
		if self.is_new():
			self.demat_account_number = None
		if self.dp_id and self.client_id:
			self.demat_account_number = self.dp_id + self.client_id
			self.name = self.demat_account_number

	def on_update(self):
		if self.dp_id and self.client_id:
			new_name = self.dp_id + self.client_id
			if self.name != new_name:
				frappe.rename_doc(self.doctype, self.name, new_name, merge=False)
				frappe.db.set_value(
					self.doctype, new_name, "demat_account_number", new_name, update_modified=False
				)

	def validate(self):
		from dhanada.knaps_crm.client_sync import validate_no_self_nomination

		validate_no_self_nomination(self.client, self.nominees)
		self.validate_holders()
		self.validate_nominee()

	def validate_nominee(self):
		if self.nominees and len(self.nominees) > 0:
			from dhanada.knaps_crm.client_sync import validate_nominee_shares

			holders = [holder.holder for holder in self.holders] if len(self.holders) > 0 else []
			for nominee in self.nominees:
				if nominee.nominee_name == self.client:
					frappe.throw(_("Client cannot be a nominee."))
				if nominee.nominee_name in holders:
					frappe.throw(_("Holder cannot be a nominee."))
				if nominee.dob:
					if calculate_age(nominee.dob) < 18:
						nominee.is_minor = 1
						if not nominee.guardian_name or not nominee.guardian_relation:
							frappe.throw(_("Guardian details are required for minor nominees."))
						if nominee.guardian_dob and calculate_age(nominee.guardian_dob) < 18:
							frappe.throw(_("Guardian must be at least 18 years old."))
						if nominee.guardian_name == self.client:
							frappe.throw(_("Client cannot be a guardian."))
						if nominee.nominee_name == nominee.guardian_name:
							frappe.throw(_("Nominee and Guardian cannot be the same person."))
						if nominee.guardian_name in holders:
							frappe.throw(_("Holder cannot be the guardian."))

			validate_nominee_shares(self.nominees)

	def validate_holders(self):
		if self.holders and len(self.holders) > 0:
			if self.holding_type == "Single":
				frappe.throw(_("Cannot add holders for Single Holding Type."))
			if len(self.holders) > 2:
				frappe.throw(_("You can only add a maximum of 2 holders."))
			for holder in self.holders:
				if holder.holder == self.client:
					frappe.throw(_("Client cannot be a holder."))
