<template>
	<div class="space-y-6">
		<!-- Top Toolbar -->
		<div class="crm-card p-4 sm:p-5 flex items-center justify-between gap-4 flex-wrap">
			<div class="flex items-center gap-3 max-w-full overflow-x-auto pb-1 sm:pb-0">
				<TabButtons
					v-model="selectedType"
					:options="typeOptions"
					variant="subtle"
					size="sm"
				/>
			</div>

			<div class="flex items-center gap-3 flex-wrap">
				<div class="min-w-[220px] sm:w-64">
					<TextInput
						v-model="searchTerm"
						type="search"
						size="md"
						variant="outline"
						placeholder="Search policyholder, insurer, policy..."
					>
						<template #prefix>
							<span
								class="lucide-search size-3.5 text-ink-gray-5"
								aria-hidden="true"
							/>
						</template>
					</TextInput>
				</div>
				<Button
					variant="solid"
					theme="blue"
					size="sm"
					icon-left="lucide-plus"
					label="Add Insurance"
					@click="isNewInsuranceOpen = true"
				/>
			</div>
		</div>

		<!-- Insurance Table -->
		<div class="crm-card overflow-hidden">
			<div
				class="px-5 py-3.5 border-b border-outline-gray-1 bg-surface-gray-1 flex items-center justify-between"
			>
				<h3 class="text-xs font-bold uppercase tracking-wider text-ink-gray-7">
					Client Insurance Policies
				</h3>
				<span class="text-xs text-ink-gray-6">
					Showing <strong>{{ filteredPolicies.length }}</strong> policies
				</span>
			</div>

			<div v-if="loading" class="p-12 flex flex-col items-center justify-center">
				<Spinner class="size-6 text-[#032e92] mb-2" />
				<p class="text-xs text-ink-gray-6">Loading insurance policies...</p>
			</div>

			<div
				v-else-if="filteredPolicies.length === 0"
				class="p-12 text-center text-xs text-ink-gray-5"
			>
				No insurance policies found for this filter.
			</div>

			<div v-else class="overflow-x-auto">
				<table class="w-full text-left border-collapse min-w-[740px]">
					<thead>
						<tr
							class="border-b border-outline-gray-1 bg-surface-gray-1/60 text-[11px] font-bold uppercase text-ink-gray-6"
						>
							<th class="px-5 py-3">Policyholder (Client)</th>
							<th class="px-4 py-3">Insurance Type</th>
							<th class="px-4 py-3">Insurer / Provider</th>
							<th class="px-4 py-3">Nominee</th>
							<th class="px-5 py-3 text-right">Status</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-outline-gray-1 text-xs">
						<tr
							v-for="pol in filteredPolicies"
							:key="`${pol.doctype}-${pol.name}`"
							class="hover:bg-surface-blue-1/30 transition-colors cursor-pointer"
							@click="openPolicyDetail(pol)"
						>
							<td class="px-5 py-3.5">
								<button
									type="button"
									class="font-bold text-[#032e92] hover:underline cursor-pointer text-left"
									@click.stop="openPolicyDetail(pol)"
								>
									{{ pol.client_name }}
								</button>
							</td>
							<td class="px-4 py-3.5">
								<Badge
									:label="pol.sub_type || 'Insurance'"
									theme="blue"
									variant="subtle"
									size="sm"
								/>
							</td>
							<td class="px-4 py-3.5 font-semibold text-ink-gray-9">
								{{ pol.provider || "N/A" }}
							</td>
							<td class="px-4 py-3.5">
								<div v-if="pol.nominees?.length" class="space-y-1">
									<div
										v-for="(nom, idx) in pol.nominees"
										:key="idx"
										class="flex items-center gap-1.5 flex-wrap"
									>
										<span class="font-semibold text-ink-gray-9">{{
											nom.display_name
										}}</span>
										<Badge
											:label="nom.relation || 'N/A'"
											theme="gray"
											variant="subtle"
											size="sm"
										/>
									</div>
								</div>
								<span v-else class="text-ink-gray-4 italic">No nominee</span>
							</td>
							<td class="px-5 py-3.5 text-right">
								<Badge
									:label="pol.status || 'Active'"
									:theme="
										pol.status === 'Rejected' ||
										pol.status === 'Cancelled' ||
										pol.status === 'Lapsed'
											? 'red'
											: 'green'
									"
									variant="subtle"
									size="sm"
								/>
							</td>
						</tr>
					</tbody>
				</table>
			</div>
		</div>

		<NewInvestmentDialog
			:open="isNewInsuranceOpen"
			default-doctype="Insurance Policy"
			mode="insurance"
			@update:open="isNewInsuranceOpen = $event"
			@created="loadPolicies"
		/>
	</div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { useRouter } from "vue-router";
import { Badge, Button, Spinner, TabButtons, TextInput, toast } from "frappe-ui";
import { useCrmStore } from "../composables/useCrmStore";
import { crmService } from "../services/crmService";
import NewInvestmentDialog from "../components/modals/NewInvestmentDialog.vue";

const router = useRouter();
const { state } = useCrmStore();

const selectedType = ref("All");
const searchTerm = ref("");
const loading = ref(true);
const policies = ref([]);
const isNewInsuranceOpen = ref(false);

const typeOptions = computed(() => {
	const masterTypes = state.identityMasters?.insurance_types || [];
	const policyTypes = policies.value.map((p) => p.sub_type).filter(Boolean);
	const uniqueTypes = Array.from(new Set([...masterTypes, ...policyTypes]));
	return [
		{ value: "All", label: "All Policies" },
		...uniqueTypes.map((t) => ({ value: t, label: t })),
	];
});

const filteredPolicies = computed(() => {
	const q = (searchTerm.value || state.searchQuery || "").trim().toLowerCase();
	return policies.value.filter((pol) => {
		if (selectedType.value !== "All" && pol.sub_type !== selectedType.value) {
			return false;
		}
		if (!q) return true;
		const hay = `${pol.client_name} ${pol.provider} ${pol.reference_no} ${pol.sub_type} ${(
			pol.nominees || []
		)
			.map((n) => n.display_name)
			.join(" ")}`.toLowerCase();
		return hay.includes(q);
	});
});

async function loadPolicies() {
	loading.value = true;
	try {
		const allInvestments = (await crmService.getInvestments()) || [];
		state.investments = allInvestments;
		policies.value = allInvestments.filter((inv) => inv.category === "Insurance");
	} catch (err) {
		toast.error(err.message || "Failed to load insurance policies");
	} finally {
		loading.value = false;
	}
}

function openPolicyDetail(pol) {
	if (!pol?.doctype || !pol?.name) return;
	router.push(`/investments/${encodeURIComponent(pol.doctype)}/${encodeURIComponent(pol.name)}`);
}

onMounted(loadPolicies);

watch(() => state.relationshipRefreshKey, loadPolicies);
</script>
