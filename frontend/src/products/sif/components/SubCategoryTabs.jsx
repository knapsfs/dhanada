import { computed, defineComponent } from "vue";
import { motion } from "@site/shared/motion.js";
const SubCategoryTabs = defineComponent({
  name: "SubCategoryTabs",
  inheritAttrs: false,
  props: ["subCategories", "activeSubCategoryId", "setActiveSubCategoryId", "parentCategoryLabel"],
  setup(props) {
    const subCategories = computed(() => props.subCategories);
    const activeSubCategoryId = computed(() => props.activeSubCategoryId);
    const setActiveSubCategoryId = computed(() => props.setActiveSubCategoryId);
    const parentCategoryLabel = computed(() => props.parentCategoryLabel);
    return () => {
      return <div class="flex flex-col gap-2 w-full">
      <h3 class="text-xs font-bold text-gray-900 tracking-wide px-1">
        {parentCategoryLabel.value} Sub-Categories
      </h3>
      <div class="flex flex-row flex-wrap gap-2">
        {subCategories.value.map(sub => <button key={sub.id} onClick={() => setActiveSubCategoryId.value(sub.id)} class={`relative px-4 py-2 rounded-full text-xs font-medium transition-all duration-300 border ${activeSubCategoryId.value === sub.id ? 'text-white border-transparent' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50 hover:border-gray-300'}`}>
            {activeSubCategoryId.value === sub.id && <motion.div layoutId="activeSubCategoryBg" class="absolute inset-0 bg-[#032e92] rounded-full shadow-sm" initial={false} transition={{
              type: 'spring',
              stiffness: 400,
              damping: 30
            }} />}
            <span class="relative z-10">{sub.name}</span>
          </button>)}
      </div>
    </div>;
    };
  }
});
export default SubCategoryTabs;
