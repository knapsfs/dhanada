<script lang="jsx">
import { computed, defineComponent } from "vue";
import Link from "@site/shared/Link.js";
import { motion } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faChevronRight } from "@fortawesome/free-solid-svg-icons";
const BlogsHero = defineComponent({
	name: "BlogsHero",
	inheritAttrs: false,
	props: ["selectedCategory"],
	setup(props) {
		const selectedCategory = computed(() =>
			props.selectedCategory === undefined ? "All" : props.selectedCategory
		);
		return () => {
			const isFiltered = selectedCategory.value && selectedCategory.value !== "All";
			const displayCategory = isFiltered ? selectedCategory.value.replace(/-/g, " ") : "";
			return (
				<section class="relative pt-[80px] lg:pt-[80px] overflow-hidden bg-gradient-to-b from-[#eef4ff] to-white">
					<div class="max-w-7xl mx-auto px-6 lg:py-8 lg:px-8 relative z-10">
						<div class="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
							{/* Left Content */}
							<motion.div
								initial={{
									opacity: 0,
									x: -30,
								}}
								animate={{
									opacity: 1,
									x: 0,
								}}
								transition={{
									duration: 0.8,
								}}
								class="lg:col-span-8"
							>
								{/* Breadcrumb Navigation */}
								<div class="flex items-center pb-5 gap-3 text-sm font-medium text-gray-600">
									<Link to="/" class="hover:text-[#032e92] transition-colors">
										Home
									</Link>
									<FontAwesomeIcon
										icon={faChevronRight}
										class="text-[10px] text-gray-600"
									/>
									{isFiltered ? (
										<>
											<Link
												to="/blogs"
												class="hover:text-[#032e92] transition-colors"
											>
												Blogs
											</Link>
											<FontAwesomeIcon
												icon={faChevronRight}
												class="text-[10px] text-gray-600"
											/>
											<span class="text-[#032e92] capitalize font-semibold">
												{displayCategory}
											</span>
										</>
									) : (
										<span class="text-[#032e92]">Blogs</span>
									)}
								</div>

								{/* Main Headline */}
								<h1 class="text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold text-black tracking-tight leading-tight max-w-4xl">
									Insights, Investment Ideas &amp;{" "}
									<span class="text-[#032e92]">Financial Knowledge</span>
								</h1>
							</motion.div>
						</div>
					</div>
				</section>
			);
		};
	},
});
export default BlogsHero;
</script>
