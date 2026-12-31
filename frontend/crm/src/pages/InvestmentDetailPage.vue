<template>
	<div class="space-y-6 max-w-7xl mx-auto pb-12">
		<!-- Loading State -->
		<div
			v-if="loading && !detail"
			class="crm-card p-12 text-center flex flex-col items-center justify-center min-h-[360px]"
		>
			<Spinner class="size-7 text-[#032e92] mb-3" />
			<p class="text-xs font-semibold text-ink-gray-6">
				Loading {{ isInsurancePolicy ? "insurance" : "investment" }} details...
			</p>
		</div>

		<!-- Error State -->
		<div v-else-if="error" class="crm-card p-8 space-y-4">
			<div class="flex items-center justify-between gap-3 flex-wrap">
				<Button
					variant="outline"
					theme="gray"
					size="sm"
					icon-left="lucide-arrow-left"
					:label="isInsurancePolicy ? 'Back to Insurance' : 'Back to Investments'"
					@click="router.push(isInsurancePolicy ? '/insurance' : '/investments')"
				/>
			</div>
			<Alert theme="red" :title="error" />
		</div>

		<template v-else-if="detail">
			<!-- Top Action Bar -->
			<div class="flex items-center justify-between gap-4 flex-wrap">
				<Button
					variant="outline"
					theme="gray"
					size="sm"
					icon-left="lucide-arrow-left"
					:label="isInsurancePolicy ? 'Back to Insurance' : 'Back to Investments'"
					@click="router.push(isInsurancePolicy ? '/insurance' : '/investments')"
				/>

				<div class="flex items-center gap-2 flex-wrap">
					<Button
						v-if="detail.client"
						variant="outline"
						theme="blue"
						size="sm"
						icon-left="lucide-user"
						icon-right="lucide-external-link"
						label="View Client Profile"
						@click="router.push(`/clients/${encodeURIComponent(detail.client)}`)"
					/>
				</div>
			</div>

			<!-- Hero Investment Banner -->
			<div class="crm-card p-5 sm:p-7">
				<div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
					<div class="space-y-2.5 min-w-0">
						<div class="flex items-center gap-2 flex-wrap">
							<Badge
								:label="detail.category"
								theme="blue"
								variant="subtle"
								size="md"
							/>
						</div>

						<h1
							class="text-xl sm:text-2xl font-extrabold tracking-tight text-ink-gray-9"
						>
							{{ detail.provider || detail.doctype_label || detail.name }}
						</h1>

						<div
							class="text-xs text-ink-gray-6 font-medium flex items-center gap-3 flex-wrap"
						>
							<span>Created {{ formatDate(detail.creation) }}</span>
						</div>
					</div>

					<div
						v-if="detail.amount !== null || detail.premium !== null"
						class="flex items-center gap-3 shrink-0 flex-wrap"
					>
						<div
							v-if="detail.amount !== null"
							class="bg-surface-gray-1 px-4 py-3 rounded-6 border border-outline-gray-1"
						>
							<span class="text-[10px] font-bold uppercase text-ink-gray-5 block">
								{{ amountLabel }}
							</span>
							<span class="text-base font-extrabold text-ink-gray-9">
								{{ formatCurrency(detail.amount) }}
							</span>
						</div>
						<div
							v-if="detail.premium !== null"
							class="bg-surface-gray-1 px-4 py-3 rounded-6 border border-outline-gray-1"
						>
							<span class="text-[10px] font-bold uppercase text-ink-gray-5 block">
								Premium
							</span>
							<span class="text-base font-extrabold text-ink-gray-9">
								{{ formatCurrency(detail.premium) }}
							</span>
						</div>
					</div>
				</div>
			</div>

			<!-- Dynamic DocType Field Sections -->
			<div
				v-for="(section, sIdx) in detail.sections"
				:key="`${section.title}-${sIdx}`"
				class="bg-surface-base rounded-7 border border-outline-gray-1 p-6 shadow-sm space-y-5"
			>
				<div class="flex items-center gap-2.5 border-b border-outline-gray-1 pb-4">
					<div
						class="w-8 h-8 rounded-5 bg-surface-blue-1 text-[#032e92] flex items-center justify-center"
					>
						<span
							:class="[
								isInsurancePolicy ? 'lucide-shield' : 'lucide-briefcase',
								'size-4',
							]"
							aria-hidden="true"
						/>
					</div>
					<h3 class="text-sm font-bold text-ink-gray-9">{{ section.title }}</h3>
				</div>

				<div
					class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 text-xs"
				>
					<div v-for="field in section.fields" :key="field.fieldname">
						<span class="text-[10px] font-bold text-ink-gray-6 uppercase block">
							{{ field.label }}
						</span>

						<button
							v-if="field.link_doctype === 'Client' && field.link_name"
							type="button"
							class="font-bold text-[#032e92] hover:underline cursor-pointer py-1 text-left"
							@click="router.push(`/clients/${encodeURIComponent(field.link_name)}`)"
						>
							{{ field.display_value || field.link_name }}
						</button>

						<div v-else-if="field.fieldtype === 'Check'" class="py-1">
							<Badge
								:label="field.value ? 'Yes' : 'No'"
								:theme="field.value ? 'green' : 'gray'"
								variant="subtle"
								size="sm"
							/>
						</div>

						<p
							v-else
							:class="[
								'py-1 break-words',
								field.fieldtype === 'Currency' || isRefField(field.fieldname)
									? 'font-bold text-ink-gray-9'
									: 'font-medium text-ink-gray-9',
							]"
						>
							{{ formatFieldValue(field) }}
						</p>
					</div>
				</div>
			</div>

			<!-- Holders & Guardian Card -->
			<div
				v-if="detail.holders?.length || detail.guardian"
				class="bg-surface-base rounded-7 border border-outline-gray-1 p-6 shadow-sm space-y-4"
			>
				<div class="flex items-center gap-2.5 border-b border-outline-gray-1 pb-4">
					<div
						class="w-8 h-8 rounded-5 bg-surface-blue-1 text-[#032e92] flex items-center justify-center"
					>
						<span class="lucide-users size-4" aria-hidden="true" />
					</div>
					<h3 class="text-sm font-bold text-ink-gray-9">
						Joint Holders &amp; Guardian Details
					</h3>
				</div>

				<div class="space-y-2.5">
					<div
						v-if="detail.guardian"
						class="p-3.5 rounded-6 border border-outline-gray-2 bg-surface-gray-1/60 flex items-center justify-between gap-3 flex-wrap text-xs"
					>
						<div class="flex items-center gap-2 flex-wrap">
							<Badge label="Guardian" theme="amber" variant="subtle" size="sm" />
							<span class="font-bold text-ink-gray-9">{{
								detail.guardian.client_name
							}}</span>
							<ClientStatusBadge :status="detail.guardian.status" />
						</div>
						<Button
							variant="outline"
							theme="blue"
							size="xs"
							icon-right="lucide-external-link"
							label="Open Client"
							@click="
								router.push(
									`/clients/${encodeURIComponent(detail.guardian.client)}`
								)
							"
						/>
					</div>

					<div
						v-for="(h, idx) in detail.holders || []"
						:key="`${h.client}-${idx}`"
						class="p-3.5 rounded-6 border border-outline-gray-2 bg-white flex items-center justify-between gap-3 flex-wrap text-xs"
					>
						<div class="flex items-center gap-2 flex-wrap">
							<Badge
								:label="`Holder ${idx + 2}`"
								theme="blue"
								variant="subtle"
								size="sm"
							/>
							<span class="font-bold text-ink-gray-9">{{ h.client_name }}</span>
							<ClientStatusBadge :status="h.status" />
						</div>
						<Button
							variant="outline"
							theme="blue"
							size="xs"
							icon-right="lucide-external-link"
							label="Open Client"
							@click="router.push(`/clients/${encodeURIComponent(h.client)}`)"
						/>
					</div>
				</div>
			</div>

			<!-- Nominees Card -->
			<div
				class="bg-surface-base rounded-7 border border-outline-gray-1 p-6 shadow-sm space-y-4"
			>
				<div
					class="flex items-center justify-between gap-3 border-b border-outline-gray-1 pb-4"
				>
					<div class="flex items-center gap-2.5">
						<div
							class="w-8 h-8 rounded-5 bg-surface-amber-1 text-ink-amber-6 flex items-center justify-center"
						>
							<span class="lucide-shield-check size-4" aria-hidden="true" />
						</div>
						<h3 class="text-sm font-bold text-ink-gray-9">
							Nominee Details ({{ detail.nominees?.length || 0 }})
						</h3>
					</div>
				</div>

				<p
					v-if="!detail.nominees?.length"
					class="text-xs text-ink-gray-5 italic py-4 text-center"
				>
					No nominees assigned to this record.
				</p>

				<div v-else class="space-y-2.5">
					<div
						v-for="(nom, idx) in detail.nominees"
						:key="`${nom.nominee_type}-${nom.nominee_name}-${idx}`"
						class="p-3.5 rounded-6 border border-outline-gray-2 bg-white flex items-center justify-between gap-3 flex-wrap text-xs"
					>
						<div class="space-y-1 min-w-0">
							<div class="flex items-center gap-2 flex-wrap">
								<span class="font-bold text-sm text-ink-gray-9">{{
									nom.display_name
								}}</span>
								<Badge
									v-if="nom.relation"
									:label="nom.relation"
									theme="gray"
									variant="subtle"
									size="sm"
								/>
								<Badge
									:label="`${formatSharePercent(nom.share_percent)}% Share`"
									theme="green"
									variant="subtle"
									size="sm"
								/>
								<ClientStatusBadge :status="nom.client_status" />
							</div>
							<div class="text-xs text-ink-gray-6 flex items-center gap-2 flex-wrap">
								<span>Source: {{ nom.nominee_type }}</span>
								<span v-if="nom.pan">· PAN: {{ nom.pan }}</span>
								<span v-if="nom.is_minor && nom.guardian_name">
									· Guardian: {{ nom.guardian_name }}
									{{ nom.guardian_relation ? `(${nom.guardian_relation})` : "" }}
								</span>
							</div>
						</div>

						<Button
							v-if="nom.linked_client"
							variant="outline"
							theme="blue"
							size="xs"
							icon-right="lucide-external-link"
							label="Open Client"
							@click="
								router.push(`/clients/${encodeURIComponent(nom.linked_client)}`)
							"
						/>
						<Button
							v-else-if="nom.nominee_type === 'Nominee' && nom.nominee_name"
							variant="outline"
							theme="gray"
							size="xs"
							icon-right="lucide-external-link"
							label="Open Nominee"
							@click="
								router.push(`/nominees/${encodeURIComponent(nom.nominee_name)}`)
							"
						/>
					</div>
				</div>
			</div>

			<!-- Any Extra Child Tables from DocType -->
			<div
				v-for="tbl in detail.extra_tables || []"
				:key="tbl.fieldname"
				class="bg-surface-base rounded-7 border border-outline-gray-1 p-6 shadow-sm space-y-4"
			>
				<h3 class="text-sm font-bold text-ink-gray-9 border-b border-outline-gray-1 pb-3">
					{{ tbl.label }}
				</h3>
				<div class="overflow-x-auto">
					<table class="w-full text-left border-collapse text-xs">
						<thead>
							<tr
								class="border-b border-outline-gray-1 bg-surface-gray-1/60 text-[11px] font-bold uppercase text-ink-gray-6"
							>
								<th
									v-for="col in tbl.columns"
									:key="col.fieldname"
									class="px-3 py-2.5"
								>
									{{ col.label }}
								</th>
							</tr>
						</thead>
						<tbody class="divide-y divide-outline-gray-1">
							<tr v-for="(r, rIdx) in tbl.rows" :key="rIdx">
								<td
									v-for="col in tbl.columns"
									:key="col.fieldname"
									class="px-3 py-2.5 text-ink-gray-9"
								>
									{{
										r[col.fieldname] === null ||
										r[col.fieldname] === undefined ||
										r[col.fieldname] === ""
											? "N/A"
											: r[col.fieldname]
									}}
								</td>
							</tr>
						</tbody>
					</table>
				</div>
			</div>
		</template>
	</div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { useRouter } from "vue-router";
