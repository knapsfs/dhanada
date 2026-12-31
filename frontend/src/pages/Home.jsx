import { defineComponent } from "vue";
import Navbar from "@site/components/Navbar.jsx";
import SEO from "@site/components/seo/SEO.jsx";

import Hero from "@site/components/Hero.jsx";
import WhyInvestWithUs from "@site/components/WhyInvestWithUs.jsx";
import OurProducts from "@site/components/OurProducts.jsx";
import GoalFocus from "@site/components/GoalFocus.jsx";
import OurProcess from "@site/components/OurProcess.jsx";
import TrustBar from "@site/components/TrustBar.jsx";

import Testimonials from "@site/components/Testimonials.jsx";
import BlogSection from "@site/blogs/components/BlogSection.jsx";
import FAQ from "@site/components/FAQ.jsx";
import CTA from "@site/components/CTA.jsx";
import Footer from "@site/components/Footer.jsx";
const Home = defineComponent({
  name: "Home",
  inheritAttrs: false,
  setup() {
    return () => {
      return <div class="font-sans text-gray-900 bg-white">
      {/*
        =======================================================================
        PAGE SEO CONFIGURATION
        Managed centrally in src/components/seo/seoConfig.js (under PAGE_SEO.home).
        To change title, description, or keywords, simply edit seoConfig.js!
        =======================================================================
       */}
      <SEO pageKey="home" />
      <Navbar />

      <main>
        <Hero />
        <WhyInvestWithUs />
        <OurProducts />
        <GoalFocus />
        <OurProcess />
        <TrustBar />
        {/* <About /> */}
        {/* <Services /> */}
        {/* <WhyChooseUs /> */}
        {/* <HowItWorks /> */}

        {/* <InvestmentSolutions /> */}
        <Testimonials />
        <BlogSection />
        <FAQ />
        <CTA />
      </main>

      <Footer />
    </div>;
    };
  }
});
export default Home;
