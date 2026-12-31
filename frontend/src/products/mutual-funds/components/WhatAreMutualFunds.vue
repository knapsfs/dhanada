<script setup>
defineOptions({ name: "WhatAreMutualFunds", inheritAttrs: false });
const comparisonRows = [
	{
		feature: "Scheme Selection",
		direct: "Self-selected",
		regular: "Personalised guidance based on goals, risk profile and investment horizon",
	},
	{
		feature: "Ongoing Support",
		direct: "Self-managed",
		regular:
			"Regular portfolio reviews and rebalancing based on market conditions and investor goals",
	},
	{
		feature: "Investment Discipline",
		direct: "More prone to emotional decisions",
		regular:
			"Support to stay focused on the long-term plan and avoid emotional decisions during market volatility",
	},
	{
		feature: "End-to-End Service",
		direct: "Self-serviced",
		regular:
			"Support with investments, transactions, documentation, KYC and other requirements",
	},
];
</script>

<template>
	<section class="py-12 sm:py-16 bg-white relative">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
			<div class="mx-auto">
				<div class="text-center max-w-2xl mx-auto mb-8">
					<h3
						class="text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold tracking-tight text-slate-900"
					>
						Direct Plan Vs. <span class="text-[#032e92]">Regular Plan</span>
					</h3>
				</div>
				<div
					class="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs"
				>
					<table class="w-full border-collapse">
						<thead>
							<tr class="border-b border-slate-200 bg-slate-50/80">
								<th
									class="py-3.5 sm:py-4 px-4 sm:px-6 text-xs font-bold text-gray-600 uppercase w-[22%] sm:w-[20%] border-r border-slate-200"
								>
									Features
								</th>
								<th
									class="py-3.5 sm:py-4 px-4 sm:px-6 text-xs sm:text-sm font-bold text-gray-900 w-[38%] sm:w-[40%] border-r border-slate-200"
								>
									Direct Plan
								</th>
								<th
									class="py-3.5 sm:py-4 px-4 sm:px-6 text-xs sm:text-sm font-bold text-[#032e92] bg-gradient-to-r from-blue-50/90 to-blue-100/70 w-[40%] sm:w-[40%] border-l-2 border-blue-400"
								>
									<div class="flex items-center justify-between gap-2">
										<span class="font-bold text-sm sm:text-base text-[#032e92]"
											>Regular Plan</span
										>
									</div>
								</th>
							</tr>
						</thead>
						<tbody class="divide-y divide-slate-100 text-xs sm:text-sm">
							<tr
								v-for="(row, idx) in comparisonRows"
								:key="row.feature"
								:class="`transition-colors hover:bg-slate-50/50 ${
									idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/20'
								}`"
							>
								<td
									class="py-3.5 sm:py-4 px-4 sm:px-6 font-semibold text-gray-900 align-top border-r border-slate-200"
								>
									{{ row.feature }}
								</td>
								<td
									class="py-3.5 sm:py-4 px-4 sm:px-6 font-medium text-gray-600 align-top leading-relaxed border-r border-slate-200"
								>
									{{ row.direct }}
								</td>
								<td
									class="py-3.5 sm:py-4 px-4 sm:px-6 text-slate-900 font-medium bg-blue-50/70 hover:bg-blue-100/60 border-l-2 border-blue-400 align-top leading-relaxed transition-colors"
								>
									<div class="flex items-start gap-2.5">
										<span class="leading-relaxed">{{ row.regular }}</span>
									</div>
								</td>
							</tr>
						</tbody>
					</table>
				</div>
			</div>
		</div>
	</section>
</template>
