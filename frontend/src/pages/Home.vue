<script setup>
import Navbar from "@site/components/Navbar.vue";
import SEO from "@site/components/seo/SEO.vue";

import Hero from "@site/components/Hero.vue";
import WhyInvestWithUs from "@site/components/WhyInvestWithUs.vue";
import OurProducts from "@site/components/OurProducts.vue";
import GoalFocus from "@site/components/GoalFocus.vue";
import OurProcess from "@site/components/OurProcess.vue";
import TrustBar from "@site/components/TrustBar.vue";

import Testimonials from "@site/components/Testimonials.vue";
import BlogSection from "@site/blogs/components/BlogSection.vue";
import FAQ from "@site/components/FAQ.vue";
import CTA from "@site/components/CTA.vue";
import Footer from "@site/components/Footer.vue";

defineOptions({ name: "Home", inheritAttrs: false });

</script>

<template>
  <div class="font-sans text-gray-900 bg-white">
    <SEO pageKey="home" />
    <Navbar />
    <main>
      <Hero />
      <WhyInvestWithUs />
      <OurProducts />
      <GoalFocus />
      <OurProcess />
      <TrustBar />
      <Testimonials />
      <BlogSection />
      <FAQ />
      <CTA />
    </main>
    <Footer />
  </div>
</template>
