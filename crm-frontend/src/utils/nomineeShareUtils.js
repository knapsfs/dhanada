const SHARE_SCALE = 10000;
const EXPECTED_TOTAL_SCALED = 100 * SHARE_SCALE;

export function parseSharePercent(val) {
	if (val === "" || val === null || val === undefined) return null;
	const num = Number(val);
	if (!Number.isFinite(num)) return null;
	return Math.round(num * SHARE_SCALE) / SHARE_SCALE;
}

export function sumNomineeShares(rows) {
	const scaledSum = (rows || []).reduce((acc, row) => {
		const parsed = parseSharePercent(row?.share_percent);
		return parsed === null ? acc : acc + Math.round(parsed * SHARE_SCALE);
	}, 0);
	return scaledSum / SHARE_SCALE;
}

export function formatSharePercent(val) {
	const num = Number(val);
	if (!Number.isFinite(num)) return "0";
	const rounded = Math.round(num * SHARE_SCALE) / SHARE_SCALE;
	return Number.isInteger(rounded) ? String(rounded) : String(Number(rounded.toFixed(4)));
}

export function validateNomineeRows(rows, { requireAtLeastOne = false } = {}) {
	const activeRows = (rows || []).filter((r) => Boolean(r?.nominee_name));
	if (activeRows.length === 0) {
		return {
			valid: !requireAtLeastOne,
			total: 0,
			error: requireAtLeastOne ? "Please add at least one nominee." : "",
		};
	}

	const seenKeys = new Set();
	let scaledTotal = 0;

	for (let i = 0; i < activeRows.length; i++) {
		const row = activeRows[i];
		if (!row.relation) {
			return {
				valid: false,
				total: sumNomineeShares(activeRows),
				error: `Please select a relationship for Nominee #${i + 1}.`,
			};
		}
		const key = `${row.nominee_type || "Client"}:::${row.nominee_name}`;
		if (seenKeys.has(key)) {
			return {
				valid: false,
				total: sumNomineeShares(activeRows),
				error: "Duplicate nominee selected. Each nominee row must be a different person.",
			};
		}
		seenKeys.add(key);

		const share = parseSharePercent(row.share_percent);
		if (share === null || share <= 0 || share > 100) {
			return {
				valid: false,
				total: sumNomineeShares(activeRows),
				error: `Nominee #${i + 1} share must be greater than 0% and at most 100%.`,
			};
		}
		scaledTotal += Math.round(share * SHARE_SCALE);
	}

	const total = scaledTotal / SHARE_SCALE;
	if (scaledTotal !== EXPECTED_TOTAL_SCALED) {
		return {
			valid: false,
			total,
			error: `Total nominee share must equal 100% (currently ${formatSharePercent(
				total
			)}%).`,
		};
	}

	return { valid: true, total: 100, error: "" };
}
