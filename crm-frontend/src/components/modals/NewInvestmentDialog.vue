<template>
	<Dialog
		:open="open"
		title="Add Investment / Policy Record"
		message="Create holding with automatic Family relationship resolution, self-nomination guard, and 100% single-nominee share"
		icon="lucide-briefcase"
		theme="blue"
		size="2xl"
		@update:open="emit('update:open', $event)"
	>
		<form id="new-investment-form" class="space-y-5 pt-1" @submit.prevent="handleSubmit">
			<ErrorMessage v-if="error" :message="error" />

			<!-- Section 1: Holder & Product Type -->
			<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
				<FormControl
					v-model="form.investment_doctype"
					type="select"
					label="Product Category"
					:options="INVESTMENT_TYPES"
					required
				/>
				<FormControl
					v-model="form.client"
					type="select"
					label="Investor (Primary Client)"
					:options="clientOptions"
					required
				/>
			</div>

			<!-- Category-Specific Fields -->
			<div v-if="form.investment_doctype === 'MF Folio'" class="space-y-4">
				<div class="grid grid-cols-1 sm:grid-cols-4 gap-4">
					<div class="sm:col-span-2">
						<FormControl
							v-model="form.provider"
							type="select"
							label="AMC / Fund House"
							:options="providerOptions"
							required
						/>
					</div>
					<FormControl
						v-model="form.holding_type"
						type="select"
						label="Holding Type"
						:options="holdingTypeOptions"
						:disabled="isMinorInvestor"
					/>
					<FormControl
						v-model="form.folio_number"
						label="Folio Number (Digits)"
						placeholder="e.g. 91028374"
						:required="form.is_existing_folio"
					/>
				</div>
				<div class="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
					<FormControl
						v-model="form.folio_check_digits"
						type="number"
						label="Folio Check Digits (Optional)"
						placeholder="2 digits after /"
					/>
					<div class="pt-4">
						<Checkbox v-model="form.through_us" label="Through Us (MFD)" />
					</div>
					<div class="pt-4">
						<Checkbox
							v-model="form.is_existing_folio"
							label="Existing Folio (Transfer / Track)"
						/>
					</div>
				</div>
			</div>

			<div
				v-else-if="form.investment_doctype === 'Fixed Investment'"
				class="grid grid-cols-1 sm:grid-cols-3 gap-4"
			>
				<FormControl
					v-model="form.investment_type"
					type="select"
					label="Instrument Type"
					:options="['FD', 'BOND', 'NCD']"
					required
				/>
				<FormControl
					v-model="form.provider"
					type="select"
					label="Issuer / Provider"
					:options="providerOptions"
					required
				/>
				<FormControl
					v-model="form.investment_mode"
					type="select"
					label="Payout / Mode"
					:options="['Cumulative', 'Monthly', 'Quarterly', 'Half Yearly', 'Yearly']"
					required
				/>
				<FormControl
					v-model="form.scheme_name"
					label="Scheme / Series (Optional)"
					placeholder="e.g. Corporate FD / 54EC Bond"
				/>
				<FormControl
					v-model="form.holding_type"
					type="select"
					label="Holding Type"
					:options="holdingTypeOptions"
					:disabled="isMinorInvestor"
				/>
				<FormControl
					v-model="form.amount"
					type="number"
					label="Principal Amount (₹)"
					placeholder="e.g. 500000"
					required
				/>
				<FormControl
					v-model="form.period"
					type="number"
					label="Tenure (Months)"
					placeholder="e.g. 36"
					required
				/>
				<FormControl
					v-model="form.roi"
					type="number"
					step="0.01"
					label="ROI (% p.a.)"
					placeholder="e.g. 7.75"
				/>
				<FormControl
					v-model="form.account_number"
					label="Certificate / FD No."
					placeholder="Optional reference"
				/>
			</div>

			<div
				v-else-if="form.investment_doctype === 'Post Office Investment'"
				class="grid grid-cols-1 sm:grid-cols-3 gap-4"
			>
				<FormControl
					v-model="form.scheme_name"
					type="select"
					label="Scheme Name"
					:options="poSchemeOptions"
					required
				/>
				<FormControl
					v-model="form.submit_branch"
					label="Submit Branch"
					placeholder="e.g. GPO / Post Office branch"
				/>
				<FormControl
					v-model="form.amount"
					type="number"
					label="Amount (₹)"
					placeholder="e.g. 200000"
					required
				/>
				<FormControl
					v-model="form.holding_type"
					type="select"
					label="Holding Type"
					:options="holdingTypeOptions"
					:disabled="isMinorInvestor"
				/>
				<FormControl
					v-model="form.period"
					type="number"
					label="Period (Months)"
					required
				/>
				<FormControl v-model="form.roi" type="number" step="0.01" label="ROI (% p.a.)" />
				<FormControl
					v-model="form.account_number"
					label="Account Number"
					placeholder="Optional PO account no."
				/>
			</div>

			<div
				v-else-if="form.investment_doctype === 'Demat Account'"
				class="grid grid-cols-1 sm:grid-cols-3 gap-4"
			>
				<FormControl
					v-model="form.provider"
					type="select"
					label="Depository Participant"
					:options="providerOptions"
					required
				/>
				<FormControl
					v-model="form.dp_type"
					type="select"
					label="DP Type"
					:options="['CDSL', 'NSDL']"
					required
				/>
				<FormControl
					v-model="form.dp_id"
					label="DP ID"
					placeholder="e.g. 12081600"
					required
				/>
				<FormControl
					v-model="form.client_id"
					label="Client ID"
					placeholder="8-digit Client ID"
				/>
				<FormControl
					v-model="form.holding_type"
					type="select"
					label="Holding Type"
					:options="holdingTypeOptions"
				/>
			</div>

			<div
				v-else-if="form.investment_doctype === 'Insurance Policy'"
				class="grid grid-cols-1 sm:grid-cols-3 gap-4"
			>
				<FormControl
					v-model="form.insurance_type"
					type="select"
					label="Insurance Type"
					:options="insuranceTypeOptions"
					required
				/>
				<FormControl
					v-model="form.provider"
					type="select"
					label="Insurer"
					:options="providerOptions"
					required
				/>
				<FormControl
					v-model="form.period"
					type="number"
					label="Policy Term (Years)"
					required
				/>
				<FormControl
					v-model="form.sum_assured"
					type="number"
					label="Sum Assured (₹)"
					placeholder="e.g. 10000000"
					required
				/>
				<FormControl
					v-model="form.premium"
					type="number"
					label="Premium (₹)"
					placeholder="e.g. 24000"
					required
				/>
			</div>

			<!-- Conditional Minor Guardian (MFD Rule: Minor must be Single holding with Adult Guardian) -->
			<div
				v-if="showGuardianSection"
				class="rounded-6 border border-outline-amber-2 bg-surface-amber-1/50 p-4 space-y-3"
			>
				<div class="flex items-center justify-between gap-2">
					<div>
						<h4 class="text-xs font-bold uppercase tracking-wider text-ink-amber-9">
							Minor Investor — Guardian Required
						</h4>
						<p class="text-xs text-ink-amber-8 mt-0.5">
							Minor investors require Single holding mode and a registered Adult
							Client as Guardian.
						</p>
					</div>
					<Badge label="Minor Account" variant="subtle" theme="orange" size="sm" />
				</div>
				<FormControl
					v-model="form.guardian"
					type="select"
					label="Guardian (Adult Client)"
					:options="guardianOptions"
					required
				/>
			</div>

			<!-- Conditional Joint Holders -->
			<div
				v-if="showJointHoldersSection"
				class="rounded-6 border border-outline-blue-2 bg-surface-blue-1/40 p-4 space-y-3"
			>
				<div class="flex items-center justify-between gap-2">
					<div>
						<h4 class="text-xs font-bold uppercase tracking-wider text-ink-blue-9">
							Joint Account Holders
						</h4>
						<p class="text-xs text-ink-gray-6 mt-0.5">
							Select co-holders for {{ form.holding_type }} mode (distinct from
							primary investor &amp; nominee).
						</p>
					</div>
					<Badge :label="form.holding_type" variant="subtle" theme="blue" size="sm" />
				</div>
				<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
					<FormControl
						v-model="form.joint_holder_1"
						type="select"
						label="Second Holder"
						:options="jointHolderOptions"
						:required="isJointHolderRequired"
					/>
					<FormControl
						v-model="form.joint_holder_2"
						type="select"
						label="Third Holder (Optional)"
						:options="thirdHolderOptions"
					/>
				</div>
			</div>

			<!-- Section 2: Nominee Assignment (Enforces Self-Nomination Block, Auto-Resolved Relation & Read-Only 100% Share) -->
			<div class="rounded-6 border border-outline-gray-2 bg-surface-gray-1/70 p-4 space-y-4">
				<div class="flex items-center justify-between gap-2 flex-wrap">
					<div>
						<h4 class="text-xs font-bold uppercase tracking-wider text-ink-gray-9">
							Nominee &amp; Relationship Resolution
						</h4>
						<p class="text-xs text-ink-gray-6 mt-0.5">
							Relationship auto-populates from Family records. Self-nomination is
							blocked.
						</p>
					</div>
					<div class="flex items-center gap-2 flex-wrap">
						<Button
							type="button"
							size="sm"
							variant="outline"
							theme="blue"
							icon-left="lucide-user-plus"
							:label="
								showInlineNewNominee ? 'Cancel New Nominee' : 'Add New Nominee'
							"
							@click="toggleInlineNewNominee"
						/>
						<Badge
							label="Share: 100% (Read-only)"
							theme="blue"
							variant="subtle"
							size="sm"
						/>
					</div>
				</div>

				<!-- Inline Quick Add New Nominee -->
				<div
					v-if="showInlineNewNominee"
					class="rounded-6 border border-outline-blue-2 bg-white p-3.5 space-y-3"
				>
					<div class="flex items-center justify-between gap-2">
						<div>
							<h5 class="text-xs font-bold text-ink-gray-9">
								Quick Add New Nominee
							</h5>
							<p class="text-[11px] text-ink-gray-6">
								Creates a standalone Nominee (auto-links if PAN/contact matches an
								existing Client) and selects them below.
							</p>
						</div>
					</div>
					<ErrorMessage v-if="newNomineeError" :message="newNomineeError" />
					<div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
						<FormControl
							v-model="newNomineeForm.nominee_name"
							label="Nominee Full Name *"
							placeholder="e.g. Anshika Bajpai"
						/>
						<FormControl
							v-model="newNomineeForm.relation"
							type="select"
							label="Default Relationship"
							:options="relationOptions"
						/>
						<FormControl
							v-model="newNomineeForm.dob"
							type="date"
							label="Date of Birth"
						/>
						<FormControl
							v-model="newNomineeForm.pan"
							label="PAN (Optional)"
							placeholder="ABCDE1234F"
							maxlength="10"
						/>
						<FormControl
							v-model="newNomineeForm.mobile_no"
							type="tel"
							label="Mobile Number"
							placeholder="10-digit mobile"
						/>
						<FormControl
							v-model="newNomineeForm.email"
							type="email"
							label="Email Address"
							placeholder="name@example.com"
						/>
					</div>
					<div class="flex items-center justify-end gap-2 pt-1">
						<Button
							type="button"
							size="sm"
							variant="outline"
							theme="gray"
							label="Cancel"
							:disabled="creatingNominee"
							@click="cancelInlineNewNominee"
						/>
						<Button
							type="button"
							size="sm"
							variant="solid"
							theme="blue"
							icon-left="lucide-check"
							label="Create & Select Nominee"
							:loading="creatingNominee"
							@click="handleCreateInlineNominee"
						/>
					</div>
				</div>

				<ErrorMessage v-if="selfNominationError" :message="selfNominationError" />

				<div class="grid grid-cols-1 sm:grid-cols-4 gap-3 items-start">
					<FormControl
						v-model="nominee.nominee_type"
						type="select"
						label="Nominee Source"
						:options="['Client', 'Nominee']"
					/>
					<FormControl
						v-model="nominee.nominee_name"
						type="select"
						label="Select Person"
						:options="nomineePersonOptions"
						placeholder="Optional nominee..."
					/>
					<div>
						<FormControl
							v-model="nominee.relation"
							type="select"
							label="Relationship"
							:options="relationOptions"
							:disabled="relationAutoLocked"
						/>
						<div class="mt-1">
							<Badge
								v-if="nominee.nominee_name && relationAutoLocked"
								label="Auto-resolved (Locked)"
								theme="green"
								variant="subtle"
								size="sm"
							/>
							<Badge
								v-else-if="nominee.nominee_name"
								label="Manual Selection"
								theme="gray"
								variant="subtle"
								size="sm"
							/>
						</div>
					</div>
					<div>
						<FormControl model-value="100%" label="Share %" disabled />
						<p class="text-[11px] text-ink-gray-5 mt-1">Single-nominee fixed share</p>
					</div>
				</div>
			</div>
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
					form="new-investment-form"
					label="Save Investment"
					icon-left="lucide-check"
					:loading="submitting"
					:disabled="Boolean(selfNominationError) || checkingNominee"
				/>
			</div>
		</template>
	</Dialog>
