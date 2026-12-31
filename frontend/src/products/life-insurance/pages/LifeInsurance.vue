<script setup>
import { onDependencies } from "@site/shared/state.js";
import Navbar from "@site/components/Navbar.vue";
import Footer from "@site/components/Footer.vue";
import SEO from "@site/components/seo/SEO.vue";

// Life Insurance Modular Components
import LifeInsuranceHero from "@site/products/life-insurance/components/LifeInsuranceHero.vue";
import WhyLifeInsurance from "@site/products/life-insurance/components/WhyLifeInsurance.vue";
import LifeInsuranceTypes from "@site/products/life-insurance/components/LifeInsuranceTypes.vue";
import LifeInsuranceCalculator from "@site/products/life-insurance/components/LifeInsuranceCalculator.vue";

import LifeInsuranceFAQ from "@site/products/life-insurance/components/LifeInsuranceFAQ.vue";
import LifeInsuranceCTA from "@site/products/life-insurance/components/LifeInsuranceCTA.vue";

defineOptions({ name: "LifeInsurance", inheritAttrs: false });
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
			pageKey="lifeInsurance"
			:breadcrumbs="[
				{ name: 'Home', url: '/' },
				{ name: 'Products', url: '/products' },
				{ name: 'Life Insurance', url: '/products/life-insurance' },
			]"
		/>
		<Navbar />
		<main>
			<LifeInsuranceHero />
			<WhyLifeInsurance />
			<LifeInsuranceTypes />
			<LifeInsuranceCalculator />
			<LifeInsuranceFAQ />
			<LifeInsuranceCTA />
		</main>
		<Footer />
	</div>
</template>
