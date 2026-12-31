<script setup>
import { SMALL_SAVINGS_SCHEMES } from "@site/data/smallSavingsData.js";
import { useLeadModal } from "@site/context/LeadModalContext.js";

defineOptions({ name: "CompareSmallSavingsSchemes", inheritAttrs: false });
const { openLeadModal } = useLeadModal();
</script>

<template>
	<section class="py-12 sm:py-16 bg-white relative overflow-hidden">
		<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
			<div class="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
				<h2
					class="text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold tracking-tight text-slate-900"
				>
					Compare <span class="text-[#032e92]">Post Office Small Savings Schemes</span>
				</h2>
				<p
					class="text-sm sm:text-base text-gray-600 font-normal max-w-2xl sm:max-w-3xl mx-auto leading-relaxed mt-3.5"
				>
					Review side-by-side tenures, interest rates, contribution minimums, and tax
					exemptions across POTD, KVP, NSC, and PORD.
				</p>
			</div>
			<div
				class="bg-[#f7f9fc] rounded-3xl border border-slate-200/80 shadow-md overflow-hidden mb-10"
			>
				<div class="overflow-x-auto">
					<table class="w-full text-left border-collapse min-w-[900px]">
						<thead>
							<tr class="bg-slate-100/90 border-b border-slate-200">
								<th class="py-4 px-5 text-xs font-bold text-gray-600 uppercase">
									Scheme
								</th>
								<th
									class="py-4 px-5 text-xs font-extrabold text-[#032e92] uppercase"
								>
									Interest Rate
								</th>
								<th class="py-4 px-5 text-xs font-bold text-gray-900 uppercase">
									Tenure
								</th>
								<th class="py-4 px-5 text-xs font-bold text-gray-900 uppercase">
									Min / Max Deposit
								</th>
								<th class="py-4 px-5 text-xs font-bold text-gray-900 uppercase">
									Payout Type
								</th>
								<th class="py-4 px-5 text-xs font-bold text-gray-900 uppercase">
									Tax Relief
								</th>
								<th class="py-4 px-5 text-xs font-bold text-gray-900 uppercase">
									Target Eligibility
								</th>
							</tr>
						</thead>
						<tbody class="divide-y divide-slate-200/70 text-xs sm:text-sm bg-white">
							<tr
								v-for="item in SMALL_SAVINGS_SCHEMES"
								:key="item.id"
								class="hover:bg-blue-50/30 transition-colors"
							>
								<td class="py-4 px-5">
									<strong class="text-slate-900 block">{{ item.name }}</strong>
									<span class="text-xs text-gray-600">{{ item.shortName }}</span>
								</td>
								<td class="py-4 px-5 font-black text-[#032e92]">
									{{ item.interestRate }}% p.a.
								</td>
								<td class="py-4 px-5 text-gray-900">{{ item.tenure }}</td>
								<td class="py-4 px-5 text-gray-900">
									₹{{ item.minDeposit.toLocaleString("en-IN") }} /{{ " "
									}}{{
										item.maxDeposit > 0
											? `₹${item.maxDeposit.toLocaleString("en-IN")}`
											: "No Limit"
									}}
								</td>
								<td class="py-4 px-5 text-gray-900">{{ item.payoutType }}</td>
								<td class="py-4 px-5 font-semibold text-emerald-700">
									{{ item.taxStatus }}
								</td>
								<td class="py-4 px-5 text-gray-600 max-w-xs">
									{{ item.eligibility }}
								</td>
							</tr>
						</tbody>
					</table>
				</div>
			</div>
			<div
				class="p-6 rounded-2xl bg-[#f7f9fc] border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4"
			>
				<p class="text-xs text-gray-600 leading-relaxed">
					* Rates and operational conditions reflect prevailing notifications from the
					Ministry of Finance, Government of India. Updated quarterly based on G-Sec
					market movements.
				</p>
			</div>
		</div>
	</section>
</template>
