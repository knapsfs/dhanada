<template>
	<Dialog
		:open="open"
		title="Add Nominee to Client Holding"
		:message="`Assign nominees (combined share 100%) to one of ${clientDisplayName}'s investments or policies`"
		icon="lucide-shield-check"
		theme="blue"
		size="4xl"
		:dismissible="false"
		@update:open="emit('update:open', $event)"
	>
		<form id="add-client-nominee-form" class="space-y-4 pt-1" @submit.prevent="handleSubmit">
			<ErrorMessage v-if="error" :message="error" />

			<!-- Client Summary Banner -->
			<div
				class="rounded-6 border border-outline-blue-2 bg-surface-blue-1/40 p-3.5 flex items-center justify-between gap-3 flex-wrap"
			>
				<div>
					<span class="text-[11px] font-bold uppercase text-ink-gray-5 block">
						Investor (Primary Client)
					</span>
					<span class="text-sm font-bold text-ink-gray-9">
						{{ clientDisplayName }}
					</span>
				</div>
				<Badge
					:label="`Total Share: ${formatSharePercent(totalNomineeShare)}% / 100%`"
					:theme="totalShareBadgeTheme"
					variant="subtle"
					size="sm"
				/>
			</div>

			<div v-if="loadingInvestments" class="py-6 flex items-center justify-center gap-2">
				<Spinner class="size-5 text-[#032e92]" />
				<span class="text-xs text-ink-gray-6">Loading client holdings...</span>
			</div>

			<Alert
				v-else-if="clientInvestmentOptions.length <= 1"
				theme="amber"
				title="No Holdings Found for This Client"
			>
				{{ clientDisplayName }} does not have any investments or insurance policies yet.
				Add an investment from <strong>Investments &amp; Portfolio</strong> first, or
				assign a nominee while creating the holding.
			</Alert>

			<template v-else>
				<FormControl
					v-model="selectedKey"
					type="combobox"
					trigger="button"
					:label="`Select ${clientDisplayName}'s Investment / Policy`"
					:options="clientInvestmentOptions"
					required
				/>

				<Alert
					v-if="selectedInvestment?.nominees?.length"
					theme="blue"
					title="Existing Nominees Loaded"
				>
					Loaded {{ selectedInvestment.nominees.length }} existing nominee(s). You can
					edit shares, add more nominees, or replace them—combined share must equal 100%.
				</Alert>

				<!-- Nominee Selection + Share Split -->
				<div
					class="rounded-6 border border-outline-gray-2 bg-surface-gray-1/70 p-4 space-y-4"
				>
					<div class="flex items-center justify-between gap-2 flex-wrap">
						<div>
							<h4 class="text-xs font-bold uppercase tracking-wider text-ink-gray-9">
								Nominee &amp; Relationship Resolution
							</h4>
							<p class="text-xs text-ink-gray-6 mt-0.5">
								Relationship auto-populates from Family records. Combined share
								across all nominees must equal 100%.
							</p>
						</div>
						<Button
							type="button"
							size="sm"
							variant="outline"
							theme="blue"
							icon-left="lucide-plus"
							label="Add Nominee"
							@click="addNomineeRow"
						/>
					</div>

					<div class="space-y-3">
						<div
							v-for="(row, idx) in nominees"
							:key="row._key"
							:class="[
								'space-y-2',
								idx > 0 ? 'pt-3 border-t border-outline-gray-2' : '',
							]"
						>
							<ErrorMessage
								v-if="row.selfNominationError"
								:message="row.selfNominationError"
							/>

							<div class="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
								<div class="sm:col-span-3">
									<FormControl
										v-model="row.nominee_type"
										type="combobox"
										trigger="button"
										label="Nominee Source"
										:options="['Client', 'Nominee']"
										@update:modelValue="onNomineeTypeChange(idx)"
									/>
								</div>
								<div class="sm:col-span-4">
									<FormControl
										v-model="row.nominee_name"
										type="combobox"
										trigger="button"
										label="Select Person"
										:options="getNomineePersonOptions(idx)"
										:placeholder="
											row.nominee_type === 'Nominee'
												? '— Select Nominee —'
												: '— Select Client —'
										"
										@update:modelValue="onNomineePersonChange(idx)"
									/>
								</div>
								<div class="sm:col-span-3">
									<FormControl
										v-model="row.relation"
										type="combobox"
										trigger="button"
										label="Relationship"
										:options="relationOptions"
										:disabled="row.relationAutoLocked || row.checkingSelection"
										required
									/>
									<div class="mt-1.5">
										<Badge
											v-if="row.nominee_name && row.relationAutoLocked"
											label="Auto-resolved (Locked)"
											theme="green"
											variant="subtle"
											size="sm"
										/>
										<Badge
											v-else-if="row.nominee_name"
											label="Manual Selection"
											theme="gray"
											variant="subtle"
											size="sm"
										/>
									</div>
								</div>
								<div class="sm:col-span-2">
									<div class="flex items-end gap-1">
										<div class="flex-1 min-w-0">
											<FormControl
												v-model="row.share_percent"
												type="number"
												step="0.01"
												min="0"
												max="100"
												label="Share %"
												placeholder="e.g. 50"
												required
											/>
										</div>
										<Button
											v-if="nominees.length > 1"
											type="button"
											variant="ghost"
											theme="red"
											size="sm"
											icon="lucide-trash-2"
											aria-label="Remove nominee"
											@click="removeNomineeRow(idx)"
										/>
									</div>
									<p
										v-if="nominees.length === 1"
										class="text-[11px] text-ink-gray-5 mt-1"
									>
										Default 100% for single nominee
									</p>
								</div>
							</div>
						</div>
					</div>

					<ErrorMessage v-if="liveShareWarning" :message="liveShareWarning" />
				</div>
			</template>
		</form>

		<template #actions="{ close }">
			<div class="flex items-center justify-end gap-2 w-full">
				<Button
					variant="outline"
					theme="gray"
					label="Cancel"
					:disabled="submitting"
					@click="close"
				/>
				<Button
					variant="solid"
					theme="blue"
					type="submit"
					form="add-client-nominee-form"
					label="Save Nominee"
					icon-left="lucide-check"
					:loading="submitting"
					:disabled="
						clientInvestmentOptions.length <= 1 ||
						hasSelfNominationError ||
						isCheckingAnySelection
					"
				/>
			</div>
		</template>
	</Dialog>

	<!-- Quick Add New Nominee Popup -->
	<Dialog
		:open="showQuickNomineeModal"
		title="Quick Add New Nominee"
		message="Creates a standalone Nominee (auto-links if PAN/contact matches an existing Client) and selects them"
		icon="lucide-user-plus"
		theme="blue"
		size="2xl"
		:dismissible="false"
		@update:open="handleQuickNomineeOpenChange"
	>
		<form
			id="holding-quick-nominee-form"
			class="space-y-4 pt-1"
			@submit.prevent="handleCreateQuickNominee"
		>
			<ErrorMessage v-if="quickNomineeError" :message="quickNomineeError" />
			<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
				<FormControl
					v-model="quickNomineeForm.nominee_name"
					label="Nominee Full Name *"
					placeholder="e.g. Anshika Bajpai"
					required
				/>
				<FormControl
					v-model="quickNomineeForm.relation"
					type="combobox"
					trigger="button"
					label="Default Relationship"
					:options="relationOptions"
				/>
				<FormControl v-model="quickNomineeForm.dob" type="date" label="Date of Birth" />
				<FormControl
					v-model="quickNomineeForm.pan"
					label="PAN (Optional)"
					placeholder="ABCDE1234F"
					maxlength="10"
				/>
				<FormControl
					v-model="quickNomineeForm.mobile_no"
					type="tel"
					label="Mobile Number"
					placeholder="10-digit mobile"
				/>
				<FormControl
					v-model="quickNomineeForm.email"
					type="email"
					label="Email Address"
					placeholder="name@example.com"
				/>
			</div>
		</form>

		<template #actions>
			<div class="flex items-center justify-end gap-2 w-full">
				<Button
					type="button"
					variant="solid"
					theme="blue"
					icon-left="lucide-check"
					label="Create & Select Nominee"
					:loading="creatingNominee"
					@click="handleCreateQuickNominee"
				/>
			</div>
		</template>
	</Dialog>

	<!-- Quick Add New Client Popup -->
	<NewClientDialog
		v-model:open="showNewClientModal"
		:dismissible="false"
		@created="handleQuickClientCreated"
	/>
