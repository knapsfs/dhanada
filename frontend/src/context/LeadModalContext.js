import { inject } from "vue";

export const leadModal = Symbol("leadModal");
export const useLeadModal = () => inject(leadModal);
