import { defineComponent } from "vue";
import Navbar from "@site/components/Navbar.jsx";
import Footer from "@site/components/Footer.jsx";
import SEO from "@site/components/seo/SEO.jsx";

import AboutHero from "@site/components/about/AboutHero.jsx";
import AboutStory from "@site/components/about/AboutStory.jsx";
import AboutTimeline from "@site/components/about/AboutTimeline.jsx";
import AboutWhyTrust from "@site/components/about/AboutWhyTrust.jsx";

import Stats from "@site/components/Stats.jsx";
import AboutCTA from "@site/components/about/AboutCTA.jsx";
const AboutUs = defineComponent({
  name: "AboutUs",
  inheritAttrs: false,
  setup() {
    return () => {
      return <div class="font-sans text-gray-900 bg-white min-h-screen">
      {/*
        =======================================================================
        PAGE SEO CONFIGURATION
        Managed centrally in src/components/seo/seoConfig.js (under PAGE_SEO.about).
        To change title, description, or keywords, simply edit seoConfig.js!
        =======================================================================
       */}
      <SEO pageKey="about" breadcrumbs={[{
          name: "Home",
          url: "/"
        }, {
          name: "About Us",
          url: "/about"
        }]} />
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
    </div>;
    };
  }
});
export default AboutUs;