</template>

<script setup>
import { ref, computed, watch, nextTick } from "vue";
import {
	Alert,
	Badge,
	Button,
	Dialog,
	ErrorMessage,
	FormControl,
	Spinner,
	toast,
} from "frappe-ui";
import { crmService } from "../../services/crmService";
import { useCrmStore } from "../../composables/useCrmStore";
import {
	formatSharePercent,
	sumNomineeShares,
	validateNomineeRows,
} from "../../utils/nomineeShareUtils";
import NewClientDialog from "./NewClientDialog.vue";

const props = defineProps({
	open: { type: Boolean, default: false },
	clientName: { type: String, required: true },
	clientDisplayName: { type: String, default: "Client" },
});

const emit = defineEmits(["update:open", "saved"]);

const { state, loadCrmData, handleClientCreated } = useCrmStore();

let nextRowKey = 1;

const investments = ref([]);
const loadingInvestments = ref(false);
const selectedKey = ref("");
const nominees = ref([createInitialNominee(100)]);
const activeNomineeRowIndex = ref(0);
const submitting = ref(false);
const error = ref("");

const showQuickNomineeModal = ref(false);
const showNewClientModal = ref(false);
const creatingNominee = ref(false);
const quickNomineeError = ref("");
const quickNomineeForm = ref(createInitialQuickNomineeForm());

