import frappe
from frappe.utils import date_diff, getdate, nowdate


def calculate_age(dob):
	if not dob:
		return 0
	return date_diff(nowdate(), getdate(dob)) // 365


def get_financial_year_code(date):
	d = getdate(date or nowdate())
	start_year = d.year if d.month >= 4 else d.year - 1
	return f"{start_year}-{str(start_year + 1)[-2:]}"
