import { computed, defineComponent } from "vue";
const ModeToggle = defineComponent({
  name: "ModeToggle",
  inheritAttrs: false,
  props: ["calcMode", "setCalcMode"],
  setup(props) {
    const calcMode = computed(() => props.calcMode);
    const setCalcMode = computed(() => props.setCalcMode);
    return () => {
      const handleToggle = mode => {
        if (mode === calcMode.value) return;
        setCalcMode.value(mode);
      };
      return <div class="flex bg-[#f7f9fc] p-1.5 rounded-full border border-[#e8edf7] w-full max-w-lg mx-auto mb-8 relative">
      <div class={`absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] rounded-full bg-white shadow-sm transition-all duration-300 ease-in-out border border-[#e8edf7] ${calcMode.value === 'fv' ? 'left-1.5' : 'left-[calc(50%+4px)]'}`} />
      <button onClick={() => handleToggle('fv')} class={`flex-1 py-2.5 text-sm font-bold text-center z-10 transition-colors rounded-full ${calcMode.value === 'fv' ? 'text-[#032e92]' : 'text-gray-600 hover:text-gray-900'}`}>
        {/* Calculate Future Value */}
        Calculate your Future Wealth
      </button>
      <button onClick={() => handleToggle('pmt')} class={`flex-1 py-2.5 text-sm font-bold text-center z-10 transition-colors rounded-full ${calcMode.value === 'pmt' ? 'text-[#032e92]' : 'text-gray-600 hover:text-gray-900'}`}>
        {/* Calculate Monthly Investment */}
        Find Your Monthly Investment
      </button>
    </div>;
    };
  }
});
export default ModeToggle;
