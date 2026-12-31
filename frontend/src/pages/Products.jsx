import { defineComponent } from "vue";
import { onDependencies } from "@site/shared/state.js";
import Navbar from "@site/components/Navbar.jsx";
import Footer from "@site/components/Footer.jsx";
import SEO from "@site/components/seo/SEO.jsx";

// Products Components
import ServicesHero from "@site/components/services/ServicesHero.jsx";
import ServicesGrid from "@site/components/services/ServicesGrid.jsx";
import CTA from "@site/components/CTA.jsx";
const Products = defineComponent({
  name: "Products",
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
        Managed centrally in src/components/seo/seoConfig.js (under PAGE_SEO.products).
        To change title, description, or keywords, simply edit seoConfig.js!
        =======================================================================
       */}
      <SEO pageKey="products" breadcrumbs={[{
          name: "Home",
          url: "/"
        }, {
          name: "Products",
          url: "/products"
        }]} />
      <Navbar />

      <main>
        <ServicesHero />
        <ServicesGrid />
        <CTA />
      </main>

      <Footer />
    </div>;
    };
  }
});
export default Products;
