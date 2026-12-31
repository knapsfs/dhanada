import { defineComponent } from "vue";
import { onDependencies } from "@site/shared/state.js";
import Navbar from "@site/components/Navbar.jsx";
import Footer from "@site/components/Footer.jsx";
import SEO from "@site/components/seo/SEO.jsx";

// General Insurance Modular Components
import GeneralInsuranceHero from "@site/products/general-insurance/components/GeneralInsuranceHero.jsx";
import WhyGeneralInsurance from "@site/products/general-insurance/components/WhyGeneralInsurance.jsx";
import GeneralInsuranceCategories from "@site/products/general-insurance/components/GeneralInsuranceCategories.jsx";

import GeneralInsuranceFAQ from "@site/products/general-insurance/components/GeneralInsuranceFAQ.jsx";
import GeneralInsuranceCTA from "@site/products/general-insurance/components/GeneralInsuranceCTA.jsx";
const GeneralInsurance = defineComponent({
  name: "GeneralInsurance",
  inheritAttrs: false,
  setup() {
    onDependencies(() => {
      window.scrollTo(0, 0);
    }, () => []);
    return () => {
      return <div class="font-sans text-gray-900 bg-[#f7f9fc] min-h-screen">
      {/*
        =======================================================================
        PAGE SEO CONFIGURATION
        Managed centrally in src/components/seo/seoConfig.js (under PAGE_SEO.generalInsurance).
        To change title, description, or keywords, simply edit seoConfig.js!
        =======================================================================
       */}
      <SEO pageKey="generalInsurance" breadcrumbs={[{
          name: "Home",
          url: "/"
        }, {
          name: "Products",
          url: "/products"
        }, {
          name: "General Insurance",
          url: "/products/general-insurance"
        }]} />
      <Navbar />

      <main>
        {/* 1. Hero Section */}
        <GeneralInsuranceHero />

        {/* 2. Why General Insurance? */}
        <WhyGeneralInsurance />

        {/* 3. Insurance Categories (Health, Motor, Travel, Home, Accident, Commercial) */}
        <GeneralInsuranceCategories />

        {/* 4. Find the Right Cover (Interactive Category/Requirement Selector) */}
        {/* <GeneralInsuranceFinder /> */}

        {/* 5. How It Works (4-Step Visual Journey) */}
        {/* <GeneralInsuranceHowItWorks /> */}

        {/* 6. Key Benefits (Risk Transfer, Cashless Network, Zero Dep, 80D, RSA) */}
        {/* <GeneralInsuranceBenefits /> */}

        {/* 7. Why Choose Us (Unbiased Guidance, Claims Concierge, Trust Metrics) */}
        {/* <GeneralInsuranceWhyChooseUs /> */}

        {/* 8. FAQ Section */}
        <GeneralInsuranceFAQ />

        {/* 9. Closing Call to Action */}
        <GeneralInsuranceCTA />
      </main>

      <Footer />
    </div>;
    };
  }
});
export default GeneralInsurance;
