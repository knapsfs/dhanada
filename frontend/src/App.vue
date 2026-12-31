<script setup>
import { computed, onErrorCaptured, shallowRef } from "vue";
import { RouterView, useRoute } from "vue-router";
import LeadModalProvider from "./context/LeadModalProvider.vue";
import MysteryBoxWidget from "./components/MysteryBox/MysteryBoxWidget.vue";
import ChatbotWidget from "./chatbot/components/ChatbotWidget.vue";

const route = useRoute();
const showWidgets = computed(() => !/^\/(knaps-crm|crm|forms)(\/|$)/.test(route.path));
const error = shallowRef(null);
onErrorCaptured(reason => {
  console.error("Unable to render KNAPS page", reason);
  error.value = reason;
  return false;
});
</script>

<template>
  <div v-if="error" style="padding: 2rem; background: #fee; color: red; font-family: monospace">
    <h2>Something went wrong.</h2>
    <details style="white-space: pre-wrap">
      <summary>Click for error details</summary>{{ String(error) }}
    </details>
  </div>
  <LeadModalProvider v-else>
    <RouterView />
    <MysteryBoxWidget v-if="showWidgets" />
    <ChatbotWidget v-if="showWidgets" />
  </LeadModalProvider>
</template>
