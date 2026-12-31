<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import { useRouter } from "vue-router";
import { motion } from "@site/shared/motion.js";
import { useInView } from "@site/shared/viewport.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faArrowRight,
	faStar,
	faBookmark,
	faArrowTrendUp,
} from "@fortawesome/free-solid-svg-icons";
import { faBookmark as faBookmarkRegular } from "@fortawesome/free-regular-svg-icons";
import { getRiskLevelConfig } from "@site/utils/risk.js";
import { useLeadModal } from "@site/context/LeadModalContext.js";
const riskColors = {
	Low: "bg-green-100 text-green-700",
	Moderate: "bg-amber-100 text-amber-700",
	High: "bg-red-100 text-red-700",
};
const FundMarketplace = defineComponent({
	name: "FundMarketplace",
	inheritAttrs: false,
	props: ["fundsData"],
	setup(props) {
		const fundsData = computed(() => (props.fundsData === undefined ? [] : props.fundsData));
		const bookmarked = shallowRef([]);
		const setBookmarked = updater(bookmarked);
		const { ref, inView } = useInView({
			triggerOnce: true,
			threshold: 0.1,
		});
		const navigate = useRouter().push;
		const { openLeadModal } = useLeadModal();
		return () => {
			const toggleBookmark = (id) => {
				setBookmarked((prev) =>
					prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id]
				);
			};
			const handleFundClick = (id) => {
				navigate(`/sif/${encodeURIComponent(id)}`);
			};
			const displayFunds = fundsData.value.slice(0, 6);
			return (
				<section id="marketplace" class="py-12 sm:py-16 bg-white relative overflow-hidden">
					<div class="max-w-7xl mx-auto px-6 lg:px-8">
						{/* Header */}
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
							class="flex flex-col md:flex-row items-start md:items-center justify-between mb-12 gap-4"
						>
							<div>
								<h2 class="text-4xl font-bold text-gray-900">
									Explore <span class="gradient-text">Funds</span>
								</h2>
							</div>
							<a
								href="/sif"
								class="flex items-center gap-2 text-[#032e92] font-semibold hover:gap-3 transition-all"
							>
								View All <FontAwesomeIcon icon={faArrowRight} />
							</a>
						</motion.div>

						{/* Fund Cards Grid */}
						<div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
							{displayFunds.map((fund, i) => (
								<motion.div
									key={fund.id}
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
										delay: i * 0.1,
										duration: 0.6,
									}}
									class="bg-white rounded-3xl border border-[#e8edf7] shadow-lg shadow-blue-900/5 hover:shadow-2xl hover:shadow-blue-900/10 hover:-translate-y-2 transition-all duration-300 group overflow-hidden"
								>
									{/* Card Header */}
									<div class="p-6 pb-4">
										<div class="flex items-start justify-between mb-4">
											<div class="flex items-center gap-3">
												<div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#eef4ff] to-[#dbeafe] flex items-center justify-center text-2xl border border-[#e8edf7] flex-shrink-0">
													{fund.name ? fund.name.substring(0, 1) : "F"}
												</div>
												<div>
													<h3
														class="font-bold text-gray-900 text-sm leading-tight group-hover:text-[#032e92] transition-colors line-clamp-2"
														title={fund.name}
													>
														{fund.name}
													</h3>
													<p class="text-xs text-gray-600 font-medium mt-0.5">
														{fund.category}
													</p>
												</div>
											</div>
											<button
												onClick={() => toggleBookmark(fund.id)}
												class="w-9 h-9 rounded-xl flex items-center justify-center border border-[#e8edf7] hover:border-[#032e92] hover:bg-[#eef4ff] transition-all flex-shrink-0"
											>
												<FontAwesomeIcon
													icon={
														bookmarked.value.includes(fund.id)
															? faBookmark
															: faBookmarkRegular
													}
													class={`text-sm ${
														bookmarked.value.includes(fund.id)
															? "text-[#032e92]"
															: "text-gray-600"
													}`}
												/>
											</button>
										</div>

										{/* Returns highlight */}
										<div class="bg-gradient-to-br from-[#eef4ff] to-[#dbeafe] rounded-2xl p-4 mb-4">
											<div class="flex justify-between items-center">
												<div>
													<p class="text-xs text-gray-600 font-medium">
														1Y Returns
													</p>
													<div class="flex items-center gap-1">
														<FontAwesomeIcon
															icon={faArrowTrendUp}
															class="text-green-500 text-sm"
														/>
														<span class="text-2xl font-bold text-green-600">
															{fund.returns1Y != null
																? `${fund.returns1Y}%`
																: "N/A"}
														</span>
													</div>
												</div>
												<div class="text-right">
													<p class="text-xs text-gray-600 font-medium">
														3Y Returns
													</p>
													<span class="text-lg font-bold text-gray-900">
														{fund.returns3Y != null
															? `${fund.returns3Y}%`
															: "N/A"}
													</span>
												</div>
												<div class="text-right">
													<p class="text-xs text-gray-600 font-medium">
														NAV
													</p>
													<span class="text-sm font-bold text-[#032e92]">
														{fund.nav != null ? `₹${fund.nav}` : "N/A"}
													</span>
												</div>
											</div>
										</div>

										{/* Details Row */}
										<div class="flex items-center justify-between text-xs mb-4">
											<div>
												<p class="text-gray-600 font-medium">
													Min. Investment
												</p>
												<p class="font-bold text-gray-900">
													{fund.minInvestment != null
														? `₹${fund.minInvestment.toLocaleString(
																"en-IN"
														  )}`
														: "N/A"}
												</p>
											</div>
											<div>
												<p class="text-gray-600 font-medium">AUM</p>
												<p class="font-bold text-gray-900">
													{fund.aum != null ? fund.aum : "N/A"}
												</p>
											</div>
											<div>
												<span
													class={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
														getRiskLevelConfig(fund.riskLevel).bg
													} ${getRiskLevelConfig(fund.riskLevel).text} ${
														getRiskLevelConfig(fund.riskLevel).border
													}`}
												>
													{getRiskLevelConfig(fund.riskLevel).level !==
													"N/A"
														? `Level ${
																getRiskLevelConfig(fund.riskLevel)
																	.level
														  }`
														: "N/A"}
												</span>
											</div>
										</div>

										{/* Rating */}
										<div class="flex items-center gap-1 mb-5">
											{fund.rating != null ? (
												Array.from({
													length: 5,
												}).map((_, i) => (
													<FontAwesomeIcon
														key={i}
														icon={faStar}
														class={`text-xs ${
															i < fund.rating
																? "text-amber-400"
																: "text-gray-200"
														}`}
													/>
												))
											) : (
												<span class="text-xs text-gray-600 font-medium">
													Unrated
												</span>
											)}
											{fund.rating != null && (
												<span class="text-xs text-gray-600 ml-1 font-medium">
													{fund.rating}.0/5
												</span>
											)}
										</div>
									</div>

									{/* Card Footer */}
									<div class="px-6 pb-6 flex gap-3">
										<button
											onClick={() => openLeadModal()}
											class="flex-1 btn-ripple py-3 px-4 rounded-xl text-sm font-semibold bg-gradient-to-r from-[#032e92] to-[#021d63] text-white hover:shadow-lg hover:shadow-[#032e92]/30 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
										>
											Invest Now{" "}
											<FontAwesomeIcon icon={faArrowRight} class="text-xs" />
										</button>
										<button
											onClick={() => handleFundClick(fund.id)}
											class="px-4 py-3 rounded-xl border border-gray-200 text-gray-900 text-sm font-semibold hover:border-[#032e92] hover:text-[#032e92] hover:bg-blue-50 transition-all duration-200 cursor-pointer"
										>
											Details
										</button>
									</div>
								</motion.div>
							))}
						</div>
					</div>
				</section>
			);
		};
	},
});
export default FundMarketplace;
</script>
