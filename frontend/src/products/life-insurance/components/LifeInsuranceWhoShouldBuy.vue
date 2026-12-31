<script lang="jsx">
import { shallowRef, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import { motion, AnimatePresence } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faUserGraduate,
	faPeopleRoof,
	faBriefcase,
	faHandHoldingHeart,
	faCheckCircle,
	faArrowRight,
} from "@fortawesome/free-solid-svg-icons";
import { useLeadModal } from "@site/context/LeadModalContext.js";
const PROFILES = [
	{
		id: "young",
		tab: "Young Professionals",
		age: "Age 21 - 29",
		icon: faUserGraduate,
		tagline: "Lock-in rock bottom rates for life while supporting dependent parents.",
		needs: [
			"Lock in lowest premium rates for the next 35–40 years",
			"Support dependent parents and repay educational loans",
			"Cultivate financial discipline and save tax under Section 80C",
			"A 25-year-old pays ~60% lower premium than someone at 38",
		],
		recommendation: "Term Insurance Cover: 20x Annual Income | Policy tenure up to Age 65-75",
	},
	{
		id: "married",
		tab: "Married with Kids",
		age: "Age 30 - 45",
		icon: faPeopleRoof,
		tagline:
			"Peak financial responsibilities: home loans, child education, and household lifestyle.",
		needs: [
			"Shield major home loan liabilities from falling on your spouse",
			"Ring-fence your children's school and overseas higher education dreams",
			"Include critical illness and disability living riders to protect against medical shocks",
			"Choose staggered monthly payout options to replace monthly household salaries",
		],
		recommendation:
			"Comprehensive Term Plan + Critical Illness Rider | Cover: 15-20x Income + Debts",
	},
	{
		id: "business",
		tab: "Business Owners & Founders",
		age: "Entrepreneurs",
		icon: faBriefcase,
		tagline: "Protect enterprise liabilities, business partners, and personal guarantees.",
		needs: [
			"Shield personal family assets from company credit and personal loan guarantees",
			"Keyman Insurance to protect company valuation and business operations",
			"Partnership buy-sell agreement funding upon unfortunate events",
			"Tax efficiency under corporate financial structures",
		],
		recommendation:
			"High Sum Assured Keyman Cover + MWP Act (Married Women's Property Act) Endorsement",
	},
	{
		id: "pre-retirees",
		tab: "Pre-Retirees & HNWIs",
		age: "Age 46 - 60+",
		icon: faHandHoldingHeart,
		tagline: "Generational wealth preservation, estate planning, and tax-free inheritance.",
		needs: [
			"Transfer wealth to children and grandchildren 100% tax-free under Section 10(10D)",
			"Provide lifelong financial security for dependent spouses or special-needs family members",
			"Clear any residual debts without liquidating retirement corpus or equity assets",
			"Whole-life legacy protection running until age 99 or 100",
		],
		recommendation: "Whole Life Insurance or Guaranteed Pension Annuity Structure",
	},
];
const LifeInsuranceWhoShouldBuy = defineComponent({
	name: "LifeInsuranceWhoShouldBuy",
	inheritAttrs: false,
	setup() {
		const activeTab = shallowRef(0);
		const setActiveTab = updater(activeTab);
		const { openLeadModal } = useLeadModal();
		return () => {
			const current = PROFILES[activeTab.value];
			return (
				<section class="py-12 sm:py-16 bg-[#f7f9fc] relative overflow-hidden">
					<div class="max-w-7xl mx-auto px-6 lg:px-8">
						{/* Section Header */}
						<div class="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
							<h2 class="text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold tracking-tight text-slate-900">
								Who Needs Life Insurance{" "}
								<span class="text-[#032e92]">The Most?</span>
							</h2>
							<p class="text-sm sm:text-base text-gray-600 font-normal max-w-2xl sm:max-w-3xl mx-auto leading-relaxed mt-3.5">
								Financial responsibilities shift across different stages of life.
								See how life cover adapts to protect your specific situation.
							</p>
						</div>

						{/* Life Stage Tabs */}
						<div class="flex items-center justify-center gap-2 sm:gap-3 overflow-x-auto pb-4 mb-10 scrollbar-none">
							{PROFILES.map((p, idx) => {
								const isSelected = activeTab.value === idx;
								return (
									<button
										key={p.id}
										type="button"
										onClick={() => setActiveTab(idx)}
										class={`px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer flex items-center gap-2.5 whitespace-nowrap ${
											isSelected
												? "bg-[#032e92] text-white shadow-lg shadow-blue-900/20 scale-[1.02]"
												: "bg-white text-gray-600 hover:text-gray-900 border border-[#e8edf7] hover:border-gray-300"
										}`}
									>
										<FontAwesomeIcon
											icon={p.icon}
											class={isSelected ? "text-blue-200" : "text-gray-600"}
										/>
										<span>{p.tab}</span>
									</button>
								);
							})}
						</div>

						{/* Selected Stage Detail Card */}
						<AnimatePresence mode="wait">
							<motion.div
								key={current.id}
								initial={{
									opacity: 0,
									y: 15,
								}}
								animate={{
									opacity: 1,
									y: 0,
								}}
								exit={{
									opacity: 0,
									y: -15,
								}}
								transition={{
									duration: 0.3,
								}}
								class="bg-white rounded-3xl p-7 sm:p-10 border border-[#e8edf7] shadow-xl shadow-blue-900/5 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
							>
								{/* Left Content (7 Cols) */}
								<div class="lg:col-span-7">
									<div class="flex items-center gap-3 mb-3">
										<span class="text-xs font-extrabold text-[#032e92] bg-blue-50 px-3 py-1 rounded-full border border-blue-200/60">
											{current.age}
										</span>
										<span class="text-xs text-gray-600 font-semibold">
											• Tailored Recommendation
										</span>
									</div>

									<h3 class="text-2xl sm:text-3xl font-extrabold text-[#0a192f] mb-3 leading-tight">
										{current.tab}
									</h3>

									<p class="text-gray-600 text-sm sm:text-base leading-relaxed font-medium mb-7">
										{current.tagline}
									</p>

									{/* Needs Checklist */}
									<div class="space-y-3.5 mb-8">
										{current.needs.map((item, nIdx) => (
											<div
												key={nIdx}
												class="flex items-start gap-3 text-xs sm:text-sm text-gray-900 font-medium"
											>
												<FontAwesomeIcon
													icon={faCheckCircle}
													class="text-emerald-600 mt-0.5 text-base flex-shrink-0"
												/>
												<span>{item}</span>
											</div>
										))}
									</div>
								</div>

								{/* Right Recommendation Highlight (5 Cols) */}
								<div class="lg:col-span-5 bg-gradient-to-br from-[#0a192f] to-[#021d63] text-white rounded-2xl p-7 sm:p-8 flex flex-col justify-between shadow-lg">
									<div>
										<span class="text-[10px] font-extrabold text-blue-200 uppercase tracking-widest block mb-2">
											Recommended Structure
										</span>
										<h4 class="text-lg font-bold text-white mb-4 leading-snug">
											Ideal Policy Formulation
										</h4>
										<div class="p-4 rounded-xl bg-white/10 border border-white/15 text-xs text-blue-100 font-medium leading-relaxed mb-6">
											{current.recommendation}
										</div>
									</div>

									<button
										type="button"
										onClick={openLeadModal}
										class="btn-ripple w-full py-3.5 px-6 rounded-xl text-md font-semibold bg-white text-[#032e92] hover:bg-blue-50 shadow-md transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer group"
									>
										<span>Get Advice for {current.tab.split(" ")[0]}</span>
										<FontAwesomeIcon
											icon={faArrowRight}
											class="text-xs group-hover:translate-x-1 transition-transform"
										/>
									</button>
								</div>
							</motion.div>
						</AnimatePresence>
					</div>
				</section>
			);
		};
	},
});
export default LifeInsuranceWhoShouldBuy;
</script>
