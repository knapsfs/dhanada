# Copyright (c) 2026, KNAPS Private Limited and contributors
# For license information, please see license.txt

import frappe
from frappe.rate_limiter import rate_limit

DEFAULT_WEBSITE_STATS = {
	"sif_hero": {
		"min_investment_value": "10 Lakh",
		"min_investment_label": "Min. Investment",
		"active_schemes_value": "",
		"active_schemes_label": "Active SIF Schemes",
		"industry_aum_value": "48,653 Cr",
		"industry_aum_label": "SIF Industry AUM",
	},
	"sif_cta": [
		{"value": "50,000+", "label": "Investors"},
		{"value": "42,000Cr+", "label": "SIF Industry AUM"},
		{"value": "30", "label": "Active SIFs"},
	],
	"company_stats": [
		{"value": "1,000+", "label": "Happy Investors"},
		{"value": "200cr+", "label": "Assets Managed"},
		{"value": "30+", "label": "Years Experience"},
		{"value": "98%", "label": "Client Satisfaction"},
	],
}


def _pick_str(values: dict, key: str, fallback: str) -> str:
	raw = values.get(key)
	if raw is None:
		return fallback
	text = str(raw).strip()
	return text if text else fallback


@frappe.whitelist(allow_guest=True, methods=["GET"])  # fmt: skip # nosemgrep: guest-whitelisted-method
@rate_limit(limit=60, seconds=60)
def get_website_stats():
	"""
	Returns website stat cards for SIF Explorer Hero, Start Investing in SIF banner,
	and Company Metrics banner from Single DocType 'Website Stats' with defaults.
	"""
	values = {}
	try:
		if frappe.db.exists("DocType", "Website Stats"):
			values = frappe.db.get_singles_dict("Website Stats") or {}
	except Exception:
		values = {}

	defaults_hero = DEFAULT_WEBSITE_STATS["sif_hero"]
	defaults_cta = DEFAULT_WEBSITE_STATS["sif_cta"]
	defaults_company = DEFAULT_WEBSITE_STATS["company_stats"]

	return {
		"sif_hero": {
			"min_investment_value": _pick_str(
				values, "sif_hero_min_investment_value", defaults_hero["min_investment_value"]
			),
			"min_investment_label": _pick_str(
				values, "sif_hero_min_investment_label", defaults_hero["min_investment_label"]
			),
			"active_schemes_value": _pick_str(values, "sif_hero_active_schemes_value", ""),
			"active_schemes_label": _pick_str(
				values, "sif_hero_active_schemes_label", defaults_hero["active_schemes_label"]
			),
			"industry_aum_value": _pick_str(
				values, "sif_hero_industry_aum_value", defaults_hero["industry_aum_value"]
			),
			"industry_aum_label": _pick_str(
				values, "sif_hero_industry_aum_label", defaults_hero["industry_aum_label"]
			),
		},
		"sif_cta": [
			{
				"value": _pick_str(values, "sif_cta_investors_value", defaults_cta[0]["value"]),
				"label": _pick_str(values, "sif_cta_investors_label", defaults_cta[0]["label"]),
			},
			{
				"value": _pick_str(values, "sif_cta_industry_aum_value", defaults_cta[1]["value"]),
				"label": _pick_str(values, "sif_cta_industry_aum_label", defaults_cta[1]["label"]),
			},
			{
				"value": _pick_str(values, "sif_cta_active_sifs_value", defaults_cta[2]["value"]),
				"label": _pick_str(values, "sif_cta_active_sifs_label", defaults_cta[2]["label"]),
			},
		],
		"company_stats": [
			{
				"value": _pick_str(values, "happy_investors_value", defaults_company[0]["value"]),
				"label": _pick_str(values, "happy_investors_label", defaults_company[0]["label"]),
			},
			{
				"value": _pick_str(values, "assets_managed_value", defaults_company[1]["value"]),
				"label": _pick_str(values, "assets_managed_label", defaults_company[1]["label"]),
			},
			{
				"value": _pick_str(values, "years_experience_value", defaults_company[2]["value"]),
				"label": _pick_str(values, "years_experience_label", defaults_company[2]["label"]),
			},
			{
				"value": _pick_str(values, "client_satisfaction_value", defaults_company[3]["value"]),
				"label": _pick_str(values, "client_satisfaction_label", defaults_company[3]["label"]),
			},
		],
	}
