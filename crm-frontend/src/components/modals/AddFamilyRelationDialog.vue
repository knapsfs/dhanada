<template>
	<Dialog
		:open="open"
		title="Add Family Member & Relationship"
		message="Link an existing Client, Family Member, or create a new independent Family Member"
		icon="lucide-users"
		theme="blue"
		size="lg"
		@update:open="emit('update:open', $event)"
	>
		<form id="add-family-relation-form" class="space-y-4 pt-1" @submit.prevent="handleSubmit">
			<ErrorMessage v-if="error" :message="error" />

			<!-- Target Family -->
			<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
				<FormControl
					v-model="form.targetFamily"
					type="combobox"
					trigger="button"
					label="Target Family"
					:options="targetFamilyOptions"
					required
				/>
				<FormControl
					v-model="form.relation"
					type="combobox"
					trigger="button"
					label="Relationship"
					:options="relationOptions"
					required
				/>
			</div>

			<div
				v-if="form.targetFamily === NEW_FAMILY_VALUE"
				class="rounded-6 border border-outline-blue-2 bg-surface-blue-1/40 p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center"
			>
				<FormControl
					v-model="form.newFamilyName"
					label="New Family Name"
					:placeholder="`${clientDisplayName} Family`"
					required
				/>
				<div>
					<span class="text-[11px] font-bold uppercase text-ink-gray-5 block">
						Family Head (Primary Client)
					</span>
					<div class="mt-1 flex items-center gap-2">
						<span class="text-sm font-bold text-ink-gray-9">{{
							clientDisplayName
						}}</span>
						<Badge label="Head of Family" theme="blue" variant="subtle" size="sm" />
					</div>
				</div>
			</div>

			<!-- Member Source & Details -->
			<div class="rounded-6 border border-outline-gray-2 bg-surface-gray-1/70 p-4 space-y-4">
				<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
					<FormControl
						v-model="form.memberSource"
						type="combobox"
						trigger="button"
						label="Member Source"
						:options="MEMBER_SOURCES"
					/>

					<FormControl
						v-if="form.memberSource === 'Client'"
						v-model="form.memberContact"
						type="combobox"
						trigger="button"
						label="Select Client"
						:options="clientMemberOptions"
						required
					/>
					<FormControl
						v-else-if="form.memberSource === 'Family Member'"
						v-model="form.memberContact"
						type="combobox"
						trigger="button"
						label="Select Family Member"
						:options="standaloneMemberOptions"
						required
					/>
					<div v-else class="flex items-end pb-1">
						<span class="text-xs text-ink-gray-6">
							Creates an independent Family Member (auto-links if PAN/contact matches
							an existing Client).
						</span>
					</div>
				</div>

				<div
					v-if="form.memberSource === 'New Family Member'"
					class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1"
				>
					<FormControl
						v-model="newMember.member_name"
						label="Member Full Name"
						placeholder="e.g. Anshika Bajpai"
						required
					/>
					<FormControl v-model="newMember.dob" type="date" label="Date of Birth" />
					<FormControl
						v-model="newMember.pan"
						label="PAN (Optional)"
						placeholder="ABCDE1234F"
						maxlength="10"
					/>
					<FormControl
						v-model="newMember.mobile_no"
						type="tel"
						label="Mobile Number"
						placeholder="10-digit mobile"
					/>
					<div class="sm:col-span-2">
						<FormControl
							v-model="newMember.email"
							type="email"
							label="Email Address"
							placeholder="name@example.com"
						/>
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
					form="add-family-relation-form"
					label="Save Family Relationship"
					icon-left="lucide-check"
					:loading="submitting"
				/>
			</div>
		</template>
	</Dialog>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { Badge, Button, Dialog, ErrorMessage, FormControl, toast } from "frappe-ui";
import { crmService } from "../../services/crmService";
import { useCrmStore } from "../../composables/useCrmStore";

const NEW_FAMILY_VALUE = "__CREATE_NEW_FAMILY__";
const MEMBER_SOURCES = [
	{ label: "Existing Client", value: "Client" },
	{ label: "Existing Family Member", value: "Family Member" },
	{ label: "Create New Family Member", value: "New Family Member" },
];

const props = defineProps({
	open: { type: Boolean, default: false },
	clientName: { type: String, required: true },
	clientDisplayName: { type: String, default: "Client" },
	familyMemberships: { type: Array, default: () => [] },
});

const emit = defineEmits(["update:open", "saved"]);

const { state, loadCrmData } = useCrmStore();

