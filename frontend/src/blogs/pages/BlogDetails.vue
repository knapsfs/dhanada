<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import Link from "@site/shared/Link.js";
import { useRoute } from "vue-router";
import { motion, useScroll, useSpring } from "@site/shared/motion.js";
import Navbar from "@site/components/Navbar.vue";
import Footer from "@site/components/Footer.vue";
import SEO from "@site/components/seo/SEO.vue";
import BlogHeader from "@site/blogs/components/blog-details/BlogHeader.vue";
import BlogContent from "@site/blogs/components/blog-details/BlogContent.vue";
import BlogCard from "@site/blogs/components/BlogCard.vue";
import CTA from "@site/components/CTA.vue";
import {
	getBlogPostByRoute,
	getFrappeImageUrl,
	getBlogExcerpt,
} from "@site/services/blogService.js";
const BlogDetails = defineComponent({
	name: "BlogDetails",
	inheritAttrs: false,
	setup() {
		const route = useRoute();
		const id = computed(() => route.params.id);
		const slug = computed(() => route.params.slug);
		const location = useRoute();
		const blog = shallowRef(null);
		const setBlog = updater(blog);
		const loading = shallowRef(true);
		const setLoading = updater(loading);
		const error = shallowRef(null);
		const setError = updater(error);
		const { scrollYProgress } = useScroll();
		const scaleX = useSpring(scrollYProgress, {
			stiffness: 100,
			damping: 30,
			restDelta: 0.001,
		});
		const lookupKey = computed(() => slug.value || id.value || location.path);
		onDependencies(
			() => {
				window.scrollTo({
					top: 0,
					behavior: "smooth",
				});
			},
			() => [location.path]
		);
		onDependencies(
			() => {
				let isMounted = true;
				async function loadBlog() {
					setLoading(true);
					setError(null);
					try {
						const data = await getBlogPostByRoute(lookupKey.value);
						if (!isMounted) return;
						if (data && data.blog) {
							setBlog(data.blog);
						} else {
							setError(data?.message || "Article not found");
						}
					} catch (err) {
						console.error("Failed to load blog details:", err);
						if (!isMounted) return;
						setError("Failed to load article");
					} finally {
						if (isMounted) setLoading(false);
					}
				}
				loadBlog();
				return () => {
					isMounted = false;
				};
			},
			() => [lookupKey.value]
		);
		return () => {
			if (loading.value) {
				return (
					<div class="font-sans text-gray-900 bg-white min-h-screen flex flex-col justify-between">
						<Navbar />
						<div class="py-40 flex flex-col items-center justify-center flex-1">
							<div class="w-12 h-12 border-4 border-[#032e92] border-t-transparent rounded-full animate-spin mb-4"></div>
							<p class="text-gray-600 text-sm font-medium">
								Loading article from Frappe...
							</p>
						</div>
						<Footer />
					</div>
				);
			}
			if (error.value || !blog.value) {
				return (
					<div class="font-sans text-gray-900 bg-gray-50 min-h-screen flex flex-col justify-between">
						<Navbar />
						<div class="py-32 px-6 text-center max-w-lg mx-auto flex-1 flex flex-col justify-center items-center">
							<div class="bg-white rounded-3xl p-10 border border-gray-100 shadow-sm w-full">
								<h2 class="text-2xl font-bold text-[#0a192f] mb-3">
									Article Not Found
								</h2>
								<p class="text-gray-600 text-sm mb-6 leading-relaxed">
									The article you are trying to access does not exist or may have
									been unpublished in Frappe Desk.
								</p>
								<Link
									to="/blogs"
									class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#032e92] text-white text-sm font-semibold hover:bg-[#021d63] transition-colors shadow-md"
								>
									Back to All Blogs
								</Link>
							</div>
						</div>
						<Footer />
					</div>
				);
			}
			return (
				<div class="font-sans text-gray-900 bg-white min-h-screen relative">
					<SEO
						title={`${blog.value.title} | KNAPS`}
						description={getBlogExcerpt(blog.value, 160)}
						canonicalPath={location.path}
						ogType="article"
						ogImage={
							blog.value.meta_image || blog.value.cover_image || blog.value.image
								? getFrappeImageUrl(
										blog.value.meta_image ||
											blog.value.cover_image ||
											blog.value.image
								  )
								: undefined
						}
						ogImageAlt={blog.value.title}
						publishedTime={blog.value.published_on || blog.value.creation}
						modifiedTime={blog.value.modified}
						author={
							blog.value.blogger_name || blog.value.blogger || "KNAPS Research Team"
						}
						section={blog.value.category || blog.value.blog_category || "Finance"}
						breadcrumbs={[
							{
								name: "Home",
								url: "/",
							},
							{
								name: "Blogs",
								url: "/blogs",
							},
							...(blog.value.category
								? [
										{
											name: blog.value.category,
											url: `/blogs/${encodeURIComponent(
												blog.value.category
											)}`,
										},
								  ]
								: []),
							{
								name: blog.value.title,
								url: location.path,
							},
						]}
					/>
					{/* Top Reading Progress Bar */}
					<motion.div
						class="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#032e92] via-[#2563eb] to-[#38bdf8] z-50 origin-left pointer-events-none"
						style={{
							scaleX,
						}}
					/>

					<Navbar />

					<main>
						{/* Dynamic Blog Header with Frappe Blogger & Category */}
						<BlogHeader blog={blog.value} />

						{/* Dynamic Blog Content directly from Frappe Rich Text Editor */}
						<BlogContent blog={blog.value} />

						{/* Related Posts Section (if available) */}
						{blog.value.related_posts && blog.value.related_posts.length > 0 && (
							<section class="py-16 bg-gray-50 border-t border-gray-100">
								<div class="max-w-7xl mx-auto px-6 lg:px-8">
									<div class="flex items-center justify-between mb-8">
										<div>
											<h3 class="text-2xl font-extrabold text-[#0a192f]">
												Related Articles
											</h3>
											<p class="text-gray-600 text-sm mt-1">
												More insights in {blog.value.category}
											</p>
										</div>
										<Link
											to="/blogs"
											class="text-sm font-bold text-[#032e92] hover:underline"
										>
											View All
										</Link>
									</div>
									<div class="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
										{blog.value.related_posts.map((rp) => (
											<BlogCard key={rp.id} blog={rp} />
										))}
									</div>
								</div>
							</section>
						)}

						{/* Unified Bottom CTA */}
						<CTA />
					</main>

					<Footer />
				</div>
			);
		};
	},
});
export default BlogDetails;
</script>
