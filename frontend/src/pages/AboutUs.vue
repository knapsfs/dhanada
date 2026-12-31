<script setup>
import Navbar from "@site/components/Navbar.vue";
import Footer from "@site/components/Footer.vue";
import SEO from "@site/components/seo/SEO.vue";

import AboutHero from "@site/components/about/AboutHero.vue";
import AboutStory from "@site/components/about/AboutStory.vue";
import AboutTimeline from "@site/components/about/AboutTimeline.vue";
import AboutWhyTrust from "@site/components/about/AboutWhyTrust.vue";

import Stats from "@site/components/Stats.vue";
import AboutCTA from "@site/components/about/AboutCTA.vue";

defineOptions({ name: "AboutUs", inheritAttrs: false });

</script>

<template>
  <div class="font-sans text-gray-900 bg-white min-h-screen">
    <SEO pageKey="about" :breadcrumbs="[{ name: 'Home', url: '/' }, { name: 'About Us', url: '/about' }]" />
    <Navbar />
    <main>
      <AboutHero />
      <AboutStory />
      <AboutTimeline />
      <AboutWhyTrust />
      <Stats className="pt-8 pb-16 sm:pt-10 sm:pb-20" />
      <AboutCTA />
    </main>
    <Footer />
  </div>
</template>
