import { shallowRef, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import Navbar from "@site/components/Navbar.jsx";
import Footer from "@site/components/Footer.jsx";
import SEO from "@site/components/seo/SEO.jsx";

// NPS Modular Components
import NpsHero from "@site/products/nps/components/NpsHero.jsx";
import WhatIsNps from "@site/products/nps/components/WhatIsNps.jsx";
import NpsModelExplorer from "@site/products/nps/components/NpsModelExplorer.jsx";
import WhyConsiderNps from "@site/products/nps/components/WhyConsiderNps.jsx";

import NpsCalculator from "@site/products/nps/components/NpsCalculator.jsx";

import NpsFAQ from "@site/products/nps/components/NpsFAQ.jsx";
import NpsCTA from "@site/products/nps/components/NpsCTA.jsx";
const NationalPensionSystem = defineComponent({
  name: "NationalPensionSystem",
  inheritAttrs: false,
  setup() {
    const selectedModelId = shallowRef('all-citizen');
    const setSelectedModelId = updater(selectedModelId);
    onDependencies(() => {
      window.scrollTo(0, 0);
    }, () => []);
    return () => {
      const handleSelectNpsVariant = modelId => {
        setSelectedModelId(modelId);
        const explorerEl = document.getElementById('nps-model-explorer');
        if (explorerEl) {
          explorerEl.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });
        }
      };
      return <div class="font-sans text-gray-900 bg-[#f7f9fc] min-h-screen">
      {/*
        =======================================================================
        PAGE SEO CONFIGURATION
        Managed centrally in src/components/seo/seoConfig.js (under PAGE_SEO.nps).
        To change title, description, or keywords, simply edit seoConfig.js!
        =======================================================================
       */}
      <SEO pageKey="nps" breadcrumbs={[{
          name: "Home",
          url: "/"
        }, {
          name: "Products",
          url: "/products"
        }, {
          name: "National Pension System",
          url: "/nps"
        }]} />
      <Navbar />

      <main>
        {/* 1. Hero Section */}
        <NpsHero />

        {/* 2. What is NPS? */}
        <WhatIsNps onSelectVariant={handleSelectNpsVariant} />

        {/* 2.1. NPS Models & Categories Explorer (Master-Detail Navigational Tabs) */}
        <NpsModelExplorer selectedModelId={selectedModelId.value} onSelectModel={setSelectedModelId} />

        {/* 3. Why Consider NPS? */}
        <WhyConsiderNps />

        {/* 4. How NPS Works (4-step visual journey) */}
        {/* <HowNpsWorks /> */}

        {/* 5. Key Features */}
        {/* <NpsKeyFeatures /> */}

        {/* 6. NPS Account Types (Tier I vs Tier II) */}
        {/* <NpsAccountTypes /> */}

        {/* 7. Investment Choices (E, C, G, A) */}
        {/* <NpsInvestmentChoices /> */}

        {/* 8. Active Choice vs Auto Choice */}
        {/* <ActiveVsAutoChoice /> */}

        {/* 9. Interactive NPS Retirement Calculator */}
        <NpsCalculator />

        {/* 10. Retirement Corpus Growth */}
        {/* <RetirementCorpusGrowth /> */}

        {/* 11. NPS Tax Benefits */}
        {/* <NpsTaxBenefits /> */}

        {/* 12. NPS at Retirement / Exit */}
        {/* <NpsExitAndRetirement /> */}

        {/* 13. NPS vs Mutual Funds vs Fixed Deposits */}
        {/* <NpsComparisonTable /> */}

        {/* 14. Who May Consider NPS? */}
        {/* <WhoShouldConsiderNps /> */}

        {/* 15. Risks & Things to Know */}
        {/* <NpsRisks /> */}

        {/* 16. Important NPS Considerations */}
        {/* <NpsImportantConsiderations /> */}

        {/* 17. FAQ Section */}
        <NpsFAQ />

        {/* 18. Final Call to Action */}
        <NpsCTA />
      </main>

      <Footer />
    </div>;
    };
  }
});
export default NationalPensionSystem;
