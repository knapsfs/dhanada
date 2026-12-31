<script setup>
import { shallowRef } from "vue";
import { updater } from "@site/shared/state.js";

// Layout
import Navbar from "@site/components/Navbar.vue";
import Footer from "@site/components/Footer.vue";
import SEO from "@site/components/seo/SEO.vue";

// API

// SIF Landing Components
import Hero from "@site/products/sif/components/Hero.vue";
import TopFunds from "@site/products/sif/components/TopFunds.vue";
import HeatmapSection from "@site/products/sif/components/HeatmapSection.vue";
import InvestmentPhilosophy from "@site/products/sif/components/InvestmentPhilosophy.vue";
import Comparison from "@site/products/sif/components/Comparison.vue";
import TrustSection from "@site/products/sif/components/TrustSection.vue";
// import Testimonials from '../../components/sif/Testimonials'
import FAQ from "@site/products/sif/components/FAQ.vue";
import Newsletter from "@site/products/sif/components/Newsletter.vue";

// SIF Fund Directory Components
import FundsHero from "@site/products/sif/components/FundsHero.vue";
import FundsTable from "@site/products/sif/components/FundsTable.vue";

defineOptions({ name: "SifHome", inheritAttrs: false });
const totalFunds = shallowRef(null);
const setTotalFunds = updater(totalFunds);
const selectedFunds = shallowRef([null, null, null]);
const setSelectedFunds = updater(selectedFunds);
const handleFundSelect = (index, fundItem) => {
	setSelectedFunds((prev) => {
		const updated = [...prev];
		// fundItem can be full fund object or {id, name, ...}
		updated[index] =
			typeof fundItem === "object"
				? fundItem
				: fundItem
				? {
						id: fundItem,
				  }
				: null;
		return updated;
	});
};
const handleResetSelector = () => {
	setSelectedFunds([null, null, null]);
};
</script>

<template>
	<div class="min-h-screen bg-[#f7f9fc] font-sans text-gray-900">
		<SEO
			pageKey="sif"
			:breadcrumbs="[
				{ name: 'Home', url: '/' },
				{ name: 'Products', url: '/products' },
				{ name: 'SIF', url: '/sif' },
			]"
		/>
		<Navbar />
		<main>
			<Hero />
			<section id="funds-directory">
				<FundsHero :totalFunds="totalFunds" />
				<div class="py-12 sm:py-16 bg-[#ffffff]">
					<div class="max-w-[86rem] mx-auto px-2 lg:px-2">
						<FundsTable
							:onTotalCountChange="
								(count) => {
									if (count) setTotalFunds(count);
								}
							"
						/>
					</div>
				</div>
			</section>
			<TopFunds
				:selectedFunds="selectedFunds"
				:onFundSelect="handleFundSelect"
				:onReset="handleResetSelector"
			/>
			<HeatmapSection />
			<InvestmentPhilosophy />
			<Comparison />
			<TrustSection />
			<FAQ />
			<Newsletter />
		</main>
		<Footer />
	</div>
</template>
