<script lang="jsx">
import { computed, defineComponent } from "vue";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faWallet, faCoins } from "@fortawesome/free-solid-svg-icons";
export const INCOME_SLABS = [
	"Below 5 Lakhs",
	"5 - 10 Lakhs",
	"10 - 25 Lakhs",
	"25 - 50 Lakhs",
	"50 Lakhs - 1 Crore",
	"Above 1 Crore",
];
const FinancialDetailsSection = defineComponent({
	name: "FinancialDetailsSection",
	inheritAttrs: false,
	props: ["incomeSlab", "onChange", "error"],
	setup(props) {
		const incomeSlab = computed(() => props.incomeSlab);
		const onChange = computed(() => props.onChange);
		const error = computed(() => props.error);
		return () => {
			return (
				<div class="space-y-4">
					<div class="border-b border-gray-100 pb-3">
						<h3 class="text-sm font-extrabold text-gray-900 flex items-center gap-2">
							<FontAwesomeIcon icon={faWallet} class="text-[#032e92]" />
							<span>
								Annual Income Slab <span class="text-red-500">*</span>
							</span>
						</h3>
						<p class="text-xs text-gray-600 mt-0.5">
							Select the gross annual income range that applies to you (as per Indian
							regulatory KYC guidelines).
						</p>
					</div>

					<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
						{INCOME_SLABS.map((slab) => {
							const isSelected = incomeSlab.value === slab;
							return (
								<button
									key={slab}
									type="button"
									onClick={() => onChange.value(slab)}
									class={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
										isSelected
											? "border-[#032e92] bg-blue-50/60 ring-2 ring-blue-100 shadow-2xs"
											: "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50/60"
									}`}
								>
									<div class="flex items-center gap-2.5">
										<FontAwesomeIcon
											icon={faCoins}
											class={isSelected ? "text-[#032e92]" : "text-gray-600"}
										/>
										<span
											class={`text-xs font-bold ${
												isSelected ? "text-[#032e92]" : "text-gray-900"
											}`}
										>
											{slab}
										</span>
									</div>
									<div
										class={`w-4 h-4 rounded-full border flex items-center justify-center ${
											isSelected
												? "border-[#032e92] bg-[#032e92]"
												: "border-gray-300"
										}`}
									>
										{isSelected && (
											<div class="w-1.5 h-1.5 rounded-full bg-white" />
										)}
									</div>
								</button>
							);
						})}
					</div>
					{error.value && (
						<p class="text-xs text-red-600 font-semibold">{error.value}</p>
					)}
				</div>
			);
		};
	},
});
export default FinancialDetailsSection;
</script>
