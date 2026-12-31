<script setup>
import Link from "@site/shared/Link.js";
import { motion } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faChevronRight,
	faBuildingColumns,
	faShieldHalved,
	faHandHoldingDollar,
	faLandmark,
} from "@fortawesome/free-solid-svg-icons";
import { useLeadModal } from "@site/context/LeadModalContext.js";

defineOptions({ name: "FixedDepositHero", inheritAttrs: false });
const { openLeadModal } = useLeadModal();
const scrollToCalculator = () => {
	const el = document.getElementById("fd-calculator");
	if (el) {
		el.scrollIntoView({
			behavior: "smooth",
		});
	}
};
const scrollToProducts = () => {
	const el = document.getElementById("fixed-income-products");
	if (el) {
		el.scrollIntoView({
			behavior: "smooth",
		});
	}
};
const scrollToComparison = () => {
	const el = document.getElementById("fd-comparison");
	if (el) {
		el.scrollIntoView({
			behavior: "smooth",
		});
	}
};
</script>

<template>
	<section
		class="relative pt-32 pb-12 lg:pt-36 lg:pb-16 overflow-hidden bg-gradient-to-b from-[#f0f4fc] via-[#f7f9fc] to-[#f7f9fc]"
	>
		<div
			class="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-blue-100/60 blur-3xl pointer-events-none"
		/>
		<div
			class="absolute top-1/2 left-0 -ml-24 w-80 h-80 rounded-full bg-indigo-100/50 blur-3xl pointer-events-none"
		/>
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
			<div class="flex items-center pb-4 sm:pb-5 gap-3 text-sm font-medium text-gray-600">
				<Link to="/" class="hover:text-[#032e92] transition-colors">Home</Link>
				<FontAwesomeIcon :icon="faChevronRight" class="text-[10px] text-gray-600" />
				<Link to="/products" class="hover:text-[#032e92] transition-colors">Products</Link>
				<FontAwesomeIcon :icon="faChevronRight" class="text-[10px] text-gray-600" />
				<span class="text-[#032e92]">Fixed Income Products</span>
			</div>
			<div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
				<motion.div
					:initial="{ opacity: 0, y: 20 }"
					:animate="{ opacity: 1, y: 0 }"
					:transition="{ duration: 0.6 }"
					class="lg:col-span-7 space-y-6"
				>
					<h1
						class="text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold tracking-tight text-slate-900 leading-[1.2] mb-4"
					>
						Fixed Income Products:{{ " "
						}}<span class="text-[#032e92]">Capital Safety & Assured Cashflow</span>
					</h1>
					<p
						class="text-sm sm:text-base text-gray-600 font-normal leading-relaxed max-w-2xl mb-6 mt-3.5"
					>
						Preserve your wealth and generate predictable income with structured debt
						instruments. Choose from scheduled Bank Fixed Deposits, AAA-rated Corporate
						FDs, and 100% sovereign-guaranteed Government of India (GoI) Bonds.
					</p>
					<div
						class="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-4"
					>
						<button
							@click="
								() =>
									openLeadModal({
										title: 'Explore Fixed Income Options',
										defaultService: 'Fixed Income Products',
									})
							"
							class="btn-ripple px-6 py-3 rounded-xl text-md font-semibold bg-gradient-to-r from-[#032e92] to-[#021d63] text-white hover:shadow-lg hover:shadow-[#032e92]/30 transition-all duration-300 flex items-center justify-center gap-2 group cursor-pointer"
						>
							<span>Invest in Fixed Income</span>
						</button>
					</div>
				</motion.div>
				<motion.div
					:initial="{ opacity: 0, scale: 0.95 }"
					:animate="{ opacity: 1, scale: 1 }"
					:transition="{ duration: 0.6, delay: 0.2 }"
					class="lg:col-span-5 relative"
				>
					<div
						class="bg-white/95 backdrop-blur-md rounded-3xl p-6 sm:p-8 border border-gray-200/90 shadow-2xl relative overflow-hidden"
					>
						<div
							class="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#032e92] via-[#0066cc] to-[#021d63]"
						/>
						<div class="grid grid-cols-2 gap-3.5 my-6">
							<div class="p-3.5 rounded-2xl bg-blue-50/50 border border-blue-100/60">
								<div class="flex items-center gap-2 text-[#032e92] mb-1">
									<FontAwesomeIcon :icon="faBuildingColumns" class="text-xs" />
									<span class="text-xs font-semibold uppercase text-gray-600"
										>Bank & Corp FDs</span
									>
								</div>
								<div class="text-lg font-extrabold text-[#0a192f]">
									Up to 8.60%
								</div>
								<p class="text-xs text-gray-600 leading-tight">
									High liquidity & senior perks
								</p>
							</div>
							<div
								class="p-3.5 rounded-2xl bg-emerald-50/50 border border-emerald-100/60"
							>
								<div class="flex items-center gap-2 text-emerald-700 mb-1">
									<FontAwesomeIcon :icon="faLandmark" class="text-xs" />
									<span class="text-xs font-semibold uppercase text-gray-600"
										>GoI FRSB Bonds</span
									>
								</div>
								<div class="text-lg font-extrabold text-[#0a192f]">8.05% p.a.</div>
								<p class="text-xs text-gray-600 leading-tight">
									100% Sovereign backing
								</p>
							</div>
							<div
								class="p-3.5 rounded-2xl bg-indigo-50/50 border border-indigo-100/60"
							>
								<div class="flex items-center gap-2 text-indigo-700 mb-1">
									<FontAwesomeIcon :icon="faShieldHalved" class="text-xs" />
									<span class="text-xs font-semibold uppercase text-gray-600"
										>Safety Net</span
									>
								</div>
								<div class="text-lg font-extrabold text-[#0a192f]">
									Sovereign / DICGC
								</div>
								<p class="text-xs text-gray-600 leading-tight">
									Zero default credit rating
								</p>
							</div>
							<div
								class="p-3.5 rounded-2xl bg-amber-50/50 border border-amber-100/60"
							>
								<div class="flex items-center gap-2 text-amber-700 mb-1">
									<FontAwesomeIcon :icon="faHandHoldingDollar" class="text-xs" />
									<span class="text-xs font-semibold uppercase text-gray-600"
										>Payout Modes</span
									>
								</div>
								<div class="text-lg font-extrabold text-[#0a192f]">Flexible</div>
								<p class="text-xs text-gray-600 leading-tight">
									Monthly, Semi-Annual, Cumulative
								</p>
							</div>
						</div>
						<div
							class="p-4 rounded-2xl bg-gradient-to-br from-[#0a192f] to-[#021d63] text-white shadow-md space-y-2"
						>
							<p class="text-xs text-blue-100 leading-relaxed">
								Combine the flexibility of Fixed Deposits for near-term cash needs
								with the sovereign strength of Government of India (GoI) Bonds for
								long-term safe income generation.
							</p>
						</div>
					</div>
				</motion.div>
			</div>
		</div>
	</section>
</template>