</template>

<script setup>
import { ref, computed, watch, nextTick } from "vue";
import { Badge, Button, Checkbox, Dialog, ErrorMessage, FormControl, toast } from "frappe-ui";
import { crmService } from "../../services/crmService";
import { useCrmStore } from "../../composables/useCrmStore";

const ADD_NEW_NOMINEE_VALUE = "__ADD_NEW_NOMINEE__";

const INVESTMENT_TYPES = [
	"MF Folio",
	"Fixed Investment",
	"Post Office Investment",
	"Demat Account",
	"Insurance Policy",
];

const GUARDIAN_ELIGIBLE_DOCTYPES = ["MF Folio", "Fixed Investment", "Post Office Investment"];
const HOLDER_ELIGIBLE_DOCTYPES = [
	"MF Folio",
	"Fixed Investment",
	"Post Office Investment",
	"Demat Account",
];

const props = defineProps({
	open: { type: Boolean, default: false },
	defaultClient: { type: String, default: "" },
});

const emit = defineEmits(["update:open", "created"]);

const { state, loadCrmData } = useCrmStore();

const form = ref(createInitialForm());
const nominee = ref(createInitialNominee());
const showInlineNewNominee = ref(false);
const creatingNominee = ref(false);
const newNomineeError = ref("");
const newNomineeForm = ref(createInitialNewNomineeForm());
const relationAutoLocked = ref(false);
const selfNominationError = ref("");
const checkingNominee = ref(false);
const submitting = ref(false);
const error = ref("");

