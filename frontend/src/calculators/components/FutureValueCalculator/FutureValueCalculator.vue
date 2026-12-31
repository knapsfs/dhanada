<script setup>
// Re-export FutureValueCalculatorPage layout components for backwards compatibility
import FutureValueCalculatorPage from "@site/calculators/pages/FutureValueCalculatorPage.vue";

defineOptions({ name: "FutureValueCalculator", inheritAttrs: false });

</script>

<template>
  <FutureValueCalculatorPage />
</template>