import { Alert, Badge, Button, Spinner } from "frappe-ui";
import { crmService } from "../services/crmService";
import { formatSharePercent } from "../utils/nomineeShareUtils";
import ClientStatusBadge from "../components/shared/ClientStatusBadge.vue";

const props = defineProps({
	investmentDoctype: { type: String, required: true },
	investmentName: { type: String, required: true },
});

const router = useRouter();

const loading = ref(true);
const error = ref("");
const detail = ref(null);

const isInsurancePolicy = computed(
	() =>
		props.investmentDoctype === "Insurance Policy" ||
		detail.value?.doctype === "Insurance Policy" ||
		detail.value?.category === "Insurance"
);

const amountLabel = computed(() => {
	if (detail.value?.doctype === "Insurance Policy") return "Sum Assured";
	if (detail.value?.doctype === "NPS Account") return "Contribution";
	if (detail.value?.doctype === "AIF Investment") return "Commitment Amount";
	return "Investment Amount";
});

function formatCurrency(val) {
	if (val === null || val === undefined || val === "") return "N/A";
	const num = Number(val);
	if (Number.isNaN(num)) return String(val);
	return `₹${num.toLocaleString("en-IN")}`;
}

function formatDate(val) {
	if (!val) return "N/A";
	try {
		return new Date(val).toLocaleDateString("en-IN", {
			day: "numeric",
			month: "short",
			year: "numeric",
		});
	} catch {
		return String(val);
	}
}

function isRefField(fieldname) {
	return [
		"folio_number",
		"folio_check_digits",
		"account_number",
		"demat_account_number",
		"dp_id",
		"client_id",
		"policy_number",
		"pran",
	].includes(fieldname);
}

function formatFieldValue(field) {
	const val = field?.display_value;
	if (val === null || val === undefined || val === "") return "N/A";
	if (field.fieldtype === "Currency") return formatCurrency(val);
	if (field.fieldtype === "Percent") return `${formatSharePercent(val)}%`;
	if (field.fieldtype === "Date" || field.fieldtype === "Datetime") return formatDate(val);
	return String(val);
}

async function loadDetail() {
	if (!props.investmentDoctype || !props.investmentName) return;
	loading.value = true;
	error.value = "";
	try {
		detail.value = await crmService.getInvestmentDetails(
			props.investmentDoctype,
			props.investmentName
		);
	} catch (err) {
		error.value =
			err.message ||
			(isInsurancePolicy.value
				? "Failed to load insurance details."
				: "Failed to load investment details.");
	} finally {
		loading.value = false;
	}
}

watch(
	() => [props.investmentDoctype, props.investmentName],
	() => {
		loadDetail();
	},
	{ immediate: true }
);
</script>
