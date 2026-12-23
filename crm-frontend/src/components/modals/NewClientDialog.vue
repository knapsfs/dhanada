<template>
	<Dialog
		:open="open"
		:title="dialogTitle"
		:message="dialogSubtitle"
		icon="lucide-user-plus"
		theme="blue"
		size="4xl"
		:dismissible="dismissible"
		@update:open="emit('update:open', $event)"
	>
		<form id="new-client-form" class="space-y-4 pt-1" @submit.prevent="handleSubmit">
			<Alert
				v-if="sourceDoctype"
				theme="blue"
				:title="`Converting ${sourceDoctype} to Central Client Record`"
				description="Available details are prefilled below. The person becomes a Client only after you complete all mandatory fields and save; linked Family Member and Nominee records will sync automatically."
			/>

			<ErrorMessage v-if="error" :message="error" />

			<div v-if="step === 'select_type'" class="space-y-4 py-2">
				<p class="text-sm font-medium text-ink-gray-8">
					Select Investor Type to continue:
				</p>
				<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
					<button
						type="button"
						class="p-4 rounded-8 border text-left transition-all"
						:class="
							pendingType === 'Individual'
								? 'border-blue-600 bg-blue-50/60 ring-1 ring-blue-600'
								: 'border-outline-gray-2 hover:border-outline-gray-3'
						"
						@click="pendingType = 'Individual'"
					>
						<div class="font-semibold text-sm text-ink-gray-9">Individual</div>
						<div class="text-xs text-ink-gray-6 mt-1">
							Resident Individual, Minor, NRI, PIO, Sole Proprietor
						</div>
					</button>
					<button
						type="button"
						class="p-4 rounded-8 border text-left transition-all"
						:class="
							pendingType === 'Organization'
								? 'border-blue-600 bg-blue-50/60 ring-1 ring-blue-600'
								: 'border-outline-gray-2 hover:border-outline-gray-3'
						"
						@click="pendingType = 'Organization'"
					>
						<div class="font-semibold text-sm text-ink-gray-9">Organization</div>
						<div class="text-xs text-ink-gray-6 mt-1">
							Company, LLP, Partnership Firm, HUF, Trust, NPO
						</div>
					</button>
				</div>
				<div class="flex justify-end gap-2 pt-2">
					<Button variant="outline" theme="gray" label="Cancel" @click="emit('update:open', false)" />
					<Button
						variant="solid"
						theme="blue"
						label="Continue"
						:disabled="!pendingType"
						@click="confirmInvestorType"
					/>
				</div>
			</div>

			<template v-else-if="form.type">
				<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
					<FormControl
						v-model="form.type"
						type="combobox"
						trigger="button"
						label="Investor Type"
						:options="['Individual', 'Organization']"
						placeholder="Select Investor Type..."
						required
					/>
					<FormControl
						v-model="form.client_name"
						:label="form.type === 'Organization' ? 'Organisation Name' : 'Full Name'"
						:placeholder="
							form.type === 'Organization'
								? 'e.g. Acme Capital Pvt Ltd'
								: 'e.g. Anshika Bajpai'
						"
						required
					/>
					<FormControl
						v-model="form.classification"
						type="combobox"
						trigger="button"
						:label="form.type === 'Organization' ? 'Tax Status of Entity' : 'Tax Status'"
						:options="classificationOptions"
						required
					/>
				</div>
				<div
					v-if="form.type === 'Individual'"
					class="grid grid-cols-1 sm:grid-cols-3 gap-4"
				>
					<FormControl
						v-model="form.pan"
						label="PAN"
						placeholder="ABCDE1234F"
						maxlength="10"
						required
					/>
					<FormControl v-model="form.dob" type="date" label="Date of Birth" required />
					<FormControl
						v-model="form.gender"
						type="combobox"
						trigger="button"
						label="Gender"
						:options="genderOptions"
						placeholder="Select gender..."
					/>
					<FormControl
						v-model="form.occupation"
						type="combobox"
						trigger="button"
						label="Occupation"
						:options="[
							'Private Sector',
							'Public Sector',
							'Government Service',
							'Business',
							'Professional',
							'Agriculturist',
							'Retired',
							'House Wife',
							'Student',
							'Doctor',
							'Others',
						]"
					/>
					<FormControl
						v-model="form.pep_status"
						type="combobox"
						trigger="button"
						label="PEP Status"
						:options="['No', 'Yes', 'Related to PEP']"
					/>
					<FormControl
						v-model="form.address_type"
						type="combobox"
						trigger="button"
						label="Address Type"
						:options="['Residential', 'Business', 'Registered Office']"
					/>
				</div>

				<div v-else class="space-y-3">
					<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
						<FormControl
							v-model="form.pan"
							label="PAN"
							placeholder="AAACA1234B"
							maxlength="10"
							required
						/>
						<FormControl
							v-model="form.incorporation_date"
							type="date"
							label="Date of Incorporation"
						/>
						<FormControl
							v-model="form.address_type"
							type="combobox"
							trigger="button"
							label="Address Type"
							:options="['Registered Office', 'Business', 'Residential']"
						/>
						<FormControl
							v-model="form.net_worth"
							type="number"
							label="Net Worth (Rs.)"
							placeholder="0"
						/>
						<FormControl
							v-model="form.net_worth_as_on"
							type="date"
							label="Net Worth As On"
						/>
						<FormControl
							v-model="form.pep_status"
							type="combobox"
							trigger="button"
							label="PEP Status"
							:options="['No', 'Yes', 'Related to PEP']"
						/>
						<FormControl
							v-model="form.ubo_type"
							type="combobox"
							trigger="button"
							label="UBO Type"
							:options="['Client', 'Beneficiary']"
							required
						/>
						<FormControl
							v-if="form.ubo_type === 'Client'"
							v-model="form.ubo"
							type="combobox"
							trigger="button"
							label="Beneficial Owner (Client)"
							:options="individualClientOptions"
							placeholder="Select Individual Client..."
							required
						/>
						<div v-else class="space-y-1.5">
							<FormControl
								v-model="form.ubo"
								type="combobox"
								trigger="button"
								label="Beneficial Owner (Beneficiary)"
								:options="beneficiaryOptions"
								placeholder="Select Beneficiary..."
								required
							/>
							<button
								type="button"
								class="text-xs font-medium text-blue-600 hover:underline"
								@click="showNewBeneficiary = !showNewBeneficiary"
							>
								{{
									showNewBeneficiary
										? "Cancel New Beneficiary"
										: "+ Create New Beneficiary"
								}}
							</button>
						</div>
					</div>
					<div
						v-if="form.ubo_type === 'Beneficiary' && showNewBeneficiary"
						class="p-3 rounded-6 border border-outline-gray-2 bg-surface-gray-1 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
					>
						<FormControl
							v-model="newBeneficiary.beneficiary_name"
							label="Beneficiary Name"
							required
						/>
						<FormControl v-model="newBeneficiary.pan" label="PAN" maxlength="10" />
						<FormControl v-model="newBeneficiary.mobile_no" label="Mobile" />
						<Button
							type="button"
							variant="solid"
							theme="blue"
							:loading="creatingBeneficiary"
							@click="handleCreateBeneficiary"
						>
							Save Beneficiary
						</Button>
					</div>
					<div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
						<label class="flex items-center gap-2 text-xs text-ink-gray-8">
							<input v-model="form.is_npo" type="checkbox" class="rounded" />
							<span>Non-Profit Organisation (NPO)</span>
						</label>
						<FormControl
							v-if="form.is_npo"
							v-model="form.npo_darpan_reg_no"
							label="Darpan Portal Registration No."
						/>
						<label class="flex items-center gap-2 text-xs text-ink-gray-8">
							<input
								v-model="form.entity_forex_service"
								type="checkbox"
								class="rounded"
							/>
							<span>Foreign Exchange / Money Changer Services</span>
						</label>
						<label class="flex items-center gap-2 text-xs text-ink-gray-8">
							<input
								v-model="form.entity_money_lending"
								type="checkbox"
								class="rounded"
							/>
							<span>Money Lending / Pawning Services</span>
						</label>
						<label class="flex items-center gap-2 text-xs text-ink-gray-8">
							<input
								v-model="form.entity_gaming_service"
								type="checkbox"
								class="rounded"
							/>
							<span>Gaming / Gambling / Lottery Services</span>
						</label>
					</div>
				</div>

				<div
					:class="
						showAlternateMobile
							? 'grid grid-cols-1 sm:grid-cols-4 gap-4'
							: 'grid grid-cols-1 sm:grid-cols-3 gap-4'
					"
				>
					<div class="space-y-1">
						<FormControl
							v-model="form.primary_mobile"
							type="tel"
							label="Primary Mobile"
							placeholder="10-digit mobile number"
							required
						/>
						<button
							type="button"
							class="text-xs font-medium text-blue-600 hover:underline"
							@click="
								showAlternateMobile = !showAlternateMobile;
								if (!showAlternateMobile) form.alternate_mobile_no = '';
							"
						>
							{{
								showAlternateMobile
									? "Remove Alternate Mobile"
									: "+ Add Alternate Mobile"
							}}
						</button>
					</div>
					<FormControl
						v-if="showAlternateMobile"
						v-model="form.alternate_mobile_no"
						type="tel"
						label="Alternate Mobile"
						placeholder="10-digit alternate number"
					/>
					<FormControl
						v-model="form.primary_email"
						type="email"
						label="Primary Email"
						placeholder="name@example.com"
					/>
					<FormControl
						v-model="form.status"
						type="combobox"
						trigger="button"
						label="Client Status"
						:options="['Active', 'Inactive', 'Deceased']"
					/>
				</div>

				<div class="space-y-3">
					<div class="flex items-center justify-between">
						<span class="text-xs font-semibold text-ink-gray-7 uppercase tracking-wide"
							>Primary Address</span
						>
						<button
							type="button"
							class="text-xs font-medium text-blue-600 hover:underline"
							@click="showSecondaryAddress = !showSecondaryAddress"
						>
							{{
								showSecondaryAddress
									? "Remove Secondary Address"
									: "+ Add Secondary Address"
							}}
						</button>
					</div>
					<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
						<FormControl
							v-model="form.address_line1"
							label="Address Line 1"
							placeholder="Flat / Building / Street"
						/>
						<FormControl
							v-model="form.address_line2"
							label="Address Line 2"
							placeholder="Area / Landmark"
						/>
					</div>
					<div class="grid grid-cols-1 sm:grid-cols-4 gap-4">
						<FormControl v-model="form.city" label="City" placeholder="e.g. Mumbai" />
						<FormControl
							v-model="form.state"
							label="State"
							placeholder="e.g. Maharashtra"
						/>
						<FormControl
							v-model="form.pincode"
							label="Pincode"
							placeholder="6-digit PIN"
							maxlength="6"
						/>
						<FormControl v-model="form.country" label="Country" placeholder="India" />
					</div>
					<div
						v-if="showSecondaryAddress"
						class="pt-2 border-t border-outline-gray-1 space-y-3"
					>
						<span
							class="text-xs font-semibold text-ink-gray-7 uppercase tracking-wide block"
							>Secondary Address</span
						>
						<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<FormControl
								v-model="form.sec_address_line1"
								label="Address Line 1"
								placeholder="Flat / Building / Street"
							/>
							<FormControl
								v-model="form.sec_address_line2"
								label="Address Line 2"
								placeholder="Area / Landmark"
							/>
						</div>
						<div class="grid grid-cols-1 sm:grid-cols-4 gap-4">
							<FormControl
								v-model="form.sec_city"
								label="City"
								placeholder="e.g. Mumbai"
							/>
							<FormControl
								v-model="form.sec_state"
								label="State"
								placeholder="e.g. Maharashtra"
							/>
							<FormControl
								v-model="form.sec_pincode"
								label="Pincode"
								placeholder="6-digit PIN"
								maxlength="6"
							/>
							<FormControl
								v-model="form.sec_country"
								label="Country"
								placeholder="India"
							/>
						</div>
					</div>
				</div>
			</template>
		</form>

		<template #actions="{ close }">
			<div v-if="step === 'form'" class="flex items-center justify-end gap-2 w-full">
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
					form="new-client-form"
					label="Save Client"
					icon-left="lucide-user-check"
					:loading="submitting"
				/>
			</div>
		</template>
	</Dialog>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { Alert, Button, Dialog, ErrorMessage, FormControl, toast } from "frappe-ui";
