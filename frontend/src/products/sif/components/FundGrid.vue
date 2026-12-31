<script lang="jsx">
import { computed, defineComponent } from "vue";
import { motion, AnimatePresence } from "@site/shared/motion.js";
import FundCard from "@site/products/sif/components/FundCard.vue";

// Skeleton loader for loading state
const FundSkeleton = defineComponent({
	name: "FundSkeleton",
	inheritAttrs: false,
	props: ["isGrid"],
	setup(props) {
		const isGrid = computed(() => props.isGrid);
		return () => {
			if (isGrid.value) {
				return (
					<div class="bg-white rounded-3xl border border-[#e8edf7] p-5 animate-pulse">
						<div class="flex gap-3 mb-4">
							<div class="w-12 h-12 rounded-2xl bg-gray-200 flex-shrink-0" />
							<div class="flex-1">
								<div class="h-3.5 bg-gray-200 rounded-full mb-2 w-4/5" />
								<div class="h-3 bg-gray-100 rounded-full w-2/3" />
							</div>
						</div>
						<div class="h-3 bg-gray-100 rounded-full w-1/2 mb-4" />
						<div class="bg-gray-100 rounded-2xl h-20 mb-4" />
						<div class="grid grid-cols-3 gap-2 mb-4">
							{[1, 2, 3].map((i) => (
								<div key={i} class="bg-gray-100 rounded-xl h-14" />
							))}
						</div>
						<div class="h-10 bg-gray-200 rounded-xl" />
					</div>
				);
			}
			return (
				<div class="bg-white rounded-3xl border border-[#e8edf7] p-6 animate-pulse">
					<div class="flex gap-4 mb-4">
						<div class="w-14 h-14 rounded-2xl bg-gray-200 flex-shrink-0" />
						<div class="flex-1">
							<div class="h-4 bg-gray-200 rounded-full mb-2 w-2/3" />
							<div class="h-3 bg-gray-100 rounded-full w-1/3 mb-3" />
							<div class="flex gap-2">
								<div class="h-5 bg-gray-100 rounded-full w-16" />
								<div class="h-5 bg-gray-100 rounded-full w-20" />
							</div>
						</div>
						<div class="flex gap-2">
							<div class="h-10 w-28 bg-gray-200 rounded-xl" />
							<div class="h-10 w-24 bg-gray-100 rounded-xl" />
						</div>
					</div>
					<div class="h-16 bg-gray-100 rounded-2xl" />
				</div>
			);
		};
	},
});
const FundGrid = defineComponent({
	name: "FundGrid",
	inheritAttrs: false,
	props: ["funds", "isGrid", "loading"],
	setup(props) {
		const funds = computed(() => props.funds);
		const isGrid = computed(() => props.isGrid);
		const loading = computed(() => props.loading);
		return () => {
			if (loading.value) {
				return (
					<div
						class={
							isGrid.value
								? "grid md:grid-cols-2 lg:grid-cols-3 gap-5"
								: "flex flex-col gap-4"
						}
					>
						{Array.from({
							length: 6,
						}).map((_, i) => (
							<FundSkeleton key={i} isGrid={isGrid.value} />
						))}
					</div>
				);
			}
			if (!funds.value.length) {
				return (
					<motion.div
						initial={{
							opacity: 0,
						}}
						animate={{
							opacity: 1,
						}}
						class="text-center py-20"
					>
						<div class="text-6xl mb-4">🔍</div>
						<h3 class="text-xl font-bold text-gray-900 mb-2">No funds found</h3>
						<p class="text-gray-600 font-medium">
							Try adjusting your filters or search terms.
						</p>
					</motion.div>
				);
			}
			return (
				<AnimatePresence mode="wait">
					<motion.div
						key={isGrid.value ? "grid" : "list"}
						initial={{
							opacity: 0,
						}}
						animate={{
							opacity: 1,
						}}
						exit={{
							opacity: 0,
						}}
						transition={{
							duration: 0.3,
						}}
						class={
							isGrid.value
								? "grid md:grid-cols-2 lg:grid-cols-3 gap-5"
								: "flex flex-col gap-4"
						}
					>
						{funds.value.map((fund, i) => (
							<FundCard key={fund.id} fund={fund} index={i} isGrid={isGrid.value} />
						))}
					</motion.div>
				</AnimatePresence>
			);
		};
	},
});
export default FundGrid;
</script>
