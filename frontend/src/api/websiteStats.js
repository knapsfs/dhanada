/**
 * Website Stats Service
 * Fetches dynamic homepage & SIF stat blocks from Frappe Single DocType 'Website Stats',
 * with built-in defaults if the DocType has no data or the API is unavailable.
 */

export const DEFAULT_WEBSITE_STATS = {
	sif_hero: {
		min_investment_value: "10 Lakh",
		min_investment_label: "Min. Investment",
		active_schemes_value: "",
		active_schemes_label: "Active SIF Schemes",
		industry_aum_value: "48,653 Cr",
		industry_aum_label: "SIF Industry AUM",
	},
	sif_cta: [
		{ value: "50,000+", label: "Investors" },
		{ value: "42,000Cr+", label: "SIF Industry AUM" },
		{ value: "30", label: "Active SIFs" },
	],
	company_stats: [
		{ value: "1,000+", label: "Happy Investors" },
		{ value: "200cr+", label: "Assets Managed" },
		{ value: "30+", label: "Years Experience" },
		{ value: "98%", label: "Client Satisfaction" },
	],
};

let cachedStatsPromise = null;

function pickText(val, fallback) {
	if (val === null || val === undefined) return fallback;
	const str = String(val).trim();
	return str ? str : fallback;
}

function normalizeStats(payload) {
	const raw = payload && typeof payload === "object" ? payload : {};
	const rawHero = raw.sif_hero && typeof raw.sif_hero === "object" ? raw.sif_hero : {};
	const rawCta = Array.isArray(raw.sif_cta) ? raw.sif_cta : [];
	const rawCompany = Array.isArray(raw.company_stats) ? raw.company_stats : [];

	const defHero = DEFAULT_WEBSITE_STATS.sif_hero;
	return {
		sif_hero: {
			min_investment_value: pickText(
				rawHero.min_investment_value,
				defHero.min_investment_value
			),
			min_investment_label: pickText(
				rawHero.min_investment_label,
				defHero.min_investment_label
			),
			active_schemes_value: pickText(
				rawHero.active_schemes_value,
				defHero.active_schemes_value
			),
			active_schemes_label: pickText(
				rawHero.active_schemes_label,
				defHero.active_schemes_label
			),
			industry_aum_value: pickText(rawHero.industry_aum_value, defHero.industry_aum_value),
			industry_aum_label: pickText(rawHero.industry_aum_label, defHero.industry_aum_label),
		},
		sif_cta: DEFAULT_WEBSITE_STATS.sif_cta.map((defItem, idx) => ({
			value: pickText(rawCta[idx]?.value, defItem.value),
			label: pickText(rawCta[idx]?.label, defItem.label),
		})),
		company_stats: DEFAULT_WEBSITE_STATS.company_stats.map((defItem, idx) => ({
			value: pickText(rawCompany[idx]?.value, defItem.value),
			label: pickText(rawCompany[idx]?.label, defItem.label),
		})),
	};
}

export function fetchWebsiteStats() {
	if (cachedStatsPromise) {
		return cachedStatsPromise;
	}

	cachedStatsPromise = (async () => {
		try {
			const res = await fetch("/api/method/dhanada.api.get_website_stats", {
				headers: { Accept: "application/json" },
			});
			if (res.ok) {
				const json = await res.json();
				const msg = json?.message || json;
				if (msg && typeof msg === "object") {
					return normalizeStats(msg);
				}
			}
		} catch (err) {
			console.error("Failed to fetch Website Stats from backend:", err);
		}
		return DEFAULT_WEBSITE_STATS;
	})();

	return cachedStatsPromise;
}