import { crmService } from "../../services/crmService";
import { useCrmStore } from "../../composables/useCrmStore";

const props = defineProps({
	open: { type: Boolean, default: false },
	prefill: { type: Object, default: null },
	sourceDoctype: { type: String, default: null },
	sourceName: { type: String, default: null },
	dismissible: { type: Boolean, default: true },
});

const emit = defineEmits(["update:open", "created"]);

const { state } = useCrmStore();

const form = ref(createInitialForm());
const showAlternateMobile = ref(false);
const step = ref("select_type");
const pendingType = ref("Individual");
const showSecondaryAddress = ref(false);
const submitting = ref(false);
const error = ref("");

function confirmInvestorType() {
	if (!pendingType.value) return;
	form.value.type = pendingType.value;
	step.value = "form";
}

function createInitialForm() {
	return {
		type: "",
		client_name: "",
		classification: "",
		dob: "",
		incorporation_date: "",
		gender: "",
		occupation: "",
		pep_status: "No",
		address_type: "Residential",
		address_line1: "",
		address_line2: "",
		country: "India",
		sec_address_line1: "",
		sec_address_line2: "",
		sec_city: "",
		sec_state: "",
		sec_pincode: "",
		sec_country: "India",
		is_npo: false,
		npo_darpan_reg_no: "",
		net_worth: "",
		net_worth_as_on: "",
		entity_forex_service: false,
		entity_money_lending: false,
		entity_gaming_service: false,
		ubo_type: "Client",
		ubo: "",
		pan: "",
		primary_mobile: "",
		alternate_mobile_no: "",
		primary_email: "",
		status: "Active",
		city: "",
		state: "",
		pincode: "",
	};
}

