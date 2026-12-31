import { defineComponent } from "vue";
import { onDependencies } from "@site/shared/state.js";
import Navbar from "@site/components/Navbar.jsx";
import Footer from "@site/components/Footer.jsx";
import SEO from "@site/components/seo/SEO.jsx";

import ContactHero from "@site/components/contact/ContactHero.jsx";
import LuxuryContactSection from "@site/components/contact/LuxuryContactSection.jsx";
import OfficeExperience from "@site/components/contact/OfficeExperience.jsx";
import CTA from "@site/components/CTA.jsx";
const ContactUs = defineComponent({
  name: "ContactUs",
  inheritAttrs: false,
  setup() {
    onDependencies(() => {
      window.scrollTo(0, 0);
    }, () => []);
    return () => {
      return <div class="font-sans text-gray-900 bg-white min-h-screen">
      {/*
        =======================================================================
        PAGE SEO CONFIGURATION
        Managed centrally in src/components/seo/seoConfig.js (under PAGE_SEO.contact).
        To change title, description, or keywords, simply edit seoConfig.js!
        =======================================================================
       */}
      <SEO pageKey="contact" breadcrumbs={[{
          name: "Home",
          url: "/"
        }, {
          name: "Contact Us",
          url: "/contact"
        }]} />
      <Navbar />

      <main>
        {/* Contact Hero matching Blogs breadcrumb hero layout */}
        <ContactHero />

        {/* The premium contact sections */}
        <LuxuryContactSection />

        <OfficeExperience />

        <CTA />
      </main>

      <Footer />
    </div>;
    };
  }
});
export default ContactUs;
