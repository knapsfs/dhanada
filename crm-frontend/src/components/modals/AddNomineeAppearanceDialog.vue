<template>
	<Dialog
		:open="open"
		title="Add Nominee Appearance"
		message="Nominate this client (100% fixed share) on another investor's Investment or Policy with automatic Family relationship lookup"
		icon="lucide-shield-check"
		theme="blue"
		size="lg"
		@update:open="emit('update:open', $event)"
	>
		<form
			id="add-nominee-appearance-form"
			class="space-y-4 pt-1"
			@submit.prevent="handleSubmit"
		>
			<ErrorMessage v-if="error" :message="error" />

			<!-- Nominee Summary Banner -->
			<div
				class="rounded-6 border border-outline-blue-2 bg-surface-blue-1/40 p-3.5 flex items-center justify-between gap-3 flex-wrap"
			>
				<div>
					<span class="text-[11px] font-bold uppercase text-ink-gray-5 block">
						Nominee Being Assigned
					</span>
					<span class="text-sm font-bold text-ink-gray-9">
						{{ clientDisplayName }}
					</span>
				</div>
				<Badge label="Share: 100% (Read-only)" theme="blue" variant="subtle" size="sm" />
			</div>

			<div v-if="loadingInvestments" class="py-6 flex items-center justify-center gap-2">
				<Spinner class="size-5 text-[#032e92]" />
				<span class="text-xs text-ink-gray-6">Loading eligible investments...</span>
			</div>

			<Alert
				v-else-if="eligibleInvestmentOptions.length <= 1"
				theme="amber"
				title="No Eligible Holdings Found"
			>
				No investments owned by other Clients are available to nominate
				{{ clientDisplayName }} on yet. You can add an investment for another Client from
				Investments &amp; Portfolio and assign {{ clientDisplayName }} as the nominee
				there.
			</Alert>

			<template v-else>
				<FormControl
					v-model="selectedKey"
					type="select"
					label="Select Investor's Investment / Policy"
					:options="eligibleInvestmentOptions"
					required
				/>

				<Alert
					v-if="selectedInvestment?.nominees?.length"
					theme="amber"
					title="Single-Nominee Replacement"
				>
					This holding currently lists
					<strong>{{ selectedInvestment.nominees[0].nominee_name }}</strong>
					({{ selectedInvestment.nominees[0].relation || "Nominee" }}, 100%). Saving will
					replace it with <strong>{{ clientDisplayName }}</strong> (100%).
				</Alert>

				<div class="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
					<div>
						<FormControl
							v-model="relation"
							type="select"
							label="Relationship with Investor"
							:options="relationOptions"
							:disabled="relationAutoLocked || checkingSelection"
							required
						/>
						<div class="mt-1.5">
							<Badge
								v-if="selectedKey && relationAutoLocked"
								label="Auto-resolved from Family (Locked)"
								theme="green"
								variant="subtle"
								size="sm"
							/>
							<Badge
								v-else-if="selectedKey"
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
					form="add-nominee-appearance-form"
					label="Save Nominee Appearance"
					icon-left="lucide-check"
					:loading="submitting"
					:disabled="eligibleInvestmentOptions.length <= 1 || checkingSelection"
				/>
			</div>
		</template>
	</Dialog>
</template>

<script setup>
import { ref, computed, watch } from "vue";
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

const props = defineProps({
	open: { type: Boolean, default: false },
	clientName: { type: String, required: true },
	clientDisplayName: { type: String, default: "Client" },
});

const emit = defineEmits(["update:open", "saved"]);

const { state } = useCrmStore();

const investments = ref([]);
const loadingInvestments = ref(false);
const selectedKey = ref("");
const relation = ref("");
const relationAutoLocked = ref(false);
const checkingSelection = ref(false);
const submitting = ref(false);
const error = ref("");

const eligibleInvestments = computed(() =>
	(investments.value || []).filter((inv) => inv.client && inv.client !== props.clientName)
);

const eligibleInvestmentOptions = computed(() => [
	{ label: "— Select Investment / Policy —", value: "" },
	...eligibleInvestments.value.map((inv) => {
		const dt = inv.doctype || inv.parenttype;
		return {
			label: `${inv.client_name} — ${inv.category}: ${inv.provider || inv.name} (#${
				inv.reference_no || inv.name
			})`,
			value: `${dt}:::${inv.name}`,
		};
	}),
]);

const selectedInvestment = computed(() => {
	if (!selectedKey.value) return null;
	return eligibleInvestments.value.find(
		(inv) => `${inv.doctype || inv.parenttype}:::${inv.name}` === selectedKey.value
	);
});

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
	} catch (err) {
		error.value = err.message || "Failed to load investments.";
	} finally {
		loadingInvestments.value = false;
	}
}

watch(
	() => props.open,
	(isOpen) => {
		if (isOpen) {
			selectedKey.value = "";
			relation.value = "";
			relationAutoLocked.value = false;
			error.value = "";
			loadInvestments();
		}
	}
);

watch(selectedInvestment, async (inv) => {
	error.value = "";
	relation.value = "";
	relationAutoLocked.value = false;
	if (!inv?.client) return;

	checkingSelection.value = true;
	try {
		const res = await crmService.checkNomineeSelection(inv.client, "Client", props.clientName);
		if (res.is_self) {
			error.value =
				res.message ||
				"An investor cannot be their own nominee. Please pick another holding.";
			selectedKey.value = "";
			return;
		}
		if (res.found && res.relation) {
			relation.value = res.relation;
			relationAutoLocked.value = true;
		}
	} catch (err) {
		console.warn("Nominee selection check failed:", err);
	} finally {
		checkingSelection.value = false;
	}
});

async function handleSubmit() {
	error.value = "";
	if (!selectedInvestment.value) {
		error.value = "Please select an investment or policy.";
		return;
	}
	if (!relation.value) {
		error.value = "Please select the relationship with the investor.";
		return;
	}

	submitting.value = true;
	try {
		await crmService.assignInvestmentNominee({
			investment_doctype:
				selectedInvestment.value.doctype || selectedInvestment.value.parenttype,
			investment_name: selectedInvestment.value.name,
			nominee_type: "Client",
			nominee_name: props.clientName,
			relation: relation.value,
		});
		toast.success(
			`${props.clientDisplayName} added as 100% nominee on ${
				selectedInvestment.value.provider || selectedInvestment.value.name
			}.`
		);
		emit("saved");
		emit("update:open", false);
	} catch (err) {
		error.value = err.message || "Failed to assign nominee.";
	} finally {
		submitting.value = false;
	}
}
</script>
