<script setup>
import { computed } from "vue";
import { motion } from "@site/shared/motion.js";
import BlogCard from "@site/blogs/components/BlogCard.vue";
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

defineOptions({ name: "BlogsGrid", inheritAttrs: false });
const props = defineProps(["blogs"]);
const blogs = computed(() => props.blogs === undefined ? [] : props.blogs);
</script>

<template>
  <section class="py-12 bg-white pb-20">
    <div class="max-w-7xl mx-auto px-6 lg:px-8">
      <motion.div :variants="containerVariants" initial="hidden" whileInView="visible" :viewport="{ once: true, margin: '-50px' }" class="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        <BlogCard v-for="(blog) in blogs" :key="blog.id" :blog="blog" />
      </motion.div>
    </div>
  </section>
</template>
