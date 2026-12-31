<script setup>
import { onDependencies } from "@site/shared/state.js";
import Navbar from "@site/components/Navbar.vue";
import Footer from "@site/components/Footer.vue";
import SEO from "@site/components/seo/SEO.vue";

// Health Insurance Modular Components
import HealthInsuranceHero from "@site/products/health-insurance/components/HealthInsuranceHero.vue";
import WhyHealthInsurance from "@site/products/health-insurance/components/WhyHealthInsurance.vue";

import HealthInsuranceBenefits from "@site/products/health-insurance/components/HealthInsuranceBenefits.vue";

import HealthInsuranceFAQ from "@site/products/health-insurance/components/HealthInsuranceFAQ.vue";
import HealthInsuranceCTA from "@site/products/health-insurance/components/HealthInsuranceCTA.vue";

defineOptions({ name: "HealthInsurance", inheritAttrs: false });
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
			pageKey="healthInsurance"
			:breadcrumbs="[
				{ name: 'Home', url: '/' },
				{ name: 'Products', url: '/products' },
				{ name: 'Health Insurance', url: '/products/health-insurance' },
			]"
		/>
		<Navbar />
		<main>
			<HealthInsuranceHero />
			<WhyHealthInsurance />
			<HealthInsuranceBenefits />
			<HealthInsuranceFAQ />
			<HealthInsuranceCTA />
		</main>
		<Footer />
	</div>
</template>
