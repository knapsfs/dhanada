import { shallowRef, watch } from "vue";

export function observe(ref, options = {}) {
	const visible = shallowRef(false);
	watch(
		ref,
		(element, _, cleanup) => {
			if (!element || (options.triggerOnce && visible.value)) return;
			if (!window.IntersectionObserver) {
				visible.value = true;
				return;
			}
			const threshold = options.threshold ?? 0;
			const observer = new IntersectionObserver(
				([entry]) => {
					visible.value = entry.isIntersecting && entry.intersectionRatio >= threshold;
					if (visible.value && options.triggerOnce) observer.disconnect();
				},
				{ threshold, rootMargin: options.rootMargin ?? "0px" }
			);
			observer.observe(element);
			cleanup(() => observer.disconnect());
		},
		{ flush: "post" }
	);
	return visible;
}

export function useInView(options) {
	const ref = shallowRef(null);
	return { ref, inView: observe(ref, options) };
}
