<script lang="jsx">
import { computed, defineComponent } from "vue";
import { motion, AnimatePresence } from "@site/shared/motion.js";
const HeatmapTooltip = defineComponent({
	name: "HeatmapTooltip",
	inheritAttrs: false,
	props: ["data", "position"],
	setup(props) {
		const data = computed(() => props.data);
		const position = computed(() => props.position);
		return () => {
			if (!data.value) return null;
			return (
				<AnimatePresence>
					<motion.div
						initial={{
							opacity: 0,
							scale: 0.95,
						}}
						animate={{
							opacity: 1,
							scale: 1,
						}}
						exit={{
							opacity: 0,
							scale: 0.95,
						}}
						transition={{
							duration: 0.15,
						}}
						class="fixed z-50 pointer-events-none bg-white rounded-xl shadow-xl shadow-blue-900/10 border border-[#e8edf7] p-3 text-sm min-w-[200px]"
						style={{
							left: position.value.x + 15,
							top: position.value.y + 15,
						}}
					>
						<div class="font-bold text-[#032e92] mb-1">{data.value.fundName}</div>
						<div class="text-xs text-gray-600 mb-2 border-b border-gray-100 pb-2">
							{data.value.category}
						</div>
						<div class="flex justify-between items-center text-xs">
							<span class="font-medium text-gray-600 uppercase">
								Month:{" "}
								<span class="text-gray-900 font-bold ml-1">
									{data.value.month}
								</span>
							</span>
						</div>
						<div class="flex justify-between items-center text-xs mt-1">
							<span class="font-medium text-gray-600 uppercase">Return:</span>
							<span
								class={`font-bold ${
									data.value.isPositive
										? "text-green-600"
										: data.value.isNegative
										? "text-red-500"
										: "text-gray-600"
								}`}
							>
								{typeof data.value.returnVal === "number"
									? `${data.value.returnVal > 0 ? "+" : ""}${
											data.value.returnVal
									  }%`
									: data.value.returnVal === "N/L"
									? "N/A"
									: data.value.returnVal || "N/A"}
							</span>
						</div>
					</motion.div>
				</AnimatePresence>
			);
		};
	},
});
export default HeatmapTooltip;
</script>
