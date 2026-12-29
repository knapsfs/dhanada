import { o as r, k as c, u as l, f as u, g as a } from "./index-CCWvChXv.js";
const p = {
	__name: "ClientStatusBadge",
	props: {
		status: { type: String, default: "Not a Client" },
		size: { type: String, default: "sm" },
	},
	setup(e) {
		const s = e,
			t = a(() => s.status || "Not a Client"),
			n = a(() => {
				switch (t.value) {
					case "Active":
						return "green";
					case "Inactive":
						return "gray";
					case "Deceased":
						return "red";
					default:
						return "amber";
				}
			});
		return (i, o) => (
			r(),
			c(l(u), { label: t.value, theme: n.value, variant: "subtle", size: e.size }, null, 8, [
				"label",
				"theme",
				"size",
			])
		);
	},
};
export { p as _ };
