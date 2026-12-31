<script setup>
import { onDependencies } from "@site/shared/state.js";
import Navbar from "@site/components/Navbar.vue";
import Footer from "@site/components/Footer.vue";
import SEO from "@site/components/seo/SEO.vue";

// Mutual Funds Modular Components
import MfHero from "@site/products/mutual-funds/components/MfHero.vue";
import WhatAreMutualFunds from "@site/products/mutual-funds/components/WhatAreMutualFunds.vue";
import MfTypes from "@site/products/mutual-funds/components/MfTypes.vue";

import MfFAQ from "@site/products/mutual-funds/components/MfFAQ.vue";
import MfCTA from "@site/products/mutual-funds/components/MfCTA.vue";

defineOptions({ name: "MutualFunds", inheritAttrs: false });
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
			pageKey="mutualFunds"
			:breadcrumbs="[
				{ name: 'Home', url: '/' },
				{ name: 'Products', url: '/products' },
				{ name: 'Mutual Funds', url: '/mutual-funds' },
			]"
		/>
		<Navbar />
		<main>
			<MfHero />
			<WhatAreMutualFunds />
			<MfTypes />
			<MfFAQ />
			<MfCTA />
		</main>
		<Footer />
	</div>
</template>