function createInitialForm() {
	return {
		investment_doctype: "MF Folio",
		client: props.defaultClient || "",
		provider: "",
		holding_type: "Single",
		folio_number: "",
		folio_check_digits: "",
		through_us: true,
		is_existing_folio: false,
		guardian: "",
		joint_holder_1: "",
		joint_holder_2: "",
		investment_type: "FD",
		investment_mode: "Cumulative",
		amount: "",
		period: 36,
		roi: "",
		scheme_name: "",
		submit_branch: "",
		account_number: "",
		dp_type: "CDSL",
		dp_id: "",
		client_id: "",
		insurance_type: "Life Insurance",
		sum_assured: "",
		premium: "",
	};
}

function createInitialNominee() {
	return {
		nominee_type: "Client",
		nominee_name: "",
		relation: "",
	};
}

function createInitialNewNomineeForm() {
	return {
		nominee_name: "",
		relation: "",
		dob: "",
		pan: "",
		mobile_no: "",
		email: "",
	};
}

const clientOptions = computed(() => [
	{ label: "— Select Client —", value: "" },
	...(state.clients || []).map((c) => ({
		label: `${c.client_name} (${c.status || "Active"})`,
		value: c.name,
	})),
]);

const selectedClientObj = computed(() =>
	(state.clients || []).find((c) => c.name === form.value.client)
);