const form = ref(createInitialForm());
const newMember = ref(createInitialNewMember());
const submitting = ref(false);
const error = ref("");

function createInitialForm() {
	return {
		targetFamily: props.familyMemberships?.[0]?.name || NEW_FAMILY_VALUE,
		newFamilyName: `${props.clientDisplayName || "Client"} Family`,
		memberSource: "Client",
		memberContact: "",
		relation: "Spouse",
	};
}

function createInitialNewMember() {
	return {
		member_name: "",
		dob: "",
		pan: "",
		mobile_no: "",
		email: "",
	};
}

const targetFamilyOptions = computed(() => {
	const currentIds = new Set((props.familyMemberships || []).map((f) => f.name));
	const options = [
		...(props.familyMemberships || []).map((f) => ({
			label: `${f.family_name} (Current Family)`,
			value: f.name,
		})),
		...(state.families || [])
			.filter((f) => !currentIds.has(f.name))
			.map((f) => ({
				label: `${f.family_name} (Head: ${f.family_head_name || f.family_head})`,
				value: f.name,
			})),
		{
			label: `+ Create New Family (${props.clientDisplayName} as Head)`,
			value: NEW_FAMILY_VALUE,
		},
	];
	return options;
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

const existingMemberKeysInTarget = computed(() => {
	const fam =
		(props.familyMemberships || []).find((f) => f.name === form.value.targetFamily) ||
		(state.families || []).find((f) => f.name === form.value.targetFamily);
	if (!fam) return new Set();
	return new Set((fam.members || []).map((m) => `${m.member_type}:::${m.member_contact}`));
});

const clientMemberOptions = computed(() => [
	{ label: "— Select Client —", value: "" },
	...(state.clients || [])
		.filter(
			(c) =>
				c.name !== props.clientName &&
				!existingMemberKeysInTarget.value.has(`Client:::${c.name}`)
		)
		.map((c) => ({
			label: `${c.client_name} (${c.status || "Active"})`,
			value: c.name,
		})),
]);

const standaloneMemberOptions = computed(() => [
	{ label: "— Select Family Member —", value: "" },
	...(state.familyMembers || [])
		.filter((m) => !existingMemberKeysInTarget.value.has(`Family Member:::${m.name}`))
		.map((m) => ({
			label: `${m.member_name} (${m.status || "Not a Client"})`,
			value: m.name,
		})),
]);

watch(
	() => props.open,
	(isOpen) => {
		if (isOpen) {
			error.value = "";
			form.value = createInitialForm();
			newMember.value = createInitialNewMember();
		}
	}
);

watch(
	() => form.value.memberSource,
	() => {
		form.value.memberContact = "";
		error.value = "";
	}
);

async function handleSubmit() {
	error.value = "";
	if (!form.value.relation) {
		error.value = "Relationship is required.";
		return;
	}
	if (form.value.targetFamily === NEW_FAMILY_VALUE && !form.value.newFamilyName.trim()) {
		error.value = "New Family Name is required.";
		return;
	}

	let memberType = form.value.memberSource;
	let memberContact = form.value.memberContact;

	if (form.value.memberSource === "New Family Member") {
		if (!newMember.value.member_name.trim()) {
			error.value = "Member Full Name is required.";
			return;
		}
	} else if (!memberContact) {
		error.value = `Please select a ${form.value.memberSource}.`;
		return;
	}

	submitting.value = true;
	try {
		if (form.value.memberSource === "New Family Member") {
			const createdFm = await crmService.createFamilyMember({
				...newMember.value,
				member_name: newMember.value.member_name.trim(),
				relation: form.value.relation,
			});
			memberType = "Family Member";
			memberContact = createdFm.name;
		}

		if (form.value.targetFamily === NEW_FAMILY_VALUE) {
			await crmService.createFamily({
				family_name: form.value.newFamilyName.trim(),
				family_head: props.clientName,
				members: [
					{
						member_type: memberType,
						member_contact: memberContact,
						relation: form.value.relation,
					},
				],
			});
			toast.success(
				`Family "${form.value.newFamilyName.trim()}" created with relationship.`
			);
		} else {
			await crmService.addFamilyMemberEntry({
				family_name: form.value.targetFamily,
				member_type: memberType,
				member_contact: memberContact,
				relation: form.value.relation,
			});
			toast.success("Family relationship added.");
		}

		await loadCrmData(true);
		emit("saved");
		emit("update:open", false);
	} catch (err) {
		error.value = err.message || "Failed to save family relationship.";
	} finally {
		submitting.value = false;
	}
}
</script>
