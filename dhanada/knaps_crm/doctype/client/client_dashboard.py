from frappe import _


def get_data():
	return {
		"fieldname": "client",
		"non_standard_fieldnames": {
			"Service Request": "service_item",
			"Family": "family_head",
			"Task": "related_client",
			"CRM Interaction": "related_client",
		},
		"dynamic_links": {
			"service_item": ["Client", "service_entity"],
		},
		"transactions": [
			{
				"label": _("Investments"),
				"items": [
					"MF Folio",
					"Fixed Investment",
					"Post Office Investment",
					"SIF Investment",
					"PMS Investment",
					"NPS Account",
					"AIF Investment",
					"Demat Account",
				],
			},
			{
				"label": _("Insurance"),
				"items": ["Insurance Policy"],
			},
			{
				"label": _("Family & CRM"),
				"items": ["Family", "Renewal", "Task", "CRM Interaction"],
			},
			{
				"label": _("Service & Banking"),
				"items": ["Service Request", "Bank"],
			},
		],
	}
