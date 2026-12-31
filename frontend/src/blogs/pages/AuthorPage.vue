<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import Link from "@site/shared/Link.js";
import { useRoute } from "vue-router";
import { motion } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faChevronRight,
	faEnvelope,
	faUserTie,
	faNewspaper,
	faArrowLeft,
	faCircleCheck,
} from "@fortawesome/free-solid-svg-icons";
import { faLinkedin } from "@fortawesome/free-brands-svg-icons";
import Navbar from "@site/components/Navbar.vue";
import Footer from "@site/components/Footer.vue";
import CTA from "@site/components/CTA.vue";
import BlogCard from "@site/blogs/components/BlogCard.vue";
import SEO from "@site/components/seo/SEO.vue";
import { PAGE_SEO } from "@site/components/seo/seoConfig.js";
import { getAuthorProfile } from "@site/services/blogService.js";
const AuthorPage = defineComponent({
	name: "AuthorPage",
	inheritAttrs: false,
	setup() {
		const route = useRoute();
		const slug = computed(() => route.params.slug);
		const author = shallowRef(null);
		const setAuthor = updater(author);
		const posts = shallowRef([]);
		const setPosts = updater(posts);
		const loading = shallowRef(true);
		const setLoading = updater(loading);
		const error = shallowRef(null);
		const setError = updater(error);
		onDependencies(
			() => {
				window.scrollTo(0, 0);
				let isMounted = true;
				async function loadAuthor() {
					setLoading(true);
					setError(null);
					try {
						const data = await getAuthorProfile(slug.value || "Shivangi");
						if (!isMounted) return;
						if (data.author) {
							setAuthor(data.author);
							setPosts(data.posts || []);
						} else {
							setError(data.message || "Author not found");
						}
					} catch (err) {
						if (isMounted) setError("Failed to load author profile");
					} finally {
						if (isMounted) setLoading(false);
					}
				}
				loadAuthor();
				return () => {
					isMounted = false;
				};
			},
			() => [slug.value]
		);
		return () => {
			const authorSchema = author.value
				? {
						"@context": "https://schema.org",
						"@type": "Person",
						name: author.value.author_name,
						jobTitle: author.value.designation || "Financial Researcher & Author",
						worksFor: {
							"@type": "FinancialService",
							name: "KNAPS",
							url: "https://knaps.in/",
						},
						url: `https://knaps.in/author/${slug.value || "editorial-team"}`,
						...(author.value.profile_image
							? {
									image: author.value.profile_image,
							  }
							: {}),
						...(author.value.linkedin && author.value.linkedin !== "#"
							? {
									sameAs: [
										author.value.linkedin.startsWith("http")
											? author.value.linkedin
											: `https://${author.value.linkedin}`,
									],
							  }
							: {}),
				  }
				: null;
			return (
				<div class="font-sans text-gray-900 bg-gray-50 min-h-screen flex flex-col justify-between">
					<SEO
						title={
							author.value?.author_name
								? `${author.value.author_name} - Financial Author | KNAPS`
								: PAGE_SEO.author.title
						}
						description={
							author.value?.author_name
								? `Read market insights, mutual fund research, and financial planning articles published by ${author.value.author_name} at KNAPS.`
								: PAGE_SEO.author.description
						}
						canonicalPath={slug.value ? `/author/${slug.value}` : "/author"}
						ogType="profile"
						ogImage={author.value?.profile_image}
						ogImageAlt={author.value?.author_name || "KNAPS Author"}
						schema={authorSchema}
						breadcrumbs={[
							{
								name: "Home",
								url: "/",
							},
							{
								name: "Blogs",
								url: "/blogs",
							},
							...(author.value?.author_name
								? [
										{
											name: author.value.author_name,
											url: `/author/${slug.value}`,
										},
								  ]
								: [
										{
											name: "Authors",
											url: "/author",
										},
								  ]),
						]}
					/>
					<Navbar />

					<main class="flex-1">
						{/* Top Breadcrumb & Hero Background */}
						<section class="bg-gradient-to-b from-[#f8fbff] via-white to-gray-50 pt-32 pb-12">
							<div class="max-w-7xl mx-auto px-6 lg:px-8">
								{/* Breadcrumb Navigation */}
								<motion.nav
									initial={{
										opacity: 0,
										y: 10,
									}}
									animate={{
										opacity: 1,
										y: 0,
									}}
									transition={{
										duration: 0.4,
									}}
									class="flex items-center gap-3 text-sm font-medium text-gray-600 mb-8 flex-wrap"
								>
									<Link to="/" class="hover:text-[#032e92] transition-colors">
										Home
									</Link>
									<FontAwesomeIcon
										icon={faChevronRight}
										class="text-[10px] text-gray-600"
									/>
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
									<span class="text-gray-600">Authors</span>
									{author.value?.author_name && (
										<>
											<FontAwesomeIcon
												icon={faChevronRight}
												class="text-[10px] text-gray-600"
											/>
											<span class="text-[#032e92] font-semibold">
												{author.value.author_name}
											</span>
										</>
									)}
								</motion.nav>

								{loading.value ? (
									<div class="py-20 flex flex-col items-center justify-center">
										<div class="w-12 h-12 border-4 border-[#032e92] border-t-transparent rounded-full animate-spin mb-4"></div>
										<p class="text-gray-600 text-sm font-medium">
											Loading author profile...
										</p>
									</div>
								) : error.value || !author.value ? (
									<div class="py-16 text-center max-w-lg mx-auto bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
										<p class="text-red-600 font-semibold mb-3">
											{error.value || "Author not found"}
										</p>
										<p class="text-gray-600 text-sm mb-6">
											The author profile you are looking for may have been
											moved or is currently unavailable.
										</p>
										<Link
											to="/blogs"
											class="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#032e92] text-white text-sm font-semibold hover:bg-[#021d63] transition-colors shadow-md"
										>
											<FontAwesomeIcon icon={faArrowLeft} />
											<span>Back to All Blogs</span>
										</Link>
									</div> /* Author Profile Card */
								) : (
									<motion.div
										initial={{
											opacity: 0,
											y: 20,
										}}
										animate={{
											opacity: 1,
											y: 0,
										}}
										transition={{
											duration: 0.5,
										}}
										class="bg-white rounded-3xl border border-gray-100 p-8 sm:p-12 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden"
									>
										{/* Decorative background accent */}
										<div class="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-blue-50/60 to-transparent rounded-bl-full pointer-events-none -mr-10 -mt-10" />

										<div class="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-8 sm:gap-10">
											{/* Profile Picture */}
											<div class="relative flex-shrink-0">
												<img
													src={
														author.value.profile_image ||
														"https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=300&auto=format&fit=crop"
													}
													alt={author.value.author_name}
													class="w-32 h-32 sm:w-36 sm:h-36 rounded-2xl object-cover shadow-lg ring-4 ring-blue-50 border border-gray-100"
												/>
												<div
													class="absolute -bottom-2 -right-2 bg-emerald-500 text-white w-7 h-7 rounded-full flex items-center justify-center text-xs shadow-md border-2 border-white"
													title="Verified Author"
												>
													<FontAwesomeIcon icon={faCircleCheck} />
												</div>
											</div>

											{/* Profile Details */}
											<div class="flex-1 text-center md:text-left">
												<div class="flex flex-wrap items-center justify-center md:justify-start gap-3 mb-2">
													<h1 class="text-2xl sm:text-3xl font-extrabold text-[#0a192f] tracking-tight">
														{author.value.author_name}
													</h1>
													{author.value.designation && (
														<span class="inline-flex items-center gap-1.5 bg-[#eef5ff] text-[#032e92] text-xs font-bold px-3 py-1 rounded-full border border-blue-100">
															<FontAwesomeIcon
																icon={faUserTie}
																class="text-xs"
															/>
															{author.value.designation}
														</span>
													)}
												</div>

												{/* Stats & Social */}
												<div class="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs font-medium text-gray-600 mb-6">
													<span class="inline-flex items-center gap-1.5 bg-gray-100 text-gray-900 px-3 py-1 rounded-lg">
														<FontAwesomeIcon
															icon={faNewspaper}
															class="text-[#032e92]"
														/>
														<span>
															{author.value.articles_count ||
																posts.value.length}{" "}
															Published{" "}
															{author.value.articles_count === 1
																? "Article"
																: "Articles"}
														</span>
													</span>

													{author.value.email && (
														<a
															href={`mailto:${author.value.email}`}
															class="inline-flex items-center gap-1.5 text-gray-600 hover:text-[#032e92] bg-gray-50 hover:bg-blue-50 px-3 py-1 rounded-lg border border-gray-200 transition-colors"
															title="Contact via Email"
														>
															<FontAwesomeIcon
																icon={faEnvelope}
																class="text-[#032e92]"
															/>
															<span>{author.value.email}</span>
														</a>
													)}

													{author.value.linkedin &&
														author.value.linkedin !== "#" && (
															<a
																href={
																	author.value.linkedin.startsWith(
																		"http"
																	)
																		? author.value.linkedin
																		: `https://${author.value.linkedin}`
																}
																target="_blank"
																rel="noopener noreferrer"
																class="inline-flex items-center gap-1.5 text-gray-600 hover:text-[#0A66C2] bg-gray-50 hover:bg-blue-50 px-3 py-1 rounded-lg border border-gray-200 transition-colors"
																title="LinkedIn Profile"
															>
																<FontAwesomeIcon
																	icon={faLinkedin}
																	class="text-[#0A66C2]"
																/>
																<span>LinkedIn</span>
															</a>
														)}
												</div>

												{/* Biography */}
												{author.value.biography && (
													<div class="text-gray-900 text-base leading-relaxed max-w-2xl bg-gray-50/70 p-5 rounded-2xl border border-gray-100">
														<div
															class="prose prose-sm max-w-none prose-p:my-1"
															innerHTML={
																{
																	__html: author.value.biography,
																}.__html
															}
														/>
													</div>
												)}
											</div>
										</div>
									</motion.div>
								)}
							</div>
						</section>

						{/* Author's Articles Section */}
						{!loading.value && author.value && (
							<section class="py-12 bg-white pb-20">
								<div class="max-w-7xl mx-auto px-6 lg:px-8">
									<div class="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-4 border-b border-gray-100 gap-4">
										<div>
											<h2 class="text-2xl sm:text-3xl font-extrabold text-[#0a192f]">
												Articles by {author.value.author_name}
											</h2>
											<p class="text-gray-600 text-sm mt-1">
												Explore market insights, research analysis, and
												wealth creation strategies.
											</p>
										</div>
										<span class="text-xs font-semibold text-gray-600 uppercase">
											Showing {posts.value.length}{" "}
											{posts.value.length === 1 ? "article" : "articles"}
										</span>
									</div>

									{posts.value.length === 0 ? (
										<div class="text-center py-16 bg-gray-50 rounded-3xl p-8 border border-gray-100">
											<FontAwesomeIcon
												icon={faNewspaper}
												class="text-4xl text-gray-300 mb-3"
											/>
											<p class="text-gray-600 font-semibold mb-1">
												No articles published yet
											</p>
											<p class="text-gray-600 text-sm">
												Check back soon for upcoming insights by this
												author.
											</p>
										</div>
									) : (
										<div class="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
											{posts.value.map((post) => (
												<BlogCard key={post.id} blog={post} />
											))}
										</div>
									)}
								</div>
							</section>
						)}

						<CTA />
					</main>

					<Footer />
				</div>
			);
		};
	},
});
export default AuthorPage;
</script>