function createInitialNominee(defaultShare = "") {
	return {
		_key: nextRowKey++,
		nominee_type: "Client",
		nominee_name: "",
		relation: "",
		share_percent: defaultShare,
		relationAutoLocked: false,
		selfNominationError: "",
		checkingSelection: false,
	};
}

function createInitialQuickNomineeForm() {
	return {
		nominee_name: "",
		relation: "",
		dob: "",
		pan: "",
		mobile_no: "",
		email: "",
	};
}

const clientInvestments = computed(() =>
	(investments.value || []).filter((inv) => inv.client === props.clientName)
);

const clientInvestmentOptions = computed(() => [
	{ label: "— Select Holding —", value: "" },
	...clientInvestments.value.map((inv) => {
		const dt = inv.doctype || inv.parenttype;
		return {
			label: `${inv.category}: ${inv.provider || inv.name} (#${
				inv.reference_no || inv.name
			})`,
			value: `${dt}:::${inv.name}`,
		};
	}),
]);

const selectedInvestment = computed(() => {
	if (!selectedKey.value) return null;
	return clientInvestments.value.find(
		(inv) => `${inv.doctype || inv.parenttype}:::${inv.name}` === selectedKey.value
	);
});

const totalNomineeShare = computed(() => sumNomineeShares(nominees.value));

const totalShareBadgeTheme = computed(() => {
	const total = totalNomineeShare.value;
	return Math.round(total * 10000) === 1000000 ? "green" : "red";
});

const shareValidation = computed(() =>
	validateNomineeRows(nominees.value, { requireAtLeastOne: true })
);

const liveShareWarning = computed(() => {
	if (!nominees.value.some((r) => Boolean(r.nominee_name))) return "";
	if (Math.round(totalNomineeShare.value * 10000) !== 1000000) {
		return `Total nominee share must equal 100% (currently ${formatSharePercent(
			totalNomineeShare.value
		)}%).`;
	}
	return "";
});

const hasSelfNominationError = computed(() =>
	nominees.value.some((r) => Boolean(r.selfNominationError))
);

const isCheckingAnySelection = computed(() =>
	nominees.value.some((r) => Boolean(r.checkingSelection))
);

