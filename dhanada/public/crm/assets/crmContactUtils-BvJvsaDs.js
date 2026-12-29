function o(n, r = null, t = null) {
	if (!n)
		return {
			status: "never_contacted",
			label: "No contact recorded",
			days: null,
			isOverdue: !1,
		};
	let e = r,
		i = t;
	if (e == null) {
		const a = new Date(n);
		if (isNaN(a.getTime()))
			return {
				status: "never_contacted",
				label: "No contact recorded",
				days: null,
				isOverdue: !1,
			};
		const s = new Date().getTime() - a.getTime();
		(e = Math.max(0, Math.floor(s / (1e3 * 60 * 60 * 24)))), (i = e >= 45);
	}
	return i || e >= 45
		? { status: "overdue", label: `Contact overdue · ${e} days`, days: e, isOverdue: !0 }
		: {
				status: "recent",
				label: e === 0 ? "Contacted today" : `Contacted ${e}d ago`,
				days: e,
				isOverdue: !1,
		  };
}
function u(n) {
	if (!n) return "—";
	try {
		const r = new Date(n);
		return isNaN(r.getTime())
			? String(n)
			: r.toLocaleString("en-IN", {
					day: "numeric",
					month: "short",
					year: "numeric",
					hour: "2-digit",
					minute: "2-digit",
			  });
	} catch {
		return String(n);
	}
}
function l(n, r = !1) {
	if (!n) return "—";
	try {
		const t = new Date(n);
		return isNaN(t.getTime())
			? String(n)
			: t.toLocaleDateString("en-IN", {
					day: "numeric",
					month: "short",
					...(r ? { year: "numeric" } : {}),
			  });
	} catch {
		return String(n);
	}
}
function g(n, r = 0) {
	if (!n) return "—";
	const t = String(n).replace(/\D/g, "");
	if (!t) return "—";
	if (r > 0) {
		let e = t;
		return (
			t.length === 12 && t.startsWith("91")
				? (e = t.slice(2))
				: t.length === 11 && t.startsWith("0") && (e = t.slice(1)),
			e.length <= r ? "*".repeat(e.length) : e.slice(0, r) + "*".repeat(e.length - r)
		);
	}
	return t.length <= 4 ? "*".repeat(t.length) : "*****" + t.slice(-4);
}
function f(n, r = 0) {
	const t = String(n || "").trim();
	if (!t) return "";
	if (r > 0) {
		const e = t.indexOf("@");
		return `${(e >= 0 ? t.slice(0, e) : t).slice(0, r)}*****@*****`;
	}
	return "*****@*****";
}
function d(n, r = 4) {
	const t = String(n || "")
		.trim()
		.toUpperCase();
	return t
		? t.length <= r
			? "*".repeat(t.length)
			: t.slice(0, r) + "*".repeat(t.length - r)
		: "";
}
export { f as a, d as b, u as c, l as f, o as g, g as m };
