<script lang="jsx">
import { computed, defineComponent } from "vue";
import { useRouter } from "vue-router";
import { motion } from "@site/shared/motion.js";
import { useInView } from "@site/shared/viewport.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faArrowRight,
	faArrowUpRightFromSquare,
	faShieldHalved,
	faArrowTrendUp,
	faPercent,
	faRankingStar,
} from "@fortawesome/free-solid-svg-icons";
import { getRiskLevelConfig } from "@site/utils/risk.js";
import { useLeadModal } from "@site/context/LeadModalContext.js";
const FeaturedFund = defineComponent({
	name: "FeaturedFund",
	inheritAttrs: false,
	props: ["fund"],
	setup(props) {
		const fund = computed(() => props.fund);
		const { ref, inView } = useInView({
			triggerOnce: true,
			threshold: 0.2,
		});
		const navigate = useRouter().push;
		const { openLeadModal } = useLeadModal();
		return () => {
			if (!fund.value) return null;
			const handleFundClick = () => {
				navigate(`/sif/${encodeURIComponent(fund.value.id)}`);
			};
			return (
				<section
					id="featured"
					class="py-12 sm:py-16 bg-[#f7f9fc] relative overflow-hidden"
				>
					<div class="max-w-7xl mx-auto px-6 lg:px-8">
						<motion.div
							elementRef={ref}
							initial={{
								opacity: 0,
								y: 30,
							}}
							animate={
								inView.value
									? {
											opacity: 1,
											y: 0,
									  }
									: {}
							}
							transition={{
								duration: 0.7,
							}}
							class="text-center mb-12"
						>
							<span class="inline-block px-4 py-1.5 rounded-full bg-[#eef4ff] text-[#032e92] text-sm font-semibold mb-4">
								📌 SIF Scheme
							</span>
							<h2 class="text-4xl font-bold text-gray-900 mb-4">
								Featured <span class="gradient-text"> SIF Scheme</span>
							</h2>
							{/* <p className="text-gray-600 font-medium max-w-xl mx-auto">
            We help you understand SIF investments and choose the right opportunities with simple and transparent guidance.
           </p> */}
							<p>
								Explore our featured SIF scheme and learn more about its key
								features, investment approach, and potential benefits.
							</p>
						</motion.div>
						<motion.div
							elementRef={ref}
							initial={{
								opacity: 0,
								y: 40,
							}}
							animate={
								inView.value
									? {
											opacity: 1,
											y: 0,
									  }
									: {}
							}
							transition={{
								duration: 0.8,
							}}
							class="relative overflow-hidden rounded-3xl cursor-pointer"
							onClick={handleFundClick}
						>
							{/* Gradient background */}
							<div class="absolute inset-0 animated-gradient opacity-90 bg-[#032e92]" />
							<div class="absolute inset-0 bg-gradient-to-r from-[#021d63]/80 to-[#c10000]/60" />

							{/* Decorative circles */}
							<div class="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-white/5 blur-2xl" />
							<div class="absolute -left-10 -bottom-10 w-60 h-60 rounded-full bg-white/5 blur-2xl" />

							<div class="relative p-8 lg:p-12">
								<div class="grid lg:grid-cols-2 gap-8 items-center">
									{/* Left Content */}
									<div>
										{/* Badges */}
										<div class="flex flex-wrap gap-3 mb-6">
											<span class="bg-green-500/20 border border-green-400/30 px-3 py-1.5 rounded-full text-xs font-semibold text-green-300">
												✓ AMFI Registered
											</span>
										</div>

										<h2 class="text-3xl lg:text-4xl font-bold text-white mb-2">
											{fund.value.name}
										</h2>
										<p class="text-blue-200 font-medium mb-6">
											{fund.value.category} •{" "}
											{fund.value.schemeType || "Open Ended Scheme"}
										</p>

										{/* Stats Row */}
										<div class="grid grid-cols-3 gap-4 mb-8">
											<div class="glass rounded-2xl p-4 border border-white/20 text-center">
												<FontAwesomeIcon
													icon={faArrowTrendUp}
													class="text-green-400 text-lg mb-2"
												/>
												<p class="text-white text-xl font-bold">
													{fund.value.returns1Y != null
														? `${fund.value.returns1Y}%`
														: "N/A"}
												</p>
												<p class="text-blue-200 text-xs">1Y Returns</p>
											</div>
											<div class="glass rounded-2xl p-4 border border-white/20 text-center">
												<FontAwesomeIcon
													icon={faPercent}
													class="text-amber-400 text-lg mb-2"
												/>
												<p class="text-white text-xl font-bold">
													{fund.value.returns3Y != null
														? `${fund.value.returns3Y}%`
														: "N/A"}
												</p>
												<p class="text-blue-200 text-xs">3Y Returns</p>
											</div>
											<div class="glass rounded-2xl p-4 border border-white/20 text-center">
												<FontAwesomeIcon
													icon={faRankingStar}
													class="text-purple-400 text-lg mb-2"
												/>
												<p class="text-white text-xl font-bold">
													{fund.value.rating != null
														? `${fund.value.rating}★`
														: "N/A"}
												</p>
												<p class="text-blue-200 text-xs">Rating</p>
											</div>
										</div>

										<div class="flex flex-wrap gap-4">
											<button
												onClick={(e) => {
													e.stopPropagation();
													openLeadModal();
												}}
												class="btn-ripple px-6 py-3.5 rounded-xl text-md font-semibold bg-white text-[#032e92] hover:bg-blue-50 shadow-xl hover:shadow-2xl transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
											>
												<FontAwesomeIcon icon={faArrowRight} />
												Invest Now
											</button>
											<button
												onClick={(e) => {
													e.stopPropagation();
													handleFundClick();
												}}
												class="btn-ripple px-6 py-3.5 rounded-xl text-md font-semibold bg-transparent border-2 border-white/30 text-white hover:bg-white/10 hover:border-white/50 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
											>
												<FontAwesomeIcon icon={faArrowUpRightFromSquare} />
												View Details
											</button>
										</div>
									</div>

									{/* Right Info */}
									<div class="grid grid-cols-2 gap-4">
										{[
											{
												label: "NAV",
												value:
													fund.value.nav != null
														? `₹${fund.value.nav}`
														: "N/A",
												change: fund.value.navDate || "",
												positive: true,
											},
											{
												label: "AUM",
												value:
													fund.value.aum != null
														? fund.value.aum
														: "N/A",
												change: fund.value.category,
												positive: null,
											},
											{
												label: "Min. Investment",
												value:
													fund.value.minInvestment != null
														? `₹${fund.value.minInvestment.toLocaleString(
																"en-IN"
														  )}`
														: "N/A",
												change: "SIP / Lump Sum",
												positive: null,
											},
											{
												label: "Risk Level",
												value:
													getRiskLevelConfig(fund.value.riskLevel)
														.level !== "N/A"
														? `Level ${
																getRiskLevelConfig(
																	fund.value.riskLevel
																).level
														  }`
														: "N/A",
												change: "",
												positive: null,
											},
											{
												label: "Exit Load",
												value: fund.value.exitLoad || "N/A",
												change: "",
												positive: null,
											},
											{
												label: "Expense Ratio",
												value:
													fund.value.expenseRatio != null
														? `${fund.value.expenseRatio}%`
														: "N/A",
												change: "Direct Plan",
												positive: true,
											},
										].map((item) => (
											<div
												key={item.label}
												class="glass rounded-2xl p-4 border border-white/20"
											>
												<div class="flex items-center gap-2 mb-1">
													<FontAwesomeIcon
														icon={faShieldHalved}
														class="text-blue-300 text-xs"
													/>
													<p class="text-blue-200 text-xs font-medium">
														{item.label}
													</p>
												</div>
												<p class="text-white font-bold text-base">
													{item.value}
												</p>
												<p
													class={`text-xs font-medium ${
														item.positive === true
															? "text-green-400"
															: item.positive === false
															? "text-red-400"
															: "text-blue-200"
													}`}
												>
													{item.change}
												</p>
											</div>
										))}
									</div>
								</div>
							</div>
						</motion.div>
					</div>
				</section>
			);
		};
	},
});
export default FeaturedFund;
</script>
