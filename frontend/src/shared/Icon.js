import { h } from "vue";
import { icon as renderIcon } from "@fortawesome/fontawesome-svg-core";

function node({ tag, attributes, children }) {
	return h(
		tag,
		attributes,
		children?.map((child) => (typeof child === "string" ? child : node(child)))
	);
}

export function FontAwesomeIcon({
	icon,
	size,
	spin,
	pulse,
	fixedWidth,
	rotation,
	flip,
	...attrs
}) {
	const classes = [
		size && "fa-" + size,
		spin && "fa-spin",
		pulse && "fa-pulse",
		fixedWidth && "fa-fw",
		rotation && "fa-rotate-" + rotation,
		flip && "fa-flip-" + flip,
	].filter(Boolean);
	const svg = renderIcon(icon, { classes })?.abstract[0];
	if (!svg) return null;
	const result = node(svg);
	return h(result, attrs);
}
FontAwesomeIcon.inheritAttrs = false;
