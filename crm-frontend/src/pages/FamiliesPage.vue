<template>
	<div class="space-y-6">
		<!-- Top Toolbar -->
		<div class="crm-card p-4 sm:p-5 flex items-center justify-between gap-4 flex-wrap">
			<div class="flex items-center gap-3 flex-wrap">
				<TabButtons
					v-model="activeSubView"
					:options="[
						{ value: 'families', label: `Families (${filteredFamilies.length})` },
						{ value: 'members', label: `Family Members (${filteredMembers.length})` },
					]"
					variant="subtle"
					size="sm"
				/>
				<div class="min-w-[220px] sm:w-72">
					<TextInput
						v-model="searchTerm"
						type="search"
						size="md"
						variant="outline"
						placeholder="Search family, head, PAN, member..."
					>
						<template #prefix>
							<span
								class="lucide-search size-3.5 text-ink-gray-5"
								aria-hidden="true"
							/>
						</template>
					</TextInput>
				</div>
			</div>

			<div class="flex items-center gap-2 flex-wrap">
				<Button
					variant="outline"
					theme="blue"
					size="sm"
					icon-left="lucide-user-plus"
					label="New Family Member"
					@click="isNewMemberOpen = true"
				/>
				<Button
					variant="solid"
					theme="blue"
					size="sm"
					icon-left="lucide-plus"
					label="Create Family"
					@click="isNewFamilyOpen = true"
				/>
			</div>
		</div>

		<!-- TAB 1: FAMILIES DIRECTORY & PROFILE -->
		<div v-if="activeSubView === 'families'" class="grid grid-cols-1 lg:grid-cols-12 gap-5">
			<!-- Families List -->
			<div class="lg:col-span-5 crm-card overflow-hidden flex flex-col">
				<div
					class="px-5 py-3.5 border-b border-outline-gray-1 bg-surface-gray-1 flex items-center justify-between"
				>
					<h3 class="text-xs font-bold uppercase tracking-wider text-ink-gray-7">
						Family Groups
					</h3>
					<span class="text-xs font-semibold text-ink-gray-6">
						{{ filteredFamilies.length }} total
					</span>
				</div>

				<div
					v-if="filteredFamilies.length === 0"
					class="p-10 text-center text-xs text-ink-gray-5"
				>
					No families found. Create a Family grouping using an existing Client as Head.
				</div>

				<div v-else class="divide-y divide-outline-gray-1 max-h-[680px] overflow-y-auto">
					<button
						v-for="fam in filteredFamilies"
						:key="fam.name"
						type="button"
						:class="[
							'w-full text-left p-4 transition-colors flex items-start justify-between gap-3 cursor-pointer',
							selectedFamily?.name === fam.name
								? 'bg-surface-blue-1/70 border-l-4 border-[#032e92]'
								: 'hover:bg-surface-gray-1/70',
						]"
						@click="selectFamily(fam)"
					>
						<div class="min-w-0">
							<div class="font-bold text-sm text-ink-gray-9 truncate">
								{{ fam.family_name }}
							</div>
							<div
								class="text-xs text-ink-gray-6 mt-1 flex items-center gap-2 flex-wrap"
							>
								<span>
									Head:
									<strong class="text-ink-gray-9">{{
										fam.family_head_name
									}}</strong>
								</span>
								<ClientStatusBadge :status="fam.family_head_status" />
							</div>
						</div>
						<Badge
							:label="`${fam.member_count || 0} members`"
							theme="blue"
							variant="subtle"
							size="sm"
							class="shrink-0"
						/>
					</button>
				</div>
			</div>

			<!-- Selected Family Profile -->
			<div class="lg:col-span-7 crm-card p-5 sm:p-6 space-y-5">
				<div v-if="loadingDetail" class="py-12 flex flex-col items-center justify-center">
					<Spinner class="size-6 text-[#032e92] mb-2" />
					<p class="text-xs text-ink-gray-6">Loading family relationships...</p>
				</div>

				<div v-else-if="!selectedFamilyDetail" class="py-14 text-center space-y-2">
					<span
						class="lucide-users size-8 text-ink-gray-4 mx-auto block"
						aria-hidden="true"
					/>
					<p class="text-sm font-bold text-ink-gray-8">
						Select a Family to view its profile
					</p>
					<p class="text-xs text-ink-gray-5">
						Inspect Family Head, Member relationships, live Client statuses, and
						Convert to Client actions.
					</p>
				</div>

				<template v-else>
					<!-- Family Header -->
					<div
						class="flex items-start justify-between gap-4 flex-wrap pb-4 border-b border-outline-gray-1"
					>
						<div>
							<span
								class="text-[11px] font-bold uppercase tracking-wider text-[#032e92]"
							>
								Family Profile · {{ selectedFamilyDetail.family.name }}
							</span>
							<h2 class="text-xl font-extrabold text-ink-gray-9 mt-0.5">
								{{ selectedFamilyDetail.family.family_name }}
							</h2>
						</div>
						<Button
							variant="outline"
							theme="blue"
							size="sm"
							icon-left="lucide-user-plus"
							label="Add Member"
							@click="openAddMemberModal"
						/>
					</div>

					<!-- Family Head Banner -->
					<div
						class="rounded-6 bg-[#eef5ff]/70 border border-[#032e92]/15 p-4 flex items-center justify-between gap-3 flex-wrap"
					>
						<div>
							<span
								class="text-[11px] font-bold uppercase tracking-wider text-[#032e92]"
							>
								Family Head (Central Client)
							</span>
							<div class="flex items-center gap-2 mt-1 flex-wrap">
								<span class="text-sm font-extrabold text-ink-gray-9">
									{{
										selectedFamilyDetail.head_client?.client_name ||
										selectedFamilyDetail.family.family_head
									}}
								</span>
								<ClientStatusBadge
									:status="selectedFamilyDetail.head_client?.status || 'Active'"
								/>
							</div>
							<p class="text-xs text-ink-gray-6 mt-0.5">
								{{
									selectedFamilyDetail.head_client?.pan
										? `PAN: ${selectedFamilyDetail.head_client.pan}`
										: ""
								}}
								{{
									selectedFamilyDetail.head_client?.primary_mobile
										? ` · ${selectedFamilyDetail.head_client.primary_mobile}`
										: ""
								}}
							</p>
						</div>
						<Button
							variant="outline"
							theme="blue"
							size="xs"
							icon-right="lucide-external-link"
							label="Open Client Profile"
							@click="
								router.push(
									`/clients/${encodeURIComponent(
										selectedFamilyDetail.family.family_head
									)}`
								)
							"
						/>
					</div>

					<!-- Family Members List -->
					<div class="space-y-3">
						<div class="flex items-center justify-between">
							<h3 class="text-xs font-bold uppercase tracking-wider text-ink-gray-7">
								Family Members ({{ selectedFamilyDetail.members.length }})
							</h3>
						</div>

						<div
							v-if="selectedFamilyDetail.members.length === 0"
							class="p-6 text-center rounded-6 bg-surface-gray-1 text-xs text-ink-gray-5"
						>
							No members added to this family yet.
						</div>

						<div v-else class="space-y-2.5">
							<div
								v-for="m in selectedFamilyDetail.members"
								:key="`${m.member_type}-${m.member_contact}`"
								class="p-3.5 rounded-6 border border-outline-gray-2 bg-white flex items-center justify-between gap-3 flex-wrap"
							>
								<div class="min-w-0 space-y-1">
									<div class="flex items-center gap-2 flex-wrap">
										<span class="text-sm font-bold text-ink-gray-9">
											{{ m.display_name }}
										</span>
										<Badge
											:label="m.relation || 'Member'"
											theme="blue"
											variant="subtle"
											size="sm"
										/>
										<ClientStatusBadge :status="m.client_status" />
									</div>
									<div
										class="text-xs text-ink-gray-6 flex items-center gap-2 flex-wrap"
									>
										<span>Source: {{ m.member_type }}</span>
										<span v-if="m.pan">· PAN: {{ m.pan }}</span>
										<span v-if="m.mobile_no">· {{ m.mobile_no }}</span>
									</div>
								</div>

								<div class="flex items-center gap-2 shrink-0">
									<Button
										v-if="m.linked_client"
										variant="outline"
										theme="blue"
										size="xs"
										icon-right="lucide-external-link"
										:label="`Client: ${
											m.linked_client_name || m.linked_client
										}`"
										@click="
											router.push(
												`/clients/${encodeURIComponent(m.linked_client)}`
											)
										"
									/>
									<Button
										v-else
										variant="solid"
										theme="blue"
										size="xs"
										icon-left="lucide-user-plus"
										label="Convert to Client"
										@click="handleConvertFamilyMember(m)"
									/>
								</div>
							</div>
						</div>
					</div>
				</template>
			</div>
		</div>

		<!-- TAB 2: STANDALONE FAMILY MEMBERS DIRECTORY -->
		<div v-else class="crm-card overflow-hidden">
			<div
				class="px-5 py-3.5 border-b border-outline-gray-1 bg-surface-gray-1 flex items-center justify-between"
			>
				<h3 class="text-xs font-bold uppercase tracking-wider text-ink-gray-7">
					Family Member Records (Independent &amp; Client-Linked)
				</h3>
				<span class="text-xs text-ink-gray-6">
					Showing <strong>{{ filteredMembers.length }}</strong> records
				</span>
			</div>

			<div class="overflow-x-auto">
				<div class="min-w-[820px]">
					<div
						v-if="filteredMembers.length === 0"
						class="py-12 text-center text-xs text-ink-gray-5"
					>
						No Family Member records found.
					</div>
					<div v-else class="divide-y divide-outline-gray-1">
						<div
							v-for="fm in filteredMembers"
							:key="fm.name"
							class="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-surface-blue-1/30 transition-colors"
						>
							<div class="min-w-0 space-y-1">
								<div class="flex items-center gap-2 flex-wrap">
									<span class="text-sm font-bold text-ink-gray-9">
										{{ fm.member_name }}
									</span>
									<Badge
										v-if="fm.relation"
										:label="fm.relation"
										theme="blue"
										variant="subtle"
										size="sm"
									/>
									<ClientStatusBadge :status="fm.status" />
								</div>
								<div
									class="text-xs text-ink-gray-6 flex items-center gap-2 flex-wrap"
								>
									<span v-if="fm.pan">PAN: {{ fm.pan }}</span>
									<span v-if="fm.mobile_no">· {{ fm.mobile_no }}</span>
									<span v-if="fm.email">· {{ fm.email }}</span>
									<span v-if="fm.dob">· DOB: {{ fm.dob }}</span>
									<span v-if="fm.families?.length">
										· Families:
										<strong class="text-ink-gray-8">
											{{ fm.families.map((f) => f.family_name).join(", ") }}
										</strong>
									</span>
								</div>
							</div>

							<div class="flex items-center gap-2 shrink-0">
								<Button
									v-if="fm.linked_client"
									variant="outline"
									theme="blue"
									size="xs"
									icon-right="lucide-external-link"
									:label="`Linked: ${fm.linked_client_name || fm.linked_client}`"
									@click="
										router.push(
											`/clients/${encodeURIComponent(fm.linked_client)}`
										)
									"
								/>
								<Button
									v-else
									variant="solid"
									theme="blue"
									size="xs"
									icon-left="lucide-user-plus"
									label="Convert to Client"
									@click="handleConvertStandaloneMember(fm)"
								/>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>

		<!-- MODAL: CREATE FAMILY -->
		<Dialog
			:open="isNewFamilyOpen"
			title="Create Family Group"
			message="Group a Client Head with Clients or independent Family Members"
			icon="lucide-users"
			theme="blue"
			size="lg"
			:dismissible="false"
			@update:open="isNewFamilyOpen = $event"
		>
			<form id="new-family-form" class="space-y-4 pt-1" @submit.prevent="submitNewFamily">
				<ErrorMessage v-if="familyError" :message="familyError" />
				<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
					<FormControl
						v-model="familyForm.family_name"
						label="Family Name"
						placeholder="e.g. Satyam Raj Family"
						required
					/>
					<FormControl
						v-model="familyForm.family_head"
						type="combobox"
						trigger="button"
						label="Family Head (Client)"
						:options="headClientOptions"
						placeholder="— Select Client —"
						required
					/>
				</div>

				<div
					class="rounded-6 border border-outline-gray-2 bg-surface-gray-1/60 p-3.5 space-y-3"
				>
					<div class="text-xs font-bold uppercase text-ink-gray-7">
						First Family Member (Required)
					</div>
					<div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
						<FormControl
							v-model="familyForm.member_type"
							type="combobox"
							trigger="button"
							label="Member Source"
							:options="['Family Member', 'Client']"
							@update:modelValue="familyForm.member_contact = ''"
						/>
						<FormControl
							v-model="familyForm.member_contact"
							type="combobox"
							trigger="button"
							label="Select Person"
							:options="
								familyForm.member_type === 'Client'
									? familyMemberClientOptions
									: getFamilyMemberOptions('family_member')
							"
							:placeholder="
								familyForm.member_type === 'Client'
									? '— Select Client —'
									: '— Select Family Member —'
							"
							required
						/>
						<FormControl
							v-model="familyForm.relation"
							type="combobox"
							trigger="button"
							label="Relation"
							:options="relationOptions"
							required
						/>
					</div>
				</div>
			</form>
			<template #actions="{ close }">
				<div class="flex items-center justify-end gap-2 w-full">
					<Button variant="outline" theme="gray" label="Cancel" @click="close" />
					<Button
						variant="solid"
						theme="blue"
						type="submit"
						form="new-family-form"
						label="Create Family"
						:loading="savingFamily"
					/>
				</div>
			</template>
		</Dialog>

		<!-- MODAL: ADD MEMBER TO EXISTING FAMILY -->
		<Dialog
			:open="isAddEntryOpen"
			title="Add Member to Family"
			:message="`Link a Client or independent Family Member to ${
				selectedFamilyDetail?.family?.family_name || ''
			}`"
			icon="lucide-user-plus"
			theme="blue"
			size="md"
			:dismissible="false"
			@update:open="isAddEntryOpen = $event"
		>
			<form id="add-fam-entry-form" class="space-y-4 pt-1" @submit.prevent="submitAddEntry">
				<ErrorMessage v-if="entryError" :message="entryError" />
				<FormControl
					v-model="entryForm.member_type"
					type="combobox"
					trigger="button"
					label="Member Source"
					:options="['Family Member', 'Client']"
					@update:modelValue="entryForm.member_contact = ''"
				/>
				<FormControl
					v-model="entryForm.member_contact"
					type="combobox"
					trigger="button"
					label="Select Person"
					:options="
						entryForm.member_type === 'Client'
							? getClientOptionsForTarget('entry_member')
							: getFamilyMemberOptions('entry_member')
					"
					:placeholder="
						entryForm.member_type === 'Client'
							? '— Select Client —'
							: '— Select Family Member —'
					"
					required
				/>
				<FormControl
					v-model="entryForm.relation"
					type="combobox"
					trigger="button"
					label="Relationship to Family Head"
					:options="relationOptions"
					required
				/>
			</form>
			<template #actions="{ close }">
				<div class="flex items-center justify-end gap-2 w-full">
					<Button variant="outline" theme="gray" label="Cancel" @click="close" />
					<Button
						variant="solid"
						theme="blue"
						type="submit"
						form="add-fam-entry-form"
						label="Add to Family"
						:loading="savingEntry"
					/>
				</div>
			</template>
		</Dialog>

		<!-- MODAL: CREATE NEW INDEPENDENT FAMILY MEMBER (mounted after Family modals so it stacks on top) -->
		<Dialog
			:open="isNewMemberOpen"
			title="Add Family Member Record"
			message="A Family Member can exist independently without being a Client, or auto-link if strong identity match exists"
			icon="lucide-user-plus"
			theme="blue"
			size="lg"
			:dismissible="false"
			@update:open="handleNewMemberDialogChange"
		>
			<form id="new-fm-form" class="space-y-4 pt-1" @submit.prevent="submitNewMember">
				<ErrorMessage v-if="memberError" :message="memberError" />
				<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
					<FormControl
						v-model="memberForm.member_name"
						label="Member Name"
						placeholder="e.g. Anshika Bajpai"
						required
					/>
					<FormControl
						v-model="memberForm.relation"
						type="combobox"
						trigger="button"
						label="Default Relationship"
						:options="relationOptions"
					/>
				</div>
				<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
					<FormControl v-model="memberForm.dob" type="date" label="Date of Birth" />
					<FormControl
						v-model="memberForm.pan"
						label="PAN (Optional)"
						placeholder="ABCDE1234F"
						maxlength="10"
					/>
				</div>
				<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
					<FormControl
						v-model="memberForm.mobile_no"
						type="tel"
						label="Mobile Number"
						placeholder="10-digit mobile"
					/>
					<FormControl
						v-model="memberForm.email"
						type="email"
						label="Email Address"
						placeholder="name@example.com"
					/>
				</div>
			</form>
			<template #actions="{ close }">
				<div class="flex items-center justify-end gap-2 w-full">
					<Button variant="outline" theme="gray" label="Cancel" @click="close" />
					<Button
						variant="solid"
						theme="blue"
						type="submit"
						form="new-fm-form"
						label="Save Family Member"
						:loading="savingMember"
					/>
				</div>
			</template>
		</Dialog>

		<!-- Quick Add New Client Popup (Opens above Create Family Group / Add Member modal) -->
		<NewClientDialog
			v-model:open="showQuickClientModal"
			:dismissible="false"
			@created="handleQuickClientCreated"
		/>
	</div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
	Badge,
	Button,
	Dialog,
	ErrorMessage,
	FormControl,
	Spinner,
	TabButtons,
	TextInput,
	toast,
} from "frappe-ui";
import { useCrmStore } from "../composables/useCrmStore";
import { crmService } from "../services/crmService";
import ClientStatusBadge from "../components/shared/ClientStatusBadge.vue";
import NewClientDialog from "../components/modals/NewClientDialog.vue";

const props = defineProps({
	familyName: { type: String, default: "" },
});

const route = useRoute();
const router = useRouter();
const { state, loadCrmData, openNewClientModal, handleClientCreated } = useCrmStore();

const activeSubView = ref("families");
const searchTerm = ref("");
const selectedFamily = ref(null);
const selectedFamilyDetail = ref(null);
const loadingDetail = ref(false);

const isNewMemberOpen = ref(false);
const savingMember = ref(false);
const memberError = ref("");
const memberForm = ref({
	member_name: "",
	relation: "Spouse",
	dob: "",
	pan: "",
	mobile_no: "",
	email: "",
});

const isNewFamilyOpen = ref(false);
const savingFamily = ref(false);
const familyError = ref("");
const familyForm = ref({
	family_name: "",
	family_head: "",
	member_type: "Family Member",
	member_contact: "",
	relation: "Spouse",
});

const isAddEntryOpen = ref(false);
const savingEntry = ref(false);
const entryError = ref("");
const entryForm = ref({
	member_type: "Family Member",
	member_contact: "",
	relation: "Spouse",
});

const showQuickClientModal = ref(false);
const quickClientTarget = ref("");
const quickMemberTarget = ref("");

const filteredFamilies = computed(() => {
	const q = (searchTerm.value || state.searchQuery || "").trim().toLowerCase();
	if (!q) return state.families || [];
	return (state.families || []).filter(
		(f) =>
			(f.family_name && f.family_name.toLowerCase().includes(q)) ||
			(f.family_head_name && f.family_head_name.toLowerCase().includes(q)) ||
			(f.members || []).some((m) => m.display_name?.toLowerCase().includes(q))
	);
});

const filteredMembers = computed(() => {
	const q = (searchTerm.value || state.searchQuery || "").trim().toLowerCase();
	if (!q) return state.familyMembers || [];
	return (state.familyMembers || []).filter(
		(m) =>
			(m.member_name && m.member_name.toLowerCase().includes(q)) ||
			(m.pan && m.pan.toLowerCase().includes(q)) ||
			(m.mobile_no && m.mobile_no.toLowerCase().includes(q)) ||
			(m.email && m.email.toLowerCase().includes(q))
	);
});

function getClientOptionsForTarget(target, excludeClientId = "") {
	return [
		{ label: "— Select Client —", value: "" },
		...(state.clients || [])
			.filter((c) => !excludeClientId || c.name !== excludeClientId)
			.map((c) => ({
				label: `${c.client_name} (${c.status || "Active"})`,
				value: c.name,
			})),
		{
			type: "custom",
			key: `add-new-client-${target}`,
			label: "+ Add New Client...",
			icon: "lucide-user-plus",
			condition: () => true,
			onClick: () => openQuickNewClient(target),
		},
	];
}

const headClientOptions = computed(() => getClientOptionsForTarget("family_head"));

const familyMemberClientOptions = computed(() =>
	getClientOptionsForTarget("family_member", familyForm.value.family_head)
);

function getFamilyMemberOptions(target) {
	return [
		{ label: "— Select Family Member —", value: "" },
		...(state.familyMembers || []).map((fm) => ({
			label: `${fm.member_name} (${fm.status || "Not a Client"})`,
			value: fm.name,
		})),
		{
			type: "custom",
			key: `add-new-fm-${target}`,
			label: "+ Add New Family Member...",
			icon: "lucide-user-plus",
			condition: () => true,
			onClick: () => openQuickNewFamilyMember(target),
		},
	];
}

const relationOptions = computed(() => {
	const list = state.identityMasters?.relations || [
		"Spouse",
		"Husband",
		"Wife",
		"Father",
		"Mother",
		"Son",
		"Daughter",
		"Brother",
		"Sister",
		"Grandfather",
		"Grandmother",
		"Grandson",
		"Granddaughter",
	];
	return list;
});

async function loadFamilyDetail(fname) {
	if (!fname) return;
	loadingDetail.value = true;
	try {
		selectedFamilyDetail.value = await crmService.getFamilyDetails(fname);
		selectedFamily.value = { name: fname };
	} catch (err) {
		toast.error(err.message || "Failed to load family profile");
	} finally {
		loadingDetail.value = false;
	}
}

function selectFamily(fam) {
	selectedFamily.value = fam;
	router.replace(`/families/${encodeURIComponent(fam.name)}`);
	loadFamilyDetail(fam.name);
}

onMounted(() => {
	const target = props.familyName || route.params.familyName;
	if (target) {
		loadFamilyDetail(String(target));
	} else if (state.families?.length > 0) {
		loadFamilyDetail(state.families[0].name);
	}
});

watch(
	() => state.relationshipRefreshKey,
	() => {
		if (selectedFamily.value?.name) {
			loadFamilyDetail(selectedFamily.value.name);
		}
	}
);

watch(
	() => props.familyName || route.params.familyName,
	(fname) => {
		if (fname) {
			loadFamilyDetail(String(fname));
		}
	}
);

function handleConvertFamilyMember(member) {
	openNewClientModal({
		prefill: {
			client_name: member.display_name,
			dob: member.dob || "",
			pan: member.pan || "",
			primary_mobile: member.mobile_no || "",
			primary_email: member.email || "",
		},
		sourceDoctype: "Family Member",
		sourceName: member.member_contact,
	});
}

function handleConvertStandaloneMember(fm) {
	openNewClientModal({
		prefill: {
			client_name: fm.member_name,
			dob: fm.dob || "",
			pan: fm.pan || "",
			primary_mobile: fm.mobile_no || "",
			primary_email: fm.email || "",
		},
		sourceDoctype: "Family Member",
		sourceName: fm.name,
	});
}

function openAddMemberModal() {
	entryError.value = "";
	entryForm.value = { member_type: "Family Member", member_contact: "", relation: "Spouse" };
	isAddEntryOpen.value = true;
}

function openQuickNewClient(target) {
	quickClientTarget.value = target;
	showQuickClientModal.value = true;
}

function openQuickNewFamilyMember(target) {
	quickMemberTarget.value = target;
	memberError.value = "";
	isNewMemberOpen.value = true;
}

function handleNewMemberDialogChange(isOpen) {
	isNewMemberOpen.value = isOpen;
	if (!isOpen) {
		quickMemberTarget.value = "";
	}
}

async function handleQuickClientCreated(created) {
	if (!created?.name) return;
	const list = Array.isArray(state.clients) ? [...state.clients] : [];
	if (!list.some((c) => c.name === created.name)) {
		list.unshift({
			name: created.name,
			client_name: created.client_name || created.name,
			status: created.status || "Active",
			classification: created.classification || "Resident",
			type: created.type || "Individual",
		});
		state.clients = list;
	}
	handleClientCreated(created);

	if (quickClientTarget.value === "family_head") {
		familyForm.value.family_head = created.name;
	} else if (quickClientTarget.value === "family_member") {
		familyForm.value.member_type = "Client";
		familyForm.value.member_contact = created.name;
	} else if (quickClientTarget.value === "entry_member") {
		entryForm.value.member_type = "Client";
		entryForm.value.member_contact = created.name;
	}
	quickClientTarget.value = "";
	showQuickClientModal.value = false;
}

async function submitNewMember() {
	memberError.value = "";
	if (!memberForm.value.member_name.trim()) {
		memberError.value = "Member Name is required.";
		return;
	}
	savingMember.value = true;
	try {
		const created = await crmService.createFamilyMember(memberForm.value);
		const fmList = Array.isArray(state.familyMembers) ? [...state.familyMembers] : [];
		if (!fmList.some((fm) => fm.name === created.name)) {
			fmList.unshift({
				name: created.name,
				member_name: created.member_name,
				status: created.status || "Not a Client",
				relation: created.relation || "",
				dob: created.dob || "",
				pan: created.pan || "",
				mobile_no: created.mobile_no || "",
				email: created.email || "",
			});
			state.familyMembers = fmList;
		}
		if (quickMemberTarget.value === "family_member") {
			familyForm.value.member_type = "Family Member";
			familyForm.value.member_contact = created.name;
		} else if (quickMemberTarget.value === "entry_member") {
			entryForm.value.member_type = "Family Member";
			entryForm.value.member_contact = created.name;
		}
		quickMemberTarget.value = "";

		toast.success(`Family Member "${created.member_name}" saved (${created.status}).`);
		isNewMemberOpen.value = false;
		memberForm.value = {
			member_name: "",
			relation: "Spouse",
			dob: "",
			pan: "",
			mobile_no: "",
			email: "",
		};
		loadCrmData(true).catch(() => {});
	} catch (err) {
		memberError.value = err.message || "Failed to save family member.";
	} finally {
		savingMember.value = false;
	}
}

async function submitNewFamily() {
	familyError.value = "";
	if (!familyForm.value.family_name.trim() || !familyForm.value.family_head) {
		familyError.value = "Family Name and Family Head are required.";
		return;
	}
	if (!familyForm.value.member_contact) {
		familyError.value = "Select at least one family member.";
		return;
	}
	savingFamily.value = true;
	try {
		const detail = await crmService.createFamily({
			family_name: familyForm.value.family_name,
			family_head: familyForm.value.family_head,
			members: [
				{
					member_type: familyForm.value.member_type,
					member_contact: familyForm.value.member_contact,
					relation: familyForm.value.relation,
				},
			],
		});
		toast.success(`Family "${detail.family.family_name}" created.`);
		isNewFamilyOpen.value = false;
		await loadCrmData(true);
		selectedFamilyDetail.value = detail;
		selectedFamily.value = { name: detail.family.name };
	} catch (err) {
		familyError.value = err.message || "Failed to create family.";
	} finally {
		savingFamily.value = false;
	}
}

async function submitAddEntry() {
	entryError.value = "";
	if (!entryForm.value.member_contact || !selectedFamilyDetail.value?.family?.name) {
		entryError.value = "Select a person and relationship.";
		return;
	}
	savingEntry.value = true;
	try {
		selectedFamilyDetail.value = await crmService.addFamilyMemberEntry({
			family_name: selectedFamilyDetail.value.family.name,
			member_type: entryForm.value.member_type,
			member_contact: entryForm.value.member_contact,
			relation: entryForm.value.relation,
		});
		toast.success("Member added to Family.");
		isAddEntryOpen.value = false;
		await loadCrmData(true);
	} catch (err) {
		entryError.value = err.message || "Failed to add member.";
	} finally {
		savingEntry.value = false;
	}
}
</script>
