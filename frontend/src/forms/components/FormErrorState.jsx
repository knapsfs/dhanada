import { computed, defineComponent } from "vue";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faTriangleExclamation, faEnvelope, faPhone, faArrowRotateRight } from "@fortawesome/free-solid-svg-icons";
const FormErrorState = defineComponent({
  name: "FormErrorState",
  inheritAttrs: false,
  props: ["title", "message", "onRetry"],
  setup(props) {
    const title = computed(() => props.title === undefined ? "Form Link Expired or Invalid" : props.title);
    const message = computed(() => props.message === undefined ? "This secure form link is either invalid, has expired, or has already been used." : props.message);
    const onRetry = computed(() => props.onRetry);
    return () => {
      return <div class="max-w-md mx-auto py-16 px-4 text-center space-y-6">
      <div class="w-16 h-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center text-3xl mx-auto shadow-xs">
        <FontAwesomeIcon icon={faTriangleExclamation} />
      </div>

      <div>
        <h2 class="text-xl font-black text-gray-900 tracking-tight">{title.value}</h2>
        <p class="text-xs text-gray-600 mt-2 leading-relaxed">{message.value}</p>
      </div>

      <div class="bg-slate-50 border border-gray-200 rounded-2xl p-4 text-left text-xs space-y-2">
        <span class="font-bold text-gray-900 block text-xs uppercase tracking-wide">
          Need Assistance?
        </span>
        <p class="text-gray-600 leading-relaxed text-xs">
          Please contact your dedicated KNAPS Relationship Manager or customer desk to request a fresh, secure
          form link:
        </p>
        <div class="pt-1 flex flex-col gap-1 text-gray-900 font-semibold text-xs">
          <span class="flex items-center gap-2">
            <FontAwesomeIcon icon={faEnvelope} class="text-[#032e92]" />
            <span>support@knaps.app</span>
          </span>
          <span class="flex items-center gap-2">
            <FontAwesomeIcon icon={faPhone} class="text-[#032e92]" />
            <span>+91 87997 83956</span>
          </span>
        </div>
      </div>

      {onRetry.value && <button type="button" onClick={onRetry.value} class="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#032e92] hover:bg-[#021d63] text-white transition-colors cursor-pointer shadow-xs inline-flex items-center gap-2">
          <FontAwesomeIcon icon={faArrowRotateRight} />
          <span>Try Again</span>
        </button>}
    </div>;
    };
  }
});
export default FormErrorState;
