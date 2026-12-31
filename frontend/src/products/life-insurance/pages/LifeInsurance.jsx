import { defineComponent } from "vue";
import { onDependencies } from "@site/shared/state.js";
import Navbar from "@site/components/Navbar.jsx";
import Footer from "@site/components/Footer.jsx";
import SEO from "@site/components/seo/SEO.jsx";

// Life Insurance Modular Components
import LifeInsuranceHero from "@site/products/life-insurance/components/LifeInsuranceHero.jsx";
import WhyLifeInsurance from "@site/products/life-insurance/components/WhyLifeInsurance.jsx";
import LifeInsuranceTypes from "@site/products/life-insurance/components/LifeInsuranceTypes.jsx";
import LifeInsuranceCalculator from "@site/products/life-insurance/components/LifeInsuranceCalculator.jsx";

import LifeInsuranceFAQ from "@site/products/life-insurance/components/LifeInsuranceFAQ.jsx";
import LifeInsuranceCTA from "@site/products/life-insurance/components/LifeInsuranceCTA.jsx";
const LifeInsurance = defineComponent({
  name: "LifeInsurance",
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
        Managed centrally in src/components/seo/seoConfig.js (under PAGE_SEO.lifeInsurance).
        To change title, description, or keywords, simply edit seoConfig.js!
        =======================================================================
       */}
      <SEO pageKey="lifeInsurance" breadcrumbs={[{
          name: "Home",
          url: "/"
        }, {
          name: "Products",
          url: "/products"
        }, {
          name: "Life Insurance",
          url: "/products/life-insurance"
        }]} />
      <Navbar />

      <main>
        {/* 1. Hero Section */}
        <LifeInsuranceHero />

        {/* 2. Why Life Insurance? */}
        <WhyLifeInsurance />

        {/* 3. Types of Life Insurance */}
        <LifeInsuranceTypes />

        {/* 4. Interactive Coverage Calculator / Estimator */}
        <LifeInsuranceCalculator />

        {/* 5. How It Works */}
        {/* <LifeInsuranceHowItWorks /> */}

        {/* 6. Key Benefits */}
        {/* <LifeInsuranceBenefits /> */}

        {/* 7. Who Should Consider Life Insurance? */}
        {/* <LifeInsuranceWhoShouldBuy /> */}

        {/* 8. Why Choose Us */}
        {/* <LifeInsuranceWhyChooseUs /> */}

        {/* 9. FAQ Section */}
        <LifeInsuranceFAQ />

        {/* 10. Final Call to Action */}
        <LifeInsuranceCTA />
      </main>

      <Footer />
    </div>;
    };
  }
});
export default LifeInsurance;
