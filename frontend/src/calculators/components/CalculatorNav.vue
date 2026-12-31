<script lang="jsx">
import { defineComponent } from "vue";
import Link from "@site/shared/Link.js";
import { useRoute } from "vue-router";
import { motion } from "@site/shared/motion.js";
const CalculatorNav = defineComponent({
	name: "CalculatorNav",
	inheritAttrs: false,
	setup() {
		const location = useRoute();
		return () => {
			const currentPath = location.path;
			const calculators = [
				{
					name: "SIP Calculator",
					path: "/calculators/sip",
				},
				{
					name: "Step Up SIP",
					path: "/calculators/step-up-sip",
				},
				{
					name: "SWP Calculator",
					path: "/calculators/swp",
				},
				{
					name: "Lumpsum Calculator",
					path: "/calculators/lumpsum",
				},
				{
					name: "SIP + Lump Sum",
					path: "/calculators/sip-lumpsum",
				},
				{
					name: "Retirement Calculator",
					path: "/calculators/retirement",
				},
				{
					name: "Goal Based Calculator",
					path: "/calculators/future-value",
				},
			];
			return (
				<motion.div
					initial={{
						opacity: 0,
						x: 10,
					}}
					animate={{
						opacity: 1,
						x: 0,
					}}
					transition={{
						duration: 0.3,
					}}
					class="lg:border-l lg:border-white/20 lg:pl-5"
				>
					<p class="text-[10px] uppercase font-bold tracking-widest text-blue-200/60 mb-2">
						Explore Calculators
					</p>

					<div class="grid grid-cols-2 sm:grid-cols-3 lg:flex lg:flex-col gap-x-4 gap-y-1.5">
						{calculators.map((calc, i) => {
							const isActive = currentPath === calc.path;
							return (
								<Link
									key={i}
									to={calc.path}
									class={`text-xs sm:text-sm transition-colors duration-150 py-0.5 flex items-center gap-2 ${
										isActive
											? "text-white font-bold lg:-ml-[21px] lg:pl-5 lg:border-l-2 lg:border-amber-400"
											: "text-blue-200/70 hover:text-white font-medium"
									}`}
								>
									{isActive && (
										<span class="lg:hidden w-1.5 h-1.5 rounded-full bg-amber-400 flex-shrink-0" />
									)}
									<span class="truncate">{calc.name}</span>
								</Link>
							);
						})}
					</div>
				</motion.div>
			);
		};
	},
});
export default CalculatorNav;
</script>
