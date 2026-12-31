<script lang="jsx">
import { computed, defineComponent } from "vue";
import { motion } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faChevronLeft, faChevronRight } from "@fortawesome/free-solid-svg-icons";
const Pagination = defineComponent({
	name: "Pagination",
	inheritAttrs: false,
	props: ["currentPage", "totalPages", "onPageChange"],
	setup(props) {
		const currentPage = computed(() => props.currentPage);
		const totalPages = computed(() => props.totalPages);
		const onPageChange = computed(() => props.onPageChange);
		return () => {
			if (totalPages.value <= 1) return null;
			const getPages = () => {
				const pages = [];
				if (totalPages.value <= 7) {
					for (let i = 1; i <= totalPages.value; i++) pages.push(i);
				} else {
					pages.push(1);
					if (currentPage.value > 3) pages.push("...");
					for (
						let i = Math.max(2, currentPage.value - 1);
						i <= Math.min(totalPages.value - 1, currentPage.value + 1);
						i++
					) {
						pages.push(i);
					}
					if (currentPage.value < totalPages.value - 2) pages.push("...");
					pages.push(totalPages.value);
				}
				return pages;
			};
			return (
				<div class="flex items-center justify-center gap-2 mt-10 flex-wrap">
					{/* Previous */}
					<motion.button
						whileHover={{
							scale: 1.05,
						}}
						whileTap={{
							scale: 0.95,
						}}
						onClick={() => onPageChange.value(currentPage.value - 1)}
						disabled={currentPage.value === 1}
						class={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all duration-200 ${
							currentPage.value === 1
								? "border-[#e8edf7] text-gray-300 cursor-not-allowed"
								: "border-[#e8edf7] text-gray-600 hover:border-[#032e92] hover:text-[#032e92] hover:bg-[#eef4ff]"
						}`}
					>
						<FontAwesomeIcon icon={faChevronLeft} class="text-xs" />
						Prev
					</motion.button>

					{/* Page Numbers */}
					{getPages().map((page, i) =>
						page === "..." ? (
							<span key={`ellipsis-${i}`} class="px-2 text-gray-600 font-medium">
								...
							</span>
						) : (
							<motion.button
								key={page}
								whileHover={{
									scale: 1.1,
								}}
								whileTap={{
									scale: 0.9,
								}}
								onClick={() => onPageChange.value(page)}
								class={`w-10 h-10 rounded-xl text-sm font-bold transition-all duration-200 ${
									currentPage.value === page
										? "bg-[#032e92] text-white shadow-lg shadow-blue-900/25"
										: "border-2 border-[#e8edf7] text-gray-600 hover:border-[#032e92] hover:text-[#032e92] hover:bg-[#eef4ff]"
								}`}
							>
								{page}
							</motion.button>
						)
					)}

					{/* Next */}
					<motion.button
						whileHover={{
							scale: 1.05,
						}}
						whileTap={{
							scale: 0.95,
						}}
						onClick={() => onPageChange.value(currentPage.value + 1)}
						disabled={currentPage.value === totalPages.value}
						class={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border-2 transition-all duration-200 ${
							currentPage.value === totalPages.value
								? "border-[#e8edf7] text-gray-300 cursor-not-allowed"
								: "border-[#e8edf7] text-gray-600 hover:border-[#032e92] hover:text-[#032e92] hover:bg-[#eef4ff]"
						}`}
					>
						Next
						<FontAwesomeIcon icon={faChevronRight} class="text-xs" />
					</motion.button>
				</div>
			);
		};
	},
});
export default Pagination;
</script>
