<script setup>
import { provide, ref } from "vue";
import LeadCaptureModal from "@site/components/LeadCaptureModal.vue";
import { leadModal } from "./LeadModalContext.js";

const isOpen = ref(false);
const source = ref("");
function openLeadModal(value = "") {
  source.value = value || "";
  isOpen.value = true;
}
function closeLeadModal() {
  isOpen.value = false;
  source.value = "";
}
provide(leadModal, { openLeadModal, closeLeadModal });
</script>

<template>
  <slot />
  <LeadCaptureModal :isOpen="isOpen" :onClose="closeLeadModal" :defaultSource="source" />
</template>
