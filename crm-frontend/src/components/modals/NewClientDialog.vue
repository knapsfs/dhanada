<template>
	<Dialog
		:open="open"
		:title="dialogTitle"
		:message="dialogSubtitle"
		icon="lucide-user-plus"
		theme="blue"
		size="2xl"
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

			<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
				<FormControl
					v-model="form.client_name"
					label="Full Name"
					placeholder="e.g. Anshika Bajpai"
					required
				/>
				<FormControl
					v-model="form.classification"
					type="combobox"
					trigger="button"
					label="Client Classification"
					:options="classificationOptions"
					required
				/>
			</div>

			<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
			</div>

			<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
				<FormControl
					v-model="form.primary_mobile"
					type="tel"
					label="Primary Mobile"
					placeholder="10-digit mobile number"
					required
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

			<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
				<FormControl v-model="form.city" label="City" placeholder="e.g. Mumbai" />
				<FormControl v-model="form.state" label="State" placeholder="e.g. Maharashtra" />
				<FormControl v-model="form.pincode" label="Pincode" placeholder="6-digit PIN" />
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
const submitting = ref(false);
const error = ref("");

function createInitialForm() {
	return {
		client_name: "",
		classification: "Resident",
		dob: "",
		gender: "",
		pan: "",
		primary_mobile: "",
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

const classificationOptions = computed(() => {
	const items = state.identityMasters?.classifications;
	if (Array.isArray(items) && items.length > 0) {
		return items.map((c) => c.name);
	}
	return [
		"Resident",
		"Non Resident Indian (NRI)",
		"Minor",
		"Sole Proprietor",
		"Hindu Undivided Family (HUF)",
		"Private Limited Company",
	];
});

const genderOptions = computed(() => {
	const items = state.identityMasters?.genders;
	if (Array.isArray(items) && items.length > 0) {
		return [
			{ label: "— Select Gender —", value: "" },
			...items.map((g) => ({ label: g, value: g })),
		];
	}
	return [
		{ label: "— Select Gender —", value: "" },
		{ label: "Male", value: "Male" },
		{ label: "Female", value: "Female" },
		{ label: "Other", value: "Other" },
	];
});

watch(
	() => props.open,
	(isOpen) => {
		if (isOpen) {
			error.value = "";
			const p = props.prefill || {};
			form.value = {
				client_name:
					p.client_name || p.member_name || p.nominee_name || p.display_name || "",
				classification: p.classification || "Resident",
				dob: p.dob || "",
				gender: p.gender || "",
				pan: (p.pan || "").toUpperCase(),
				primary_mobile: p.primary_mobile || p.mobile_no || "",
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
	if (!form.value.dob) {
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
