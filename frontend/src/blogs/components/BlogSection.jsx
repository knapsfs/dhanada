import { shallowRef, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import Link from "@site/shared/Link.js";
import { motion } from "@site/shared/motion.js";
import BlogCard from "@site/blogs/components/BlogCard.jsx";
import { fetchBlogPosts } from "@site/api/blogs.js";
const containerVariants = {
  hidden: {
    opacity: 0
  },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15
    }
  }
};
const BlogSection = defineComponent({
  name: "BlogSection",
  inheritAttrs: false,
  setup() {
    const blogs = shallowRef([]);
    const setBlogs = updater(blogs);
    const loading = shallowRef(true);
    const setLoading = updater(loading);
    onDependencies(() => {
      let isMounted = true;
      async function loadBlogs() {
        setLoading(true);
        try {
          const data = await fetchBlogPosts({
            limit: 3
          });
          if (isMounted) {
            if (data && data.posts && data.posts.length > 0) {
              setBlogs(data.posts);
            } else {
              setBlogs([]);
            }
          }
        } catch (err) {
          console.error("Failed to load homepage blogs:", err);
        } finally {
          if (isMounted) setLoading(false);
        }
      }
      loadBlogs();
      return () => {
        isMounted = false;
      };
    }, () => []);
    return () => {
      return <section id="blogs" class="py-12 sm:py-16 bg-gray-50 relative">
      <div class="max-w-7xl mx-auto px-6 lg:px-8">

        <div class="flex flex-col items-center text-center md:flex-row md:justify-between md:items-end md:text-left mb-10 sm:mb-12 gap-6">
          <div class="max-w-2xl">
            {/* <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-block px-4 py-2 rounded-full bg-[#eef5ff] text-[#032e92] font-semibold text-sm mb-4 uppercase"
             >
              Latest Insights
             </motion.div> */}
            <motion.h2 initial={{
                opacity: 0,
                y: 20
              }} whileInView={{
                opacity: 1,
                y: 0
              }} viewport={{
                once: true
              }} transition={{
                delay: 0.1
              }} class="text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold text-black tracking-tight leading-tight max-w-4xl">
              Blogs and <span class="text-[#032e92]">Resources</span>
            </motion.h2>
          </div>
          <motion.div initial={{
              opacity: 0,
              y: 20
            }} whileInView={{
              opacity: 1,
              y: 0
            }} viewport={{
              once: true
            }} transition={{
              delay: 0.2
            }} class="w-full sm:w-auto flex justify-center">
            <Link to="/blogs" class="btn-ripple px-6 py-3 rounded-xl text-md font-semibold bg-gradient-to-r from-[#032e92] to-[#021d63] text-white hover:shadow-lg hover:shadow-[#032e92]/30 transition-all duration-300 inline-flex items-center justify-center cursor-pointer">
              View All Articles
            </Link>
          </motion.div>
        </div>

        {loading.value ? <div class="py-16 flex flex-col items-center justify-center">
            <div class="w-10 h-10 border-4 border-[#032e92] border-t-transparent rounded-full animate-spin mb-3"></div>
            <p class="text-gray-600 text-sm font-medium">Loading latest articles...</p>
          </div> : blogs.value.length === 0 ? <div class="py-12 text-center bg-white rounded-3xl p-8 border border-gray-100 shadow-sm max-w-md mx-auto">
            <p class="text-gray-900 font-semibold mb-1">No articles available</p>
            <p class="text-gray-600 text-xs">Stay tuned for new insights and research articles.</p>
          </div> : <motion.div variants={containerVariants} initial="hidden" whileInView="visible" viewport={{
            once: true,
            margin: "-50px"
          }} class={`grid gap-8 ${blogs.value.length === 1 ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3" : blogs.value.length === 2 ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"}`}>
            {blogs.value.map(blog => <BlogCard key={blog.id} blog={blog} />)}
          </motion.div>}
      </div>
    </section>;
    };
  }
});
export default BlogSection;
