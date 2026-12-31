import { defineComponent } from "vue";
import { onDependencies } from "@site/shared/state.js";
import Navbar from "@site/components/Navbar.jsx";
import Footer from "@site/components/Footer.jsx";
import SEO from "@site/components/seo/SEO.jsx";

// Health Insurance Modular Components
import HealthInsuranceHero from "@site/products/health-insurance/components/HealthInsuranceHero.jsx";
import WhyHealthInsurance from "@site/products/health-insurance/components/WhyHealthInsurance.jsx";

import HealthInsuranceBenefits from "@site/products/health-insurance/components/HealthInsuranceBenefits.jsx";

import HealthInsuranceFAQ from "@site/products/health-insurance/components/HealthInsuranceFAQ.jsx";
import HealthInsuranceCTA from "@site/products/health-insurance/components/HealthInsuranceCTA.jsx";
const HealthInsurance = defineComponent({
  name: "HealthInsurance",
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
        Managed centrally in src/components/seo/seoConfig.js (under PAGE_SEO.healthInsurance).
        To change title, description, or keywords, simply edit seoConfig.js!
        =======================================================================
       */}
      <SEO pageKey="healthInsurance" breadcrumbs={[{
          name: "Home",
          url: "/"
        }, {
          name: "Products",
          url: "/products"
        }, {
          name: "Health Insurance",
          url: "/products/health-insurance"
        }]} />
      <Navbar />

      <main>
        {/* 1. Hero Section */}
        <HealthInsuranceHero />

        {/* 2. Why Health Insurance? */}
        <WhyHealthInsurance />

        {/* 3. Health Insurance Plans */}
        {/* <HealthInsurancePlans /> */}

        {/* 4. Key Benefits */}
        <HealthInsuranceBenefits />

        {/* 5. How It Works (4-step visual journey) */}
        {/* <HealthInsuranceHowItWorks /> */}

        {/* 6. Interactive Coverage Explorer */}
        {/* <HealthInsuranceCoverageExplorer /> */}

        {/* 7. Health Insurance Calculator / Estimator */}
        {/* <HealthInsuranceCalculator /> */}

        {/* 8. Why Choose Us */}
        {/* <HealthInsuranceWhyChooseUs /> */}

        {/* 9. FAQ Section */}
        <HealthInsuranceFAQ />

        {/* 10. Final Call to Action */}
        <HealthInsuranceCTA />
      </main>

      <Footer />
    </div>;
    };
  }
});
export default HealthInsurance;
