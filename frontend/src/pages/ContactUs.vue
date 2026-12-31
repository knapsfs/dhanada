<script setup>
import { onDependencies } from "@site/shared/state.js";
import Navbar from "@site/components/Navbar.vue";
import Footer from "@site/components/Footer.vue";
import SEO from "@site/components/seo/SEO.vue";

import ContactHero from "@site/components/contact/ContactHero.vue";
import LuxuryContactSection from "@site/components/contact/LuxuryContactSection.vue";
import OfficeExperience from "@site/components/contact/OfficeExperience.vue";
import CTA from "@site/components/CTA.vue";

defineOptions({ name: "ContactUs", inheritAttrs: false });
onDependencies(
	() => {
		window.scrollTo(0, 0);
	},
	() => []
);
</script>

<template>
	<div class="font-sans text-gray-900 bg-white min-h-screen">
		<SEO
			pageKey="contact"
			:breadcrumbs="[
				{ name: 'Home', url: '/' },
				{ name: 'Contact Us', url: '/contact' },
			]"
		/>
		<Navbar />
		<main>
			<ContactHero />
			<LuxuryContactSection />
			<OfficeExperience />
			<CTA />
		</main>
		<Footer />
	</div>
</template>
