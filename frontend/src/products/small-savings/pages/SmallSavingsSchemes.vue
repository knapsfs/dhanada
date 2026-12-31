<script setup>
import { onDependencies } from "@site/shared/state.js";
import Navbar from "@site/components/Navbar.vue";
import Footer from "@site/components/Footer.vue";
import SEO from "@site/components/seo/SEO.vue";

// Post Office Small Savings Schemes Modular Components
import SmallSavingsHero from "@site/products/small-savings/components/SmallSavingsHero.vue";
import WhatAreSmallSavingsSchemes from "@site/products/small-savings/components/WhatAreSmallSavingsSchemes.vue";
import WhyConsiderSmallSavings from "@site/products/small-savings/components/WhyConsiderSmallSavings.vue";

import SchemeExplorer from "@site/products/small-savings/components/SchemeExplorer.vue";

import SmallSavingsCalculator from "@site/products/small-savings/components/SmallSavingsCalculator.vue";

import SmallSavingsFAQ from "@site/products/small-savings/components/SmallSavingsFAQ.vue";
import SmallSavingsCTA from "@site/products/small-savings/components/SmallSavingsCTA.vue";

defineOptions({ name: "SmallSavingsSchemes", inheritAttrs: false });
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
			pageKey="postOffice"
			:breadcrumbs="[
				{ name: 'Home', url: '/' },
				{ name: 'Products', url: '/products' },
				{
					name: 'Post Office Small Savings Schemes',
					url: '/products/post-office-small-savings-schemes',
				},
			]"
		/>
		<Navbar />
		<main>
			<SmallSavingsHero />
			<WhatAreSmallSavingsSchemes />
			<WhyConsiderSmallSavings />
			<SchemeExplorer />
			<SmallSavingsCalculator />
			<SmallSavingsFAQ />
			<SmallSavingsCTA />
		</main>
		<Footer />
	</div>
</template>
