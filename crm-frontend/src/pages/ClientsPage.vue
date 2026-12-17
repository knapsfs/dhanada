<template>
	<div class="crm-card overflow-hidden flex flex-col">
		<!-- Top Action & Filter Bar -->
		<div
			class="p-4 sm:p-5 border-b border-outline-gray-1 flex flex-col sm:flex-row items-center justify-between gap-4"
		>
			<div class="flex items-center gap-3 flex-wrap w-full sm:w-auto">
				<div class="flex items-center gap-2">
					<span class="text-xs font-bold text-ink-gray-9 uppercase">All Clients</span>
					<Badge
						:label="`${filteredClients.length} ${
							filteredClients.length === 1 ? 'client' : 'clients'
						}`"
						theme="blue"
						variant="subtle"
						size="sm"
					/>
				</div>

				<div v-if="activeFilterCount > 0" class="flex items-center gap-2">
					<Badge
						:label="`${activeFilterCount} ${
							activeFilterCount === 1 ? 'filter' : 'filters'
						} active`"
						theme="amber"
						variant="subtle"
						size="sm"
					>
						<template #prefix>
							<span class="lucide-filter size-3" aria-hidden="true" />
						</template>
					</Badge>
					<Button
						variant="ghost"
						theme="red"
						size="xs"
						icon-left="lucide-rotate-ccw"
						label="Reset All"
						@click="resetAllFilters"
					/>
				</div>
			</div>

			<div class="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
				<Button
					variant="solid"
					theme="blue"
					size="sm"
					icon-left="lucide-user-plus"
					label="New Client"
					@click="openNewClientModal()"
				/>
			</div>
		</div>

		<!-- Clients List (frappe-ui/list) -->
		<div class="overflow-x-auto">
			<div class="min-w-[880px]">
				<List
					:columns="clientColumns"
					divider="full"
					class="list-row-px-5"
					style="--list-gap: 12px"
				>
					<ListHeader
						class="bg-surface-gray-1 text-xs font-bold text-ink-gray-6 uppercase py-2.5"
					>
						<ListHeaderCell>Client</ListHeaderCell>
						<ListHeaderCell>Contact</ListHeaderCell>
						<ListHeaderCell>PAN &amp; KYC</ListHeaderCell>
						<ListHeaderCell>Category</ListHeaderCell>
						<ListHeaderCell>Status</ListHeaderCell>
						<ListHeaderCell class="justify-end">Actions</ListHeaderCell>
					</ListHeader>

					<!-- Column-wise Filter Row aligned to List grid -->
					<div
						class="grid items-start gap-3 py-2 px-5 bg-surface-gray-1/60 border-b border-outline-gray-1 text-xs"
						:style="{ gridTemplateColumns: clientColumns.join(' ') }"
					>
						<TextInput
							v-model="filters.client"
							type="search"
							size="sm"
							variant="outline"
							placeholder="Search name/ID..."
						/>
						<TextInput
							v-model="filters.contact"
							type="search"
							size="sm"
							variant="outline"
							placeholder="Mobile / email..."
						/>
						<TextInput
							v-model="filters.panKyc"
							type="search"
							size="sm"
							variant="outline"
							placeholder="PAN / KYC..."
						/>
						<Combobox
							v-model="filters.investorType"
							trigger="button"
							:options="['All', 'Individual', 'Organization']"
							variant="outline"
							size="sm"
						/>
						<Combobox
							v-model="filters.category"
							trigger="button"
							:options="categoryFilterOptions"
							variant="outline"
							size="sm"
						/>
						<Combobox
							v-model="filters.status"
							trigger="button"
							:options="statusFilterOptions"
							variant="outline"
							size="sm"
						/>
						<div class="flex justify-end items-center h-7">
							<Button
								v-if="activeFilterCount > 0"
								variant="subtle"
								theme="red"
								size="xs"
								icon-left="lucide-rotate-ccw"
								label="Reset"
								@click="resetAllFilters"
							/>
							<span v-else class="text-ink-gray-4 text-xs select-none">—</span>
						</div>
					</div>

					<div v-if="filteredClients.length === 0" class="py-12 text-center">
						<div class="flex flex-col items-center justify-center gap-2">
							<div
								class="w-10 h-10 rounded-full bg-surface-gray-2 flex items-center justify-center text-ink-gray-6"
							>
								<span class="lucide-filter size-4" aria-hidden="true" />
							</div>
							<p class="text-sm font-semibold text-ink-gray-9">
								{{
									state.loading
										? "Loading clients..."
										: activeFilterCount > 0
										? "No clients match the selected filters"
										: "No clients found in records."
								}}
							</p>
							<p v-if="activeFilterCount > 0" class="text-xs text-ink-gray-6">
								Try adjusting your search criteria or resetting filters
							</p>
							<Button
								v-if="activeFilterCount > 0"
								variant="solid"
								theme="blue"
								size="sm"
								icon-left="lucide-rotate-ccw"
								label="Reset All Filters"
								class="mt-2"
								@click="resetAllFilters"
							/>
						</div>
					</div>

					<ListRows v-else :items="filteredClients" row-key="name">
						<template #default="{ item: client }">
							<ListRow
								:value="client.name"
								class="py-3 text-xs hover:bg-surface-blue-1/40 transition-colors"
							>
								<ListCell
									class="cursor-pointer"
									@click="
										router.push(`/clients/${encodeURIComponent(client.name)}`)
									"
								>
									<div class="min-w-0">
										<div
											class="text-[13px] font-bold text-ink-gray-9 hover:text-[#032e92] transition-colors truncate"
										>
											{{ client.client_name }}
										</div>
										<div
											v-if="contactInfo(client).isOverdue"
											class="flex items-center gap-1.5 mt-0.5 flex-wrap"
										>
											<Badge
												:label="contactInfo(client).label"
												theme="amber"
												variant="subtle"
												size="sm"
											>
												<template #prefix>
													<span
														class="lucide-alert-triangle size-3"
														aria-hidden="true"
													/>
												</template>
											</Badge>
										</div>
									</div>
								</ListCell>

								<ListCell
									class="cursor-pointer"
									@click="
										router.push(`/clients/${encodeURIComponent(client.name)}`)
									"
								>
									<div class="min-w-0">
										<div class="font-semibold text-ink-gray-9">
											{{ maskMobile(client.mobile_no, 4) }}
										</div>
										<div class="text-xs text-ink-gray-6 truncate">
											{{ maskEmail(client.email, 4) }}
										</div>
									</div>
								</ListCell>

								<ListCell
									class="cursor-pointer"
									@click="
										router.push(`/clients/${encodeURIComponent(client.name)}`)
									"
								>
									<div>
										<div
											class="font-mono text-xs font-bold text-ink-gray-9 mb-1"
										>
											{{ client.pan || "PAN Pending" }}
										</div>
										<Badge
											:label="`KYC: ${client.kyc_status || 'Pending'}`"
											:theme="
												client.kyc_status === 'Verified'
													? 'green'
													: 'amber'
											"
											variant="subtle"
											size="sm"
										/>
									</div>
								</ListCell>

								<ListCell
									class="cursor-pointer"
									@click="
										router.push(`/clients/${encodeURIComponent(client.name)}`)
									"
								>
									<Badge
										:label="client.investor_category || 'Retail'"
										theme="gray"
										variant="subtle"
										size="sm"
									/>
								</ListCell>

								<ListCell
									class="cursor-pointer"
									@click="
										router.push(`/clients/${encodeURIComponent(client.name)}`)
									"
								>
									<Badge
										:label="client.client_status || 'Active'"
										:theme="
											client.client_status === 'Active' ? 'green' : 'gray'
										"
										variant="subtle"
										size="md"
									/>
								</ListCell>

								<ListCell class="justify-end">
									<div class="flex items-center justify-end gap-1">
										<Tooltip text="Send Form Workflow">
											<Button
												variant="subtle"
												theme="green"
												size="xs"
												icon="lucide-send"
												aria-label="Send Form Workflow"
												@click="
													selectedClientForForm = client;
													isFormModalOpen = true;
												"
											/>
										</Tooltip>
										<Tooltip text="Record / View Contact Remark">
											<Button
												variant="subtle"
												theme="blue"
												size="xs"
												icon="lucide-message-square"
												aria-label="Contact Remark"
												@click="openRemarkDialog(client)"
											/>
										</Tooltip>
										<Tooltip
											v-if="cleanMobile(client.mobile_no)"
											text="Call Client"
										>
											<Button
												:href="`tel:${cleanMobile(client.mobile_no)}`"
												variant="subtle"
												theme="gray"
												size="xs"
												icon="lucide-phone"
												aria-label="Call Client"
											/>
										</Tooltip>
										<Tooltip
											v-if="cleanMobile(client.mobile_no)"
											text="WhatsApp Conversations"
										>
											<Button
												variant="subtle"
												theme="green"
												size="xs"
												icon="lucide-message-circle"
												aria-label="WhatsApp Conversations"
												@click="
													selectedClientForWhatsApp = client;
													isWhatsAppModalOpen = true;
												"
											/>
										</Tooltip>
										<Tooltip text="Email Conversations & Compose">
											<Button
												variant="subtle"
												theme="blue"
												size="xs"
												icon="lucide-mail"
												aria-label="Email Conversations"
												@click="
													selectedClientForEmails = client;
													isEmailModalOpen = true;
												"
											/>
										</Tooltip>
									</div>
								</ListCell>
							</ListRow>
						</template>
					</ListRows>
				</List>
			</div>
		</div>

		<!-- Remark Dialog -->
		<Dialog
			v-model:open="isRemarkModalOpen"
			:title="selectedClientForRemark?.client_name || 'Contact Remark'"
			:message="selectedClientForRemark?.name || ''"
			icon="lucide-message-square"
			theme="blue"
			size="lg"
		>
			<div v-if="selectedClientForRemark" class="space-y-4 pt-1">
				<Badge
					:label="contactInfo(selectedClientForRemark).label"
					:theme="
						contactInfo(selectedClientForRemark).isOverdue
							? 'amber'
							: contactInfo(selectedClientForRemark).status === 'never_contacted'
							? 'gray'
							: 'blue'
					"
					variant="subtle"
					size="md"
				/>

				<div
					class="bg-surface-gray-1 rounded-5 p-3.5 border border-outline-gray-1 text-xs"
				>
					<span class="text-[10px] font-bold text-ink-gray-6 uppercase block mb-1"
						>Current Latest Remark</span
					>
					<template v-if="selectedClientForRemark.latest_remark">
						<p class="text-ink-gray-9 font-medium leading-relaxed whitespace-pre-wrap">
							"{{ selectedClientForRemark.latest_remark }}"
						</p>
						<div
							class="mt-3 pt-2 border-t border-outline-gray-1 flex items-center justify-between gap-3 text-xs text-ink-gray-6 flex-wrap"
						>
							<span
								>Contacted by:
								<strong class="text-ink-gray-9">{{
									selectedClientForRemark.last_contacted_by || "Unknown"
								}}</strong></span
							>
							<span>{{
								formatContactDate(selectedClientForRemark.last_contacted_on)
							}}</span>
						</div>
					</template>
					<p v-else class="text-ink-gray-5 italic">No contact remark recorded yet.</p>
				</div>

				<Alert
					v-if="remarkFeedback.message"
					:theme="remarkFeedback.type === 'success' ? 'green' : 'red'"
					:title="remarkFeedback.message"
				/>

				<form id="client-remark-form" class="space-y-3" @submit.prevent="saveClientRemark">
					<FormControl
						v-model="remarkText"
						type="textarea"
						label="Record New Contact Remark"
						placeholder="Enter client portfolio review notes, follow-up call, or discussion outcome..."
						:rows="3"
					/>
				</form>
			</div>

			<template #actions="{ close }">
				<div class="flex items-center justify-end gap-2 w-full">
					<Button variant="outline" theme="gray" label="Close" @click="close" />
					<Button
						variant="solid"
						theme="blue"
						type="submit"
						form="client-remark-form"
						icon-left="lucide-save"
						label="Save Remark"
						:loading="savingRemark"
						:disabled="!remarkText.trim()"
					/>
				</div>
			</template>
		</Dialog>

		<!-- Send Form Dialog -->
		<SendFormDialog
			v-model:open="isFormModalOpen"
			:record="selectedClientForForm || {}"
			reference-doctype="Client"
		/>

		<!-- Email Conversations Dialog -->
		<Dialog
			v-model:open="isEmailModalOpen"
			:title="`Email Conversations · ${selectedClientForEmails?.client_name || ''}`"
			:message="selectedClientForEmails?.email || selectedClientForEmails?.name || ''"
			icon="lucide-mail"
			theme="blue"
			size="4xl"
		>
			<div v-if="selectedClientForEmails" class="max-h-[70vh] overflow-y-auto pr-1 pt-1">
				<EmailConversations
					doctype="Client"
					:doc-name="selectedClientForEmails.name"
					:contact-email="selectedClientForEmails.email"
					:auto-focus-composer="true"
				/>
			</div>
			<template #actions="{ close }">
				<div class="flex justify-end w-full">
					<Button variant="outline" theme="gray" label="Close" @click="close" />
				</div>
			</template>
		</Dialog>

		<!-- WhatsApp Conversations Dialog -->
		<Dialog
			v-model:open="isWhatsAppModalOpen"
			:title="`WhatsApp Conversations · ${selectedClientForWhatsApp?.client_name || ''}`"
			:message="
				selectedClientForWhatsApp?.mobile_no
					? `+${selectedClientForWhatsApp.mobile_no}`
					: selectedClientForWhatsApp?.name || ''
			"
			icon="lucide-message-circle"
			theme="green"
			size="4xl"
		>
			<div v-if="selectedClientForWhatsApp" class="max-h-[70vh] overflow-y-auto pr-1 pt-1">
				<WhatsAppConversations
					doctype="Client"
					:doc-name="selectedClientForWhatsApp.name"
					:recipient-phone="selectedClientForWhatsApp.mobile_no"
					:contact-name="selectedClientForWhatsApp.client_name"
				/>
			</div>
			<template #actions="{ close }">
				<div class="flex justify-end w-full">
					<Button variant="outline" theme="gray" label="Close" @click="close" />
				</div>
			</template>
		</Dialog>
	</div>
</template>

<script setup>
import { reactive, ref, computed } from "vue";
import { useRouter } from "vue-router";
import {
	Alert,
	Badge,
	Button,
	Combobox,
	Dialog,
	FormControl,
	TextInput,
	Tooltip,
	toast,
} from "frappe-ui";
import { List, ListCell, ListHeader, ListHeaderCell, ListRow, ListRows } from "frappe-ui/list";
import { useCrmStore } from "../composables/useCrmStore";
import { crmService } from "../services/crmService";
import {
	formatContactDate,
	getContactStatus,
	maskEmail,
	maskMobile,
} from "../utils/crmContactUtils";
import SendFormDialog from "../components/modals/SendFormDialog.vue";
import EmailConversations from "../components/conversations/EmailConversations.vue";
import WhatsAppConversations from "../components/conversations/WhatsAppConversations.vue";

const router = useRouter();
const { state, handleClientUpdated, openNewClientModal } = useCrmStore();

const clientColumns = [
	"minmax(155px, 1fr)",
	"minmax(145px, 1fr)",
	"minmax(145px, 1fr)",
	"minmax(130px, 1fr)",
	"minmax(120px, 1fr)",
	"150px",
];

const filters = reactive({
	client: "",
	contact: "",
	panKyc: "",
	investorType: "All",
	category: "All",
	status: "All",
});
const selectedClientForRemark = ref(null);
const isRemarkModalOpen = ref(false);
const remarkText = ref("");
const savingRemark = ref(false);
const remarkFeedback = ref({ type: "", message: "" });

const selectedClientForForm = ref(null);
const isFormModalOpen = ref(false);
const selectedClientForEmails = ref(null);
const isEmailModalOpen = ref(false);
const selectedClientForWhatsApp = ref(null);
const isWhatsAppModalOpen = ref(false);

const categoryFilterOptions = computed(() => {
	const set = new Set();
	(state.clients || []).forEach((c) => {
		set.add((c.investor_category || "Retail").trim());
	});
	return [
		{ label: "All Categories", value: "All" },
		...Array.from(set)
			.sort()
			.map((cat) => ({ label: cat, value: cat })),
	];
});

const statusFilterOptions = computed(() => {
	const set = new Set(["Active", "Inactive", "Deceased"]);
	(state.clients || []).forEach((c) => {
		if (c.client_status?.trim()) set.add(c.client_status.trim());
	});
	return [
		{ label: "All Statuses", value: "All" },
		...Array.from(set).map((st) => ({ label: st, value: st })),
	];
});

const activeFilterCount = computed(() => {
	let count = 0;
	if (filters.client.trim()) count++;
	if (filters.contact.trim()) count++;
	if (filters.panKyc.trim()) count++;
	if (filters.category !== "All") count++;
	if (filters.status !== "All") count++;
	return count;
});

function resetAllFilters() {
	filters.client = "";
	filters.contact = "";
	filters.panKyc = "";
	filters.category = "All";
	filters.status = "All";
	state.searchQuery = "";
}

const filteredClients = computed(() => {
	return (state.clients || []).filter((c) => {
		if (filters.investorType && filters.investorType !== "All") {
			const cType = c.type || "Individual";
			if (cType !== filters.investorType) return false;
		}
		if (filters.client.trim()) {
			const q = filters.client.trim().toLowerCase();
			const nameMatch = c.client_name && c.client_name.toLowerCase().includes(q);
			const idMatch = c.name && c.name.toLowerCase().includes(q);
			if (!nameMatch && !idMatch) return false;
		}

		if (filters.contact.trim()) {
			const q = filters.contact.trim().toLowerCase();
			const m = c.mobile_no && String(c.mobile_no).toLowerCase().includes(q);
			const e = c.email && c.email.toLowerCase().includes(q);
			if (!m && !e) return false;
		}

		if (filters.panKyc.trim()) {
			const q = filters.panKyc.trim().toLowerCase();
			const panMatch = c.pan && c.pan.toLowerCase().includes(q);
			const kycVal = (c.kyc_status || "Pending").toLowerCase();
			if (!panMatch && !kycVal.includes(q)) return false;
		}

		if (filters.category !== "All") {
			const cat = (c.investor_category || "Retail").trim().toLowerCase();
			if (cat !== filters.category.toLowerCase()) return false;
		}

		if (filters.status !== "All") {
			const st = (c.client_status || "Active").trim();
			if (st !== filters.status) return false;
		}

		if (state.searchQuery.trim()) {
			const q = state.searchQuery.trim().toLowerCase();
			const matchesGlobal =
				(c.client_name && c.client_name.toLowerCase().includes(q)) ||
				(c.email && c.email.toLowerCase().includes(q)) ||
				(c.mobile_no && String(c.mobile_no).toLowerCase().includes(q)) ||
				(c.pan && c.pan.toLowerCase().includes(q)) ||
				(c.name && c.name.toLowerCase().includes(q));
			if (!matchesGlobal) return false;
		}

		return true;
	});
});

function contactInfo(client) {
	return getContactStatus(
		client.last_contacted_on,
		client.days_since_contact,
		client.is_contact_overdue
	);
}

function cleanMobile(val) {
	return val ? String(val).replace(/\D/g, "") : "";
}

function openRemarkDialog(client) {
	selectedClientForRemark.value = client;
	remarkText.value = "";
	remarkFeedback.value = { type: "", message: "" };
	isRemarkModalOpen.value = true;
}

async function saveClientRemark() {
	if (!remarkText.value.trim() || !selectedClientForRemark.value) return;
	savingRemark.value = true;
	remarkFeedback.value = { type: "", message: "" };
	try {
		const res = await crmService.saveContactRemark(
			"Client",
			selectedClientForRemark.value.name,
			remarkText.value.trim()
		);
		const updatedClient = {
			...selectedClientForRemark.value,
			latest_remark: res.latest_remark,
			last_contacted_by: res.last_contacted_by,
			last_contacted_on: res.last_contacted_on,
			days_since_contact: res.days_since_contact,
			is_contact_overdue: res.is_contact_overdue,
		};
		selectedClientForRemark.value = updatedClient;
		remarkText.value = "";
		remarkFeedback.value = {
			type: "success",
			message: "Latest remark and contact timestamp saved successfully!",
		};
		toast.success("Contact remark saved");
		handleClientUpdated(updatedClient);
	} catch (err) {
		remarkFeedback.value = { type: "error", message: err.message || "Failed to save remark" };
	} finally {
		savingRemark.value = false;
	}
}
</script>
