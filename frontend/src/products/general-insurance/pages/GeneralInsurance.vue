<script setup>
import { onDependencies } from "@site/shared/state.js";
import Navbar from "@site/components/Navbar.vue";
import Footer from "@site/components/Footer.vue";
import SEO from "@site/components/seo/SEO.vue";

// General Insurance Modular Components
import GeneralInsuranceHero from "@site/products/general-insurance/components/GeneralInsuranceHero.vue";
import WhyGeneralInsurance from "@site/products/general-insurance/components/WhyGeneralInsurance.vue";
import GeneralInsuranceCategories from "@site/products/general-insurance/components/GeneralInsuranceCategories.vue";

import GeneralInsuranceFAQ from "@site/products/general-insurance/components/GeneralInsuranceFAQ.vue";
import GeneralInsuranceCTA from "@site/products/general-insurance/components/GeneralInsuranceCTA.vue";

defineOptions({ name: "GeneralInsurance", inheritAttrs: false });
onDependencies(
	() => {
		window.scrollTo(0, 0);
	},
	() => []
);
</script>

<template>
	<div class="font-sans text-gray-900 bg-[#f7f9fc] min-h-screen">
		<SEO
			pageKey="generalInsurance"
			:breadcrumbs="[
				{ name: 'Home', url: '/' },
				{ name: 'Products', url: '/products' },
				{ name: 'General Insurance', url: '/products/general-insurance' },
			]"
		/>
		<Navbar />
		<main>
			<GeneralInsuranceHero />
			<WhyGeneralInsurance />
			<GeneralInsuranceCategories />
			<GeneralInsuranceFAQ />
			<GeneralInsuranceCTA />
		</main>
		<Footer />
	</div>
</template>
