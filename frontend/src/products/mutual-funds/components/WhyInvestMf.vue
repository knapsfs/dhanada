<script setup>
import {
	faShapes,
	faUserTie,
	faRotateRight,
	faArrowTrendUp,
	faHandHoldingDollar,
	faShieldHalved,
	faCircleCheck,
} from "@fortawesome/free-solid-svg-icons";
import { WHY_INVEST_POINTS } from "@site/data/mutualFundsData.js";

defineOptions({ name: "WhyInvestMf", inheritAttrs: false });
const getIcon = (iconName) => {
	switch (iconName) {
		case "faShapes":
			return faShapes;
		case "faUserTie":
			return faUserTie;
		case "faRotateRight":
			return faRotateRight;
		case "faArrowTrendUp":
			return faArrowTrendUp;
		case "faHandHoldingDollar":
			return faHandHoldingDollar;
		case "faShieldHalved":
			return faShieldHalved;
		default:
			return faCircleCheck;
	}
};
</script>

<template>
	<section class="py-12 sm:py-16 bg-white relative">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
			<div class="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
				<h2
					class="text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold tracking-tight text-slate-900"
				>
					Why Invest in <span class="text-[#032e92]">Mutual Funds</span>?
				</h2>
				<p
					class="text-sm sm:text-base text-gray-600 font-normal max-w-2xl sm:max-w-3xl mx-auto leading-relaxed mt-3.5"
				>
					Mutual funds democratize high-level investing by offering retail investors the
					same institutional-grade research, diversification, and liquidity enjoyed by
					large institutional funds.
				</p>
			</div>
			<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
				<div
					v-for="(item, index) in WHY_INVEST_POINTS"
					:key="index"
					class="p-7 rounded-3xl bg-[#f8fbff] border border-blue-100/80 shadow-xs hover:shadow-lg hover:border-blue-300 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
				>
					<div>
						<div class="flex items-center justify-between mb-5">
							<span
								class="text-xs font-semibold px-3 py-1 rounded-full bg-blue-100/70 text-[#032e92]"
								>{{ item.badge }}</span
							>
						</div>
						<h3 class="text-lg font-bold text-slate-900 mb-3">{{ item.title }}</h3>
						<p class="text-sm text-gray-600 leading-relaxed font-normal">
							{{ item.desc }}
						</p>
					</div>
				</div>
			</div>
			<div
				class="mt-16 bg-gradient-to-r from-[#032e92] to-[#021d63] rounded-3xl p-8 text-white shadow-xl shadow-blue-950/15"
			>
				<div
					class="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center divide-y lg:divide-y-0 lg:divide-x divide-white/10"
				>
					<div class="p-2">
						<div class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white">
							₹65+ Lakh Cr
						</div>
						<div class="text-xs sm:text-sm text-blue-200 mt-1 font-medium">
							Indian MF Industry AUM
						</div>
					</div>
					<div class="p-2">
						<div class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white">
							19+ Crore
						</div>
						<div class="text-xs sm:text-sm text-blue-200 mt-1 font-medium">
							Active Mutual Fund Folios
						</div>
					</div>
					<div class="p-2 pt-6 lg:pt-2">
						<div class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white">
							₹23,000+ Cr
						</div>
						<div class="text-xs sm:text-sm text-blue-200 mt-1 font-medium">
							Monthly SIP Contributions
						</div>
					</div>
					<div class="p-2 pt-6 lg:pt-2">
						<div class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white">
							100%
						</div>
						<div class="text-xs sm:text-sm text-blue-200 mt-1 font-medium">
							SEBI & AMFI Compliance
						</div>
					</div>
				</div>
			</div>
		</div>
	</section>
</template>