function getNomineePersonOptions(rowIndex) {
	const currentRow = nominees.value[rowIndex];
	const otherSelectedKeys = new Set(
		nominees.value
			.filter((r, i) => i !== rowIndex && r.nominee_name)
			.map((r) => `${r.nominee_type}:::${r.nominee_name}`)
	);

	if (currentRow?.nominee_type === "Nominee") {
		return [
			{ label: "— Select Nominee —", value: "" },
			...(state.nominees || [])
				.filter((n) => !otherSelectedKeys.has(`Nominee:::${n.name}`))
				.map((n) => ({
					label: `${n.nominee_name} (${n.status || "Not a Client"})`,
					value: n.name,
				})),
			{
				type: "custom",
				key: `add-new-nominee-${rowIndex}`,
				label: "+ Add New Nominee...",
				icon: "lucide-user-plus",
				condition: () => true,
				onClick: () => openQuickNomineeDialog(rowIndex),
			},
		];
	}
	return [
		{ label: "— Select Client —", value: "" },
		...(state.clients || [])
			.filter(
				(c) => c.name !== props.clientName && !otherSelectedKeys.has(`Client:::${c.name}`)
			)
			.map((c) => ({
				label: `${c.client_name} (${c.status || "Active"})`,
				value: c.name,
			})),
		{
			type: "custom",
			key: `add-new-client-${rowIndex}`,
			label: "+ Add New Client...",
			icon: "lucide-user-plus",
			condition: () => true,
			onClick: () => openNewClientModalForNominee(rowIndex),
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
	];
	return [
		{ label: "— Select Relationship —", value: "" },
		...list.map((r) => ({ label: r, value: r })),
	];
});

async function loadInvestments() {
	loadingInvestments.value = true;
	error.value = "";
	try {
		const rows = await crmService.getInvestments();
		investments.value = Array.isArray(rows) ? rows : [];
		if (clientInvestments.value.length === 1) {
			const only = clientInvestments.value[0];
			selectedKey.value = `${only.doctype || only.parenttype}:::${only.name}`;
		}
	} catch (err) {
		error.value = err.message || "Failed to load client holdings.";
	} finally {
		loadingInvestments.value = false;
	}
}

watch(
	() => props.open,
	(isOpen) => {
		if (isOpen) {
			selectedKey.value = "";
			nominees.value = [createInitialNominee(100)];
			activeNomineeRowIndex.value = 0;
			error.value = "";
			showQuickNomineeModal.value = false;
			showNewClientModal.value = false;
			quickNomineeError.value = "";
			quickNomineeForm.value = createInitialQuickNomineeForm();
			loadInvestments();
		}
	}
);

watch(selectedInvestment, (inv) => {
	error.value = "";
	if (inv?.nominees?.length) {
		nominees.value = inv.nominees.map((n) => ({
			_key: nextRowKey++,
			nominee_type: n.nominee_type || "Client",
			nominee_name: n.nominee_name || "",
			relation: n.relation || "",
			share_percent:
				n.share_percent !== undefined && n.share_percent !== null ? n.share_percent : 100,
			relationAutoLocked: false,
			selfNominationError: "",
			checkingSelection: false,
		}));
		nominees.value.forEach((_, idx) => {
			checkNomineeRowSelection(idx);
		});
	} else {
		nominees.value = [createInitialNominee(100)];
	}
});

function addNomineeRow() {
	nominees.value.push(createInitialNominee(""));
}

function removeNomineeRow(idx) {
	if (nominees.value.length <= 1) return;
	nominees.value.splice(idx, 1);
	if (
		nominees.value.length === 1 &&
		!nominees.value[0].nominee_name &&
		(nominees.value[0].share_percent === "" || nominees.value[0].share_percent === null)
	) {
		nominees.value[0].share_percent = 100;
	}
}

function onNomineeTypeChange(idx) {
	const row = nominees.value[idx];
	if (!row) return;
	row.nominee_name = "";
	row.relation = "";
	row.relationAutoLocked = false;
	row.selfNominationError = "";
}

function onNomineePersonChange(idx) {
	checkNomineeRowSelection(idx);
}

async function checkNomineeRowSelection(idx) {
	const row = nominees.value[idx];
	if (!row) return;
	row.selfNominationError = "";
	if (!row.nominee_name) {
		row.relation = "";
		row.relationAutoLocked = false;
		return;
	}
	row.checkingSelection = true;
	try {
		const res = await crmService.checkNomineeSelection(
			props.clientName,
			row.nominee_type,
			row.nominee_name
		);
		if (res.is_self) {
			row.selfNominationError =
				res.message ||
				"An investor cannot be their own nominee. Please select another person.";
			row.nominee_name = "";
			row.relation = "";
			row.relationAutoLocked = false;
			return;
		}
		if (res.found && res.relation) {
			row.relation = res.relation;
			row.relationAutoLocked = true;
		} else {
			row.relationAutoLocked = false;
		}
	} catch (err) {
		console.warn("Nominee check failed:", err);
		row.relationAutoLocked = false;
	} finally {
		row.checkingSelection = false;
	}
}

