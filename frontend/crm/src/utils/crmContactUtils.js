/**
 * Utilities for KNAPS CRM Contact Tracking & 45-day Overdue Warning
 */

export function getContactStatus(lastContactedOn, backendDays = null, backendIsOverdue = null) {
	if (!lastContactedOn) {
		return {
			status: "never_contacted",
			label: "No contact recorded",
			days: null,
			isOverdue: false,
		};
	}

	let days = backendDays;
	let isOverdue = backendIsOverdue;

	if (days === null || days === undefined) {
		const contactDate = new Date(lastContactedOn);
		if (isNaN(contactDate.getTime())) {
			return {
				status: "never_contacted",
				label: "No contact recorded",
				days: null,
				isOverdue: false,
			};
		}

		const now = new Date();
		const diffMs = now.getTime() - contactDate.getTime();
		days = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
		isOverdue = days >= 45;
	}

	if (isOverdue || days >= 45) {
		return {
			status: "overdue",
			label: `Contact overdue · ${days} days`,
			days,
			isOverdue: true,
		};
	}

	return {
		status: "recent",
		label: days === 0 ? "Contacted today" : `Contacted ${days}d ago`,
		days,
		isOverdue: false,
	};
}

export function formatContactDate(dateStr) {
	if (!dateStr) return "—";
	try {
		const d = new Date(dateStr);
		if (isNaN(d.getTime())) return String(dateStr);
		return d.toLocaleString("en-IN", {
			day: "numeric",
			month: "short",
			year: "numeric",
			hour: "2-digit",
			minute: "2-digit",
		});
	} catch {
		return String(dateStr);
	}
}

export function formatShortDate(dateStr, includeYear = false) {
	if (!dateStr) return "—";
	try {
		const d = new Date(dateStr);
		if (isNaN(d.getTime())) return String(dateStr);
		return d.toLocaleDateString("en-IN", {
			day: "numeric",
			month: "short",
			...(includeYear ? { year: "numeric" } : {}),
		});
	} catch {
		return String(dateStr);
	}
}

export function maskMobile(mobile, revealPrefix = 0) {
	if (!mobile) return "—";
	const digits = String(mobile).replace(/\D/g, "");
	if (!digits) return "—";
	if (revealPrefix > 0) {
		let localDigits = digits;
		if (digits.length === 12 && digits.startsWith("91")) {
			localDigits = digits.slice(2);
		} else if (digits.length === 11 && digits.startsWith("0")) {
			localDigits = digits.slice(1);
		}
		if (localDigits.length <= revealPrefix) return "*".repeat(localDigits.length);
		return localDigits.slice(0, revealPrefix) + "*".repeat(localDigits.length - revealPrefix);
	}
	if (digits.length <= 4) return "*".repeat(digits.length);
	return "*****" + digits.slice(-4);
}

export function maskEmail(email, revealPrefix = 0) {
	const raw = String(email || "").trim();
	if (!raw) return "";
	if (revealPrefix > 0) {
		const atIdx = raw.indexOf("@");
		const localPart = atIdx >= 0 ? raw.slice(0, atIdx) : raw;
		const visible = localPart.slice(0, revealPrefix);
		return `${visible}*****@*****`;
	}
	return "*****@*****";
}

export function maskPan(pan, revealPrefix = 4) {
	const raw = String(pan || "")
		.trim()
		.toUpperCase();
	if (!raw) return "";
	if (raw.length <= revealPrefix) return "*".repeat(raw.length);
	return raw.slice(0, revealPrefix) + "*".repeat(raw.length - revealPrefix);
}