const dialogTitle = computed(() =>
	props.sourceDoctype ? `Convert ${props.sourceDoctype} to Client` : "New Client"
);

const dialogSubtitle = computed(() =>
	props.sourceDoctype
		? "Complete and save the Client Master form to register and link identity records."
		: "Register a central Client profile in KNAPS CRM"
);

const INDIVIDUAL_TAX_STATUS_OPTIONS = [
	"Resident Individual",
	"Resident Minor",
	"NRI (Repatriable)",
	"NRI (Non Repatriable)",
	"NRI - Minor (Repatriable)",
	"NRI - Minor (Non Repatriable)",
	"PIO",
	"Sole Proprietor",
];

const ORGANIZATION_TAX_STATUS_OPTIONS = [
	"Partnership Firm",
	"Private Limited Company",
	"AOP",
	"NPO",
	"Bank & Institutions",
	"HUF",
	"Public Limited Company",
	"BOI",
	"NGO",
	"Gratuity Fund",
	"LLP",
	"Government Body",
	"FOF",
	"Trust",
	"Body Corporate",
	"FII/FPI",
	"Pension & Retirement Fund",
	"Society",
	"NPS Trust",
	"Others",
];

const classificationOptions = computed(() => {
	if (form.value.type === "Organization") {
		return ORGANIZATION_TAX_STATUS_OPTIONS;
	}
	if (form.value.type === "Individual") {
		return INDIVIDUAL_TAX_STATUS_OPTIONS;
	}
	return [];
});

