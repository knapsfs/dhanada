import { defineComponent, inject, provide, ref } from "vue";
import LeadCaptureModal from "@site/components/LeadCaptureModal.jsx";

const leadModal = Symbol("leadModal");
export const useLeadModal = () => inject(leadModal);

export const LeadModalProvider = defineComponent({
  name: "LeadModalProvider",
  setup(_, { slots }) {
    const isOpen = ref(false);
    const source = ref("");
    const openLeadModal = (value = "") => {
      source.value = value || "";
      isOpen.value = true;
    };
    const closeLeadModal = () => {
      isOpen.value = false;
      source.value = "";
    };
    provide(leadModal, { openLeadModal, closeLeadModal });
    return () => <>
      {slots.default?.()}
      <LeadCaptureModal isOpen={isOpen.value} onClose={closeLeadModal} defaultSource={source.value} />
    </>;
  },
});