const isMinorInvestor = computed(() => selectedClientObj.value?.classification === "Minor");

const showGuardianSection = computed(
	() =>
		isMinorInvestor.value && GUARDIAN_ELIGIBLE_DOCTYPES.includes(form.value.investment_doctype)
);

const showJointHoldersSection = computed(
	() =>
		!isMinorInvestor.value &&
		form.value.holding_type !== "Single" &&
		HOLDER_ELIGIBLE_DOCTYPES.includes(form.value.investment_doctype)
);

const isJointHolderRequired = computed(
	() =>
		showJointHoldersSection.value &&
		form.value.investment_doctype === "MF Folio" &&
		form.value.through_us &&
		!form.value.is_existing_folio
);

const adultIndividualClients = computed(() =>
	(state.clients || []).filter(
		(c) =>
			c.name !== form.value.client &&
			(!c.type || c.type === "Individual") &&
			!["Minor", "Sole Proprietor"].includes(c.classification)
	)
);

const guardianOptions = computed(() => [
	{ label: "— Select Adult Guardian —", value: "" },
	...adultIndividualClients.value.map((c) => ({
		label: `${c.client_name} (${c.classification || "Individual"})`,
		value: c.name,
	})),
]);

const jointHolderOptions = computed(() => [
	{ label: "— Select Second Holder —", value: "" },
	...adultIndividualClients.value.map((c) => ({
		label: `${c.client_name} (${c.status || "Active"})`,
		value: c.name,
	})),
]);

