import { defineComponent } from "vue";
import { onDependencies } from "@site/shared/state.js";
import Navbar from "@site/components/Navbar.jsx";
import Footer from "@site/components/Footer.jsx";
import SEO from "@site/components/seo/SEO.jsx";

// Fixed Income Modular Components (Featuring Fixed Deposits & GoI Bonds)
import FixedDepositHero from "@site/products/fixed-income/components/FixedDepositHero.jsx";
import WhatIsFixedDeposit from "@site/products/fixed-income/components/WhatIsFixedDeposit.jsx";
import WhyConsiderFixedDeposit from "@site/products/fixed-income/components/WhyConsiderFixedDeposit.jsx";
import HowFixedDepositWorks from "@site/products/fixed-income/components/HowFixedDepositWorks.jsx";

import FixedDepositTypes from "@site/products/fixed-income/components/FixedDepositTypes.jsx";
import FixedDepositComparison from "@site/products/fixed-income/components/FixedDepositComparison.jsx";

import FixedDepositFAQ from "@site/products/fixed-income/components/FixedDepositFAQ.jsx";
import FixedDepositCTA from "@site/products/fixed-income/components/FixedDepositCTA.jsx";
const FixedIncomeProducts = defineComponent({
  name: "FixedIncomeProducts",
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
        Managed centrally in src/components/seo/seoConfig.js (under PAGE_SEO.fixedIncome).
        To change title, description, or keywords, simply edit seoConfig.js!
        =======================================================================
       */}
      <SEO pageKey="fixedIncome" breadcrumbs={[{
          name: "Home",
          url: "/"
        }, {
          name: "Products",
          url: "/products"
        }, {
          name: "Fixed Income Products",
          url: "/products/fixed-income-products"
        }]} />
      <Navbar />

      <main>
        {/* 1. Hero Section */}
        <FixedDepositHero />

        {/* 2. What are Fixed Income Products? */}
        <WhatIsFixedDeposit />

        {/* 3. Why Invest in Fixed Income Products? */}
        <WhyConsiderFixedDeposit />

        {/* 4. How Fixed Income Works (4-Step Visual Journey) */}
        <HowFixedDepositWorks />

        {/* 5. Key Features */}
        {/* <FixedDepositKeyFeatures /> */}

        {/* 6. Product Catalogue: Fixed Deposits (FD) & Government of India (GoI) Bonds */}
        <FixedDepositTypes />

        {/* 7. Comprehensive Comparison Matrix: Bank FD vs Corporate FD vs GoI Bonds vs 54EC */}
        <FixedDepositComparison />

        {/* 8. Interactive Dual Calculator: FD Maturity & GoI Bond Cashflow */}
        {/* <FixedDepositCalculator /> */}

        {/* 9. Interest Payout & Compounding Dynamics */}
        {/* <FixedDepositInterestMaturity /> */}

        {/* 10. Who Should Consider Fixed Income Products? */}
        {/* <WhoShouldConsiderFD /> */}

        {/* 11. Important Risks & Due Diligence */}
        {/* <FixedDepositRisks /> */}

        {/* 12. Taxation, TDS & Section 54EC Exemptions */}
        {/* <FixedDepositTaxation /> */}

        {/* 13. Frequently Asked Questions */}
        <FixedDepositFAQ />

        {/* 14. Final Call to Action */}
        <FixedDepositCTA />
      </main>

      <Footer />
    </div>;
    };
  }
});
export default FixedIncomeProducts;