function openQuickNomineeDialog(rowIndex = 0) {
	activeNomineeRowIndex.value = typeof rowIndex === "number" ? rowIndex : 0;
	quickNomineeError.value = "";
	showQuickNomineeModal.value = true;
}

function openNewClientModalForNominee(rowIndex = 0) {
	activeNomineeRowIndex.value = typeof rowIndex === "number" ? rowIndex : 0;
	showNewClientModal.value = true;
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

	const targetIdx = activeNomineeRowIndex.value;
	const row = nominees.value[targetIdx] || nominees.value[0];
	if (row) {
		if (row.nominee_type !== "Client") {
			row.nominee_type = "Client";
			await nextTick();
		}
		row.nominee_name = created.name;
		await checkNomineeRowSelection(targetIdx);
	}
	showNewClientModal.value = false;
}

function handleQuickNomineeOpenChange(isOpen) {
	if (!isOpen) {
		showQuickNomineeModal.value = false;
		quickNomineeError.value = "";
		quickNomineeForm.value = createInitialQuickNomineeForm();
	}
}

async function handleCreateQuickNominee() {
	quickNomineeError.value = "";
	const trimmedName = (quickNomineeForm.value.nominee_name || "").trim();
	if (!trimmedName) {
		quickNomineeError.value = "Nominee Full Name is required.";
		return;
	}

	creatingNominee.value = true;
	try {
		let mob = (quickNomineeForm.value.mobile_no || "").trim();
		if (mob && !mob.startsWith("+")) {
			const digits = mob.replace(/\D/g, "");
			if (digits.length === 10) {
				mob = `+91-${digits}`;
			}
		}
		const created = await crmService.createNominee({
			...quickNomineeForm.value,
			nominee_name: trimmedName,
			mobile_no: mob,
		});

		const list = Array.isArray(state.nominees) ? [...state.nominees] : [];
		if (!list.some((n) => n.name === created.name)) {
			list.unshift({
				name: created.name,
				nominee_name: created.nominee_name,
				status: created.status || "Not a Client",
				relation: created.relation || "",
				dob: created.dob || "",
				pan: created.pan || "",
				mobile_no: created.mobile_no || "",
				email: created.email || "",
			});
			state.nominees = list;
		}

		const targetIdx = activeNomineeRowIndex.value;
		const row = nominees.value[targetIdx] || nominees.value[0];
		if (row) {
			if (row.nominee_type !== "Nominee") {
				row.nominee_type = "Nominee";
				await nextTick();
			}
			row.relation = created.relation || quickNomineeForm.value.relation || "";
			row.nominee_name = created.name;
			await checkNomineeRowSelection(targetIdx);
		}

		showQuickNomineeModal.value = false;
		quickNomineeForm.value = createInitialQuickNomineeForm();
		toast.success(`Nominee "${created.nominee_name}" created and selected.`);
		loadCrmData(true).catch(() => {});
	} catch (err) {
		quickNomineeError.value = err.message || "Failed to create nominee.";
	} finally {
		creatingNominee.value = false;
	}
}

async function handleSubmit() {
	error.value = "";
	if (!selectedInvestment.value) {
		error.value = "Please select one of the client's holdings.";
		return;
	}
	if (hasSelfNominationError.value) {
		error.value =
			nominees.value.find((r) => r.selfNominationError)?.selfNominationError ||
			"Self-nomination is not allowed.";
		return;
	}
	if (!shareValidation.value.valid) {
		error.value = shareValidation.value.error;
		return;
	}

	submitting.value = true;
	try {
		await crmService.assignInvestmentNominee({
			investment_doctype:
				selectedInvestment.value.doctype || selectedInvestment.value.parenttype,
			investment_name: selectedInvestment.value.name,
			nominees: nominees.value
				.filter((r) => Boolean(r.nominee_name))
				.map((r) => ({
					nominee_type: r.nominee_type,
					nominee_name: r.nominee_name,
					relation: r.relation,
					share_percent: Number(r.share_percent),
				})),
		});
		toast.success("Nominees updated on client holding.");
		emit("saved");
		emit("update:open", false);
	} catch (err) {
		error.value = err.message || "Failed to assign nominees.";
	} finally {
		submitting.value = false;
	}
}
</script>