const thirdHolderOptions = computed(() => [
	{ label: "— None (Optional) —", value: "" },
	...adultIndividualClients.value
		.filter((c) => c.name !== form.value.joint_holder_1)
		.map((c) => ({
			label: `${c.client_name} (${c.status || "Active"})`,
			value: c.name,
		})),
]);

const allowedProviderProducts = computed(() => {
	switch (form.value.investment_doctype) {
		case "MF Folio":
			return ["Mutual Fund"];
		case "Fixed Investment":
			return form.value.investment_type === "FD"
				? ["Fixed Income"]
				: ["Fixed Income", "54EC BONDS"];
		case "Demat Account":
			return ["DEMAT"];
		case "Insurance Policy":
			return ["Insurance"];
		default:
			return [];
	}
});

const providerPlaceholderLabel = computed(() => {
	switch (form.value.investment_doctype) {
		case "MF Folio":
			return "— Select AMC —";
		case "Fixed Investment":
			return "— Select Issuer —";
		case "Demat Account":
			return "— Select Depository Participant —";
		case "Insurance Policy":
			return "— Select Insurer —";
		default:
			return "— Select Provider —";
	}
});

const nomineePersonOptions = computed(() => {
	if (nominee.value.nominee_type === "Nominee") {
		return [
			{ label: "— None / Select Nominee —", value: "" },
			...(state.nominees || []).map((n) => ({
				label: `${n.nominee_name} (${n.status || "Not a Client"})`,
				value: n.name,
			})),
			{ label: "+ Add New Nominee...", value: ADD_NEW_NOMINEE_VALUE },
		];
	}
	const excludedClients = new Set(
		[
			form.value.client,
			isMinorInvestor.value ? form.value.guardian : "",
			form.value.joint_holder_1,
			form.value.joint_holder_2,
		].filter(Boolean)
	);
	return [
		{ label: "— None / Select Client —", value: "" },
		...(state.clients || [])
			.filter((c) => !excludedClients.has(c.name))
			.map((c) => ({
				label: `${c.client_name} (${c.status || "Active"})`,
				value: c.name,
			})),
		{ label: "+ Add New Nominee...", value: ADD_NEW_NOMINEE_VALUE },
	];
});

const providerOptions = computed(() => {
	const list = state.identityMasters?.providers || [];
	const allowed = allowedProviderProducts.value;
	const filtered = list
		.map((item) =>
			typeof item === "string" ? { name: item, provider_name: item, product: "" } : item
		)
		.filter((item) => {
			if (!allowed.length) return true;
			// When backend provides categorized Product Providers, restrict strictly to allowed product(s)
			return item.product ? allowed.includes(item.product) : true;
		})
		.sort((a, b) =>
			String(a.provider_name || a.name).localeCompare(String(b.provider_name || b.name))
		);

	return [
		{ label: providerPlaceholderLabel.value, value: "" },
		...filtered.map((p) => ({
			label: p.provider_name || p.name,
			value: p.name,
		})),
	];
});

