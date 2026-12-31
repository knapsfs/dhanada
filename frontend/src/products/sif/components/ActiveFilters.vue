<script lang="jsx">
import { computed, defineComponent } from "vue";
import { motion, AnimatePresence } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faCircleXmark } from "@fortawesome/free-solid-svg-icons";
const riskColors = {
	Low: "bg-green-100 text-green-700 border-green-200",
	Moderate: "bg-amber-100 text-amber-700 border-amber-200",
	High: "bg-red-100 text-red-700 border-red-200",
	"Very High": "bg-red-200 text-red-800 border-red-300",
};
const ActiveFilters = defineComponent({
	name: "ActiveFilters",
	inheritAttrs: false,
	props: ["filters", "setFilters"],
	setup(props) {
		const filters = computed(() => props.filters);
		const setFilters = computed(() => props.setFilters);
		return () => {
			const activeItems = [
				filters.value.schemeType && {
					key: "schemeType",
					label: filters.value.schemeType,
				},
				filters.value.category && {
					key: "category",
					label: filters.value.category,
				},
				filters.value.risk && {
					key: "risk",
					label: `${filters.value.risk} Risk`,
					style: riskColors[filters.value.risk],
				},
				filters.value.amc && {
					key: "amc",
					label: filters.value.amc,
				},
				filters.value.minInvestment && {
					key: "minInvestment",
					label: `Min: ${filters.value.minInvestment}`,
				},
				filters.value.search && {
					key: "search",
					label: `"${filters.value.search}"`,
				},
			].filter(Boolean);
			if (!activeItems.length) return null;
			const removeFilter = (key) => {
				setFilters.value((prev) => ({
					...prev,
					[key]: "",
				}));
			};
			return (
				<div class="max-w-7xl mx-auto px-6 lg:px-8 pb-3">
					<div class="flex flex-wrap items-center gap-2">
						<span class="text-xs font-semibold text-gray-600 uppercase tracking-wide">
							Active:
						</span>
						<AnimatePresence>
							{activeItems.map((item) => (
								<motion.button
									key={item.key}
									initial={{
										opacity: 0,
										scale: 0.8,
									}}
									animate={{
										opacity: 1,
										scale: 1,
									}}
									exit={{
										opacity: 0,
										scale: 0.8,
									}}
									transition={{
										duration: 0.2,
									}}
									onClick={() => removeFilter(item.key)}
									class={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all hover:shadow-md ${
										item.style ||
										"bg-[#eef4ff] text-[#032e92] border-[#032e92]/20"
									}`}
								>
									{item.label}
									<FontAwesomeIcon
										icon={faCircleXmark}
										class="text-xs opacity-70 hover:opacity-100"
									/>
								</motion.button>
							))}
						</AnimatePresence>
					</div>
				</div>
			);
		};
	},
});
export default ActiveFilters;
</script>
