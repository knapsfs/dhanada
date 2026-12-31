import { defineComponent, ref, onErrorCaptured } from "vue";
import { useRoute, RouterView } from "vue-router";
import { LeadModalProvider } from "./context/LeadModalContext.jsx";
import MysteryBoxWidget from "./components/MysteryBox/MysteryBoxWidget.jsx";
import ChatbotWidget from "./chatbot/components/ChatbotWidget.jsx";

export default defineComponent({
  name: "KnapsWebsite",
  setup() {
    const route = useRoute();
    const error = ref(null);
    onErrorCaptured(reason => {
      console.error("Unable to render KNAPS page", reason);
      error.value = reason;
      return false;
    });
    return () => {
      if (error.value) return <div style={{ padding: "2rem", background: "#fee", color: "red", fontFamily: "monospace" }}>
        <h2>Something went wrong.</h2>
        <details style={{whiteSpace: "pre-wrap"}}><summary>Click for error details</summary>{String(error.value)}</details>
      </div>;
      const showWidgets = !/^\/(knaps-crm|crm|forms)(\/|$)/.test(route.path);
      return <LeadModalProvider>
        <RouterView />
        {showWidgets && <MysteryBoxWidget />}
        {showWidgets && <ChatbotWidget />}
      </LeadModalProvider>;
    };
  },
});
