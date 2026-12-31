<template>
	<Dialog
		:open="open"
		:title="dialogTitle"
		:message="dialogMessage"
		:icon="isInsuranceMode ? 'lucide-shield' : 'lucide-briefcase'"
		theme="blue"
		size="4xl"
		:dismissible="false"
		@update:open="emit('update:open', $event)"
	>
		<form id="new-investment-form" class="space-y-5 pt-1" @submit.prevent="handleSubmit">
			<ErrorMessage v-if="error" :message="error" />

			<!-- Section 1: Holder & Product Type -->
			<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
				<FormControl
					v-model="form.investment_doctype"
					type="combobox"
					trigger="button"
					label="Product Category"
					:options="productCategoryOptions"
					required
				/>
				<FormControl
					v-if="isClientLocked"
					:model-value="lockedClientLabel"
					label="Investor (Primary Client)"
					disabled
					readonly
					required
				/>
				<FormControl
					v-else
					v-model="form.client"
					type="combobox"
					trigger="button"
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
							type="combobox"
							trigger="button"
							label="AMC / Fund House"
							:options="providerOptions"
							required
						/>
					</div>
					<FormControl
						v-model="form.holding_type"
						type="combobox"
						trigger="button"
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
				v-else-if="form.investment_doctype === 'SIF Folio'"
				class="grid grid-cols-1 sm:grid-cols-3 gap-4"
			>
				<FormControl
					v-model="form.provider"
					type="combobox"
					trigger="button"
					label="AMC / Fund House"
					:options="providerOptions"
				/>
				<FormControl
					v-model="form.folio_number"
					label="Folio Number"
					placeholder="e.g. 91028374"
				/>
				<FormControl
					v-model="form.holding_type"
					type="combobox"
					trigger="button"
					label="Holding Type"
					:options="holdingTypeOptions"
				/>
			</div>

			<div
				v-else-if="form.investment_doctype === 'PMS Investment'"
				class="grid grid-cols-1 sm:grid-cols-3 gap-4"
			>
				<FormControl
					v-model="form.provider"
					type="combobox"
					trigger="button"
					label="Portfolio Manager"
					:options="providerOptions"
				/>
				<FormControl v-model="form.strategy_name" label="Strategy Name" required />
				<FormControl v-model="form.account_number" label="PMS Account Number" />
				<FormControl
					v-model="form.investment_amount"
					type="number"
					label="Initial Corpus"
					placeholder="5000000"
				/>
				<FormControl
					v-model="form.holding_type"
					type="combobox"
					trigger="button"
					label="Holding Type"
					:options="holdingTypeOptions"
				/>
			</div>

			<div
				v-else-if="form.investment_doctype === 'NPS Account'"
				class="grid grid-cols-1 sm:grid-cols-3 gap-4"
			>
				<FormControl v-model="form.pran" label="PRAN" placeholder="12-digit PRAN" />
				<FormControl
					v-model="form.tier"
					type="combobox"
					trigger="button"
					label="Tier"
					:options="['Tier I', 'Tier II', 'Both']"
				/>
				<FormControl v-model="form.pfm" label="Pension Fund Manager (PFM)" />
				<FormControl
					v-model="form.investment_choice"
					type="combobox"
					trigger="button"
					label="Investment Choice"
					:options="['Auto Choice', 'Active Choice']"
				/>
				<FormControl
					v-if="form.investment_choice === 'Auto Choice'"
					v-model="form.auto_choice_lifecycle"
					type="combobox"
					trigger="button"
					label="Auto Choice Lifecycle"
					:options="['LC75', 'LC50', 'LC25']"
				/>
				<FormControl
					v-model="form.contribution_amount"
					type="number"
					label="Contribution Amount"
					placeholder="50000"
				/>
			</div>

			<div
				v-else-if="form.investment_doctype === 'AIF Investment'"
				class="grid grid-cols-1 sm:grid-cols-3 gap-4"
			>
				<FormControl
					v-model="form.provider"
					type="combobox"
					trigger="button"
					label="Fund Manager / Provider"
					:options="providerOptions"
				/>
				<FormControl v-model="form.fund_name" label="AIF Fund / Scheme Name" required />
				<FormControl
					v-model="form.aif_category"
					type="combobox"
					trigger="button"
					label="AIF Category"
					:options="['Category I', 'Category II', 'Category III']"
				/>
				<FormControl
					v-model="form.commitment_amount"
					type="number"
					label="Commitment Amount"
					placeholder="10000000"
				/>
				<FormControl
					v-model="form.holding_type"
					type="combobox"
					trigger="button"
					label="Holding Type"
					:options="holdingTypeOptions"
				/>
			</div>

			<div
				v-else-if="form.investment_doctype === 'Fixed Investment'"
				class="grid grid-cols-1 sm:grid-cols-3 gap-4"
			>
				<FormControl
					v-model="form.investment_type"
					type="combobox"
					trigger="button"
					label="Instrument Type"
					:options="['FD', 'BOND', 'NCD']"
					required
				/>
				<FormControl
					v-model="form.provider"
					type="combobox"
					trigger="button"
					label="Issuer / Provider"
					:options="providerOptions"
					required
				/>
				<FormControl
					v-model="form.investment_mode"
					type="combobox"
					trigger="button"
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
					type="combobox"
					trigger="button"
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
					type="combobox"
					trigger="button"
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
					type="combobox"
					trigger="button"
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
					type="combobox"
					trigger="button"
					label="Depository Participant"
					:options="providerOptions"
					required
				/>
				<FormControl
					v-model="form.dp_type"
					type="combobox"
					trigger="button"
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
					type="combobox"
					trigger="button"
					label="Holding Type"
					:options="holdingTypeOptions"
				/>
			</div>

			<div v-else-if="form.investment_doctype === 'Insurance Policy'" class="space-y-4">
				<div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
					<FormControl
						v-model="form.insurance_type"
						type="combobox"
						trigger="button"
						label="Insurance Type"
						:options="insuranceTypeOptions"
						required
					/>
					<FormControl
						v-model="form.provider"
						type="combobox"
						trigger="button"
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
					<FormControl
						v-model="form.policy_number"
						label="Policy Number (Optional)"
						placeholder="e.g. POL123456"
					/>
				</div>

				<div class="flex items-center gap-4">
					<Checkbox
						v-model="form.is_existing_policy"
						label="Existing Policy (Already Issued)"
					/>
				</div>

				<div
					v-if="form.insurance_type === 'Life Insurance' && !form.is_existing_policy"
					class="grid grid-cols-1 sm:grid-cols-3 gap-4"
				>
					<FormControl
						v-model="form.life_plan_name"
						label="Life Plan Name"
						placeholder="e.g. Tech Term / Jeevan Anand"
						required
					/>
					<FormControl
						v-model="form.ppt"
						type="number"
						label="Premium Payment Term (Years)"
						placeholder="e.g. 15"
						required
					/>
					<FormControl
						v-model="form.premium_mode"
						type="combobox"
						trigger="button"
						label="Premium Mode"
						:options="['Monthly', 'Quarterly', 'Half Yearly', 'Yearly', 'Single']"
						required
					/>
				</div>

				<div
					v-else-if="
						form.insurance_type === 'Health Insurance' && !form.is_existing_policy
					"
					class="grid grid-cols-1 sm:grid-cols-2 gap-4"
				>
					<FormControl
						v-model="form.health_plan_name"
						label="Plan Name"
						placeholder="e.g. Optima Secure"
						required
					/>
					<FormControl
						v-model="form.health_type"
						type="combobox"
						trigger="button"
						label="Health Type"
						:options="[
							'Individual',
							'Floater',
							'Multi-Individual',
							'Top Up',
							'Super Top Up',
						]"
						required
					/>
				</div>

				<div
					v-else-if="
						form.insurance_type === 'Vehicle Insurance' && !form.is_existing_policy
					"
					class="grid grid-cols-1 sm:grid-cols-2 gap-4"
				>
					<FormControl
						v-model="form.vehicle_number"
						label="Vehicle Number"
						placeholder="e.g. DL01AB1234"
						required
					/>
					<FormControl
						v-model="form.vehicle_type"
						type="combobox"
						trigger="button"
						label="Vehicle Type"
						:options="['Private Car', 'Two Wheeler', 'Commercial']"
						required
					/>
				</div>

				<div
					v-else-if="
						form.insurance_type &&
						!['Life Insurance', 'Health Insurance', 'Vehicle Insurance'].includes(
							form.insurance_type
						)
					"
				>
					<FormControl
						v-model="form.desciption"
						type="textarea"
						label="Policy Description"
						placeholder="Describe the coverage and policy details..."
						required
					/>
				</div>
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
					type="combobox"
					trigger="button"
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
						type="combobox"
						trigger="button"
						label="Second Holder"
						:options="jointHolderOptions"
						:required="isJointHolderRequired"
					/>
					<FormControl
						v-model="form.joint_holder_2"
						type="combobox"
						trigger="button"
						label="Third Holder (Optional)"
						:options="thirdHolderOptions"
					/>
				</div>
			</div>

			<!-- Section 2: Nominee Assignment (Enforces Self-Nomination Block, Auto-Resolved Relation & Combined 100% Share) -->
			<div class="rounded-6 border border-outline-gray-2 bg-surface-gray-1/70 p-4 space-y-4">
				<div class="flex items-center justify-between gap-2 flex-wrap">
					<div>
						<h4 class="text-xs font-bold uppercase tracking-wider text-ink-gray-9">
							Nominee &amp; Relationship Resolution
						</h4>
						<p class="text-xs text-ink-gray-6 mt-0.5">
							Relationship auto-populates from Family records. Combined share across
							all nominees must equal 100%.
						</p>
					</div>
					<div class="flex items-center gap-2 flex-wrap">
						<Badge
							:label="`Total Share: ${formatSharePercent(
								totalNomineeShare
							)}% / 100%`"
							:theme="totalShareBadgeTheme"
							variant="subtle"
							size="sm"
						/>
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
									:options="['Family Member', 'Nominee']"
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
											? '— None / Select Nominee —'
											: '— None / Select Family Member —'
									"
									required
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
									:disabled="row.relationAutoLocked"
									required
								/>
								<div class="mt-1">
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
					:label="isInsuranceMode ? 'Save Policy' : 'Save Investment'"
					icon-left="lucide-check"
					:loading="submitting"
					:disabled="hasSelfNominationError || isCheckingAnyNominee"
				/>
			</div>
		</template>
	</Dialog>

	<!-- Quick Add New Nominee Popup (Opens above Add Investment dialog, close via X / Cancel only) -->
	<Dialog
		:open="showInlineNewNominee"
		title="Quick Add New Nominee"
		message="Creates a standalone Nominee (auto-links if PAN/contact matches an existing Client) and selects them in the investment form"
		icon="lucide-user-plus"
		theme="blue"
		size="2xl"
		:dismissible="false"
		@update:open="handleNewNomineeDialogOpenChange"
	>
		<form
			id="quick-new-nominee-form"
			class="space-y-4 pt-1"
			@submit.prevent="handleCreateInlineNominee"
		>
			<ErrorMessage v-if="newNomineeError" :message="newNomineeError" />
			<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
				<FormControl
					v-model="newNomineeForm.nominee_name"
					label="Nominee Full Name *"
					placeholder="e.g. Anshika Bajpai"
					required
				/>
				<FormControl
					v-model="newNomineeForm.relation"
					type="combobox"
					trigger="button"
					label="Default Relationship"
					:options="relationOptions"
				/>
				<FormControl v-model="newNomineeForm.dob" type="date" label="Date of Birth" />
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
					@click="handleCreateInlineNominee"
				/>
			</div>
		</template>
	</Dialog>

	<!-- Quick Add Family Member Popup (Opens when + Add Family Member... selected for Family Member Nominee Source) -->
	<AddFamilyRelationDialog
		v-if="form.client"
		v-model:open="showAddFamilyModal"
		:client-name="form.client"
		:client-display-name="selectedClientObj?.client_name || form.client"
		:family-memberships="investorFamilies"
		@saved="handleQuickFamilyMemberSaved"
	/>
</template>

<script setup>
import { ref, computed, watch, nextTick } from "vue";
import { Badge, Button, Checkbox, Dialog, ErrorMessage, FormControl, toast } from "frappe-ui";
import { crmService } from "../../services/crmService";
import { useCrmStore } from "../../composables/useCrmStore";
import {
	formatSharePercent,
	sumNomineeShares,
	validateNomineeRows,
} from "../../utils/nomineeShareUtils";
import AddFamilyRelationDialog from "./AddFamilyRelationDialog.vue";

const INVESTMENT_TYPES = [
	"MF Folio",
	"Fixed Investment",
	"Post Office Investment",
	"Demat Account",
	"SIF Folio",
	"PMS Investment",
	"NPS Account",
	"AIF Investment",
];

const GUARDIAN_ELIGIBLE_DOCTYPES = ["MF Folio", "Fixed Investment", "Post Office Investment"];
const HOLDER_ELIGIBLE_DOCTYPES = [
	"MF Folio",
	"Fixed Investment",
	"Post Office Investment",
	"Demat Account",
	"SIF Folio",
	"PMS Investment",
	"AIF Investment",
];

const props = defineProps({
	open: { type: Boolean, default: false },
	defaultClient: { type: String, default: "" },
	defaultClientLabel: { type: String, default: "" },
	defaultDoctype: { type: String, default: "MF Folio" },
	mode: { type: String, default: "" },
	lockClient: { type: Boolean, default: false },
});

const isInsuranceMode = computed(
	() => props.mode === "insurance" || props.defaultDoctype === "Insurance Policy"
);

const productCategoryOptions = computed(() =>
	isInsuranceMode.value ? ["Insurance Policy"] : INVESTMENT_TYPES
);

const dialogTitle = computed(() =>
	isInsuranceMode.value ? "Add Insurance Policy" : "Add Investment"
);

const dialogMessage = computed(() =>
	isInsuranceMode.value
		? "Create insurance policy with automatic Family relationship resolution, self-nomination guard, and nominee share validation"
		: "Create investment holding with automatic Family relationship resolution, self-nomination guard, and nominee share validation"
);

const emit = defineEmits(["update:open", "created"]);

const { state, loadCrmData } = useCrmStore();

let nextRowKey = 1;

const form = ref(createInitialForm());
const nominees = ref([createInitialNominee(100)]);
const activeNomineeRowIndex = ref(0);
const showInlineNewNominee = ref(false);
const showAddFamilyModal = ref(false);
const creatingNominee = ref(false);
const newNomineeError = ref("");
const newNomineeForm = ref(createInitialNewNomineeForm());
const submitting = ref(false);
const error = ref("");

function createInitialForm() {
	const initialDoctype = isInsuranceMode.value
		? "Insurance Policy"
		: props.defaultDoctype && props.defaultDoctype !== "Insurance Policy"
		? props.defaultDoctype
		: "MF Folio";
	return {
		investment_doctype: initialDoctype,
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
		policy_number: "",
		is_existing_policy: false,
		life_plan_name: "",
		ppt: "",
		premium_mode: "Yearly",
		health_plan_name: "",
		health_type: "Individual",
		vehicle_number: "",
		vehicle_type: "Private Car",
		desciption: "",
	};
}

function createInitialNominee(defaultShare = "") {
	return {
		_key: nextRowKey++,
		nominee_type: "Family Member",
		nominee_name: "",
		relation: "",
		share_percent: defaultShare,
		relationAutoLocked: false,
		selfNominationError: "",
		checkingNominee: false,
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

const isClientLocked = computed(() => props.lockClient && Boolean(form.value.client));

const lockedClientLabel = computed(() => {
	if (selectedClientObj.value) {
		return `${selectedClientObj.value.client_name} (${
			selectedClientObj.value.status || "Active"
		})`;
	}
	return props.defaultClientLabel || form.value.client || "";
});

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

const totalNomineeShare = computed(() => sumNomineeShares(nominees.value));

const totalShareBadgeTheme = computed(() => {
	const total = totalNomineeShare.value;
	if (Math.round(total * 10000) === 1000000) return "green";
	return "red";
});

const hasAnySelectedNominee = computed(() =>
	nominees.value.some((row) => Boolean(row.nominee_name))
);

function resolveRowTarget(row) {
	const rawType = row?.nominee_type || "Family Member";
	const rawName = String(row?.nominee_name || "");
	if (rawType === "Family Member" && rawName.includes(":::")) {
		const [actualType, actualName] = rawName.split(":::", 2);
		return [actualType || "Family Member", actualName || ""];
	}
	return [rawType, rawName];
}

const normalizedNomineeRows = computed(() =>
	nominees.value.map((r) => {
		const [actualType, actualName] = resolveRowTarget(r);
		return {
			...r,
			nominee_type: actualType,
			nominee_name: actualName,
		};
	})
);

const shareValidation = computed(() =>
	validateNomineeRows(normalizedNomineeRows.value, { requireAtLeastOne: true })
);

const liveShareWarning = computed(() => {
	if (!hasAnySelectedNominee.value) return "";
	if (Math.round(totalNomineeShare.value * 10000) !== 1000000) {
		return `Total nominee share must equal 100% (currently ${formatSharePercent(
			totalNomineeShare.value
		)}%).`;
	}
	return "";
});

const hasSelfNominationError = computed(() =>
	nominees.value.some((row) => Boolean(row.selfNominationError))
);

const isCheckingAnyNominee = computed(() =>
	nominees.value.some((row) => Boolean(row.checkingNominee))
);

const investorFamilies = computed(() => {
	const invId = form.value.client;
	if (!invId) return [];
	return (state.families || []).filter(
		(fam) =>
			fam.family_head === invId ||
			(fam.members || []).some(
				(m) =>
					(m.member_type === "Client" && m.member_contact === invId) ||
					m.linked_client === invId
			)
	);
});

const investorFamilyMembers = computed(() => {
	const invId = form.value.client;
	if (!invId) return [];

	const excludedClients = new Set(
		[
			invId,
			isMinorInvestor.value ? form.value.guardian : "",
			form.value.joint_holder_1,
			form.value.joint_holder_2,
		].filter(Boolean)
	);

	const seen = new Set();
	const membersList = [];
	const clientById = new Map((state.clients || []).map((c) => [c.name, c]));

	for (const fam of investorFamilies.value) {
		if (fam.family_head && !excludedClients.has(fam.family_head)) {
			const key = `Client:::${fam.family_head}`;
			if (!seen.has(key)) {
				seen.add(key);
				const headClient = clientById.get(fam.family_head);
				const headName =
					headClient?.client_name || fam.family_head_name || fam.family_head;
				const headStatus = headClient?.status || fam.family_head_status || "Active";
				membersList.push({
					key,
					value: key,
					linkedClientId: fam.family_head,
					fmName: "",
					label: `${headName} (Family Head · ${headStatus})`,
				});
			}
		}

		for (const m of fam.members || []) {
			const linkedClientId =
				m.member_type === "Client" ? m.member_contact : m.linked_client || "";
			if (linkedClientId && excludedClients.has(linkedClientId)) continue;

			const targetType = linkedClientId ? "Client" : "Family Member";
			const targetId = linkedClientId || m.member_contact;
			if (!targetId) continue;

			const key = `${targetType}:::${targetId}`;
			if (seen.has(key)) continue;
			seen.add(key);

			const displayName = m.display_name || m.linked_client_name || targetId;
			const statusText = linkedClientId ? m.client_status || "Active" : "Not a Client";
			const metaParts = [m.relation, statusText].filter(Boolean);
			membersList.push({
				key,
				value: key,
				linkedClientId,
				fmName: m.member_type === "Family Member" ? m.member_contact : "",
				label: `${displayName} (${metaParts.join(" · ")})`,
			});
		}
	}

	return membersList;
});

function getNomineePersonOptions(rowIndex) {
	const currentRow = nominees.value[rowIndex];
	const otherSelectedKeys = new Set(
		nominees.value
			.filter((r, i) => i !== rowIndex && r.nominee_name)
			.map((r) => {
				const [t, n] = resolveRowTarget(r);
				return `${t}:::${n}`;
			})
	);

	if (currentRow?.nominee_type === "Nominee") {
		return [
			{ label: "— None / Select Nominee —", value: "" },
			...(state.nominees || [])
				.filter((n) => !otherSelectedKeys.has(`Nominee:::${n.name}`))
				.map((n) => {
					const details = [n.pan, n.mobile_no].filter(Boolean).join(" · ");
					return {
						label: details
							? `${n.nominee_name} (${details})`
							: `${n.nominee_name} (${n.status || "Not a Client"})`,
						value: n.name,
					};
				}),
			{
				type: "custom",
				key: `add-new-nominee-${rowIndex}`,
				label: "+ Add New Nominee...",
				icon: "lucide-user-plus",
				condition: () => true,
				onClick: () => openNewNomineeModal(rowIndex),
			},
		];
	}

	if (!form.value.client) {
		return [{ label: "— Select Investor Client first —", value: "" }];
	}

	return [
		{ label: "— None / Select Family Member —", value: "" },
		...investorFamilyMembers.value
			.filter((m) => !otherSelectedKeys.has(m.key))
			.map((m) => ({
				label: m.label,
				value: m.value,
			})),
		{
			type: "custom",
			key: `add-family-member-${rowIndex}`,
			label: "+ Add Family Member...",
			icon: "lucide-user-plus",
			condition: () => Boolean(form.value.client),
			onClick: () => openAddFamilyModalForNominee(rowIndex),
		},
	];
}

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
	const ordered = [
		...list.filter((r) => r !== "Other"),
		...(list.includes("Other") ? ["Other"] : []),
	];
	return [
		{ label: "— Select Relation —", value: "" },
		...ordered.map((r) => ({ label: r, value: r })),
	];
});

watch(
	() => props.open,
	(isOpen) => {
		if (isOpen) {
			error.value = "";
			newNomineeError.value = "";
			showInlineNewNominee.value = false;
			showAddFamilyModal.value = false;
			newNomineeForm.value = createInitialNewNomineeForm();
			form.value = createInitialForm();
			nominees.value = [createInitialNominee(100)];
			activeNomineeRowIndex.value = 0;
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
		nominees.value.forEach((row, idx) => {
			if (row.nominee_type === "Family Member" && row.nominee_name) {
				const validValues = new Set(
					investorFamilyMembers.value.map((m) => m.value).filter(Boolean)
				);
				if (!validValues.has(row.nominee_name)) {
					row.nominee_name = "";
					row.relation = "";
					row.relationAutoLocked = false;
					row.selfNominationError = "";
					return;
				}
			}
			checkNomineeRowSelection(idx);
		});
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
	row.checkingNominee = true;
	try {
		const [targetType, targetName] = resolveRowTarget(row);
		const res = await crmService.checkNomineeSelection(
			form.value.client,
			targetType,
			targetName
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
		row.relationships = Array.isArray(res.relationships) ? res.relationships : [];
	} catch (err) {
		console.warn("Nominee check failed:", err);
		row.relationAutoLocked = false;
	} finally {
		row.checkingNominee = false;
	}
}

function openNewNomineeModal(rowIndex = 0) {
	activeNomineeRowIndex.value = typeof rowIndex === "number" ? rowIndex : 0;
	newNomineeError.value = "";
	showInlineNewNominee.value = true;
}

function openAddFamilyModalForNominee(rowIndex = 0) {
	if (!form.value.client) return;
	activeNomineeRowIndex.value = typeof rowIndex === "number" ? rowIndex : 0;
	showAddFamilyModal.value = true;
}

async function handleQuickFamilyMemberSaved(savedInfo) {
	const targetIdx = activeNomineeRowIndex.value;
	const row = nominees.value[targetIdx] || nominees.value[0];
	if (!row || !savedInfo?.memberContact) return;
	await nextTick();
	const candidate = investorFamilyMembers.value.find(
		(m) =>
			m.value === `${savedInfo.memberType}:::${savedInfo.memberContact}` ||
			m.linkedClientId === savedInfo.memberContact ||
			m.fmName === savedInfo.memberContact
	);
	if (candidate) {
		if (row.nominee_type !== "Family Member") {
			row.nominee_type = "Family Member";
			await nextTick();
		}
		row.nominee_name = candidate.value;
		await checkNomineeRowSelection(targetIdx);
	}
}

function handleNewNomineeDialogOpenChange(isOpen) {
	if (!isOpen) {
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
			client: form.value.client || undefined,
		});

		const list = Array.isArray(state.nominees) ? [...state.nominees] : [];
		const exists = list.some((n) => n.name === created.name);
		if (!exists) {
			list.unshift({
				name: created.name,
				nominee_name: created.nominee_name,
				status: created.status || "Not a Client",
				relationships: created.relationships || [],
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
			row.relation = created.relation || newNomineeForm.value.relation || "";
			row.nominee_name = created.name;
			await checkNomineeRowSelection(targetIdx);
		}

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
	if (form.value.investment_doctype === "Post Office Investment") {
		if (!form.value.scheme_name) {
			error.value = "Please select a PO Scheme.";
			return;
		}
	} else if (!form.value.provider) {
		error.value = "Please select an AMC / Issuer / Provider.";
		return;
	}
	if (hasSelfNominationError.value) {
		error.value =
			nominees.value.find((r) => r.selfNominationError)?.selfNominationError ||
			"Self-nomination is not allowed.";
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
	if (form.value.investment_doctype === "Insurance Policy") {
		if (!form.value.insurance_type) {
			error.value = "Please select an Insurance Type.";
			return;
		}
		if (!form.value.is_existing_policy) {
			if (form.value.insurance_type === "Life Insurance") {
				if (!String(form.value.life_plan_name || "").trim()) {
					error.value = "Life Plan Name is required for Life Insurance policies.";
					return;
				}
				if (!form.value.ppt || Number(form.value.ppt) <= 0) {
					error.value =
						"Premium Payment Term (PPT) is required for Life Insurance policies.";
					return;
				}
				if (!form.value.premium_mode) {
					error.value = "Premium Mode is required for Life Insurance policies.";
					return;
				}
			} else if (form.value.insurance_type === "Health Insurance") {
				if (!String(form.value.health_plan_name || "").trim()) {
					error.value = "Plan Name is required for Health Insurance policies.";
					return;
				}
				if (!form.value.health_type) {
					error.value = "Health Type is required for Health Insurance policies.";
					return;
				}
			} else if (form.value.insurance_type === "Vehicle Insurance") {
				if (!String(form.value.vehicle_number || "").trim()) {
					error.value = "Vehicle Number is required for Vehicle Insurance policies.";
					return;
				}
				if (!form.value.vehicle_type) {
					error.value = "Vehicle Type is required for Vehicle Insurance policies.";
					return;
				}
			}
		}
		if (
			!["Life Insurance", "Health Insurance", "Vehicle Insurance"].includes(
				form.value.insurance_type
			) &&
			!String(form.value.desciption || "").trim()
		) {
			error.value = "Description is required for other types of insurance policies.";
			return;
		}
	}
	if (!shareValidation.value.valid) {
		error.value = shareValidation.value.error;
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

	const selectedNominees = nominees.value.filter((r) => Boolean(r.nominee_name));
	if (selectedNominees.length) {
		payload.nominees = selectedNominees.map((r) => {
			const [actualType, actualName] = resolveRowTarget(r);
			return {
				nominee_type: actualType,
				nominee_name: actualName,
				relation: r.relation,
				share_percent: Number(r.share_percent),
			};
		});
	}

	submitting.value = true;
	try {
		const created = await crmService.createInvestment(form.value.investment_doctype, payload);
		toast.success(`${form.value.investment_doctype} "${created.name}" created.`);
		loadCrmData(true).catch(() => {});
		emit("created", created);
		emit("update:open", false);
	} catch (err) {
		error.value = err.message || "Failed to save investment record.";
	} finally {
		submitting.value = false;
	}
}
</script>
