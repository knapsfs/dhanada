<script lang="jsx">
import { computed, defineComponent } from "vue";
const BlogContent = defineComponent({
	name: "BlogContent",
	inheritAttrs: false,
	props: ["blog"],
	setup(props) {
		const blog = computed(() => props.blog);
		return () => {
			if (!blog.value?.content) {
				return null;
			}
			return (
				<article class="bg-white pb-16 pt-6">
					<div class="max-w-7xl mx-auto px-6 lg:px-8">
						{/* Exact HTML Content from Frappe Desk Text Editor */}
						<div
							class="dynamic-blog-html text-gray-900 text-md leading-relaxed"
							innerHTML={
								{
									__html: blog.value.content,
								}.__html
							}
						/>
					</div>
				</article>
			);
		};
	},
});
export default BlogContent;
</script>