watch(
	() => form.value.type,
	(newType, oldType) => {
		if (newType === "Individual") {
			if (!INDIVIDUAL_TAX_STATUS_OPTIONS.includes(form.value.classification)) {
				form.value.classification = "Resident Individual";
			}
			form.value.incorporation_date = "";
		} else if (newType === "Organization") {
			if (!ORGANIZATION_TAX_STATUS_OPTIONS.includes(form.value.classification)) {
				form.value.classification = "Private Limited Company";
			}
			form.value.dob = "";
		} else if (oldType && !newType) {
			form.value.classification = "";
		}
	}
);

const individualClientOptions = computed(() =>
	(state.clients || [])
		.filter(
			(c) =>
				(c.type || "Individual") === "Individual" && c.classification !== "Sole Proprietor"
		)
		.map((c) => ({ label: `${c.client_name} (${c.name})`, value: c.name }))
);

const beneficiariesList = ref([]);
const showNewBeneficiary = ref(false);
const creatingBeneficiary = ref(false);
const newBeneficiary = ref({ beneficiary_name: "", pan: "", mobile_no: "" });

const beneficiaryOptions = computed(() =>
	beneficiariesList.value.map((b) => ({
		label: `${b.beneficiary_name} (${b.name})`,
		value: b.name,
	}))
);

async function loadBeneficiaries() {
	try {
		const res = await fetch("/api/method/dhanada.crm_api.get_crm_beneficiaries");
		const data = await res.json();
		if (Array.isArray(data.message)) {
			beneficiariesList.value = data.message;
		}
	} catch {}
}

