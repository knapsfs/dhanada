<script lang="jsx">
import { defineComponent, computed, shallowRef } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import { motion } from "@site/shared/motion.js";
import { useInView } from "@site/shared/viewport.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faMoneyBillTrendUp,
	faUsers,
	faBriefcase,
	faUserTie,
} from "@fortawesome/free-solid-svg-icons";
const statItems = [
	{
		icon: faMoneyBillTrendUp,
		prefix: "₹",
		value: 100,
		suffix: " Cr+",
		label: "Assets Under Management",
		color: "from-blue-500 to-indigo-600",
		bg: "bg-blue-50",
	},
	{
		icon: faUsers,
		prefix: "",
		value: 1000,
		suffix: "+",
		label: "Happy Investors",
		color: "from-green-500 to-emerald-600",
		bg: "bg-green-50",
	},
	{
		icon: faBriefcase,
		prefix: "",
		value: 25,
		suffix: "+",
		label: "SIF Investment Schemes",
		color: "from-amber-500 to-orange-600",
		bg: "bg-amber-50",
	},
	{
		icon: faUserTie,
		prefix: "",
		value: 1997,
		suffix: "",
		label: "Reg. Since",
		color: "from-purple-500 to-violet-600",
		bg: "bg-purple-50",
	},
];
const AnimatedNumber = defineComponent({
	name: "AnimatedNumber",
	inheritAttrs: false,
	props: ["value", "duration", "inView"],
	setup(props) {
		const value = computed(() => props.value);
		const duration = computed(() => (props.duration === undefined ? 2000 : props.duration));
		const inView = computed(() => props.inView);
		const count = shallowRef(0);
		const setCount = updater(count);
		onDependencies(
			() => {
				if (!inView.value) return;
				const start = 0;
				const end = value.value;
				const step = Math.ceil(end / (duration.value / 16));
				let current = start;
				const timer = setInterval(() => {
					current = Math.min(current + step, end);
					setCount(current);
					if (current >= end) clearInterval(timer);
				}, 16);
				return () => clearInterval(timer);
			},
			() => [inView.value, value.value, duration.value]
		);
		return () => {
			return <span>{count.value.toLocaleString("en-IN")}</span>;
		};
	},
});
const Stats = defineComponent({
	name: "Stats",
	inheritAttrs: false,
	setup() {
		const { ref, inView } = useInView({
			triggerOnce: true,
			threshold: 0.2,
		});
		return () => {
			return (
				<section class="py-12 sm:py-16 bg-white relative overflow-hidden">
					<div class="max-w-7xl mx-auto px-6 lg:px-8">
						<motion.div
							elementRef={ref}
							initial={{
								opacity: 0,
								y: 30,
							}}
							animate={
								inView.value
									? {
											opacity: 1,
											y: 0,
									  }
									: {}
							}
							transition={{
								duration: 0.7,
							}}
							class="text-center mb-12"
						>
							<span class="inline-block px-4 py-1.5 rounded-full bg-[#eef4ff] text-[#032e92] text-sm font-semibold mb-4">
								📊Trusted SIF Distributor
							</span>
							<h2 class="text-4xl font-bold text-gray-900 mb-4">
								Your trusted partner in{" "}
								<span class="gradient-text">SIF investments</span>
							</h2>
							<p class="text-gray-600 font-medium max-w-xl mx-auto">
								We help you understand SIF investments and choose the right
								opportunities with simple and transparent guidance.
							</p>
						</motion.div>

						<div ref={ref} class="grid grid-cols-2 lg:grid-cols-4 gap-6">
							{statItems.map((stat, i) => (
								<motion.div
									key={i}
									initial={{
										opacity: 0,
										y: 30,
									}}
									animate={
										inView.value
											? {
													opacity: 1,
													y: 0,
											  }
											: {}
									}
									transition={{
										delay: i * 0.1,
										duration: 0.6,
									}}
									class={`${stat.bg} rounded-3xl p-6 border border-white hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group text-center`}
								>
									<div
										class={`w-14 h-14 rounded-2xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-4 mx-auto shadow-lg group-hover:scale-110 transition-transform`}
									>
										<FontAwesomeIcon
											icon={stat.icon}
											class="text-white text-xl"
										/>
									</div>

									<div class="text-3xl font-bold text-gray-900 mb-1">
										{stat.prefix}
										<AnimatedNumber value={stat.value} inView={inView.value} />
										{stat.suffix}
									</div>
									<p class="text-gray-600 text-sm font-medium">{stat.label}</p>
								</motion.div>
							))}
						</div>
					</div>
				</section>
			);
		};
	},
});
export default Stats;
</script>
