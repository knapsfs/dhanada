<script lang="jsx">
import { computed, defineComponent } from "vue";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faArrowLeft, faArrowRight } from "@fortawesome/free-solid-svg-icons";
const Pagination = defineComponent({
	name: "Pagination",
	inheritAttrs: false,
	props: ["currentPage", "totalPages", "onPageChange"],
	setup(props) {
		const currentPage = computed(() =>
			props.currentPage === undefined ? 1 : props.currentPage
		);
		const totalPages = computed(() => (props.totalPages === undefined ? 1 : props.totalPages));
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
				<div class="bg-white pb-20">
					<div class="max-w-7xl mx-auto px-6 lg:px-8">
						<div class="flex items-center justify-center gap-2 border-t border-gray-200 pt-10 flex-wrap">
							{/* Previous Button */}
							<button
								type="button"
								disabled={currentPage.value === 1}
								onClick={() =>
									onPageChange.value && onPageChange.value(currentPage.value - 1)
								}
								class={`px-4 py-2 rounded-xl text-sm font-bold transition-colors flex items-center gap-2 mr-2 cursor-pointer ${
									currentPage.value === 1
										? "text-gray-300 cursor-not-allowed pointer-events-none"
										: "text-gray-600 hover:text-[#032e92] hover:bg-gray-100"
								}`}
							>
								<FontAwesomeIcon icon={faArrowLeft} />
								Previous
							</button>

							{/* Page Numbers */}
							{getPages().map((page, idx) =>
								page === "..." ? (
									<span key={`dots-${idx}`} class="text-gray-600 font-bold px-2">
										...
									</span>
								) : (
									<button
										key={page}
										type="button"
										onClick={() =>
											onPageChange.value && onPageChange.value(page)
										}
										class={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold transition-all cursor-pointer ${
											currentPage.value === page
												? "bg-[#032e92] text-white shadow-md shadow-blue-900/20"
												: "text-gray-900 hover:bg-gray-100"
										}`}
									>
										{page}
									</button>
								)
							)}

							{/* Next Button */}
							<button
								type="button"
								disabled={currentPage.value === totalPages.value}
								onClick={() =>
									onPageChange.value && onPageChange.value(currentPage.value + 1)
								}
								class={`px-4 py-2 rounded-xl text-sm font-bold transition-colors flex items-center gap-2 ml-2 cursor-pointer ${
									currentPage.value === totalPages.value
										? "text-gray-300 cursor-not-allowed pointer-events-none"
										: "text-gray-900 hover:text-[#032e92] hover:bg-blue-50"
								}`}
							>
								Next
								<FontAwesomeIcon icon={faArrowRight} />
							</button>
						</div>
					</div>
				</div>
			);
		};
	},
});
export default Pagination;
</script>