async function handleCreateBeneficiary() {
	if (!newBeneficiary.value.beneficiary_name.trim()) return;
	creatingBeneficiary.value = true;
	try {
		const res = await fetch("/api/method/dhanada.crm_api.create_crm_beneficiary", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				"X-Frappe-CSRF-Token": window.csrf_token || "",
			},
			body: JSON.stringify({ payload: newBeneficiary.value }),
		});
		const data = await res.json();
		if (data.message && data.message.name) {
			beneficiariesList.value.unshift(data.message);
			form.value.ubo = data.message.name;
			newBeneficiary.value = { beneficiary_name: "", pan: "", mobile_no: "" };
			showNewBeneficiary.value = false;
			toast.success(`Beneficiary "${data.message.beneficiary_name}" created.`);
		}
	} finally {
		creatingBeneficiary.value = false;
	}
}

watch(
	() => form.value.ubo_type,
	(val) => {
		form.value.ubo = "";
		if (val === "Beneficiary" && beneficiariesList.value.length === 0) {
			loadBeneficiaries();
		}
	}
);

const ALLOWED_GENDERS = ["Male", "Female", "Other"];

const genderOptions = computed(() => {
	const items = (state.identityMasters?.genders || []).filter((g) =>
		ALLOWED_GENDERS.includes(g)
	);
	const list = items.length > 0 ? items : ALLOWED_GENDERS;
	return [
		{ label: "— Select Gender —", value: "" },
		...list.map((g) => ({ label: g, value: g })),
	];
});

watch(
	() => props.open,
	(isOpen) => {
		if (isOpen) {
			error.value = "";
			showAlternateMobile.value = Boolean(props.prefill?.alternate_mobile_no);
			showSecondaryAddress.value = false;
			showNewBeneficiary.value = false;
			const p = props.prefill || {};
			const resolvedType =
				p.type === "Organization"
					? "Organization"
					: p.type === "Individual"
					? "Individual"
					: "Individual";
			let resolvedClassification = p.classification || "";
			if (resolvedClassification === "Resident") {
				resolvedClassification = "Resident Individual";
			} else if (resolvedClassification === "Minor") {
				resolvedClassification = "Resident Minor";
			}
			if (
				resolvedType === "Individual" &&
				!INDIVIDUAL_TAX_STATUS_OPTIONS.includes(resolvedClassification)
			) {
				resolvedClassification = "Resident Individual";
			} else if (
				resolvedType === "Organization" &&
				!ORGANIZATION_TAX_STATUS_OPTIONS.includes(resolvedClassification)
			) {
				resolvedClassification = "Private Limited Company";
			}
			form.value = {
				...createInitialForm(),
				type: resolvedType,
				client_name:
					p.client_name || p.member_name || p.nominee_name || p.display_name || "",
				classification: resolvedClassification,
				dob: p.dob || "",
				gender: p.gender || "",
				pan: (p.pan || "").toUpperCase(),
				primary_mobile: p.primary_mobile || p.mobile_no || "",
				alternate_mobile_no: p.alternate_mobile_no || "",
				primary_email: p.primary_email || p.email || "",
				status: "Active",
				city: p.city || "",
				state: p.state || "",
				pincode: p.pincode || "",
			};
		}
	}
);

async function handleSubmit() {
	error.value = "";
	if (!form.value.client_name.trim()) {
		error.value = "Full Name is required.";
		return;
	}
	if (!form.value.pan.trim()) {
		error.value = "PAN is required.";
		return;
	}
	if (form.value.type === "Individual" && !form.value.dob) {
		error.value = "Date of Birth is required.";
		return;
	}
	if (!form.value.primary_mobile.trim()) {
		error.value = "Primary Mobile number is required.";
		return;
	}

	submitting.value = true;
	try {
		const payload = {
			...form.value,
			pan: form.value.pan.trim().toUpperCase(),
		};
		if (form.value.type === "Organization" && form.value.ubo) {
			payload.ubos = [{ ubo_type: form.value.ubo_type || "Client", ubo: form.value.ubo }];
		}
		delete payload.ubo;
		delete payload.ubo_type;
		if (props.sourceDoctype && props.sourceName) {
			payload.source_doctype = props.sourceDoctype;
			payload.source_name = props.sourceName;
		}
		const created = await crmService.createClient(payload);
		toast.success(`Client "${created.client_name || created.name}" saved & synced.`);
		emit("created", created);
		emit("update:open", false);
	} catch (err) {
		error.value = err.message || "Failed to create client.";
	} finally {
		submitting.value = false;
	}
}
</script>