const poSchemeOptions = computed(() => {
	const list = state.identityMasters?.po_schemes || [];
	return [
		{ label: "— Select PO Scheme —", value: "" },
		...list.map((s) => ({
			label: s.scheme_name ? `${s.scheme_name} (${s.scheme_code || s.name})` : s.name,
			value: s.name,
		})),
	];
});

const holdingTypeOptions = computed(() => {
	const list = state.identityMasters?.holding_types || ["Single", "Joint", "Anyone or Survivor"];
	return list;
});

const insuranceTypeOptions = computed(() => {
	return (
		state.identityMasters?.insurance_types || [
			"Life Insurance",
			"Health Insurance",
			"Vehicle Insurance",
		]
	);
});

const relationOptions = computed(() => {
	const list = state.identityMasters?.relations || [
		"Spouse",
		"Son",
		"Daughter",
		"Father",
		"Mother",
		"Brother",
		"Sister",
	];
	return [
		{ label: "— Select Relation —", value: "" },
		...list.map((r) => ({ label: r, value: r })),
	];
});

watch(
	() => props.open,
	(isOpen) => {
		if (isOpen) {
			error.value = "";
			selfNominationError.value = "";
			newNomineeError.value = "";
			showInlineNewNominee.value = false;
			newNomineeForm.value = createInitialNewNomineeForm();
			relationAutoLocked.value = false;
			form.value = createInitialForm();
			nominee.value = createInitialNominee();
		}
	}
);

watch(
	() => [form.value.investment_doctype, form.value.investment_type],
	() => {
		const validValues = new Set(providerOptions.value.map((o) => o.value).filter(Boolean));
		if (form.value.provider && !validValues.has(form.value.provider)) {
			form.value.provider = "";
		}
	}
);

watch(
	() => form.value.client,
	() => {
		if (isMinorInvestor.value) {
			form.value.holding_type = "Single";
			form.value.joint_holder_1 = "";
			form.value.joint_holder_2 = "";
		} else {
			form.value.guardian = "";
		}
	}
);

watch(
	() => form.value.holding_type,
	(val) => {
		if (val === "Single") {
			form.value.joint_holder_1 = "";
			form.value.joint_holder_2 = "";
		}
	}
);

watch(
	() => form.value.scheme_name,
	(schemeName) => {
		if (form.value.investment_doctype !== "Post Office Investment" || !schemeName) return;
		const match = (state.identityMasters?.po_schemes || []).find((s) => s.name === schemeName);
		if (match) {
			if (match.period) form.value.period = match.period;
			if (match.roi) form.value.roi = match.roi;
		}
	}
);

watch(
	() => nominee.value.nominee_type,
	() => {
		nominee.value.nominee_name = "";
		nominee.value.relation = "";
		relationAutoLocked.value = false;
		selfNominationError.value = "";
	}
);

watch(
	() => [form.value.client, nominee.value.nominee_type, nominee.value.nominee_name],
	async ([investorClient, nomType, nomName]) => {
		selfNominationError.value = "";
		if (nomName === ADD_NEW_NOMINEE_VALUE) {
			nominee.value.nominee_name = "";
			nominee.value.relation = "";
			relationAutoLocked.value = false;
			newNomineeError.value = "";
			showInlineNewNominee.value = true;
			return;
		}
		if (!nomName) {
			nominee.value.relation = "";
			relationAutoLocked.value = false;
			return;
		}
		checkingNominee.value = true;
		try {
			const res = await crmService.checkNomineeSelection(investorClient, nomType, nomName);
			if (res.is_self) {
				selfNominationError.value =
					res.message ||
					"An investor cannot be their own nominee. Please select another person.";
				nominee.value.nominee_name = "";
				nominee.value.relation = "";
				relationAutoLocked.value = false;
				return;
			}
			if (res.found && res.relation) {
				nominee.value.relation = res.relation;
				relationAutoLocked.value = true;
			} else {
				relationAutoLocked.value = false;
			}
		} catch (err) {
			console.warn("Nominee check failed:", err);
			relationAutoLocked.value = false;
		} finally {
			checkingNominee.value = false;
		}
	}
);

