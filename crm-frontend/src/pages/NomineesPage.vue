<template>
	<div class="space-y-6">
		<!-- Top Toolbar -->
		<div class="crm-card p-4 sm:p-5 flex items-center justify-between gap-4 flex-wrap">
			<div class="flex-1 min-w-[240px] max-w-md">
				<TextInput
					v-model="searchTerm"
					type="search"
					size="md"
					variant="outline"
					placeholder="Search nominees by name, PAN, mobile, or email..."
				>
					<template #prefix>
						<span class="lucide-search size-3.5 text-ink-gray-5" aria-hidden="true" />
					</template>
				</TextInput>
			</div>

			<div class="flex items-center gap-3">
				<span class="text-xs font-semibold text-ink-gray-6">
					Showing
					<strong class="text-ink-gray-9">{{ filteredNominees.length }}</strong> Nominees
				</span>
				<Button
					variant="solid"
					theme="blue"
					size="sm"
					icon-left="lucide-plus"
					label="Add Nominee"
					@click="isNewNomineeOpen = true"
				/>
			</div>
		</div>

		<!-- Master-Detail Layout -->
		<div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
			<!-- Nominees List -->
			<div class="lg:col-span-5 crm-card overflow-hidden flex flex-col">
				<div
					class="px-5 py-3.5 border-b border-outline-gray-1 bg-surface-gray-1 flex items-center justify-between"
				>
					<h3 class="text-xs font-bold uppercase tracking-wider text-ink-gray-7">
						Nominee Directory
					</h3>
					<span class="text-xs text-ink-gray-6">Central Identity Synced</span>
				</div>

				<div
					v-if="filteredNominees.length === 0"
					class="p-10 text-center text-xs text-ink-gray-5"
				>
					No nominees found. Add a Nominee record or select Clients during investment
					creation.
				</div>

				<div v-else class="divide-y divide-outline-gray-1 max-h-[680px] overflow-y-auto">
					<button
						v-for="nom in filteredNominees"
						:key="nom.name"
						type="button"
						:class="[
							'w-full text-left p-4 transition-colors flex items-start justify-between gap-3 cursor-pointer',
							selectedNominee?.name === nom.name
								? 'bg-surface-blue-1/70 border-l-4 border-[#032e92]'
								: 'hover:bg-surface-gray-1/70',
						]"
						@click="selectNominee(nom)"
					>
						<div class="min-w-0 space-y-1">
							<div class="flex items-center gap-2 flex-wrap">
								<span class="font-bold text-sm text-ink-gray-9 truncate">
									{{ nom.nominee_name }}
								</span>
								<ClientStatusBadge :status="nom.status" />
							</div>
							<div class="text-xs text-ink-gray-6 flex items-center gap-2 flex-wrap">
								<span v-if="nom.relation">{{ nom.relation }}</span>
								<span v-if="nom.pan">· PAN: {{ nom.pan }}</span>
								<span v-if="nom.mobile_no">· {{ nom.mobile_no }}</span>
							</div>
						</div>

						<Badge
							:label="`${nom.nomination_count || 0} inv`"
							theme="blue"
							variant="subtle"
							size="sm"
							class="shrink-0"
						/>
					</button>
				</div>
			</div>

			<!-- Nominee Profile Detail -->
			<div class="lg:col-span-7 crm-card p-5 sm:p-6 space-y-5">
				<div v-if="loadingDetail" class="py-12 flex flex-col items-center justify-center">
					<Spinner class="size-6 text-[#032e92] mb-2" />
					<p class="text-xs text-ink-gray-6">Loading nominee profile...</p>
				</div>

				<div v-else-if="!nomineeDetail" class="py-14 text-center space-y-2">
					<span
						class="lucide-shield-check size-8 text-ink-gray-4 mx-auto block"
						aria-hidden="true"
					/>
					<p class="text-sm font-bold text-ink-gray-8">
						Select a Nominee to view profile
					</p>
					<p class="text-xs text-ink-gray-5">
						Inspect personal information, Client linkage status, Investments nominated
						in, and Convert to Client action.
					</p>
				</div>

				<template v-else>
					<!-- Header + Client Identity Status -->
					<div
						class="flex items-start justify-between gap-4 flex-wrap pb-4 border-b border-outline-gray-1"
					>
						<div>
							<div class="flex items-center gap-2 flex-wrap">
								<span
									class="text-[11px] font-bold uppercase tracking-wider text-[#032e92]"
								>
									Nominee Profile · {{ nomineeDetail.nominee.name }}
								</span>
								<ClientStatusBadge :status="nomineeDetail.nominee.status" />
							</div>
							<h2 class="text-xl font-extrabold text-ink-gray-9 mt-1">
								{{ nomineeDetail.nominee.nominee_name }}
							</h2>
						</div>

						<div class="flex items-center gap-2 shrink-0">
							<Button
								v-if="nomineeDetail.nominee.client"
								variant="outline"
								theme="blue"
								size="sm"
								icon-right="lucide-external-link"
								:label="`Client: ${
									nomineeDetail.nominee.linked_client_name ||
									nomineeDetail.nominee.client
								}`"
								@click="
									router.push(
										`/clients/${encodeURIComponent(
											nomineeDetail.nominee.client
										)}`
									)
								"
							/>
							<Button
								v-else
								variant="solid"
								theme="blue"
								size="sm"
								icon-left="lucide-user-plus"
								label="Convert to Client"
								@click="handleConvertNominee(nomineeDetail.nominee)"
							/>
						</div>
					</div>

					<!-- Personal Info Grid -->
					<div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
						<div class="bg-surface-gray-1 p-3 rounded-6 border border-outline-gray-1">
							<span class="text-[10px] font-bold uppercase text-ink-gray-5 block">
								Relationship
							</span>
							<span class="text-xs font-bold text-ink-gray-9 mt-1 block">
								{{ nomineeDetail.nominee.relation || "Not specified" }}
							</span>
						</div>
						<div class="bg-surface-gray-1 p-3 rounded-6 border border-outline-gray-1">
							<span class="text-[10px] font-bold uppercase text-ink-gray-5 block">
								PAN
							</span>
							<span class="text-xs font-mono font-bold text-ink-gray-9 mt-1 block">
								{{ nomineeDetail.nominee.pan || "—" }}
							</span>
						</div>
						<div class="bg-surface-gray-1 p-3 rounded-6 border border-outline-gray-1">
							<span class="text-[10px] font-bold uppercase text-ink-gray-5 block">
								Date of Birth
							</span>
							<span class="text-xs font-bold text-ink-gray-9 mt-1 block">
								{{ nomineeDetail.nominee.dob || "—" }}
							</span>
						</div>
						<div class="bg-surface-gray-1 p-3 rounded-6 border border-outline-gray-1">
							<span class="text-[10px] font-bold uppercase text-ink-gray-5 block">
								Contact
							</span>
							<span class="text-xs font-bold text-ink-gray-9 mt-1 block truncate">
								{{
									nomineeDetail.nominee.mobile_no ||
									nomineeDetail.nominee.email ||
									"—"
								}}
							</span>
						</div>
					</div>

					<!-- Investments Where Nominated -->
					<div class="space-y-3">
						<h3 class="text-xs font-bold uppercase tracking-wider text-ink-gray-7">
							Investments Where Nominated ({{ nomineeDetail.appearances.length }})
						</h3>

						<div
							v-if="nomineeDetail.appearances.length === 0"
							class="p-6 text-center rounded-6 bg-surface-gray-1 text-xs text-ink-gray-5"
						>
							This nominee has not been assigned to any investments or insurance
							policies yet.
						</div>

						<div v-else class="space-y-2.5">
							<div
								v-for="app in nomineeDetail.appearances"
								:key="app.entry_name"
								class="p-3.5 rounded-6 border border-outline-gray-2 bg-white flex items-center justify-between gap-3 flex-wrap"
							>
								<div class="space-y-1">
									<div class="flex items-center gap-2 flex-wrap">
										<Badge
											:label="app.category"
											theme="blue"
											variant="subtle"
											size="sm"
										/>
										<span class="text-xs font-extrabold text-ink-gray-9">
											{{ app.provider || app.parent }}
										</span>
										<span class="text-xs text-ink-gray-5 font-mono">
											#{{ app.reference_no }}
										</span>
									</div>
									<div class="text-xs text-ink-gray-6">
										Investor:
										<button
											v-if="app.investor_client"
											type="button"
											class="font-bold text-[#032e92] hover:underline cursor-pointer"
											@click="
												router.push(
													`/clients/${encodeURIComponent(
														app.investor_client
													)}`
												)
											"
										>
											{{ app.investor_name }}
										</button>
										<span v-else>{{ app.investor_name }}</span>
										· Relation: <strong>{{ app.relation || "—" }}</strong>
									</div>
								</div>

								<Badge
									:label="`${app.share_percent}% Share`"
									theme="green"
									variant="subtle"
									size="sm"
								/>
							</div>
						</div>
					</div>
				</template>
			</div>
		</div>

		<!-- MODAL: NEW NOMINEE -->
		<Dialog
			:open="isNewNomineeOpen"
			title="Add Nominee Record"
			message="Create an independent Nominee record (automatically links if a matching Client exists)"
			icon="lucide-user-plus"
			theme="blue"
			size="lg"
			@update:open="isNewNomineeOpen = $event"
		>
			<form id="new-nominee-form" class="space-y-4 pt-1" @submit.prevent="submitNewNominee">
				<ErrorMessage v-if="nomineeError" :message="nomineeError" />
				<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
					<FormControl
						v-model="nomineeForm.nominee_name"
						label="Nominee Full Name"
						placeholder="e.g. Anshika Bajpai"
						required
					/>
					<FormControl
						v-model="nomineeForm.relation"
						type="combobox"
						trigger="button"
						label="Default Relationship"
						:options="relationOptions"
					/>
				</div>
				<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
					<FormControl v-model="nomineeForm.dob" type="date" label="Date of Birth" />
					<FormControl
						v-model="nomineeForm.pan"
						label="PAN (Optional)"
						placeholder="ABCDE1234F"
						maxlength="10"
					/>
				</div>
				<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
					<FormControl
						v-model="nomineeForm.mobile_no"
						type="tel"
						label="Mobile Number"
						placeholder="10-digit mobile"
					/>
					<FormControl
						v-model="nomineeForm.email"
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
						form="new-nominee-form"
						label="Save Nominee"
						:loading="savingNominee"
					/>
				</div>
			</template>
		</Dialog>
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
	TextInput,
	toast,
} from "frappe-ui";
import { useCrmStore } from "../composables/useCrmStore";
import { crmService } from "../services/crmService";
import ClientStatusBadge from "../components/shared/ClientStatusBadge.vue";

const props = defineProps({
	nomineeName: { type: String, default: "" },
});

const route = useRoute();
const router = useRouter();
const { state, loadCrmData, openNewClientModal } = useCrmStore();

const searchTerm = ref("");
const selectedNominee = ref(null);
const nomineeDetail = ref(null);
const loadingDetail = ref(false);

const isNewNomineeOpen = ref(false);
const savingNominee = ref(false);
const nomineeError = ref("");
const nomineeForm = ref({
	nominee_name: "",
	relation: "Spouse",
	dob: "",
	pan: "",
	mobile_no: "",
	email: "",
});

const filteredNominees = computed(() => {
	const q = (searchTerm.value || state.searchQuery || "").trim().toLowerCase();
	if (!q) return state.nominees || [];
	return (state.nominees || []).filter(
		(n) =>
			(n.nominee_name && n.nominee_name.toLowerCase().includes(q)) ||
			(n.pan && n.pan.toLowerCase().includes(q)) ||
			(n.mobile_no && n.mobile_no.toLowerCase().includes(q)) ||
			(n.email && n.email.toLowerCase().includes(q))
	);
});

const relationOptions = computed(() => {
	return (
		state.identityMasters?.relations || [
			"Spouse",
			"Husband",
			"Wife",
			"Father",
			"Mother",
			"Son",
			"Daughter",
			"Brother",
			"Sister",
		]
	);
});

async function loadNomineeDetail(name) {
	if (!name) return;
	loadingDetail.value = true;
	try {
		nomineeDetail.value = await crmService.getNomineeDetails(name);
		selectedNominee.value = { name };
	} catch (err) {
		toast.error(err.message || "Failed to load nominee details");
	} finally {
		loadingDetail.value = false;
	}
}

function selectNominee(nom) {
	selectedNominee.value = nom;
	router.replace(`/nominees/${encodeURIComponent(nom.name)}`);
	loadNomineeDetail(nom.name);
}

onMounted(() => {
	const target = props.nomineeName || route.params.nomineeName;
	if (target) {
		loadNomineeDetail(String(target));
	} else if (state.nominees?.length > 0) {
		loadNomineeDetail(state.nominees[0].name);
	}
});

watch(
	() => state.relationshipRefreshKey,
	() => {
		if (selectedNominee.value?.name) {
			loadNomineeDetail(selectedNominee.value.name);
		}
	}
);

watch(
	() => props.nomineeName || route.params.nomineeName,
	(name) => {
		if (name) {
			loadNomineeDetail(String(name));
		}
	}
);

function handleConvertNominee(nom) {
	openNewClientModal({
		prefill: {
			client_name: nom.nominee_name,
			dob: nom.dob || "",
			pan: nom.pan || "",
			primary_mobile: nom.mobile_no || "",
			primary_email: nom.email || "",
		},
		sourceDoctype: "Nominee",
		sourceName: nom.name,
	});
}

async function submitNewNominee() {
	nomineeError.value = "";
	if (!nomineeForm.value.nominee_name.trim()) {
		nomineeError.value = "Nominee Name is required.";
		return;
	}
	savingNominee.value = true;
	try {
		const created = await crmService.createNominee(nomineeForm.value);
		toast.success(`Nominee "${created.nominee_name}" saved (${created.status}).`);
		isNewNomineeOpen.value = false;
		nomineeForm.value = {
			nominee_name: "",
			relation: "Spouse",
			dob: "",
			pan: "",
			mobile_no: "",
			email: "",
		};
		await loadCrmData(true);
		loadNomineeDetail(created.name);
	} catch (err) {
		nomineeError.value = err.message || "Failed to save nominee.";
	} finally {
		savingNominee.value = false;
	}
}
</script>
