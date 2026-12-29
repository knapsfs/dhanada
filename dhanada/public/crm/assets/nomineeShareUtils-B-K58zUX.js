function c(n) {
	if (n === "" || n === null || n === void 0) return null;
	const r = Number(n);
	return Number.isFinite(r) ? Math.round(r * 1e4) / 1e4 : null;
}
function l(n) {
	return (
		(n || []).reduce((e, a) => {
			const o = c(a?.share_percent);
			return o === null ? e : e + Math.round(o * 1e4);
		}, 0) / 1e4
	);
}
function m(n) {
	const r = Number(n);
	if (!Number.isFinite(r)) return "0";
	const e = Math.round(r * 1e4) / 1e4;
	return Number.isInteger(e) ? String(e) : String(Number(e.toFixed(4)));
}
function E(n, { requireAtLeastOne: r = !1 } = {}) {
	const e = (n || []).filter((t) => !!t?.nominee_name);
	if (e.length === 0)
		return { valid: !r, total: 0, error: r ? "Please add at least one nominee." : "" };
	const a = new Set();
	let o = 0;
	for (let t = 0; t < e.length; t++) {
		const s = e[t];
		if (!s.relation)
			return {
				valid: !1,
				total: l(e),
				error: `Please select a relationship for Nominee #${t + 1}.`,
			};
		const S = `${s.nominee_type || "Client"}:::${s.nominee_name}`;
		if (a.has(S))
			return {
				valid: !1,
				total: l(e),
				error: "Duplicate nominee selected. Each nominee row must be a different person.",
			};
		a.add(S);
		const i = c(s.share_percent);
		if (i === null || i <= 0 || i > 100)
			return {
				valid: !1,
				total: l(e),
				error: `Nominee #${t + 1} share must be greater than 0% and at most 100%.`,
			};
		o += Math.round(i * 1e4);
	}
	const u = o / 1e4;
	return o !== 1e6
		? {
				valid: !1,
				total: u,
				error: `Total nominee share must equal 100% (currently ${m(u)}%).`,
		  }
		: { valid: !0, total: 100, error: "" };
}
export { m as f, l as s, E as v };
