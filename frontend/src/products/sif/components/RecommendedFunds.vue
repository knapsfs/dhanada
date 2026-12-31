<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import { motion } from "@site/shared/motion.js";
import { useInView } from "@site/shared/viewport.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";
import RecommendedFundCard from "@site/products/sif/components/RecommendedFundCard.vue";
import { fetchFundsList } from "@site/api/funds.js";
const RecommendedFunds = defineComponent({
	name: "RecommendedFunds",
	inheritAttrs: false,
	props: ["inputs"],
	setup(props) {
		const inputs = computed(() => props.inputs);
		const { ref, inView } = useInView({
			triggerOnce: true,
		});
		const derived1 = computed(() => inputs.value);
		const annualReturn = computed(() => derived1.value.annualReturn);
		const duration = computed(() => derived1.value.duration);
		const funds = shallowRef([]);
		const setFunds = updater(funds);
		const loading = shallowRef(true);
		const setLoading = updater(loading);
		onDependencies(
			() => {
				async function loadFunds() {
					try {
						const data = await fetchFundsList();
						setFunds(data || []);
					} catch (error) {
						console.error("Failed to load funds for recommendations:", error);
					} finally {
						setLoading(false);
					}
				}
				loadFunds();
			},
			() => []
		);
		const displayFunds = computed(() => {
			if (funds.value.length === 0) return [];
			let candidates = [...funds.value];

			// Sort by returns descending
			candidates.sort((a, b) => {
				const retA = a.returns3Y != null ? a.returns3Y : a.returns1Y || -999;
				const retB = b.returns3Y != null ? b.returns3Y : b.returns1Y || -999;
				return retB - retA;
			});

			// Return top 5
			return candidates.slice(0, 5);
		});
		return () => {
			if (loading.value) {
				return (
					<section class="bg-[#f7f9fc] pb-8 py-8 text-center text-gray-600">
						Loading recommendations...
					</section>
				);
			}
			return (
				<section ref={ref} class="bg-[#f7f9fc] pb-8">
					<div class="max-w-7xl mx-auto px-6 lg:px-8">
						<motion.div
							initial={{
								opacity: 0,
								y: 24,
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
								duration: 0.6,
							}}
						>
							{/* Section header */}
							<div class="flex items-center justify-between mb-5">
								<div>
									<p class="text-xs font-bold text-[#032e92] uppercase tracking-widest mb-1">
										Curated For You
									</p>
									<h2 class="text-2xl font-bold text-gray-900">
										Recommended Funds For Your SIP
									</h2>
									<p class="text-sm text-gray-600 font-medium mt-1">
										Based on your target return of{" "}
										<span class="text-[#032e92] font-bold">
											{annualReturn.value}%
										</span>{" "}
										over{" "}
										<span class="text-[#032e92] font-bold">
											{duration.value} years
										</span>
									</p>
								</div>
								<a
									href="/sif"
									class="hidden sm:flex items-center gap-1.5 text-sm font-semibold text-[#032e92] hover:text-[#021d63] transition-colors"
								>
									View All Funds{" "}
									<FontAwesomeIcon icon={faArrowRight} class="text-xs" />
								</a>
							</div>

							{/* Fund List */}
							<div class="space-y-3">
								{displayFunds.value.map((fund, i) => (
									<RecommendedFundCard key={fund.id} fund={fund} index={i} />
								))}
							</div>

							<div class="flex sm:hidden justify-center mt-4">
								<a
									href="/sif"
									class="flex items-center gap-1.5 text-sm font-semibold text-[#032e92]"
								>
									View All Funds{" "}
									<FontAwesomeIcon icon={faArrowRight} class="text-xs" />
								</a>
							</div>
						</motion.div>
					</div>
				</section>
			);
		};
	},
});
export default RecommendedFunds;
</script>
