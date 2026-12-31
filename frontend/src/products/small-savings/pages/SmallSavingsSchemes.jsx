import { defineComponent } from "vue";
import { onDependencies } from "@site/shared/state.js";
import Navbar from "@site/components/Navbar.jsx";
import Footer from "@site/components/Footer.jsx";
import SEO from "@site/components/seo/SEO.jsx";

// Post Office Small Savings Schemes Modular Components
import SmallSavingsHero from "@site/products/small-savings/components/SmallSavingsHero.jsx";
import WhatAreSmallSavingsSchemes from "@site/products/small-savings/components/WhatAreSmallSavingsSchemes.jsx";
import WhyConsiderSmallSavings from "@site/products/small-savings/components/WhyConsiderSmallSavings.jsx";

import SchemeExplorer from "@site/products/small-savings/components/SchemeExplorer.jsx";

import SmallSavingsCalculator from "@site/products/small-savings/components/SmallSavingsCalculator.jsx";

import SmallSavingsFAQ from "@site/products/small-savings/components/SmallSavingsFAQ.jsx";
import SmallSavingsCTA from "@site/products/small-savings/components/SmallSavingsCTA.jsx";
const SmallSavingsSchemes = defineComponent({
  name: "SmallSavingsSchemes",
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
        Managed centrally in src/components/seo/seoConfig.js (under PAGE_SEO.postOffice).
        To change title, description, or keywords, simply edit seoConfig.js!
        =======================================================================
       */}
      <SEO pageKey="postOffice" breadcrumbs={[{
          name: "Home",
          url: "/"
        }, {
          name: "Products",
          url: "/products"
        }, {
          name: "Post Office Small Savings Schemes",
          url: "/products/post-office-small-savings-schemes"
        }]} />
      <Navbar />

      <main>
        {/* 1. Hero Section */}
        <SmallSavingsHero />

        {/* 2. What are Post Office Small Savings Schemes? */}
        <WhatAreSmallSavingsSchemes />

        {/* 3. Why Consider Post Office Small Savings Schemes? */}
        <WhyConsiderSmallSavings />

        {/* 4. How Post Office Small Savings Schemes Work */}
        {/* <HowSmallSavingsWork /> */}

        {/* 5. Comprehensive Scheme Explorer */}
        <SchemeExplorer />

        {/* 6. Key Features */}
        {/* <SmallSavingsKeyFeatures /> */}

        {/* 7. Comprehensive Comparison Table */}
        {/* <CompareSmallSavingsSchemes /> */}

        {/* 8. Interactive Post Office Savings Calculator */}
        <SmallSavingsCalculator />

        {/* 9. Goal-Based Savings Alignment */}
        {/* <GoalBasedSavings /> */}

        {/* 10. Tax Benefits & Rules (Section 80C & Deemed Reinvestment) */}
        {/* <SmallSavingsTaxBenefits /> */}

        {/* 11. Interest Rates & Government Notifications */}
        {/* <InterestRateNotifications /> */}

        {/* 12. Liquidity, Withdrawals & Premature Exit Rules */}
        {/* <LiquidityAndWithdrawals /> */}

        {/* 13. Small Savings vs Other Investments (FD, RD, Debt Mutual Funds) */}
        {/* <SmallSavingsVsOthers /> */}

        {/* 14. Who May Consider Post Office Schemes? */}
        {/* <WhoShouldConsiderSmallSavings /> */}

        {/* 15. Risks & Things to Know */}
        {/* <SmallSavingsRisks /> */}

        {/* 16. Important Considerations & Operational Rules */}
        {/* <SmallSavingsImportantConsiderations /> */}

        {/* 17. Frequently Asked Questions */}
        <SmallSavingsFAQ />

        {/* 18. Final CTA with Lead Capture */}
        <SmallSavingsCTA />
      </main>

      <Footer />
    </div>;
    };
  }
});
export default SmallSavingsSchemes;
