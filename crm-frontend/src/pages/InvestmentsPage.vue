<template>
	<div class="space-y-6">
		<!-- Top Toolbar -->
		<div class="crm-card p-4 sm:p-5 flex items-center justify-between gap-4 flex-wrap">
			<div class="flex items-center gap-3 flex-wrap">
				<TabButtons
					v-model="selectedCategory"
					:options="CATEGORY_OPTIONS"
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
						placeholder="Search client, folio, provider..."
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
					label="Add Investment"
					@click="isNewInvOpen = true"
				/>
			</div>
		</div>

		<!-- Investments Table -->
		<div class="crm-card overflow-hidden">
			<div
				class="px-5 py-3.5 border-b border-outline-gray-1 bg-surface-gray-1 flex items-center justify-between"
			>
				<h3 class="text-xs font-bold uppercase tracking-wider text-ink-gray-7">
					Client Investments &amp; Policies Portfolio
				</h3>
				<span class="text-xs text-ink-gray-6">
					Showing <strong>{{ filteredInvestments.length }}</strong> records
				</span>
			</div>

			<div v-if="loading" class="p-12 flex flex-col items-center justify-center">
				<Spinner class="size-6 text-[#032e92] mb-2" />
				<p class="text-xs text-ink-gray-6">Loading investments...</p>
			</div>

			<div
				v-else-if="filteredInvestments.length === 0"
				class="p-12 text-center text-xs text-ink-gray-5"
			>
				No investment or policy records found for this filter.
			</div>

			<div v-else class="overflow-x-auto">
				<table class="w-full text-left border-collapse min-w-[920px]">
					<thead>
						<tr
							class="border-b border-outline-gray-1 bg-surface-gray-1/60 text-[11px] font-bold uppercase text-ink-gray-6"
						>
							<th class="px-5 py-3">Investor (Client)</th>
							<th class="px-4 py-3">Category / Sub-Type</th>
							<th class="px-4 py-3">Provider / Scheme</th>
							<th class="px-4 py-3">Reference</th>
							<th class="px-4 py-3">Amount / Cover</th>
							<th class="px-4 py-3">Nominee &amp; Share</th>
							<th class="px-4 py-3 text-right">Status</th>
						</tr>
					</thead>
					<tbody class="divide-y divide-outline-gray-1 text-xs">
						<tr
							v-for="inv in filteredInvestments"
							:key="`${inv.doctype}-${inv.name}`"
							class="hover:bg-surface-blue-1/30 transition-colors"
						>
							<td class="px-5 py-3.5">
								<button
									v-if="inv.client"
									type="button"
									class="font-bold text-[#032e92] hover:underline cursor-pointer text-left"
									@click="
										router.push(`/clients/${encodeURIComponent(inv.client)}`)
									"
								>
									{{ inv.client_name }}
								</button>
								<span v-else class="font-bold text-ink-gray-9">{{
									inv.client_name
								}}</span>
							</td>
							<td class="px-4 py-3.5">
								<div class="flex items-center gap-1.5 flex-wrap">
									<Badge
										:label="inv.category"
										theme="blue"
										variant="subtle"
										size="sm"
									/>
									<span class="text-ink-gray-6">{{ inv.holding_type }}</span>
								</div>
							</td>
							<td class="px-4 py-3.5 font-semibold text-ink-gray-9">
								{{ inv.provider || "—" }}
							</td>
							<td class="px-4 py-3.5 font-mono text-ink-gray-7">
								{{ inv.reference_no || inv.name }}
							</td>
							<td class="px-4 py-3.5 font-bold text-ink-gray-9">
								{{ formatAmount(inv.amount) }}
							</td>
							<td class="px-4 py-3.5">
								<div v-if="inv.nominees?.length" class="space-y-1">
									<div
										v-for="(nom, idx) in inv.nominees"
										:key="idx"
										class="flex items-center gap-1.5 flex-wrap"
									>
										<span class="font-semibold text-ink-gray-9">{{
											nom.display_name
										}}</span>
										<Badge
											:label="nom.relation || '—'"
											theme="gray"
											variant="subtle"
											size="sm"
										/>
										<Badge
											:label="`${nom.share_percent}%`"
											theme="green"
											variant="subtle"
											size="sm"
										/>
									</div>
								</div>
								<span v-else class="text-ink-gray-4 italic">No nominee</span>
							</td>
							<td class="px-4 py-3.5 text-right">
								<Badge
									:label="inv.status || 'Active'"
									:theme="
										inv.status === 'Rejected' || inv.status === 'Cancelled'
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
			:open="isNewInvOpen"
			@update:open="isNewInvOpen = $event"
			@created="loadInvestments"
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

const CATEGORY_OPTIONS = [
	{ value: "All", label: "All Portfolio" },
	{ value: "Mutual Fund", label: "Mutual Funds" },
	{ value: "Fixed Investment", label: "Fixed Investments" },
	{ value: "Post Office", label: "Post Office" },
	{ value: "Demat", label: "Demat Accounts" },
	{ value: "Insurance", label: "Insurance" },
];

const router = useRouter();
const { state } = useCrmStore();

const selectedCategory = ref("All");
const searchTerm = ref("");
const loading = ref(true);
const investments = ref([]);
const isNewInvOpen = ref(false);

const filteredInvestments = computed(() => {
	const q = (searchTerm.value || state.searchQuery || "").trim().toLowerCase();
	return investments.value.filter((inv) => {
		if (selectedCategory.value !== "All" && inv.category !== selectedCategory.value) {
			return false;
		}
		if (!q) return true;
		const hay = `${inv.client_name} ${inv.provider} ${inv.reference_no} ${inv.category} ${(
			inv.nominees || []
		)
			.map((n) => n.display_name)
			.join(" ")}`.toLowerCase();
		return hay.includes(q);
	});
});

function formatAmount(val) {
	if (val === null || val === undefined || val === "") return "—";
	const num = Number(val);
	if (Number.isNaN(num) || num === 0) return "—";
	return `₹${num.toLocaleString("en-IN")}`;
}

async function loadInvestments() {
	loading.value = true;
	try {
		investments.value = (await crmService.getInvestments()) || [];
		state.investments = investments.value;
	} catch (err) {
		toast.error(err.message || "Failed to load investments");
	} finally {
		loading.value = false;
	}
}

onMounted(loadInvestments);

watch(() => state.relationshipRefreshKey, loadInvestments);
</script>
