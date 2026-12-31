import { computed, defineComponent } from "vue";
import { motion } from "@site/shared/motion.js";
import BlogCard from "@site/blogs/components/BlogCard.jsx";
const containerVariants = {
  hidden: {
    opacity: 0
  },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12
    }
  }
};
const BlogsGrid = defineComponent({
  name: "BlogsGrid",
  inheritAttrs: false,
  props: ["blogs"],
  setup(props) {
    const blogs = computed(() => props.blogs === undefined ? [] : props.blogs);
    return () => {
      return <section class="py-12 bg-white pb-20">
      <div class="max-w-7xl mx-auto px-6 lg:px-8">
        <motion.div variants={containerVariants} initial="hidden" whileInView="visible" viewport={{
            once: true,
            margin: "-50px"
          }} class="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {blogs.value.map(blog => <BlogCard key={blog.id} blog={blog} />)}
        </motion.div>
      </div>
    </section>;
    };
  }
});
export default BlogsGrid;
