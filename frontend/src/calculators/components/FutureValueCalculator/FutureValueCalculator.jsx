import { defineComponent } from "vue";
// Re-export FutureValueCalculatorPage layout components for backwards compatibility
import FutureValueCalculatorPage from "@site/calculators/pages/FutureValueCalculatorPage.jsx";
const FutureValueCalculator = defineComponent({
  name: "FutureValueCalculator",
  inheritAttrs: false,
  setup() {
    return () => {
      return <FutureValueCalculatorPage />;
    };
  }
});
export default FutureValueCalculator;
