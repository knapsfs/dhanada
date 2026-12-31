<script setup>
import { shallowRef } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import Navbar from "@site/components/Navbar.vue";
import Footer from "@site/components/Footer.vue";
import SEO from "@site/components/seo/SEO.vue";

// NPS Modular Components
import NpsHero from "@site/products/nps/components/NpsHero.vue";
import WhatIsNps from "@site/products/nps/components/WhatIsNps.vue";
import NpsModelExplorer from "@site/products/nps/components/NpsModelExplorer.vue";
import WhyConsiderNps from "@site/products/nps/components/WhyConsiderNps.vue";

import NpsCalculator from "@site/products/nps/components/NpsCalculator.vue";

import NpsFAQ from "@site/products/nps/components/NpsFAQ.vue";
import NpsCTA from "@site/products/nps/components/NpsCTA.vue";

defineOptions({ name: "NationalPensionSystem", inheritAttrs: false });
const selectedModelId = shallowRef('all-citizen');
const setSelectedModelId = updater(selectedModelId);
onDependencies(() => {
  window.scrollTo(0, 0);
}, () => []);
const handleSelectNpsVariant = modelId => {
  setSelectedModelId(modelId);
  const explorerEl = document.getElementById('nps-model-explorer');
  if (explorerEl) {
    explorerEl.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  }
};
</script>

<template>
  <div class="font-sans text-gray-900 bg-[#f7f9fc] min-h-screen">
    <SEO pageKey="nps" :breadcrumbs="[{ name: 'Home', url: '/' }, { name: 'Products', url: '/products' }, { name: 'National Pension System', url: '/nps' }]" />
    <Navbar />
    <main>
      <NpsHero />
      <WhatIsNps :onSelectVariant="handleSelectNpsVariant" />
      <NpsModelExplorer :selectedModelId="selectedModelId" :onSelectModel="setSelectedModelId" />
      <WhyConsiderNps />
      <NpsCalculator />
      <NpsFAQ />
      <NpsCTA />
    </main>
    <Footer />
  </div>
</template>
