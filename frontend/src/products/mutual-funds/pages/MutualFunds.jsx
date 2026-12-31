import { defineComponent } from "vue";
import { onDependencies } from "@site/shared/state.js";
import Navbar from "@site/components/Navbar.jsx";
import Footer from "@site/components/Footer.jsx";
import SEO from "@site/components/seo/SEO.jsx";

// Mutual Funds Modular Components
import MfHero from "@site/products/mutual-funds/components/MfHero.jsx";
import WhatAreMutualFunds from "@site/products/mutual-funds/components/WhatAreMutualFunds.jsx";
import MfTypes from "@site/products/mutual-funds/components/MfTypes.jsx";

import MfFAQ from "@site/products/mutual-funds/components/MfFAQ.jsx";
import MfCTA from "@site/products/mutual-funds/components/MfCTA.jsx";
const MutualFunds = defineComponent({
  name: "MutualFunds",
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
        Managed centrally in src/components/seo/seoConfig.js (under PAGE_SEO.mutualFunds).
        To change title, description, or keywords, simply edit seoConfig.js!
        =======================================================================
       */}
      <SEO pageKey="mutualFunds" breadcrumbs={[{
          name: "Home",
          url: "/"
        }, {
          name: "Products",
          url: "/products"
        }, {
          name: "Mutual Funds",
          url: "/mutual-funds"
        }]} />
      <Navbar />

      <main>
        {/* 1. Hero: "Invest Smarter with Mutual Funds" */}
        <MfHero />

        {/* 2. What Are Mutual Funds? */}
        <WhatAreMutualFunds />

        {/* 3. Types of Mutual Funds */}
        <MfTypes />

        {/* 4. Why Invest in Mutual Funds? */}
        {/* <WhyInvestMf /> */}

        {/* 5. Explore Funds (Interactive Cards with Filters) */}
        {/* <ExploreFunds /> */}

        {/* 6. SIP & Lumpsum Calculator */}
        {/* <MfCalculator /> */}

        {/* 7. How to Invest (4-Step Roadmap) */}
        {/* <HowToInvestMf /> */}

        {/* 8. Risks & Things to Know (Market fluctuations, TER, exit load, Budget 2024 tax) */}
        {/* <MfRisksAndTaxation /> */}

        {/* 9. FAQ Section */}
        <MfFAQ />

        {/* 10. Final Call to Action */}
        <MfCTA />
      </main>

      <Footer />
    </div>;
    };
  }
});
export default MutualFunds;
