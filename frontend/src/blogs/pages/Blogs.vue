<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import { useRoute, useRouter } from "vue-router";
import Navbar from "@site/components/Navbar.vue";
import Footer from "@site/components/Footer.vue";
import SEO from "@site/components/seo/SEO.vue";
import { PAGE_SEO } from "@site/components/seo/seoConfig.js";

// Blogs Components
import BlogsHero from "@site/blogs/components/blogs/BlogsHero.vue";
import BlogCategories from "@site/blogs/components/blogs/BlogCategories.vue";
import BlogsGrid from "@site/blogs/components/blogs/BlogsGrid.vue";
import Pagination from "@site/blogs/components/blogs/Pagination.vue";
import CTA from "@site/components/CTA.vue";
import { getBlogPosts } from "@site/services/blogService.js";
const BLOGS_PER_PAGE = 9;
const Blogs = defineComponent({
	name: "Blogs",
	inheritAttrs: false,
	setup() {
		const route = useRoute();
		const routeCategory = computed(() => route.params.category);
		const navigate = useRouter().push;
		const selectedCategory = shallowRef(
			routeCategory.value ? decodeURIComponent(routeCategory.value) : "All"
		);
		const setSelectedCategory = updater(selectedCategory);
		const blogs = shallowRef([]);
		const setBlogs = updater(blogs);
		const loading = shallowRef(true);
		const setLoading = updater(loading);
		const error = shallowRef(null);
		const setError = updater(error);
		const currentPage = shallowRef(1);
		const setCurrentPage = updater(currentPage);
		onDependencies(
			() => {
				if (routeCategory.value) {
					setSelectedCategory(decodeURIComponent(routeCategory.value));
				} else {
					setSelectedCategory("All");
				}
				setCurrentPage(1);
			},
			() => [routeCategory.value]
		);
		onDependencies(
			() => {
				window.scrollTo({
					top: 0,
					behavior: "smooth",
				});
			},
			() => [currentPage.value, selectedCategory.value]
		);
		onDependencies(
			() => {
				let isMounted = true;
				async function loadBlogs() {
					setLoading(true);
					setError(null);
					try {
						const catFilter =
							selectedCategory.value !== "All" ? selectedCategory.value : null;
						const data = await getBlogPosts({
							category: catFilter,
							limit: 50,
						});
						if (isMounted) {
							if (data && data.posts) {
								setBlogs(data.posts);
							} else {
								setBlogs([]);
							}
						}
					} catch (err) {
						console.error("Failed to load blogs:", err);
						if (isMounted) setError("Failed to load published articles.");
					} finally {
						if (isMounted) setLoading(false);
					}
				}
				loadBlogs();
				return () => {
					isMounted = false;
				};
			},
			() => [selectedCategory.value]
		);
		const handleCategorySelect = (catName) => {
			setSelectedCategory(catName);
			setCurrentPage(1);
			if (catName === "All") {
				navigate("/blogs");
			} else {
				navigate(`/blogs/${encodeURIComponent(catName)}`);
			}
		};
		const totalPages = computed(() => Math.ceil(blogs.value.length / BLOGS_PER_PAGE));
		const displayedBlogs = computed(() => {
			const startIndex = (currentPage.value - 1) * BLOGS_PER_PAGE;
			return blogs.value.slice(startIndex, startIndex + BLOGS_PER_PAGE);
		});
		return () => {
			const handlePageChange = (page) => {
				if (page >= 1 && page <= totalPages.value) {
					setCurrentPage(page);
				}
			};
			const isCatFilter = selectedCategory.value && selectedCategory.value !== "All";
			const catTitle = isCatFilter
				? `${selectedCategory.value} Articles & Insights | Market Analysis | KNAPS`
				: PAGE_SEO.blogs.title;
			const catDesc = isCatFilter
				? `Explore expert financial articles, analysis, and investment guides on ${selectedCategory.value} published by the KNAPS research team.`
				: PAGE_SEO.blogs.description;
			const canonicalPath = isCatFilter
				? `/blogs/${encodeURIComponent(selectedCategory.value)}`
				: "/blogs";
			return (
				<div class="font-sans text-gray-900 bg-gray-50 min-h-screen">
					<SEO
						title={catTitle}
						description={catDesc}
						canonicalPath={canonicalPath}
						keywords={
							isCatFilter
								? [selectedCategory.value, "finance blog", "investment insights"]
								: PAGE_SEO.blogs.secondaryKeywords
						}
						breadcrumbs={[
							{
								name: "Home",
								url: "/",
							},
							{
								name: "Blogs",
								url: "/blogs",
							},
							...(isCatFilter
								? [
										{
											name: selectedCategory.value,
											url: canonicalPath,
										},
								  ]
								: []),
						]}
					/>
					<Navbar />

					<main>
						{/* Breadcrumb Hero */}
						<BlogsHero selectedCategory={selectedCategory.value} />

						{/* Dynamic Category Filter Bar from Frappe */}
						<BlogCategories
							activeCategory={selectedCategory.value}
							onSelectCategory={handleCategorySelect}
						/>

						{/* Blogs Grid */}
						{loading.value ? (
							<div class="py-28 flex flex-col items-center justify-center">
								<div class="w-12 h-12 border-4 border-[#032e92] border-t-transparent rounded-full animate-spin mb-4"></div>
								<p class="text-gray-600 text-sm font-medium">
									Loading published articles...
								</p>
							</div>
						) : error.value ? (
							<div class="py-20 text-center max-w-lg mx-auto bg-white rounded-3xl p-8 border border-gray-100 shadow-sm my-10">
								<p class="text-red-600 font-semibold mb-2">{error.value}</p>
								<p class="text-gray-600 text-sm">
									Please try again later or refresh the page.
								</p>
							</div>
						) : blogs.value.length === 0 ? (
							<div class="py-20 text-center max-w-lg mx-auto bg-white rounded-3xl p-8 border border-gray-100 shadow-sm my-10">
								<p class="text-gray-900 font-semibold mb-2">No blog posts found</p>
								<p class="text-gray-600 text-sm">
									{selectedCategory.value !== "All"
										? `There are currently no published articles in "${selectedCategory.value}".`
										: "Please check back soon for our latest financial insights."}
								</p>
								{selectedCategory.value !== "All" && (
									<button
										type="button"
										onClick={() => handleCategorySelect("All")}
										class="mt-4 px-5 py-2 rounded-xl text-xs font-bold text-[#032e92] bg-[#eef5ff] hover:bg-blue-100 transition-colors cursor-pointer"
									>
										View All Categories
									</button>
								)}
							</div>
						) : (
							<BlogsGrid blogs={displayedBlogs.value} />
						)}

						{/* Dynamic Pagination - Only shown when totalPages > 1 */}
						{totalPages.value > 1 && (
							<Pagination
								currentPage={currentPage.value}
								totalPages={totalPages.value}
								onPageChange={handlePageChange}
							/>
						)}

						<CTA />
					</main>

					<Footer />
				</div>
			);
		};
	},
});
export default Blogs;
</script>
