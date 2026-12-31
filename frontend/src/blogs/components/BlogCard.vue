<script lang="jsx">
import { computed, defineComponent } from "vue";
import Link from "@site/shared/Link.js";
import { motion } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faCalendarAlt, faUser, faClock } from "@fortawesome/free-solid-svg-icons";
const itemVariants = {
  hidden: {
    opacity: 0,
    y: 30
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: "easeOut"
    }
  }
};
const BlogCard = defineComponent({
  name: "BlogCard",
  inheritAttrs: false,
  props: ["blog"],
  setup(props) {
    const blog = computed(() => props.blog);
    return () => {
      if (!blog.value) return null;

      // Use the canonical Frappe route e.g. /blog/mutual-funds/what’s-the-difference-between-sif-and-mutual-funds
      const targetUrl = blog.value.targetUrl || (blog.value.route ? `/${blog.value.route.replace(/^\//, '')}` : `/blogs/${blog.value.name || blog.value.id}`);
      const authorSlug = blog.value.author_slug || blog.value.authorSlug || blog.value.blogger || 'Shivangi';
      const authorName = blog.value.author || blog.value.blogger || 'KNAPS Research';
      const categoryName = blog.value.category || 'Mutual Funds';
      const displayImage = blog.value.image || 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?q=80&w=1600&auto=format&fit=crop';
      return <motion.div variants={itemVariants} class="h-full">
      <div class="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-2xl hover:shadow-[#032e92]/10 transition-all duration-300 group h-full flex flex-col">
        <Link to={targetUrl} class="relative h-60 overflow-hidden block">
          <img src={displayImage} alt={blog.value.title || 'Blog post image'} class="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700" onError={e => {
              e.currentTarget.src = 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?q=80&w=1600&auto=format&fit=crop';
            }} />
          <div class="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-bold text-[#c10000] uppercase shadow-sm">
            {categoryName}
          </div>
        </Link>

        <div class="p-7 sm:p-8 flex flex-col flex-1">
          <div class="flex items-center gap-4 text-xs font-medium text-gray-600 mb-4 flex-wrap">
            <span class="flex items-center gap-1.5">
              <FontAwesomeIcon icon={faCalendarAlt} class="text-[#032e92]" />
              {blog.value.date}
            </span>
            {blog.value.read_time && <span class="flex items-center gap-1.5">
                <FontAwesomeIcon icon={faClock} class="text-[#032e92]" />
                {blog.value.read_time}
              </span>}
            <Link to={`/author/${encodeURIComponent(authorSlug)}`} class="flex items-center gap-1.5 hover:text-[#032e92] transition-colors" title={`View ${authorName}'s profile`}>
              <FontAwesomeIcon icon={faUser} class="text-[#032e92]" />
              <span class="underline decoration-dotted decoration-gray-300 underline-offset-2 hover:decoration-[#032e92]">
                {authorName}
              </span>
            </Link>
          </div>

          <Link to={targetUrl}>
            <h3 class="text-lg font-bold text-gray-900 mb-3 group-hover:text-[#032e92] transition-colors duration-300 line-clamp-2">
              {blog.value.title}
            </h3>
          </Link>

          <p class="text-gray-600 mb-6 flex-1 line-clamp-3 text-md leading-relaxed">
            {blog.value.description}
          </p>

          <Link to={targetUrl} class="inline-flex items-center gap-2 text-sm font-bold text-[#c10000] group-hover:text-[#032e92] transition-colors mt-auto pt-2">
            <span>Read Full Article</span>
            {/* <FontAwesomeIcon icon={faArrowRight} className="group-hover:translate-x-1.5 transition-transform" /> */}
          </Link>
        </div>
      </div>
    </motion.div>;
    };
  }
});
export default BlogCard;
</script>
