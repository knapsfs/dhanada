<script lang="jsx">
import { computed, defineComponent } from "vue";
import { motion } from "@site/shared/motion.js";
import { useInView } from "@site/shared/viewport.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faChartColumn } from "@fortawesome/free-solid-svg-icons";
const fmt = (n) => {
	if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)} Cr`;
	if (n >= 100000) return `₹${(n / 100000).toFixed(2)} L`;
	return `₹${Math.round(n).toLocaleString("en-IN")}`;
};
const SwpProjectionTable = defineComponent({
	name: "SwpProjectionTable",
	inheritAttrs: false,
	props: ["yearlyData"],
	setup(props) {
		const yearlyData = computed(() => props.yearlyData);
		const { ref, inView } = useInView({
			triggerOnce: true,
		});
		return () => {
			return (
				<section class="bg-[#f7f9fc] pb-6">
					<div class="max-w-7xl mx-auto px-6 lg:px-8">
						<motion.div
							elementRef={ref}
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
							class="bg-white rounded-3xl border border-[#e8edf7] shadow-lg shadow-blue-900/5 overflow-hidden"
						>
							{/* Header */}
							<div class="flex items-center gap-3 px-6 py-5 border-b border-[#e8edf7]">
								<div class="w-10 h-10 rounded-2xl bg-[#eef4ff] flex items-center justify-center">
									<FontAwesomeIcon
										icon={faChartColumn}
										class="text-[#032e92] text-sm"
									/>
								</div>
								<div>
									<h2 class="text-lg font-bold text-gray-900">
										Yearly Withdrawal Breakdown
									</h2>
									<p class="text-xs text-gray-600 font-medium">
										Year-on-year schedule of balance, payouts, and interest
									</p>
								</div>
							</div>

							{/* Scrollable table */}
							<div class="overflow-x-auto max-h-96 overflow-y-auto">
								<table class="w-full text-sm min-w-[620px]">
									<thead class="sticky top-0 z-10">
										<tr class="bg-[#f7f9fc] border-b border-[#e8edf7]">
											{[
												"Year",
												"Opening Balance",
												"Annual Withdrawn",
												"Cumulative Withdrawn",
												"Interest Earned",
												"Closing Balance",
											].map((h) => (
												<th
													key={h}
													class="px-5 py-3.5 text-left text-xs font-bold text-gray-600 uppercase whitespace-nowrap"
												>
													{h}
												</th>
											))}
										</tr>
									</thead>
									<tbody class="divide-y divide-[#e8edf7]">
										{yearlyData.value.map((row, i) => (
											<motion.tr
												key={row.year}
												initial={{
													opacity: 0,
													x: -10,
												}}
												animate={
													inView.value
														? {
																opacity: 1,
																x: 0,
														  }
														: {}
												}
												transition={{
													delay: Math.min(i * 0.04, 0.5),
													duration: 0.4,
												}}
												class="hover:bg-[#f7f9fc] transition-colors group"
											>
												<td class="px-5 py-3.5">
													<span class="w-7 h-7 rounded-lg bg-[#eef4ff] text-[#032e92] text-xs font-bold flex items-center justify-center">
														{row.year}
													</span>
												</td>
												<td class="px-5 py-3.5 font-semibold text-gray-900">
													{fmt(row.openingBalance)}
												</td>
												<td class="px-5 py-3.5 font-bold text-purple-600">
													{fmt(row.totalWithdrawals)}
												</td>
												<td class="px-5 py-3.5 font-semibold text-gray-600">
													{fmt(
														row.cumulativeWithdrawals ??
															row.totalWithdrawals * row.year
													)}
												</td>
												<td class="px-5 py-3.5 font-semibold text-green-600">
													+{fmt(row.interestEarned)}
												</td>
												<td class="px-5 py-3.5 font-bold text-[#032e92]">
													{fmt(row.closingBalance)}
												</td>
											</motion.tr>
										))}
									</tbody>
								</table>
							</div>
						</motion.div>
					</div>
				</section>
			);
		};
	},
});
export default SwpProjectionTable;
</script>