function toggleInlineNewNominee() {
	if (showInlineNewNominee.value) {
		cancelInlineNewNominee();
	} else {
		newNomineeError.value = "";
		showInlineNewNominee.value = true;
	}
}

function cancelInlineNewNominee() {
	showInlineNewNominee.value = false;
	newNomineeError.value = "";
	newNomineeForm.value = createInitialNewNomineeForm();
}

async function handleCreateInlineNominee() {
	newNomineeError.value = "";
	const trimmedName = (newNomineeForm.value.nominee_name || "").trim();
	if (!trimmedName) {
		newNomineeError.value = "Nominee Full Name is required.";
		return;
	}

	creatingNominee.value = true;
	try {
		let mob = (newNomineeForm.value.mobile_no || "").trim();
		if (mob && !mob.startsWith("+")) {
			const digits = mob.replace(/\D/g, "");
			if (digits.length === 10) {
				mob = `+91-${digits}`;
			}
		}
		const created = await crmService.createNominee({
			...newNomineeForm.value,
			nominee_name: trimmedName,
			mobile_no: mob,
		});

		const list = Array.isArray(state.nominees) ? [...state.nominees] : [];
		const exists = list.some((n) => n.name === created.name);
		if (!exists) {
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

		if (nominee.value.nominee_type !== "Nominee") {
			nominee.value.nominee_type = "Nominee";
			await nextTick();
		}
		nominee.value.relation = created.relation || newNomineeForm.value.relation || "";
		nominee.value.nominee_name = created.name;

		showInlineNewNominee.value = false;
		newNomineeForm.value = createInitialNewNomineeForm();
		toast.success(`Nominee "${created.nominee_name}" created and selected.`);

		// Refresh store in background so directory & counts stay up to date
		loadCrmData(true).catch(() => {});
	} catch (err) {
		newNomineeError.value = err.message || "Failed to create nominee.";
	} finally {
		creatingNominee.value = false;
	}
}

async function handleSubmit() {
	error.value = "";
	if (!form.value.client) {
		error.value = "Investor Client is required.";
		return;
	}
	if (selfNominationError.value) {
		error.value = selfNominationError.value;
		return;
	}
	if (showGuardianSection.value && !form.value.guardian) {
		error.value = "A registered Adult Client Guardian is required for Minor investors.";
		return;
	}
	if (form.value.investment_doctype === "MF Folio") {
		const folioDigits = String(form.value.folio_number || "").trim();
		if (form.value.is_existing_folio && !folioDigits) {
			error.value = "Folio Number is required for existing MF Folios.";
			return;
		}
		if (folioDigits && !/^\d+$/.test(folioDigits)) {
			error.value =
				"Folio Number must contain digits only. Put check digits in Folio Check Digits.";
			return;
		}
		if (isJointHolderRequired.value && !form.value.joint_holder_1) {
			error.value = "Please select a Second Holder for Joint / Anyone or Survivor holding.";
			return;
		}
	}
	if (nominee.value.nominee_name && !nominee.value.relation) {
		error.value = "Please select the nominee's relationship.";
		return;
	}

	const payload = { ...form.value };
	if (isMinorInvestor.value && showGuardianSection.value) {
		payload.holding_type = "Single";
		delete payload.holders;
	} else {
		delete payload.guardian;
		const jointHolders = [form.value.joint_holder_1, form.value.joint_holder_2]
			.filter(Boolean)
			.map((holder) => ({ holder }));
		if (showJointHoldersSection.value && jointHolders.length) {
			payload.holders = jointHolders;
		}
	}
	delete payload.joint_holder_1;
	delete payload.joint_holder_2;

	if (nominee.value.nominee_name) {
		payload.nominees = [
			{
				nominee_type: nominee.value.nominee_type,
				nominee_name: nominee.value.nominee_name,
				relation: nominee.value.relation,
				share_percent: 100,
			},
		];
	}

	submitting.value = true;
	try {
		const created = await crmService.createInvestment(form.value.investment_doctype, payload);
		toast.success(`${form.value.investment_doctype} "${created.name}" created.`);
		emit("created", created);
		emit("update:open", false);
	} catch (err) {
		error.value = err.message || "Failed to save investment record.";
	} finally {
		submitting.value = false;
	}
}
</script>
