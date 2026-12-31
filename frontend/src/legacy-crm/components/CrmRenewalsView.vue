<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faUserTie } from "@fortawesome/free-solid-svg-icons";
const STATUS_BADGES = {
	Upcoming: "bg-amber-50 text-amber-700 border-amber-200",
	"In Progress": "bg-blue-50 text-[#032e92] border-blue-200",
	Renewed: "bg-emerald-50 text-emerald-700 border-emerald-200",
	Lapsed: "bg-red-50 text-red-700 border-red-200",
	Cancelled: "bg-gray-100 text-gray-900 border-gray-200",
};
const CrmRenewalsView = defineComponent({
	name: "CrmRenewalsView",
	inheritAttrs: false,
	props: ["renewals", "loading"],
	setup(props) {
		const renewals = computed(() => (props.renewals === undefined ? [] : props.renewals));
		const loading = computed(() => (props.loading === undefined ? false : props.loading));
		const filterStatus = shallowRef("All");
		const setFilterStatus = updater(filterStatus);
		return () => {
			const filtered = renewals.value.filter((r) => {
				if (filterStatus.value === "All") return true;
				return r.status === filterStatus.value;
			});
			const getDaysDiff = (dateStr) => {
				if (!dateStr) return null;
				const now = new Date();
				now.setHours(0, 0, 0, 0);
				const target = new Date(dateStr);
				target.setHours(0, 0, 0, 0);
				const diff = Math.ceil((target - now) / (1000 * 60 * 60 * 24));
				return diff;
			};
			return (
				<div class="bg-white rounded-2xl border border-gray-200/90 shadow-2xs overflow-hidden flex flex-col">
					{/* Top Filter Bar */}
					<div class="p-4 sm:p-5 border-b border-gray-100 flex items-center justify-between gap-4 flex-wrap">
						<div class="flex items-center gap-1.5 overflow-x-auto">
							{["All", "Upcoming", "In Progress", "Renewed", "Lapsed"].map((s) => (
								<button
									key={s}
									onClick={() => setFilterStatus(s)}
									class={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
										filterStatus.value === s
											? "bg-[#032e92] text-white shadow-xs"
											: "bg-gray-100 text-gray-600 hover:bg-gray-200"
									}`}
								>
									{s}
								</button>
							))}
						</div>

						<div class="text-xs font-semibold text-gray-600">
							Showing <span class="font-bold text-gray-900">{filtered.length}</span>{" "}
							Renewals
						</div>
					</div>

					{/* Table */}
					<div class="overflow-x-auto">
						<table class="w-full text-left border-collapse">
							<thead>
								<tr class="bg-[#f8fafc] text-xs font-bold text-gray-600 uppercase border-b border-gray-200/80">
									<th class="py-3 px-4 sm:px-6">Client</th>
									<th class="py-3 px-4">Product / Mandate</th>
									<th class="py-3 px-4">Renewal Date</th>
									<th class="py-3 px-4">Timeline</th>
									<th class="py-3 px-4">Relationship Mgr</th>
									<th class="py-3 px-4 sm:px-6">Status</th>
								</tr>
							</thead>
							<tbody class="divide-y divide-gray-100 text-xs">
								{filtered.length === 0 ? (
									<tr>
										<td
											colSpan="6"
											class="py-12 text-center text-gray-600 font-medium"
										>
											{loading.value
												? "Loading renewals..."
												: "No renewal records found."}
										</td>
									</tr>
								) : (
									filtered.map((item) => {
										const days = getDaysDiff(item.renewal_date);
										return (
											<tr
												key={item.name}
												class="hover:bg-blue-50/40 transition-colors"
											>
												<td class="py-3.5 px-4 sm:px-6">
													<div class="font-bold text-gray-900">
														{item.client_name || item.client}
													</div>
													<div class="text-[10px] text-gray-600 font-mono">
														{item.name}
													</div>
												</td>

												<td class="py-3.5 px-4">
													<span class="font-semibold text-gray-900">
														{item.product_name}
													</span>
												</td>

												<td class="py-3.5 px-4">
													<div class="font-semibold text-gray-900">
														{item.renewal_date
															? new Date(
																	item.renewal_date
															  ).toLocaleDateString("en-IN", {
																	day: "numeric",
																	month: "short",
																	year: "numeric",
															  })
															: "—"}
													</div>
												</td>

												<td class="py-3.5 px-4">
													{days !== null ? (
														days < 0 ? (
															<span class="text-red-700 font-bold bg-red-50 px-2 py-0.5 rounded text-[10px]">
																{Math.abs(days)} days ago
															</span>
														) : days === 0 ? (
															<span class="text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded text-[10px] animate-pulse">
																Due Today
															</span>
														) : (
															<span class="text-blue-700 font-semibold bg-blue-50 px-2 py-0.5 rounded text-[10px]">
																In {days} days
															</span>
														)
													) : (
														"—"
													)}
												</td>

												<td class="py-3.5 px-4 text-gray-600 font-medium">
													<div class="flex items-center gap-1.5">
														<FontAwesomeIcon
															icon={faUserTie}
															class="text-gray-600 text-[10px]"
														/>
														<span>
															{item.relationship_manager ||
																"Administrator"}
														</span>
													</div>
												</td>

												<td class="py-3.5 px-4 sm:px-6">
													<span
														class={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold border ${
															STATUS_BADGES[item.status] ||
															"bg-gray-100 text-gray-900"
														}`}
													>
														{item.status}
													</span>
												</td>
											</tr>
										);
									})
								)}
							</tbody>
						</table>
					</div>
				</div>
			);
		};
	},
});
export default CrmRenewalsView;
</script>
