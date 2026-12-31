<script setup>
import { onDependencies } from "@site/shared/state.js";
import Navbar from "@site/components/Navbar.vue";
import Footer from "@site/components/Footer.vue";
import SEO from "@site/components/seo/SEO.vue";

// Products Components
import ServicesHero from "@site/components/services/ServicesHero.vue";
import ServicesGrid from "@site/components/services/ServicesGrid.vue";
import CTA from "@site/components/CTA.vue";

defineOptions({ name: "Products", inheritAttrs: false });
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
			pageKey="products"
			:breadcrumbs="[
				{ name: 'Home', url: '/' },
				{ name: 'Products', url: '/products' },
			]"
		/>
		<Navbar />
		<main>
			<ServicesHero />
			<ServicesGrid />
			<CTA />
		</main>
		<Footer />
	</div>
</template>
