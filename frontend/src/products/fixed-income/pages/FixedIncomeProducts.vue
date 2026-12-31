<script setup>
import { onDependencies } from "@site/shared/state.js";
import Navbar from "@site/components/Navbar.vue";
import Footer from "@site/components/Footer.vue";
import SEO from "@site/components/seo/SEO.vue";

// Fixed Income Modular Components (Featuring Fixed Deposits & GoI Bonds)
import FixedDepositHero from "@site/products/fixed-income/components/FixedDepositHero.vue";
import WhatIsFixedDeposit from "@site/products/fixed-income/components/WhatIsFixedDeposit.vue";
import WhyConsiderFixedDeposit from "@site/products/fixed-income/components/WhyConsiderFixedDeposit.vue";
import HowFixedDepositWorks from "@site/products/fixed-income/components/HowFixedDepositWorks.vue";

import FixedDepositTypes from "@site/products/fixed-income/components/FixedDepositTypes.vue";
import FixedDepositComparison from "@site/products/fixed-income/components/FixedDepositComparison.vue";

import FixedDepositFAQ from "@site/products/fixed-income/components/FixedDepositFAQ.vue";
import FixedDepositCTA from "@site/products/fixed-income/components/FixedDepositCTA.vue";

defineOptions({ name: "FixedIncomeProducts", inheritAttrs: false });
onDependencies(() => {
  window.scrollTo(0, 0);
}, () => []);
</script>

<template>
  <div class="font-sans text-gray-900 bg-[#f7f9fc] min-h-screen">
    <SEO pageKey="fixedIncome" :breadcrumbs="[{ name: 'Home', url: '/' }, { name: 'Products', url: '/products' }, { name: 'Fixed Income Products', url: '/products/fixed-income-products' }]" />
    <Navbar />
    <main>
      <FixedDepositHero />
      <WhatIsFixedDeposit />
      <WhyConsiderFixedDeposit />
      <HowFixedDepositWorks />
      <FixedDepositTypes />
      <FixedDepositComparison />
      <FixedDepositFAQ />
      <FixedDepositCTA />
    </main>
    <Footer />
  </div>
</template>
