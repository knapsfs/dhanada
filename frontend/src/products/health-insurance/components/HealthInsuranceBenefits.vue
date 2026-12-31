<script setup>
import {
	faHospital,
	faCalendarCheck,
	faBed,
	faClockRotateLeft,
	faRotate,
	faNotesMedical,
	faGift,
	faPiggyBank,
} from "@fortawesome/free-solid-svg-icons";
import { useLeadModal } from "@site/context/LeadModalContext.js";
const benefits = [
	{
		icon: faHospital,
		title: "Cashless Network at 14,000+ Hospitals",
		description:
			"Walk in with your digital health card and get treated without paying cash upfront. Insurer settles directly with the hospital desk.",
		badge: "100% Cashless",
	},
	{
		icon: faCalendarCheck,
		title: "Pre & Post Hospitalization Coverage",
		description:
			"Doctor consultations, diagnostic lab tests, MRI/CT scans and medicines are covered for up to 60 days before admission and 180 days after discharge.",
		badge: "60 & 180 Days",
	},
	{
		icon: faBed,
		title: "Zero Room Rent Capping & Sub-Limits",
		description:
			"Opt for single private AC rooms or suites without fear of proportionate deduction penalties on doctors fees, OT charges, and nursing costs.",
		badge: "No Room Deduction",
	},
	{
		icon: faClockRotateLeft,
		title: "500+ Modern Day Care Procedures",
		description:
			"Advanced medical technologies allow treatments like dialysis, cataract, radiotherapy, and chemotherapy to conclude in under 24 hours — fully covered.",
		badge: "Daycare Covered",
	},
	{
		icon: faRotate,
		title: "Unlimited Automatic Sum Insured Restoration",
		description:
			"If your sum insured is exhausted during the year, it instantly recharges by 100% for unrelated future illnesses for you or family members.",
		badge: "100% Refill",
	},
	{
		icon: faGift,
		title: "Cumulative No Claim Bonus (NCB)",
		description:
			"For every claim-free year, your sum insured increases by 10% to 50% without any increase in your premium, growing up to 100%–200% bonus cover.",
		badge: "Up to 200% Bonus",
	},
	{
		icon: faNotesMedical,
		title: "Annual Complimentary Health Check-Ups",
		description:
			"Avail comprehensive annual preventive medical check-ups (blood tests, lipid profile, ECG) for all insured adult members without affecting NCB.",
		badge: "Free Annual Check-up",
	},
	{
		icon: faPiggyBank,
		title: "Tax Deductions up to ₹1,00,000 u/s 80D",
		description:
			"Save up to ₹25,000 for self/family and an additional ₹50,000 for senior citizen parents under Section 80D of the Income Tax Act.",
		badge: "Save up to ₹31,200 Tax",
	},
];

defineOptions({ name: "HealthInsuranceBenefits", inheritAttrs: false });
const { openLeadModal } = useLeadModal();
</script>

<template>
	<section class="py-12 sm:py-16 bg-white relative overflow-hidden">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
			<div class="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
				<h2
					class="text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold tracking-tight text-slate-900"
				>
					Key Benefits of a Modern{{ " "
					}}<span class="text-[#032e92]">Health Insurance Policy</span>
				</h2>
			</div>
			<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
				<div
					v-for="(benefit, idx) in benefits"
					:key="idx"
					class="bg-[#f7f9fc] rounded-2xl sm:rounded-3xl p-6 sm:p-7 border border-gray-200/80 shadow-xs hover:shadow-xl hover:bg-white hover:border-blue-200 transition-all duration-300 flex flex-col justify-between group"
				>
					<div>
						<h3
							class="text-base sm:text-lg font-bold text-[#0a192f] mb-2 group-hover:text-[#032e92] transition-colors leading-snug"
						>
							{{ benefit.title }}
						</h3>
						<p class="text-xs sm:text-md text-gray-600 leading-relaxed">
							{{ benefit.description }}
						</p>
					</div>
				</div>
			</div>
		</div>
	</section>
</template>
