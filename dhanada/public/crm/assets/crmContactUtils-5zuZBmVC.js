function c(t, n = null, o = null) {
	if (!t)
		return {
			status: "never_contacted",
			label: "No contact recorded",
			days: null,
			isOverdue: !1,
		};
	let e = n,
		r = o;
	if (e == null) {
		const a = new Date(t);
		if (isNaN(a.getTime()))
			return {
				status: "never_contacted",
				label: "No contact recorded",
				days: null,
				isOverdue: !1,
			};
		const i = new Date().getTime() - a.getTime();
		(e = Math.max(0, Math.floor(i / (1e3 * 60 * 60 * 24)))), (r = e >= 45);
	}
	return r || e >= 45
		? { status: "overdue", label: `Contact overdue · ${e} days`, days: e, isOverdue: !0 }
		: {
				status: "recent",
				label: e === 0 ? "Contacted today" : `Contacted ${e}d ago`,
				days: e,
				isOverdue: !1,
		  };
}
function s(t) {
	if (!t) return "—";
	try {
		const n = new Date(t);
		return isNaN(n.getTime())
			? String(t)
			: n.toLocaleString("en-IN", {
					day: "numeric",
					month: "short",
					year: "numeric",
					hour: "2-digit",
					minute: "2-digit",
			  });
	} catch {
		return String(t);
	}
}
function l(t) {
	if (!t) return "—";
	try {
		const n = new Date(t);
		return isNaN(n.getTime())
			? String(t)
			: n.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
	} catch {
		return String(t);
	}
}
export { s as a, l as f, c as g };
