<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import { motion, useInView, animate, useMotionValue, useTransform } from "@site/shared/motion.js";
const AnimatedCounter = defineComponent({
	name: "AnimatedCounter",
	inheritAttrs: false,
	props: ["value", "duration", "prefix", "suffix"],
	setup(props) {
		const value = computed(() => props.value);
		const duration = computed(() => (props.duration === undefined ? 2.5 : props.duration));
		const prefix = computed(() => (props.prefix === undefined ? "" : props.prefix));
		const suffix = computed(() => (props.suffix === undefined ? "" : props.suffix));
		const count = useMotionValue(0);
		const rounded = useTransform(count, Math.round);
		const display = shallowRef(prefix.value + "0" + suffix.value);
		const setDisplay = updater(display);
		onDependencies(
			() => {
				const controls = animate(count, value.value, {
					duration: duration.value,
				});
				const unsubscribe = rounded.on("change", (latest) => {
					setDisplay(prefix.value + latest.toLocaleString("en-IN") + suffix.value);
				});
				return () => {
					controls.stop();
					unsubscribe();
				};
			},
			() => [value.value, duration.value, prefix.value, suffix.value, count, rounded]
		);
		return () => {
			return <>{display.value}</>;
		};
	},
});
const AboutNumbers = defineComponent({
	name: "AboutNumbers",
	inheritAttrs: false,
	setup() {
		const stats = computed(() => [
			{
				number: 10000,
				suffix: "+",
				title: "Happy Investors",
			},
			{
				number: 500,
				prefix: "₹",
				suffix: "Cr+",
				title: "Assets Managed",
			},
			{
				number: 15,
				suffix: "+",
				title: "Years Experience",
			},
			{
				number: 98,
				suffix: "%",
				title: "Client Satisfaction",
			},
		]);
		const ref = shallowRef(null);
		const isInView = useInView(ref, {
			once: true,
			margin: "-100px",
		});
		return () => {
			return (
				<section class="py-12 sm:py-16 bg-white border-y border-gray-100" ref={ref}>
					<div class="max-w-7xl mx-auto px-6 lg:px-8">
						<div class="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-4 lg:gap-8">
							{stats.value.map((stat, idx) => (
								<motion.div
									key={idx}
									initial={{
										opacity: 0,
										scale: 0.9,
									}}
									animate={
										isInView.value
											? {
													opacity: 1,
													scale: 1,
											  }
											: {
													opacity: 0,
													scale: 0.9,
											  }
									}
									transition={{
										delay: idx * 0.1,
										duration: 0.5,
									}}
									class="text-center p-6 rounded-3xl bg-[#f8f9fa] border border-gray-100 shadow-sm"
								>
									<h3 class="text-4xl lg:text-5xl font-black text-[#032e92] mb-2 tracking-tighter">
										{stat.prefix}
										{isInView.value ? (
											<AnimatedCounter value={stat.number} duration={2.5} />
										) : (
											"0"
										)}
										{stat.suffix}
									</h3>
									<p class="text-gray-600 font-medium text-sm uppercase tracking-wide">
										{stat.title}
									</p>
								</motion.div>
							))}
						</div>
					</div>
				</section>
			);
		};
	},
});
export default AboutNumbers;
</script>
