import { computed, defineComponent } from "vue";
import { motion } from "@site/shared/motion.js";
const CategoryTabs = defineComponent({
  name: "CategoryTabs",
  inheritAttrs: false,
  props: ["categories", "activeCategory", "setActiveCategory"],
  setup(props) {
    const categories = computed(() => props.categories === undefined ? [] : props.categories);
    const activeCategory = computed(() => props.activeCategory);
    const setActiveCategory = computed(() => props.setActiveCategory);
    return () => {
      return <div class="flex flex-col gap-2 w-full">
      <h3 class="text-xs font-bold text-gray-600 uppercase tracking-wide px-1">
        Asset Class
      </h3>
      <div class="flex flex-row gap-2 overflow-x-auto no-scrollbar pb-2">
        {categories.value.map(cat => <button key={cat.id} onClick={() => setActiveCategory.value(cat.id)} class={`relative px-4 py-2.5 rounded-xl text-left text-sm font-semibold transition-all duration-300 whitespace-nowrap flex-shrink-0 ${activeCategory.value === cat.id ? 'text-white' : 'text-gray-600 hover:text-[#032e92] hover:bg-[#f7f9fc] border border-transparent hover:border-[#e8edf7]'}`}>
            {activeCategory.value === cat.id && <motion.div layoutId="activeCategoryBg" class="absolute inset-0 bg-[#032e92] rounded-xl shadow-md shadow-blue-900/20" initial={false} transition={{
              type: 'spring',
              stiffness: 400,
              damping: 30
            }} />}
            <span class="relative z-10">{cat.label}</span>
          </button>)}
      </div>
    </div>;
    };
  }
});
export default CategoryTabs;
