<script lang="jsx">
import { computed, defineComponent } from "vue";
import { formatIndianCurrency } from "@site/calculators/components/FutureValueCalculator/calculatorUtils.js";
const AdvancedTVM = defineComponent({
	name: "AdvancedTVM",
	inheritAttrs: false,
	props: [
		"calcMode",
		"advancedMode",
		"setAdvancedMode",
		"initialInvestment",
		"recurringInvestment",
		"targetFutureValue",
		"results",
		"paymentTiming",
	],
	setup(props) {
		const calcMode = computed(() => props.calcMode);
		const advancedMode = computed(() => props.advancedMode);
		const setAdvancedMode = computed(() => props.setAdvancedMode);
		const initialInvestment = computed(() => props.initialInvestment);
		const recurringInvestment = computed(() => props.recurringInvestment);
		const targetFutureValue = computed(() => props.targetFutureValue);
		const results = computed(() => props.results);
		const paymentTiming = computed(() => props.paymentTiming);
		return () => {
			if (!advancedMode.value) {
				return (
					<div class="flex justify-center mt-8">
						<button
							onClick={() => setAdvancedMode.value(true)}
							class="text-sm font-bold text-[#032e92] hover:underline"
						>
							Show Advanced TVM Variables
						</button>
					</div>
				);
			}
			const pmtValue =
				calcMode.value === "pmt" ? results.value.requiredPmt : recurringInvestment.value;
			const fvValue =
				calcMode.value === "pmt" ? targetFutureValue.value : results.value.futureValue;
			return (
				<div class="mt-8 border-t border-[#e8edf7] pt-8">
					<div class="flex justify-between items-center mb-6">
						<h3 class="font-bold text-gray-900 text-lg">Advanced TVM</h3>
						<button
							onClick={() => setAdvancedMode.value(false)}
							class="text-xs font-semibold text-gray-600 hover:text-gray-900"
						>
							Hide
						</button>
					</div>

					<div class="bg-white rounded-2xl border border-[#e8edf7] shadow-sm overflow-hidden">
						<table class="w-full text-sm text-left">
							<tbody class="divide-y divide-[#e8edf7]">
								<tr class="hover:bg-gray-50 transition-colors">
									<th class="px-6 py-4 font-semibold text-gray-600 bg-gray-50/50 w-1/2">
										Present Value (PV)
									</th>
									<td class="px-6 py-4 font-bold text-gray-900">
										{formatIndianCurrency(initialInvestment.value)}
									</td>
								</tr>
								<tr class="hover:bg-gray-50 transition-colors">
									<th class="px-6 py-4 font-semibold text-gray-600 bg-gray-50/50">
										Payment (PMT)
									</th>
									<td
										class={`px-6 py-4 font-bold ${
											calcMode.value === "pmt"
												? "text-[#032e92]"
												: "text-gray-900"
										}`}
									>
										{formatIndianCurrency(pmtValue)}
									</td>
								</tr>
								<tr class="hover:bg-gray-50 transition-colors">
									<th class="px-6 py-4 font-semibold text-gray-600 bg-gray-50/50">
										Future Value (FV)
									</th>
									<td
										class={`px-6 py-4 font-bold ${
											calcMode.value === "fv"
												? "text-[#032e92]"
												: "text-gray-900"
										}`}
									>
										{formatIndianCurrency(fvValue)}
									</td>
								</tr>
								<tr class="hover:bg-gray-50 transition-colors">
									<th class="px-6 py-4 font-semibold text-gray-600 bg-gray-50/50">
										Periodic Rate (r)
									</th>
									<td class="px-6 py-4 font-bold text-gray-900">
										{(results.value.periodicRate * 100).toFixed(4)}%
									</td>
								</tr>
								<tr class="hover:bg-gray-50 transition-colors">
									<th class="px-6 py-4 font-semibold text-gray-600 bg-gray-50/50">
										Periods (n)
									</th>
									<td class="px-6 py-4 font-bold text-gray-900">
										{results.value.periods}
									</td>
								</tr>
								<tr class="hover:bg-gray-50 transition-colors">
									<th class="px-6 py-4 font-semibold text-gray-600 bg-gray-50/50">
										Compounding
									</th>
									<td class="px-6 py-4 font-bold text-gray-900 capitalize">
										{results.value.frequency}
									</td>
								</tr>
								<tr class="hover:bg-gray-50 transition-colors">
									<th class="px-6 py-4 font-semibold text-gray-600 bg-gray-50/50">
										Payment Timing
									</th>
									<td class="px-6 py-4 font-bold text-gray-900 capitalize">
										{paymentTiming.value} of Period
									</td>
								</tr>
							</tbody>
						</table>
					</div>
				</div>
			);
		};
	},
});
export default AdvancedTVM;
</script>
