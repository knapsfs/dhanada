<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import Link from "@site/shared/Link.js";
import { motion } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faCalendarDays,
	faClock,
	faUserTie,
	faLink,
	faChevronRight,
	faShareNodes,
	faCheck,
} from "@fortawesome/free-solid-svg-icons";
import { faLinkedin, faXTwitter, faWhatsapp } from "@fortawesome/free-brands-svg-icons";
const BlogHeader = defineComponent({
	name: "BlogHeader",
	inheritAttrs: false,
	props: ["blog"],
	setup(props) {
		const blog = computed(() => props.blog);
		const copied = shallowRef(false);
		const setCopied = updater(copied);
		return () => {
			const handleCopyLink = () => {
				if (navigator.clipboard) {
					navigator.clipboard.writeText(window.location.href);
					setCopied(true);
					setTimeout(() => setCopied(false), 2500);
				}
			};
			const shareUrl = encodeURIComponent(
				typeof window !== "undefined" ? window.location.href : ""
			);
			const shareTitle = encodeURIComponent(
				blog.value?.title || "Check out this article on KNAPS"
			);
			const authorSlug = blog.value?.author_slug || blog.value?.authorSlug || "Shivangi";
			const authorName = blog.value?.author || "KNAPS Research";
			const authorRole =
				blog.value?.author_role || blog.value?.authorRole || "Financial Content Writer";
			const authorImg =
				blog.value?.author_image ||
				blog.value?.authorImage ||
				"https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=200&auto=format&fit=crop";
			return (
				<section class="bg-gradient-to-b from-[#f4f8ff] via-[#fafcff] to-white pt-32 pb-10">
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
							class="flex items-center gap-2.5 text-sm font-medium text-gray-600 mb-8 flex-wrap"
						>
							<Link to="/" class="hover:text-[#032e92] transition-colors">
								Home
							</Link>
							<FontAwesomeIcon
								icon={faChevronRight}
								class="text-[10px] text-gray-300"
							/>
							<Link to="/blogs" class="hover:text-[#032e92] transition-colors">
								Blogs
							</Link>
							{blog.value?.category && (
								<>
									<FontAwesomeIcon
										icon={faChevronRight}
										class="text-[10px] text-gray-300"
									/>
									<Link
										to={`/blogs/${encodeURIComponent(
											blog.value.category_slug || blog.value.category
										)}`}
										class="text-gray-600 hover:text-[#032e92] transition-colors"
									>
										{blog.value.category}
									</Link>
								</>
							)}
							{blog.value?.title && (
								<>
									<FontAwesomeIcon
										icon={faChevronRight}
										class="text-[10px] text-gray-300"
									/>
									<span class="text-[#032e92] font-semibold truncate max-w-[240px] sm:max-w-md">
										{blog.value.title}
									</span>
								</>
							)}
						</motion.nav>

						{/* Header Content */}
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
							class="text-center"
						>
							{/* Category Pill */}
							<div class="inline-flex items-center gap-2 bg-[#eef5ff] text-[#032e92] font-bold text-xs px-4 py-1.5 rounded-full uppercase mb-6 border border-blue-100 shadow-sm">
								<span class="w-1.5 h-1.5 rounded-full bg-[#032e92]"></span>
								<span>{blog.value?.category || "Mutual Funds"}</span>
							</div>

							{/* Main Title */}
							<h1 class="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#0a192f] tracking-tight leading-[1.25] mb-6 max-w-7xl mx-auto">
								{blog.value?.title}
							</h1>

							{/* Published Date & Reading Time */}
							<div class="flex flex-wrap items-center justify-center gap-4 sm:gap-6 text-sm font-medium text-gray-600 mb-8">
								<span class="flex items-center gap-2">
									<FontAwesomeIcon
										icon={faCalendarDays}
										class="text-[#032e92]"
									/>
									<span>{blog.value?.date || "Recent"}</span>
								</span>
								<span class="w-1.5 h-1.5 rounded-full bg-gray-300"></span>
								<span class="flex items-center gap-2">
									<FontAwesomeIcon icon={faClock} class="text-[#032e92]" />
									<span>{blog.value?.read_time || "6 min read"}</span>
								</span>
							</div>

							{/* Author & Share Card */}
							<div class="bg-white/90 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-gray-100 shadow-sm max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 mb-10">
								{/* Author */}
								<Link
									to={`/author/${encodeURIComponent(authorSlug)}`}
									class="flex items-center gap-3.5 group text-left hover:opacity-95 transition-opacity"
									title={`View ${authorName}'s profile`}
								>
									<div class="relative">
										<img
											src={authorImg}
											alt={authorName}
											class="w-12 h-12 rounded-full object-cover shadow-sm ring-2 ring-blue-100 group-hover:ring-[#032e92] transition-all"
											onError={(e) => {
												e.currentTarget.src =
													"https://images.unsplash.com/photo-1560250097-0b93528c311a?q=80&w=200&auto=format&fit=crop";
											}}
										/>
										<span class="absolute -bottom-1 -right-1 bg-emerald-500 text-white w-4 h-4 rounded-full flex items-center justify-center text-[9px] border-2 border-white">
											<FontAwesomeIcon icon={faCheck} />
										</span>
									</div>
									<div>
										<p class="text-[#0a192f] font-bold text-base group-hover:text-[#032e92] transition-colors flex items-center gap-1.5">
											<span>{authorName}</span>
										</p>
										<p class="text-gray-600 text-xs flex items-center gap-1.5">
											<FontAwesomeIcon
												icon={faUserTie}
												class="text-[#032e92]"
											/>
											<span>{authorRole}</span>
										</p>
									</div>
								</Link>

								{/* Social Share Buttons */}
								<div class="flex items-center gap-2">
									<span class="text-xs font-semibold text-gray-600 uppercase mr-1 flex items-center gap-1">
										<FontAwesomeIcon icon={faShareNodes} /> Share:
									</span>
									<a
										href={`https://wa.me/?text=${shareTitle}%20${shareUrl}`}
										target="_blank"
										rel="noopener noreferrer"
										title="Share on WhatsApp"
										class="w-9 h-9 rounded-xl bg-gray-50 flex items-center justify-center text-gray-600 hover:bg-[#25D366] hover:text-white transition-all shadow-sm"
									>
										<FontAwesomeIcon icon={faWhatsapp} />
									</a>
									<a
										href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`}
										target="_blank"
										rel="noopener noreferrer"
										title="Share on LinkedIn"
										class="w-9 h-9 rounded-xl bg-gray-50 flex items-center justify-center text-gray-600 hover:bg-[#0A66C2] hover:text-white transition-all shadow-sm"
									>
										<FontAwesomeIcon icon={faLinkedin} />
									</a>
									<a
										href={`https://twitter.com/intent/tweet?text=${shareTitle}&url=${shareUrl}`}
										target="_blank"
										rel="noopener noreferrer"
										title="Share on X"
										class="w-9 h-9 rounded-xl bg-gray-50 flex items-center justify-center text-gray-600 hover:bg-black hover:text-white transition-all shadow-sm"
									>
										<FontAwesomeIcon icon={faXTwitter} />
									</a>
									<button
										type="button"
										onClick={handleCopyLink}
										title="Copy Link"
										class={`w-9 h-9 rounded-xl flex items-center justify-center transition-all shadow-sm cursor-pointer ${
											copied.value
												? "bg-emerald-500 text-white"
												: "bg-gray-50 text-gray-600 hover:bg-[#032e92] hover:text-white"
										}`}
									>
										<FontAwesomeIcon icon={copied.value ? faCheck : faLink} />
									</button>
								</div>
							</div>
						</motion.div>

						{/* Featured Image */}
						{blog.value?.image && (
							<motion.div
								initial={{
									opacity: 0,
									y: 25,
								}}
								animate={{
									opacity: 1,
									y: 0,
								}}
								transition={{
									duration: 0.6,
									delay: 0.15,
								}}
								class="relative w-full rounded-3xl overflow-hidden shadow-2xl border border-gray-100 max-h-[500px]"
							>
								<img
									src={blog.value.image}
									alt={blog.value.title || "Blog Banner"}
									class="w-full h-full object-cover"
									onError={(e) => {
										e.currentTarget.style.display = "none";
									}}
								/>
							</motion.div>
						)}
					</div>
				</section>
			);
		};
	},
});
export default BlogHeader;
</script>
