import { shallowRef, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";

// Layout
import Navbar from "@site/components/Navbar.jsx";
import Footer from "@site/components/Footer.jsx";
import SEO from "@site/components/seo/SEO.jsx";

// API

// SIF Landing Components
import Hero from "@site/products/sif/components/Hero.jsx";
import TopFunds from "@site/products/sif/components/TopFunds.jsx";
import HeatmapSection from "@site/products/sif/components/HeatmapSection.jsx";
import InvestmentPhilosophy from "@site/products/sif/components/InvestmentPhilosophy.jsx";
import Comparison from "@site/products/sif/components/Comparison.jsx";
import TrustSection from "@site/products/sif/components/TrustSection.jsx";
// import Testimonials from '../../components/sif/Testimonials'
import FAQ from "@site/products/sif/components/FAQ.jsx";
import Newsletter from "@site/products/sif/components/Newsletter.jsx";

// SIF Fund Directory Components
import FundsHero from "@site/products/sif/components/FundsHero.jsx";
import FundsTable from "@site/products/sif/components/FundsTable.jsx";
const SifHome = defineComponent({
  name: "SifHome",
  inheritAttrs: false,
  setup() {
    const totalFunds = shallowRef(null);
    const setTotalFunds = updater(totalFunds);
    const selectedFunds = shallowRef([null, null, null]);
    const setSelectedFunds = updater(selectedFunds);
    return () => {
      // Handle slot selection in FundSelector
      const handleFundSelect = (index, fundItem) => {
        setSelectedFunds(prev => {
          const updated = [...prev];
          // fundItem can be full fund object or {id, name, ...}
          updated[index] = typeof fundItem === 'object' ? fundItem : fundItem ? {
            id: fundItem
          } : null;
          return updated;
        });
      };

      // Handle reset in FundSelector
      const handleResetSelector = () => {
        setSelectedFunds([null, null, null]);
      };
      return <div class="min-h-screen bg-[#f7f9fc] font-sans text-gray-900">
      {/*
        =======================================================================
        PAGE SEO CONFIGURATION
        Managed centrally in src/components/seo/seoConfig.js (under PAGE_SEO.sif).
        To change title, description, or keywords, simply edit seoConfig.js!
        =======================================================================
       */}
      <SEO pageKey="sif" breadcrumbs={[{
          name: "Home",
          url: "/"
        }, {
          name: "Products",
          url: "/products"
        }, {
          name: "SIF",
          url: "/sif"
        }]} />
      <Navbar />

      <main>
        {/* 1. SIF Hero */}
        <Hero />

        {/* 2. Complete SIF Fund Directory with Tabular Format */}
        <section id="funds-directory">
          <FundsHero totalFunds={totalFunds.value} />

          <div class="py-12 sm:py-16 bg-[#ffffff]">
            <div class="max-w-[86rem] mx-auto px-2 lg:px-2">
              <FundsTable onTotalCountChange={count => {
                  if (count) setTotalFunds(count);
                }} />
            </div>
          </div>
        </section>

        {/* 3. Compare Top SIF Schemes */}
        <TopFunds selectedFunds={selectedFunds.value} onFundSelect={handleFundSelect} onReset={handleResetSelector} />

        {/* 4. Performance Heatmap */}
        <HeatmapSection />

        {/* 5. Investment Philosophy */}
        <InvestmentPhilosophy />

        {/* 6. SIF vs Traditional Instruments Comparison */}
        <Comparison />

        {/* 7. Trust & Security */}
        <TrustSection />

        {/* 8. Testimonials */}
        {/* <Testimonials /> */}

        {/* 9. Frequently Asked Questions */}
        <FAQ />

        {/* 10. Newsletter */}
        <Newsletter />
      </main>

      <Footer />
    </div>;
    };
  }
});
export default SifHome;
