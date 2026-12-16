from frappe import _


def get_data():
	return {
		"fieldname": "folio_number",
		"transactions": [
			{
				"label": _("Transactions"),
				"items": ["SIF Transaction"],
			},
		],
	}
