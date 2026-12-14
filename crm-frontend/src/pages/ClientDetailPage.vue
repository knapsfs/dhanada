<template>
	<div class="space-y-6 max-w-7xl mx-auto pb-12">
		<!-- Loading -->
		<div
			v-if="loading && !clientData"
			class="bg-surface-base rounded-7 border border-outline-gray-1 p-12 text-center shadow-sm flex flex-col items-center justify-center min-h-[380px]"
		>
			<Spinner class="size-7 text-[#032e92] mb-3" />
			<p class="text-xs font-semibold text-ink-gray-6">
				Loading Client Onboarding Details...
			</p>
		</div>

		<template v-else>
			<!-- Top Action Bar -->
			<div class="flex items-center justify-between gap-4 flex-wrap">
				<Button
					variant="outline"
					theme="gray"
					size="sm"
					icon-left="lucide-arrow-left"
					label="Back to Clients"
					@click="router.push('/clients')"
				/>

				<div class="flex items-center gap-2 flex-wrap">
					<Button
						v-if="cleanPhone"
						:href="`tel:${cleanPhone}`"
						variant="outline"
						theme="gray"
						size="sm"
						icon-left="lucide-phone"
						label="Call"
					/>
					<Button
						v-if="cleanPhone"
						variant="subtle"
						theme="green"
						size="sm"
						icon-left="lucide-message-circle"
						label="WhatsApp"
						@click="activeTab = 'whatsapp'"
					/>
					<Button
						v-if="primaryEmail"
						variant="outline"
						theme="gray"
						size="sm"
						icon-left="lucide-mail"
						label="Email"
						@click="
							activeTab = 'emails';
							focusEmailComposer = true;
						"
					/>
					<Button
						variant="outline"
						theme="blue"
						size="sm"
						icon-left="lucide-send"
						label="Send Form"
						@click="sendFormModalOpen = true"
					/>
					<Button
						variant="outline"
						theme="gray"
						size="sm"
						icon-left="lucide-message-square"
						label="Log Touchpoint"
						@click="
							openNewInteractionModal({
								client: { ...clientData, client_name: displayName },
							})
						"
					/>
					<Button
						variant="outline"
						theme="gray"
						size="sm"
						icon-left="lucide-plus"
						label="Add Task"
						@click="
							openNewTaskModal({
								client: { ...clientData, client_name: displayName },
							})
						"
					/>

					<template v-if="isEditing">
						<Button
							variant="outline"
							theme="gray"
							size="sm"
							label="Cancel"
							:disabled="saving"
							@click="cancelEdit"
						/>
						<Button
							variant="solid"
							theme="blue"
							size="sm"
							icon-left="lucide-save"
							label="Save Changes"
							:loading="saving"
							@click="saveDetails"
						/>
					</template>
					<Button
						v-else
						variant="solid"
						theme="blue"
						size="sm"
						icon-left="lucide-pencil"
						label="Edit Details"
						@click="startEdit"
					/>
				</div>
			</div>

			<!-- Feedback Alert -->
			<Alert
				v-if="feedback.message"
				:theme="
					feedback.type === 'success'
						? 'green'
						: feedback.type === 'info'
						? 'blue'
						: 'red'
				"
				:title="feedback.message"
				dismissible
				@dismiss="feedback = { type: '', message: '' }"
			/>

			<!-- Hero Client Banner -->
			<div class="crm-card p-5 sm:p-7">
				<div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
					<div class="flex items-start gap-4">
						<Avatar
							:label="displayName"
							size="3xl"
							shape="circle"
							theme="blue"
							class="shrink-0 mt-0.5 hidden sm:inline-flex"
						/>
						<div class="space-y-2">
							<div class="flex items-center gap-2 flex-wrap">
								<Badge
									:label="clientStatus"
									:theme="
										clientStatus === 'Active'
											? 'green'
											: clientStatus === 'Dormant'
											? 'amber'
											: 'gray'
									"
									variant="subtle"
									size="md"
								/>
								<Badge
									:label="`KYC: ${kycStatus}`"
									:theme="
										kycStatus === 'Verified'
											? 'green'
											: kycStatus === 'Rejected'
											? 'red'
											: 'amber'
									"
									variant="subtle"
									size="md"
								/>
								<Badge
									:label="
										submissionData?.investor_category ||
										clientData?.investor_category ||
										'Retail'
									"
									theme="blue"
									variant="subtle"
									size="md"
								/>
								<Badge
									v-if="submissionData?.workflow_type"
									:label="`Workflow: ${submissionData.workflow_type.replace(
										/_/g,
										' '
									)}`"
									theme="gray"
									variant="subtle"
									size="md"
								/>
							</div>

							<div class="flex items-center gap-3 flex-wrap">
								<h1
									class="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink-gray-9"
								>
									{{ displayName }}
								</h1>
								<Badge
									:label="clientName"
									theme="gray"
									variant="subtle"
									size="md"
								/>
								<Badge
									v-if="submissionData?.name"
									:label="submissionData.name"
									theme="violet"
									variant="subtle"
									size="md"
								/>
							</div>

							<p
								class="text-xs text-ink-gray-6 font-medium flex items-center gap-3 flex-wrap"
							>
								<span>
									Client since
									{{
										clientData?.onboarding_date
											? formatContactDate(clientData.onboarding_date)
											: clientData?.creation
											? new Date(clientData.creation).toLocaleDateString(
													"en-IN"
											  )
											: "—"
									}}
								</span>
								<span>•</span>
								<span>
									Location:
									<strong class="text-ink-gray-9">
										{{
											submissionData?.city ||
											clientData?.city ||
											"Not Specified"
										}},
										{{ submissionData?.state || clientData?.state || "India" }}
									</strong>
								</span>
							</p>

							<!-- Linked Leads -->
							<div class="flex items-center gap-2 flex-wrap pt-1">
								<span class="text-xs font-bold text-ink-gray-6 uppercase">
									Linked Opportunities ({{
										linkedLeads.length || (clientData?.lead ? 1 : 0)
									}}):
								</span>
								<template v-if="linkedLeads.length > 0">
									<Button
										v-for="ld in linkedLeads"
										:key="ld.name"
										variant="outline"
										theme="blue"
										size="xs"
										icon-right="lucide-external-link"
										:label="`${ld.product_interest || 'General'} (${
											ld.status
										})`"
										@click="
											router.push(`/leads/${encodeURIComponent(ld.name)}`)
										"
									/>
								</template>
								<Button
									v-else-if="clientData?.lead"
									variant="outline"
									theme="blue"
									size="xs"
									icon-right="lucide-external-link"
									:label="clientData.lead"
									@click="
										router.push(
											`/leads/${encodeURIComponent(clientData.lead)}`
										)
									"
								/>
								<span v-else class="text-xs text-ink-gray-5 italic"
									>No linked leads</span
								>
							</div>
						</div>
					</div>

					<!-- Vital Stats Bar -->
					<div class="grid grid-cols-2 sm:grid-cols-3 gap-3 shrink-0">
						<div
							class="bg-surface-gray-1 p-3.5 rounded-6 border border-outline-gray-1"
						>
							<span class="text-[10px] uppercase font-bold text-ink-gray-5 block"
								>Contact Health</span
							>
							<div class="mt-1">
								<span
									v-if="contactInfo.isOverdue"
									class="text-xs font-bold text-ink-amber-7"
								>
									Overdue ({{ contactInfo.days }}d)
								</span>
								<span
									v-else-if="contactInfo.status === 'never_contacted'"
									class="text-xs text-ink-gray-6"
								>
									No contact yet
								</span>
								<span v-else class="text-xs font-bold text-ink-green-6">{{
									contactInfo.label
								}}</span>
							</div>
						</div>

						<div
							class="bg-surface-gray-1 p-3.5 rounded-6 border border-outline-gray-1"
						>
							<span class="text-[10px] uppercase font-bold text-ink-gray-5 block"
								>Risk Profile</span
							>
							<p class="text-xs font-bold text-ink-gray-9 mt-1 truncate">
								{{ clientData?.risk_profile || "Moderate" }}
							</p>
						</div>

						<div
							class="bg-surface-gray-1 p-3.5 rounded-6 border border-outline-gray-1 col-span-2 sm:col-span-1"
						>
							<span class="text-[10px] uppercase font-bold text-ink-gray-5 block"
								>Onboarding Form</span
							>
							<p class="text-xs font-bold text-[#032e92] mt-1 truncate">
								{{
									submissionData
										? submissionData.status || "Submitted"
										: "No Submission"
								}}
							</p>
						</div>
					</div>
				</div>
			</div>

			<!-- Main Tab Navigation -->
			<div class="overflow-x-auto pb-1">
				<TabButtons
					v-model="activeTab"
					:options="[
						{ value: 'onboarding', label: 'Client Onboarding Submission Data' },
						{
							value: 'family',
							label: `Family Relationships (${familyMemberships.length})`,
						},
						{
							value: 'nominations',
							label: `Nominees (${clientNominees.length})`,
						},
						{
							value: 'portfolio',
							label: `Investments & Portfolio (${portfolio.total_count || 0})`,
						},
						{ value: 'emails', label: `Email Conversations (${conversationsTotal})` },
						{ value: 'whatsapp', label: `WhatsApp (${whatsappTotal})` },
						{
							value: 'remarks',
							label: `Touchpoints & Remarks (${interactions.length})`,
						},
						{ value: 'tasks', label: `Client Tasks (${tasks.length})` },
					]"
					variant="subtle"
					size="sm"
				/>
			</div>

			<!-- TAB 1: ONBOARDING SUBMISSION DATA -->
			<form
				v-if="activeTab === 'onboarding'"
				class="space-y-6"
				@submit.prevent="saveDetails"
			>
				<Alert
					v-if="isEditing"
					theme="blue"
					title="Editing Client Onboarding Submission"
					description="Changes sync automatically to both the submission record and client profile."
				/>

				<!-- Section 1: Personal & KYC -->
				<div
					class="bg-surface-base rounded-7 border border-outline-gray-1 p-6 shadow-sm space-y-5"
				>
					<div
						class="flex items-center justify-between border-b border-outline-gray-1 pb-4"
					>
						<div class="flex items-center gap-2.5">
							<div
								class="w-8 h-8 rounded-5 bg-surface-blue-1 text-[#032e92] flex items-center justify-center"
							>
								<span class="lucide-id-card size-4" aria-hidden="true" />
							</div>
							<div>
								<h3 class="text-sm font-bold text-ink-gray-9">
									Personal & KYC Information
								</h3>
								<p class="text-xs text-ink-gray-6">
									Identity details recorded during onboarding
								</p>
							</div>
						</div>
						<Button
							v-if="!isEditing"
							variant="ghost"
							theme="blue"
							size="xs"
							icon-left="lucide-pencil"
							label="Edit"
							@click="startEdit"
						/>
					</div>

					<div
						class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 text-xs"
					>
						<FormControl
							v-if="isEditing"
							v-model="editForm.full_name"
							label="Full Name"
							placeholder="Enter full name"
						/>
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>Full Name</span
							>
							<p class="font-bold text-ink-gray-9 py-1">{{ displayName }}</p>
						</div>

						<FormControl
							v-if="isEditing"
							v-model="editForm.pan"
							label="PAN Number"
							placeholder="ABCDE1234F"
							@update:modelValue="editForm.pan = String($event || '').toUpperCase()"
						/>
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>PAN Number</span
							>
							<div class="flex items-center gap-1.5 py-1">
								<span class="font-mono font-bold text-ink-gray-9">{{
									panValue || "—"
								}}</span>
								<Button
									v-if="panValue"
									variant="ghost"
									theme="gray"
									size="xs"
									:icon="copiedField === 'pan' ? 'lucide-check' : 'lucide-copy'"
									@click="copyToClipboard(panValue, 'pan')"
								/>
							</div>
						</div>

						<FormControl
							v-if="isEditing"
							v-model="editForm.kyc_status"
							type="combobox"
							trigger="button"
							label="KYC Status"
							:options="['Pending', 'In Progress', 'Verified', 'Rejected']"
						/>
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>KYC Status</span
							>
							<div class="py-1">
								<Badge
									:label="kycStatus"
									:theme="kycStatus === 'Verified' ? 'green' : 'amber'"
									variant="subtle"
									size="sm"
								/>
							</div>
						</div>

						<FormControl
							v-if="isEditing"
							v-model="editForm.dob"
							type="date"
							label="Date of Birth"
						/>
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>Date of Birth</span
							>
							<p class="font-medium text-ink-gray-9 py-1">
								{{ formatIndianDate(submissionData?.dob || clientData?.dob) }}
							</p>
						</div>

						<FormControl
							v-if="isEditing"
							v-model="editForm.gender"
							type="combobox"
							trigger="button"
							label="Gender"
							:options="['Male', 'Female', 'Other']"
						/>
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>Gender</span
							>
							<p class="font-medium text-ink-gray-9 py-1">
								{{ submissionData?.gender || clientData?.gender || "—" }}
							</p>
						</div>

						<FormControl
							v-if="isEditing"
							v-model="editForm.client_type"
							type="combobox"
							trigger="button"
							label="Client Type"
							:options="['Individual', 'Organization', 'Family']"
						/>
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>Client Type</span
							>
							<p class="font-medium text-ink-gray-9 py-1">
								{{
									submissionData?.client_type ||
									clientData?.client_type ||
									"Individual"
								}}
							</p>
						</div>

						<FormControl
							v-if="isEditing"
							v-model="editForm.income_slab"
							type="combobox"
							trigger="button"
							label="Income Slab"
							:options="[
								'Below 5 Lakhs',
								'5-10 Lakhs',
								'10-25 Lakhs',
								'25 Lakhs - 1 Crore',
								'Above 1 Crore',
							]"
						/>
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>Income Slab</span
							>
							<p class="font-medium text-ink-gray-9 py-1">
								{{ submissionData?.income_slab || "—" }}
							</p>
						</div>

						<FormControl
							v-if="isEditing"
							v-model="editForm.occupation"
							type="combobox"
							trigger="button"
							label="Occupation"
							:options="[
								'Salaried',
								'Self-Employed',
								'Business',
								'Professional',
								'Retired',
								'Student',
								'Homemaker',
								'Other',
							]"
						/>
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>Occupation</span
							>
							<p class="font-medium text-ink-gray-9 py-1">
								{{ submissionData?.occupation || "—" }}
							</p>
						</div>

						<FormControl
							v-if="isEditing"
							v-model="editForm.place_of_birth"
							label="Place of Birth"
						/>
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>Place of Birth</span
							>
							<p class="font-medium text-ink-gray-9 py-1">
								{{ submissionData?.place_of_birth || "—" }}
							</p>
						</div>
					</div>
				</div>

				<!-- Section 2: Contact Details -->
				<div
					class="bg-surface-base rounded-7 border border-outline-gray-1 p-6 shadow-sm space-y-5"
				>
					<div class="flex items-center gap-2.5 border-b border-outline-gray-1 pb-4">
						<div
							class="w-8 h-8 rounded-5 bg-surface-green-1 text-ink-green-6 flex items-center justify-center"
						>
							<span class="lucide-phone size-4" aria-hidden="true" />
						</div>
						<div>
							<h3 class="text-sm font-bold text-ink-gray-9">Contact Details</h3>
							<p class="text-xs text-ink-gray-6">
								Communication coordinates verified during onboarding
							</p>
						</div>
					</div>

					<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
						<FormControl
							v-if="isEditing"
							v-model="editForm.mobile_no"
							label="Primary Mobile"
						/>
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>Primary Mobile</span
							>
							<div class="flex items-center gap-1.5 py-1">
								<span class="font-bold text-ink-gray-9">{{
									primaryPhone || "—"
								}}</span>
								<Button
									v-if="primaryPhone"
									variant="ghost"
									theme="gray"
									size="xs"
									:icon="
										copiedField === 'phone' ? 'lucide-check' : 'lucide-copy'
									"
									@click="copyToClipboard(primaryPhone, 'phone')"
								/>
							</div>
						</div>

						<FormControl
							v-if="isEditing"
							v-model="editForm.alternate_mobile_no"
							label="Alternate Mobile"
						/>
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>Alternate Mobile</span
							>
							<p class="font-medium text-ink-gray-9 py-1">
								{{
									submissionData?.alternate_mobile_no ||
									clientData?.alternate_mobile_no ||
									"—"
								}}
							</p>
						</div>

						<FormControl
							v-if="isEditing"
							v-model="editForm.email"
							type="email"
							label="Email Address"
						/>
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>Email Address</span
							>
							<div class="flex items-center gap-1.5 py-1">
								<span class="font-semibold text-ink-gray-9 truncate">{{
									primaryEmail || "—"
								}}</span>
								<Button
									v-if="primaryEmail"
									variant="ghost"
									theme="gray"
									size="xs"
									:icon="
										copiedField === 'email' ? 'lucide-check' : 'lucide-copy'
									"
									@click="copyToClipboard(primaryEmail, 'email')"
								/>
							</div>
						</div>
					</div>
				</div>

				<!-- Section 3: Address Information -->
				<div
					class="bg-surface-base rounded-7 border border-outline-gray-1 p-6 shadow-sm space-y-5"
				>
					<div class="flex items-center gap-2.5 border-b border-outline-gray-1 pb-4">
						<div
							class="w-8 h-8 rounded-5 bg-surface-purple-1 text-ink-purple-6 flex items-center justify-center"
						>
							<span class="lucide-map-pin size-4" aria-hidden="true" />
						</div>
						<div>
							<h3 class="text-sm font-bold text-ink-gray-9">
								Residential / Permanent Address
							</h3>
							<p class="text-xs text-ink-gray-6">
								Postal and residential address registered during onboarding
							</p>
						</div>
					</div>

					<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
						<div class="sm:col-span-2">
							<FormControl
								v-if="isEditing"
								v-model="editForm.address_line1"
								label="Address Line 1"
							/>
							<div v-else>
								<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
									>Address Line 1</span
								>
								<p class="font-medium text-ink-gray-9 py-1">
									{{
										submissionData?.address_line1 ||
										clientData?.address_line1 ||
										"—"
									}}
								</p>
							</div>
						</div>
						<FormControl
							v-if="isEditing"
							v-model="editForm.address_line2"
							label="Address Line 2"
						/>
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>Address Line 2</span
							>
							<p class="font-medium text-ink-gray-9 py-1">
								{{
									submissionData?.address_line2 ||
									clientData?.address_line2 ||
									"—"
								}}
							</p>
						</div>
						<FormControl v-if="isEditing" v-model="editForm.city" label="City" />
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>City</span
							>
							<p class="font-bold text-ink-gray-9 py-1">
								{{ submissionData?.city || clientData?.city || "—" }}
							</p>
						</div>
						<FormControl v-if="isEditing" v-model="editForm.state" label="State" />
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>State</span
							>
							<p class="font-medium text-ink-gray-9 py-1">
								{{ submissionData?.state || clientData?.state || "—" }}
							</p>
						</div>
						<FormControl v-if="isEditing" v-model="editForm.pincode" label="Pincode" />
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>Pincode</span
							>
							<p class="font-mono font-medium text-ink-gray-9 py-1">
								{{ submissionData?.pincode || clientData?.pincode || "—" }}
							</p>
						</div>
						<FormControl v-if="isEditing" v-model="editForm.country" label="Country" />
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>Country</span
							>
							<p class="font-medium text-ink-gray-9 py-1">
								{{ submissionData?.country || clientData?.country || "India" }}
							</p>
						</div>
					</div>
				</div>

				<!-- Section 4: Nominee & Guardian Details -->
				<div
					class="bg-surface-base rounded-7 border border-outline-gray-1 p-6 shadow-sm space-y-5"
				>
					<div class="flex items-center gap-2.5 border-b border-outline-gray-1 pb-4">
						<div
							class="w-8 h-8 rounded-5 bg-surface-amber-1 text-ink-amber-6 flex items-center justify-center"
						>
							<span class="lucide-shield-check size-4" aria-hidden="true" />
						</div>
						<div>
							<h3 class="text-sm font-bold text-ink-gray-9">
								Nominee & Guardian Details
							</h3>
							<p class="text-xs text-ink-gray-6">
								Beneficiary nomination submitted during client onboarding
							</p>
						</div>
					</div>

					<div
						class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 text-xs"
					>
						<FormControl
							v-if="isEditing"
							v-model="editForm.nominee_name"
							label="Nominee Name"
						/>
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>Nominee Name</span
							>
							<p class="font-bold text-ink-gray-9 py-1">
								{{ submissionData?.nominee_name || "—" }}
							</p>
						</div>

						<FormControl
							v-if="isEditing"
							v-model="editForm.nominee_relationship"
							type="combobox"
							trigger="button"
							label="Relationship"
							:options="[
								'Mother',
								'Father',
								'Spouse',
								'Child',
								'Brother',
								'Sister',
								'Other',
							]"
						/>
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>Relationship</span
							>
							<p class="font-medium text-ink-gray-9 py-1">
								{{ submissionData?.nominee_relationship || "—" }}
							</p>
						</div>

						<FormControl
							v-if="isEditing"
							v-model="editForm.nominee_dob"
							type="date"
							label="Nominee DOB"
						/>
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>Nominee Date of Birth</span
							>
							<p class="font-medium text-ink-gray-9 py-1">
								{{ formatIndianDate(submissionData?.nominee_dob) }}
							</p>
						</div>

						<div class="flex items-end pb-1">
							<Checkbox
								v-if="isEditing"
								v-model="editForm.is_nominee_minor"
								label="Yes, Nominee is Minor"
							/>
							<div v-else>
								<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
									>Is Nominee Minor?</span
								>
								<Badge
									:label="
										submissionData?.is_nominee_minor
											? 'Yes (Minor)'
											: 'No (Major)'
									"
									:theme="submissionData?.is_nominee_minor ? 'amber' : 'gray'"
									variant="subtle"
									size="sm"
									class="mt-1"
								/>
							</div>
						</div>

						<FormControl
							v-if="isEditing"
							v-model="editForm.statement_name"
							label="Statement / Allocation"
						/>
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>Statement / Allocation</span
							>
							<p class="font-medium text-ink-gray-9 py-1">
								{{ submissionData?.statement_name || "—" }}
							</p>
						</div>

						<FormControl
							v-if="isEditing"
							v-model="editForm.nominee_id_type"
							type="combobox"
							trigger="button"
							label="Nominee ID Type"
							:options="['PAN', 'Aadhaar', 'Passport', 'Voter ID', 'Other']"
						/>
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>Nominee ID Type</span
							>
							<p class="font-medium text-ink-gray-9 py-1">
								{{ submissionData?.nominee_id_type || "—" }}
							</p>
						</div>

						<FormControl
							v-if="isEditing"
							v-model="editForm.nominee_id_number"
							label="Nominee ID Number"
						/>
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>Nominee ID Number</span
							>
							<p class="font-mono font-medium text-ink-gray-9 py-1">
								{{ submissionData?.nominee_id_number || "—" }}
							</p>
						</div>

						<FormControl
							v-if="isEditing"
							v-model="editForm.nominee_mobile"
							label="Nominee Mobile"
						/>
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>Nominee Mobile</span
							>
							<p class="font-medium text-ink-gray-9 py-1">
								{{ submissionData?.nominee_mobile || "—" }}
							</p>
						</div>

						<div class="sm:col-span-2">
							<FormControl
								v-if="isEditing"
								v-model="editForm.nominee_address"
								label="Nominee Address"
							/>
							<div v-else>
								<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
									>Nominee Address</span
								>
								<p class="font-medium text-ink-gray-9 py-1">
									{{ submissionData?.nominee_address || "—" }}
								</p>
							</div>
						</div>
					</div>

					<!-- Guardian Information -->
					<div
						v-if="
							isEditing || editForm.is_nominee_minor || submissionData?.guardian_name
						"
						class="mt-4 pt-4 border-t border-outline-gray-1 space-y-3"
					>
						<Badge
							label="Guardian Details (Required if Nominee is Minor)"
							theme="amber"
							variant="subtle"
							size="sm"
						/>
						<div class="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
							<FormControl
								v-if="isEditing"
								v-model="editForm.guardian_name"
								label="Guardian Name"
							/>
							<div v-else>
								<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
									>Guardian Name</span
								>
								<p class="font-bold text-ink-gray-9 py-1">
									{{ submissionData?.guardian_name || "—" }}
								</p>
							</div>
							<FormControl
								v-if="isEditing"
								v-model="editForm.guardian_relationship"
								label="Guardian Relationship"
							/>
							<div v-else>
								<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
									>Guardian Relationship</span
								>
								<p class="font-medium text-ink-gray-9 py-1">
									{{ submissionData?.guardian_relationship || "—" }}
								</p>
							</div>
							<FormControl
								v-if="isEditing"
								v-model="editForm.guardian_pan"
								label="Guardian PAN"
								@update:modelValue="
									editForm.guardian_pan = String($event || '').toUpperCase()
								"
							/>
							<div v-else>
								<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
									>Guardian PAN</span
								>
								<p class="font-mono font-medium text-ink-gray-9 py-1">
									{{ submissionData?.guardian_pan || "—" }}
								</p>
							</div>
						</div>
					</div>
				</div>

				<!-- Section 5: Bank Account Details -->
				<div
					class="bg-surface-base rounded-7 border border-outline-gray-1 p-6 shadow-sm space-y-5"
				>
					<div class="flex items-center gap-2.5 border-b border-outline-gray-1 pb-4">
						<div
							class="w-8 h-8 rounded-5 bg-surface-blue-1 text-[#032e92] flex items-center justify-center"
						>
							<span class="lucide-landmark size-4" aria-hidden="true" />
						</div>
						<div>
							<h3 class="text-sm font-bold text-ink-gray-9">
								Bank Account Information
							</h3>
							<p class="text-xs text-ink-gray-6">
								Bank mandate provided for payouts & verification
							</p>
						</div>
					</div>

					<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
						<FormControl
							v-if="isEditing"
							v-model="editForm.bank_name"
							label="Bank Name"
						/>
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>Bank Name</span
							>
							<p class="font-bold text-ink-gray-9 py-1">
								{{ submissionData?.bank_name || "—" }}
							</p>
						</div>

						<FormControl
							v-if="isEditing"
							v-model="editForm.bank_account_no"
							label="Account Number"
						/>
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>Account Number</span
							>
							<p class="font-mono font-bold text-ink-gray-9 py-1">
								{{ submissionData?.bank_account_no || "—" }}
							</p>
						</div>

						<FormControl
							v-if="isEditing"
							v-model="editForm.bank_ifsc"
							label="IFSC Code"
							@update:modelValue="
								editForm.bank_ifsc = String($event || '').toUpperCase()
							"
						/>
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>IFSC Code</span
							>
							<p class="font-mono font-bold text-ink-gray-9 py-1">
								{{ submissionData?.bank_ifsc || "—" }}
							</p>
						</div>

						<FormControl
							v-if="isEditing"
							v-model="editForm.bank_entry_method"
							type="combobox"
							trigger="button"
							label="Verification Method"
							:options="['Manual', 'Upload']"
						/>
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>Verification Method</span
							>
							<p class="font-medium text-ink-gray-9 py-1">
								{{ submissionData?.bank_entry_method || "Manual" }}
							</p>
						</div>

						<div class="sm:col-span-2">
							<span
								class="text-[10px] font-bold text-ink-gray-6 uppercase block mb-1"
								>Bank Proof Attachment</span
							>
							<Button
								v-if="submissionData?.bank_proof_file"
								:href="submissionData.bank_proof_file"
								variant="subtle"
								theme="blue"
								size="xs"
								icon-left="lucide-external-link"
								label="View Uploaded Bank Proof"
							/>
							<p v-else class="text-ink-gray-5 italic py-1">
								No proof file attached
							</p>
						</div>
					</div>
				</div>

				<!-- Section 6: Investment & Risk Preferences -->
				<div
					class="bg-surface-base rounded-7 border border-outline-gray-1 p-6 shadow-sm space-y-5"
				>
					<div class="flex items-center gap-2.5 border-b border-outline-gray-1 pb-4">
						<div
							class="w-8 h-8 rounded-5 bg-surface-blue-1 text-[#032e92] flex items-center justify-center"
						>
							<span class="lucide-coins size-4" aria-hidden="true" />
						</div>
						<div>
							<h3 class="text-sm font-bold text-ink-gray-9">
								Investment & Risk Preferences
							</h3>
							<p class="text-xs text-ink-gray-6">
								Risk profiling and portfolio preferences
							</p>
						</div>
					</div>

					<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
						<FormControl
							v-if="isEditing"
							v-model="editForm.risk_profile"
							type="combobox"
							trigger="button"
							label="Risk Profile"
							:options="[
								'Conservative',
								'Moderate',
								'Aggressive',
								'Very Aggressive',
							]"
						/>
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>Risk Profile</span
							>
							<p class="font-bold text-ink-gray-9 py-1">
								{{ clientData?.risk_profile || "Moderate" }}
							</p>
						</div>

						<FormControl
							v-if="isEditing"
							v-model="editForm.investor_category"
							type="combobox"
							trigger="button"
							label="Investor Category"
							:options="[
								'Retail',
								'HNI',
								'Super HNI',
								'Corporate',
								'Institutional',
								'Family Office',
							]"
						/>
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>Investor Category</span
							>
							<p class="font-semibold text-ink-gray-9 py-1">
								{{
									submissionData?.investor_category ||
									clientData?.investor_category ||
									"Retail"
								}}
							</p>
						</div>

						<FormControl
							v-if="isEditing"
							v-model="editForm.investment_horizon"
							type="combobox"
							trigger="button"
							label="Investment Horizon"
							:options="[
								'Short Term (< 1 year)',
								'Medium Term (1-3 years)',
								'Long Term (3-5 years)',
								'Multi-Year (5+ years)',
							]"
						/>
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>Investment Horizon</span
							>
							<p class="font-medium text-ink-gray-9 py-1">
								{{
									submissionData?.investment_horizon ||
									clientData?.investment_horizon ||
									"3-5 years"
								}}
							</p>
						</div>

						<FormControl
							v-if="isEditing"
							v-model="editForm.investment_experience"
							type="combobox"
							trigger="button"
							label="Investment Experience"
							:options="['Beginner', 'Intermediate', 'Experienced', 'Expert']"
						/>
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>Investment Experience</span
							>
							<p class="font-medium text-ink-gray-9 py-1">
								{{
									submissionData?.investment_experience ||
									clientData?.investment_experience ||
									"Intermediate"
								}}
							</p>
						</div>

						<FormControl
							v-if="isEditing"
							v-model="editForm.investment_capacity"
							type="combobox"
							trigger="button"
							label="Investment Capacity"
							:options="[
								'Below 10 Lakhs',
								'10-25 Lakhs',
								'25-50 Lakhs',
								'50 Lakhs - 1 Crore',
								'Above 1 Crore',
							]"
						/>
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>Investment Capacity</span
							>
							<p class="font-medium text-ink-gray-9 py-1">
								{{
									submissionData?.investment_capacity ||
									(clientData?.investment_capacity
										? `₹ ${Number(
												clientData.investment_capacity
										  ).toLocaleString("en-IN")}`
										: "—")
								}}
							</p>
						</div>

						<FormControl
							v-if="isEditing"
							v-model="editForm.investment_objectives"
							type="combobox"
							trigger="button"
							label="Investment Objectives"
							:options="[
								'Capital Preservation',
								'Wealth Accumulation',
								'Income Generation',
								'Aggressive Growth',
							]"
						/>
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>Investment Objectives</span
							>
							<p class="font-medium text-ink-gray-9 py-1">
								{{
									submissionData?.investment_objectives ||
									clientData?.investment_objectives ||
									"Wealth Accumulation"
								}}
							</p>
						</div>
					</div>
				</div>

				<!-- Section 7: Audit Metadata -->
				<div
					v-if="submissionData"
					class="bg-surface-gray-1 rounded-7 border border-outline-gray-1 p-5 sm:p-6 text-xs text-ink-gray-6"
				>
					<h4
						class="font-bold text-ink-gray-9 uppercase text-xs mb-3 flex items-center gap-1.5"
					>
						<span class="lucide-file-text size-3.5" aria-hidden="true" />
						<span>Onboarding Submission System Audit</span>
					</h4>
					<div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
						<div>
							<span class="text-[10px] font-semibold uppercase block"
								>Submission Record</span
							>
							<span class="font-mono font-bold text-ink-gray-9">{{
								submissionData.name
							}}</span>
						</div>
						<div>
							<span class="text-[10px] font-semibold uppercase block"
								>Submitted On</span
							>
							<span class="font-medium text-ink-gray-9">{{
								formatContactDate(submissionData.submitted_on)
							}}</span>
						</div>
						<div>
							<span class="text-[10px] font-semibold uppercase block"
								>Client Link</span
							>
							<span class="font-mono font-medium text-ink-gray-9">{{
								clientName
							}}</span>
						</div>
						<div>
							<span class="text-[10px] font-semibold uppercase block"
								>Submission IP</span
							>
							<span class="font-mono">{{
								submissionData.ip_address || "127.0.0.1"
							}}</span>
						</div>
					</div>
				</div>
			</form>

			<!-- TAB 2: TOUCHPOINTS & REMARKS -->
			<div v-else-if="activeTab === 'remarks'" class="space-y-6">
				<div
					class="bg-surface-base rounded-7 border border-outline-gray-1 p-5 sm:p-6 shadow-sm space-y-4"
				>
					<div class="flex items-center justify-between gap-3 flex-wrap">
						<div>
							<h3 class="text-sm font-bold text-ink-gray-9">
								Contact Health & Latest Remark
							</h3>
							<p class="text-xs text-ink-gray-5">
								Track client touchpoints and maintain team compliance
							</p>
						</div>
						<Badge
							:label="contactInfo.label"
							:theme="
								contactInfo.isOverdue
									? 'amber'
									: contactInfo.status === 'never_contacted'
									? 'gray'
									: 'green'
							"
							variant="subtle"
							size="md"
						/>
					</div>

					<div
						class="bg-surface-gray-1 rounded-6 p-4 border border-outline-gray-1 text-xs"
					>
						<span class="text-[10px] font-bold text-ink-gray-6 uppercase block mb-1.5"
							>Current Latest Remark</span
						>
						<template v-if="clientData?.latest_remark">
							<p
								class="text-ink-gray-9 font-medium leading-relaxed whitespace-pre-wrap"
							>
								"{{ clientData.latest_remark }}"
							</p>
							<div
								class="mt-3 pt-2.5 border-t border-outline-gray-1 flex items-center justify-between gap-3 text-xs text-ink-gray-6 flex-wrap"
							>
								<span
									>Contacted by:
									<strong class="text-ink-gray-9">{{
										clientData.last_contacted_by || "Unknown"
									}}</strong></span
								>
								<span>{{ formatContactDate(clientData.last_contacted_on) }}</span>
							</div>
						</template>
						<p v-else class="text-ink-gray-5 italic">
							No contact remark recorded yet for this client.
						</p>
					</div>

					<form class="space-y-3" @submit.prevent="handleSaveRemark">
						<FormControl
							v-model="remarkText"
							type="textarea"
							label="Record New Contact Remark"
							placeholder="Enter client portfolio review notes, periodic review call, or discussion summary..."
							:rows="3"
						/>
						<div class="flex justify-end">
							<Button
								variant="solid"
								theme="blue"
								size="sm"
								type="submit"
								icon-left="lucide-save"
								label="Save Remark"
								:loading="savingRemark"
								:disabled="!remarkText.trim()"
							/>
						</div>
					</form>
				</div>

				<div
					class="bg-surface-base rounded-7 border border-outline-gray-1 p-6 shadow-sm space-y-4"
				>
					<div class="flex items-center justify-between">
						<h3 class="text-sm font-bold text-ink-gray-9">
							Interactions Timeline ({{ interactions.length }})
						</h3>
						<Button
							variant="ghost"
							theme="blue"
							size="xs"
							icon-left="lucide-plus"
							label="Log New Interaction"
							@click="
								openNewInteractionModal({
									client: { ...clientData, client_name: displayName },
								})
							"
						/>
					</div>
					<p
						v-if="interactions.length === 0"
						class="text-xs text-ink-gray-5 italic py-6 text-center"
					>
						No interactions logged yet for this client.
					</p>
					<div v-else class="relative pl-6 border-l-2 border-outline-blue-2 space-y-4">
						<div v-for="int in interactions" :key="int.name" class="relative">
							<div
								class="absolute -left-[29px] top-1.5 w-3 h-3 rounded-full bg-[#032e92] border-2 border-white"
							/>
							<div
								class="bg-surface-gray-1 p-4 rounded-6 border border-outline-gray-1 text-xs space-y-2"
							>
								<div class="flex items-center justify-between gap-2 flex-wrap">
									<span class="font-bold text-ink-gray-9">{{
										int.summary || "Client Touchpoint"
									}}</span>
									<div class="flex items-center gap-2">
										<Badge
											:label="int.interaction_type || 'Note'"
											theme="blue"
											variant="subtle"
											size="sm"
										/>
										<span class="text-ink-gray-5">{{
											formatContactDate(int.interaction_date)
										}}</span>
									</div>
								</div>
								<p v-if="int.details" class="text-ink-gray-7 whitespace-pre-wrap">
									{{ int.details }}
								</p>
								<div
									class="text-[11px] text-ink-gray-5 pt-1 border-t border-outline-gray-1 flex justify-between"
								>
									<span>Logged by: {{ int.logged_by || "Team Member" }}</span>
									<span v-if="int.outcome"
										>Outcome: <strong>{{ int.outcome }}</strong></span
									>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>

			<!-- TAB 3: CLIENT TASKS -->
			<div
				v-else-if="activeTab === 'tasks'"
				class="bg-surface-base rounded-7 border border-outline-gray-1 p-6 shadow-sm space-y-4"
			>
				<div class="flex items-center justify-between">
					<h3 class="text-sm font-bold text-ink-gray-9">
						Client Tasks & Follow-ups ({{ tasks.length }})
					</h3>
					<Button
						variant="ghost"
						theme="blue"
						size="xs"
						icon-left="lucide-plus"
						label="Create Task"
						@click="
							openNewTaskModal({
								client: { ...clientData, client_name: displayName },
							})
						"
					/>
				</div>
				<p
					v-if="tasks.length === 0"
					class="text-xs text-ink-gray-5 italic py-8 text-center"
				>
					No open tasks for this client.
				</p>
				<div v-else class="space-y-3">
					<div
						v-for="t in tasks"
						:key="t.name"
						class="p-4 bg-surface-gray-1 rounded-6 border border-outline-gray-1 text-xs space-y-1.5"
					>
						<div class="flex items-center justify-between gap-3">
							<span class="font-bold text-ink-gray-9 text-sm">{{ t.title }}</span>
							<Badge
								:label="t.priority"
								:theme="
									t.priority === 'High' || t.priority === 'Urgent'
										? 'red'
										: 'amber'
								"
								variant="subtle"
								size="sm"
							/>
						</div>
						<p v-if="t.description" class="text-ink-gray-6">{{ t.description }}</p>
						<div
							class="text-xs text-ink-gray-6 flex items-center justify-between pt-1"
						>
							<span
								>Due: <strong>{{ t.due_date || "—" }}</strong>
								{{ t.due_time ? `at ${t.due_time}` : "" }}</span
							>
							<span
								>Status:
								<strong class="text-ink-gray-9">{{ t.status }}</strong></span
							>
						</div>
					</div>
				</div>
			</div>

			<!-- TAB: FAMILY RELATIONSHIPS & MEMBERSHIPS -->
			<div v-else-if="activeTab === 'family'" class="space-y-5">
				<div
					class="bg-surface-base rounded-7 border border-outline-gray-1 p-6 shadow-sm space-y-4"
				>
					<div class="flex items-center justify-between gap-3 flex-wrap">
						<div>
							<h3 class="text-sm font-bold text-ink-gray-9">
								Family Memberships &amp; Relationships
							</h3>
							<p class="text-xs text-ink-gray-6 mt-0.5">
								Client status stays synchronized across linked Family Members and
								Families
							</p>
						</div>
						<div class="flex items-center gap-2 flex-wrap">
							<Button
								variant="outline"
								theme="blue"
								size="sm"
								icon-right="lucide-external-link"
								label="Open Families Directory"
								@click="router.push('/families')"
							/>
							<Button
								variant="solid"
								theme="blue"
								size="sm"
								icon-left="lucide-plus"
								label="Add Family Member"
								@click="isAddFamilyModalOpen = true"
							/>
						</div>
					</div>

					<div
						v-if="familyMemberships.length === 0"
						class="p-8 text-center rounded-6 bg-surface-gray-1 text-xs text-ink-gray-5"
					>
						This client is not part of any Family grouping yet.
					</div>

					<div v-else class="space-y-4">
						<div
							v-for="fam in familyMemberships"
							:key="fam.name"
							class="rounded-6 border border-outline-gray-2 p-4 space-y-3 bg-surface-gray-1/40"
						>
							<div
								class="flex items-center justify-between gap-3 flex-wrap border-b border-outline-gray-1 pb-3"
							>
								<div>
									<div class="flex items-center gap-2 flex-wrap">
										<span class="text-sm font-extrabold text-ink-gray-9">
											{{ fam.family_name }}
										</span>
										<Badge
											v-if="fam.my_relation"
											:label="`Role: ${fam.my_relation}`"
											theme="blue"
											variant="subtle"
											size="sm"
										/>
									</div>
									<p class="text-xs text-ink-gray-6 mt-0.5">
										Family Head:
										<button
											type="button"
											class="font-bold text-[#032e92] hover:underline cursor-pointer"
											@click="
												router.push(
													`/clients/${encodeURIComponent(
														fam.family_head
													)}`
												)
											"
										>
											{{ fam.family_head_name }}
										</button>
									</p>
								</div>
								<Button
									variant="outline"
									theme="gray"
									size="xs"
									label="View Family Profile"
									@click="
										router.push(`/families/${encodeURIComponent(fam.name)}`)
									"
								/>
							</div>

							<div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
								<div
									v-for="m in fam.members"
									:key="`${m.member_type}-${m.member_contact}`"
									class="p-3 rounded-6 border border-outline-gray-1 bg-white flex items-center justify-between gap-2"
								>
									<div class="min-w-0">
										<div class="flex items-center gap-2 flex-wrap">
											<span
												class="text-xs font-bold text-ink-gray-9 truncate"
											>
												{{ m.display_name }}
											</span>
											<Badge
												:label="m.relation || 'Member'"
												theme="gray"
												variant="subtle"
												size="sm"
											/>
											<ClientStatusBadge :status="m.client_status" />
										</div>
										<p class="text-[11px] text-ink-gray-5 mt-0.5">
											{{ m.member_type }}
											{{ m.pan ? `· PAN: ${m.pan}` : "" }}
										</p>
									</div>

									<Button
										v-if="m.linked_client && m.linked_client !== clientName"
										variant="ghost"
										theme="blue"
										size="xs"
										label="Client"
										icon-right="lucide-external-link"
										@click="
											router.push(
												`/clients/${encodeURIComponent(m.linked_client)}`
											)
										"
									/>
									<Button
										v-else-if="m.can_convert"
										variant="solid"
										theme="blue"
										size="xs"
										label="Convert to Client"
										@click="
											openNewClientModal({
												prefill: {
													client_name: m.display_name,
													dob: m.dob || '',
													pan: m.pan || '',
													primary_mobile: m.mobile_no || '',
													primary_email: m.email || '',
												},
												sourceDoctype: 'Family Member',
												sourceName: m.member_contact,
											})
										"
									/>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>

			<!-- TAB: CLIENT NOMINEES -->
			<div v-else-if="activeTab === 'nominations'" class="space-y-5">
				<div
					class="bg-surface-base rounded-7 border border-outline-gray-1 p-6 shadow-sm space-y-4"
				>
					<div class="flex items-center justify-between gap-3 flex-wrap">
						<div>
							<h3 class="text-sm font-bold text-ink-gray-9">
								Client Nominees Across Holdings
							</h3>
							<p class="text-xs text-ink-gray-6 mt-0.5">
								People nominated on {{ displayName }}'s investments and insurance
								policies
							</p>
						</div>
						<Button
							variant="solid"
							theme="blue"
							size="sm"
							icon-left="lucide-plus"
							label="Add Nominee"
							@click="isAddNomineeAppModalOpen = true"
						/>
					</div>

					<div
						v-if="clientNominees.length === 0"
						class="p-8 text-center rounded-6 bg-surface-gray-1 text-xs text-ink-gray-5"
					>
						No nominees assigned across {{ displayName }}'s Mutual Funds, Fixed
						Investments, Post Office, Demat, or Insurance holdings yet.
					</div>

					<div v-else class="space-y-2.5">
						<div
							v-for="nom in clientNominees"
							:key="nom.entry_name"
							class="p-4 rounded-6 border border-outline-gray-2 bg-white flex items-center justify-between gap-3 flex-wrap"
						>
							<div class="space-y-1 min-w-0">
								<div class="flex items-center gap-2 flex-wrap">
									<span class="text-sm font-extrabold text-ink-gray-9">
										{{ nom.display_name }}
									</span>
									<Badge
										v-if="nom.relation"
										:label="nom.relation"
										theme="gray"
										variant="subtle"
										size="sm"
									/>
									<ClientStatusBadge :status="nom.client_status" />
								</div>
								<div
									class="text-xs text-ink-gray-6 flex items-center gap-2 flex-wrap"
								>
									<Badge
										:label="nom.category"
										theme="blue"
										variant="subtle"
										size="sm"
									/>
									<span class="font-semibold text-ink-gray-8">
										{{ nom.provider || nom.parent }}
									</span>
									<span class="font-mono text-ink-gray-6">
										#{{ nom.reference_no }}
									</span>
									<span v-if="nom.pan">· PAN: {{ nom.pan }}</span>
								</div>
							</div>

							<div class="flex items-center gap-2 flex-wrap shrink-0">
								<Badge
									:label="`${nom.share_percent}% Share`"
									theme="green"
									variant="subtle"
									size="sm"
								/>
								<Button
									v-if="nom.linked_client"
									variant="ghost"
									theme="blue"
									size="xs"
									label="Client"
									icon-right="lucide-external-link"
									@click="
										router.push(
											`/clients/${encodeURIComponent(nom.linked_client)}`
										)
									"
								/>
								<Button
									v-else-if="nom.can_convert"
									variant="solid"
									theme="blue"
									size="xs"
									label="Convert to Client"
									@click="
										openNewClientModal({
											prefill: {
												client_name: nom.display_name,
												dob: nom.dob || '',
												pan: nom.pan || '',
												primary_mobile: nom.mobile_no || '',
												primary_email: nom.email || '',
											},
											sourceDoctype: 'Nominee',
											sourceName: nom.nominee_name,
										})
									"
								/>
							</div>
						</div>
					</div>
				</div>
			</div>

			<!-- TAB: INVESTMENTS & PORTFOLIO -->
			<div v-else-if="activeTab === 'portfolio'" class="space-y-5">
				<div
					class="bg-surface-base rounded-7 border border-outline-gray-1 p-6 shadow-sm space-y-5"
				>
					<div class="flex items-center justify-between gap-3 flex-wrap">
						<div>
							<h3 class="text-sm font-bold text-ink-gray-9">
								Client Investments, Insurance &amp; Servicing
							</h3>
							<p class="text-xs text-ink-gray-6 mt-0.5">
								Holdings linked to {{ displayName }} with resolved Family nominee
								relationships
							</p>
						</div>
						<Button
							variant="solid"
							theme="blue"
							size="sm"
							icon-left="lucide-plus"
							label="Add Investment"
							@click="isNewInvModalOpen = true"
						/>
					</div>

					<div class="grid grid-cols-2 sm:grid-cols-5 gap-3">
						<div class="bg-surface-gray-1 p-3 rounded-6 border border-outline-gray-1">
							<span class="text-[10px] font-bold uppercase text-ink-gray-5 block"
								>MF Folios</span
							>
							<span class="text-base font-extrabold text-ink-gray-9">{{
								(portfolio.mf_folios || []).length
							}}</span>
						</div>
						<div class="bg-surface-gray-1 p-3 rounded-6 border border-outline-gray-1">
							<span class="text-[10px] font-bold uppercase text-ink-gray-5 block"
								>Fixed Inv.</span
							>
							<span class="text-base font-extrabold text-ink-gray-9">{{
								(portfolio.fixed_investments || []).length
							}}</span>
						</div>
						<div class="bg-surface-gray-1 p-3 rounded-6 border border-outline-gray-1">
							<span class="text-[10px] font-bold uppercase text-ink-gray-5 block"
								>Post Office</span
							>
							<span class="text-base font-extrabold text-ink-gray-9">{{
								(portfolio.po_investments || []).length
							}}</span>
						</div>
						<div class="bg-surface-gray-1 p-3 rounded-6 border border-outline-gray-1">
							<span class="text-[10px] font-bold uppercase text-ink-gray-5 block"
								>Demat</span
							>
							<span class="text-base font-extrabold text-ink-gray-9">{{
								(portfolio.demat_accounts || []).length
							}}</span>
						</div>
						<div class="bg-surface-gray-1 p-3 rounded-6 border border-outline-gray-1">
							<span class="text-[10px] font-bold uppercase text-ink-gray-5 block"
								>Insurance</span
							>
							<span class="text-base font-extrabold text-ink-gray-9">{{
								(portfolio.insurance_policies || []).length
							}}</span>
						</div>
					</div>

					<div
						v-if="!portfolio.total_count"
						class="p-8 text-center rounded-6 bg-surface-gray-1 text-xs text-ink-gray-5"
					>
						No holdings recorded yet for this client. Click "Add Investment" above to
						create one.
					</div>

					<div v-else class="space-y-2.5">
						<div
							v-for="mf in portfolio.mf_folios || []"
							:key="`mf-${mf.name}`"
							class="p-3.5 rounded-6 border border-outline-gray-2 bg-white flex items-center justify-between gap-3 flex-wrap text-xs"
						>
							<div class="flex items-center gap-2 flex-wrap">
								<Badge label="MF Folio" theme="blue" variant="subtle" size="sm" />
								<strong class="text-ink-gray-9">{{ mf.amc }}</strong>
								<span class="font-mono text-ink-gray-6"
									>#{{ mf.folio_number || mf.name }}</span
								>
							</div>
							<Badge
								:label="mf.holding_type || 'Single'"
								theme="gray"
								variant="subtle"
								size="sm"
							/>
						</div>
						<div
							v-for="fx in portfolio.fixed_investments || []"
							:key="`fx-${fx.name}`"
							class="p-3.5 rounded-6 border border-outline-gray-2 bg-white flex items-center justify-between gap-3 flex-wrap text-xs"
						>
							<div class="flex items-center gap-2 flex-wrap">
								<Badge
									:label="fx.investment_type || 'Fixed Investment'"
									theme="blue"
									variant="subtle"
									size="sm"
								/>
								<strong class="text-ink-gray-9">{{ fx.provider }}</strong>
								<span class="font-bold text-ink-gray-9"
									>₹{{ Number(fx.amount || 0).toLocaleString("en-IN") }}</span
								>
								<span v-if="fx.roi" class="text-ink-gray-6">· {{ fx.roi }}%</span>
							</div>
							<Badge
								:label="fx.status || 'Active'"
								theme="green"
								variant="subtle"
								size="sm"
							/>
						</div>
						<div
							v-for="po in portfolio.po_investments || []"
							:key="`po-${po.name}`"
							class="p-3.5 rounded-6 border border-outline-gray-2 bg-white flex items-center justify-between gap-3 flex-wrap text-xs"
						>
							<div class="flex items-center gap-2 flex-wrap">
								<Badge
									label="Post Office"
									theme="blue"
									variant="subtle"
									size="sm"
								/>
								<strong class="text-ink-gray-9">{{ po.scheme_name }}</strong>
								<span class="font-bold text-ink-gray-9"
									>₹{{ Number(po.amount || 0).toLocaleString("en-IN") }}</span
								>
							</div>
							<Badge
								:label="po.status || 'Active'"
								theme="green"
								variant="subtle"
								size="sm"
							/>
						</div>
						<div
							v-for="dm in portfolio.demat_accounts || []"
							:key="`dm-${dm.name}`"
							class="p-3.5 rounded-6 border border-outline-gray-2 bg-white flex items-center justify-between gap-3 flex-wrap text-xs"
						>
							<div class="flex items-center gap-2 flex-wrap">
								<Badge label="Demat" theme="blue" variant="subtle" size="sm" />
								<strong class="text-ink-gray-9">{{ dm.company_name }}</strong>
								<span class="font-mono text-ink-gray-6"
									>{{ dm.dp_type }} · {{ dm.dp_id }}</span
								>
							</div>
							<Badge
								:label="dm.status || 'Opened'"
								theme="green"
								variant="subtle"
								size="sm"
							/>
						</div>
						<div
							v-for="ins in portfolio.insurance_policies || []"
							:key="`ins-${ins.name}`"
							class="p-3.5 rounded-6 border border-outline-gray-2 bg-white flex items-center justify-between gap-3 flex-wrap text-xs"
						>
							<div class="flex items-center gap-2 flex-wrap">
								<Badge
									:label="ins.insurance_type || 'Insurance'"
									theme="blue"
									variant="subtle"
									size="sm"
								/>
								<strong class="text-ink-gray-9">{{ ins.provider }}</strong>
								<span class="text-ink-gray-7"
									>Cover: ₹{{
										Number(ins.sum_assured || 0).toLocaleString("en-IN")
									}}</span
								>
							</div>
							<Badge
								:label="ins.status || 'Active'"
								theme="green"
								variant="subtle"
								size="sm"
							/>
						</div>
					</div>
				</div>
			</div>

			<!-- TAB 4: EMAIL CONVERSATIONS -->
			<div
				v-else-if="activeTab === 'emails'"
				class="bg-surface-base rounded-7 border border-outline-gray-1 p-6 shadow-sm"
			>
				<EmailConversations
					doctype="Client"
					:doc-name="clientData?.name || clientName"
					:contact-email="primaryEmail"
					:initial-conversations="conversations"
					:initial-total="conversationsTotal"
					:auto-focus-composer="focusEmailComposer"
					@count-change="conversationsTotal = $event"
				/>
			</div>

			<!-- TAB 5: WHATSAPP CONVERSATIONS -->
			<div
				v-else-if="activeTab === 'whatsapp'"
				class="bg-surface-base rounded-7 border border-outline-gray-1 p-6 shadow-sm"
			>
				<WhatsAppConversations
					doctype="Client"
					:doc-name="clientData?.name || clientName"
					:recipient-phone="cleanPhone"
					:contact-name="displayName"
					:initial-messages="whatsappMessages"
					:initial-total="whatsappTotal"
					@count-change="whatsappTotal = $event"
				/>
			</div>

			<SendFormDialog
				v-model:open="sendFormModalOpen"
				:record="{ ...clientData, client_name: displayName }"
				reference-doctype="Client"
				@form-sent="
					feedback = {
						type: 'success',
						message: `Form workflow link generated for ${displayName}`,
					}
				"
			/>

			<NewInvestmentDialog
				v-model:open="isNewInvModalOpen"
				:default-client="clientData?.name || clientName"
				@created="loadDetails(true)"
			/>

			<AddFamilyRelationDialog
				v-model:open="isAddFamilyModalOpen"
				:client-name="clientData?.name || clientName"
				:client-display-name="displayName"
				:family-memberships="familyMemberships"
				@saved="loadDetails(true)"
			/>

			<AddNomineeAppearanceDialog
				v-model:open="isAddNomineeAppModalOpen"
				:client-name="clientData?.name || clientName"
				:client-display-name="displayName"
				@saved="loadDetails(true)"
			/>
		</template>
	</div>
</template>

<script setup>
import { ref, reactive, computed, watch } from "vue";
import { useRouter } from "vue-router";
import {
	Alert,
	Avatar,
	Badge,
	Button,
	Checkbox,
	FormControl,
	Spinner,
	TabButtons,
	toast,
} from "frappe-ui";
import { useCrmStore } from "../composables/useCrmStore";
import { crmService } from "../services/crmService";
import { formatContactDate, getContactStatus } from "../utils/crmContactUtils";
import EmailConversations from "../components/conversations/EmailConversations.vue";
import WhatsAppConversations from "../components/conversations/WhatsAppConversations.vue";
import SendFormDialog from "../components/modals/SendFormDialog.vue";
import NewInvestmentDialog from "../components/modals/NewInvestmentDialog.vue";
import AddFamilyRelationDialog from "../components/modals/AddFamilyRelationDialog.vue";
import AddNomineeAppearanceDialog from "../components/modals/AddNomineeAppearanceDialog.vue";
import ClientStatusBadge from "../components/shared/ClientStatusBadge.vue";

const props = defineProps({
	clientName: { type: String, required: true },
});

const router = useRouter();
const {
	state,
	handleClientUpdated,
	openNewInteractionModal,
	openNewTaskModal,
	openNewClientModal,
} = useCrmStore();

const clientData = ref(null);
const submissionData = ref(null);
const linkedLeads = ref([]);
const familyMemberships = ref([]);
const nomineeAppearances = ref([]);
const clientNominees = ref([]);
const portfolio = ref({ total_count: 0 });
const interactions = ref([]);
const tasks = ref([]);
const conversations = ref([]);
const conversationsTotal = ref(0);
const whatsappMessages = ref([]);
const whatsappTotal = ref(0);

const activeTab = ref("onboarding");
const isNewInvModalOpen = ref(false);
const isAddFamilyModalOpen = ref(false);
const isAddNomineeAppModalOpen = ref(false);
const focusEmailComposer = ref(false);
const loading = ref(true);
const saving = ref(false);
const isEditing = ref(false);
const editForm = reactive({});
const sendFormModalOpen = ref(false);
const feedback = ref({ type: "", message: "" });
const remarkText = ref("");
const savingRemark = ref(false);
const copiedField = ref("");

const primaryPhone = computed(
	() => submissionData.value?.mobile_no || clientData.value?.mobile_no || ""
);
const cleanPhone = computed(() => primaryPhone.value.replace(/\D/g, ""));
const primaryEmail = computed(() => submissionData.value?.email || clientData.value?.email || "");
const displayName = computed(
	() => submissionData.value?.full_name || clientData.value?.client_name || "Client Details"
);
const panValue = computed(() => submissionData.value?.pan || clientData.value?.pan || "");
const kycStatus = computed(
	() => submissionData.value?.kyc_status || clientData.value?.kyc_status || "Pending"
);
const clientStatus = computed(() => clientData.value?.client_status || "Active");

const contactInfo = computed(() =>
	getContactStatus(
		clientData.value?.last_contacted_on,
		clientData.value?.days_since_contact,
		clientData.value?.is_contact_overdue
	)
);

function initFormData(client = {}, sub = {}) {
	Object.assign(editForm, {
		full_name: sub.full_name || client.client_name || "",
		first_name: sub.first_name || client.first_name || "",
		last_name: sub.last_name || client.last_name || "",
		salutation: sub.salutation || client.salutation || "Mr",
		client_type: sub.client_type || client.client_type || "Individual",
		pan: sub.pan || client.pan || "",
		kyc_status: sub.kyc_status || client.kyc_status || "Pending",
		dob: sub.dob || client.dob || "",
		gender: sub.gender || client.gender || "Male",
		income_slab: sub.income_slab || "Below 5 Lakhs",
		place_of_birth: sub.place_of_birth || "",
		occupation: sub.occupation || "Salaried",
		email: sub.email || client.email || "",
		mobile_no: sub.mobile_no || client.mobile_no || "",
		alternate_mobile_no: sub.alternate_mobile_no || client.alternate_mobile_no || "",
		address_line1: sub.address_line1 || client.address_line1 || "",
		address_line2: sub.address_line2 || client.address_line2 || "",
		city: sub.city || client.city || "",
		state: sub.state || client.state || "",
		pincode: sub.pincode || client.pincode || "",
		country: sub.country || client.country || "India",
		nominee_name: sub.nominee_name || "",
		nominee_relationship: sub.nominee_relationship || "Mother",
		nominee_dob: sub.nominee_dob || "",
		is_nominee_minor: Boolean(sub.is_nominee_minor),
		statement_name: sub.statement_name || "",
		nominee_id_type: sub.nominee_id_type || "PAN",
		nominee_id_number: sub.nominee_id_number || "",
		nominee_mobile: sub.nominee_mobile || "",
		nominee_address: sub.nominee_address || "",
		guardian_name: sub.guardian_name || "",
		guardian_relationship: sub.guardian_relationship || "",
		guardian_pan: sub.guardian_pan || "",
		bank_entry_method: sub.bank_entry_method || "Manual",
		bank_name: sub.bank_name || "",
		bank_account_no: sub.bank_account_no || "",
		bank_ifsc: sub.bank_ifsc || "",
		bank_proof_file: sub.bank_proof_file || "",
		investor_category: sub.investor_category || client.investor_category || "Retail",
		risk_profile: client.risk_profile || "Moderate",
		investment_horizon:
			sub.investment_horizon || client.investment_horizon || "Long Term (3-5 years)",
		investment_experience:
			sub.investment_experience || client.investment_experience || "Intermediate",
		investment_capacity:
			sub.investment_capacity ||
			(client.investment_capacity ? String(client.investment_capacity) : "Below 10 Lakhs"),
		investment_objectives:
			client.investment_objectives || sub.investment_objectives || "Wealth Accumulation",
	});
}

async function loadDetails(preserveFeedback = false) {
	if (!props.clientName) return;
	loading.value = true;
	if (!preserveFeedback) feedback.value = { type: "", message: "" };
	try {
		const res = await crmService.getClientDetails(props.clientName);
		clientData.value = res.client || {};
		submissionData.value = res.submission || null;
		linkedLeads.value = res.linked_leads || [];
		familyMemberships.value = res.family_memberships || [];
		nomineeAppearances.value = res.nominee_appearances || [];
		clientNominees.value = res.client_nominees || [];
		portfolio.value = res.portfolio || { total_count: 0 };
		interactions.value = res.interactions || [];
		tasks.value = res.tasks || [];
		conversations.value = res.conversations || [];
		conversationsTotal.value = res.conversations_total || conversations.value.length;
		whatsappMessages.value = res.whatsapp_messages || [];
		whatsappTotal.value = res.whatsapp_total || whatsappMessages.value.length;
		initFormData(res.client || {}, res.submission || {});
	} catch (err) {
		feedback.value = {
			type: "error",
			message: err.message || "Failed to load client details.",
		};
	} finally {
		loading.value = false;
	}
}

watch(
	() => [props.clientName, state.clientDetailRefreshKey],
	() => {
		loadDetails(false);
	},
	{ immediate: true }
);

function startEdit() {
	initFormData(clientData.value || {}, submissionData.value || {});
	isEditing.value = true;
	feedback.value = { type: "", message: "" };
}

function cancelEdit() {
	initFormData(clientData.value || {}, submissionData.value || {});
	isEditing.value = false;
}

async function saveDetails() {
	feedback.value = { type: "", message: "" };
	const fullName = String(editForm.full_name || "").trim();
	if (!fullName) {
		feedback.value = { type: "error", message: "Full Name is required." };
		return;
	}
	const panVal = String(editForm.pan || "")
		.trim()
		.toUpperCase();
	if (panVal && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(panVal)) {
		feedback.value = {
			type: "error",
			message:
				"Invalid PAN format. PAN must be 10 alphanumeric characters (e.g. ABCDE1234F).",
		};
		return;
	}
	const emailVal = String(editForm.email || "").trim();
	if (emailVal && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
		feedback.value = { type: "error", message: "Please enter a valid email address." };
		return;
	}
	const mobileVal = String(editForm.mobile_no || "").replace(/\D/g, "");
	if (editForm.mobile_no && (mobileVal.length < 10 || mobileVal.length > 15)) {
		feedback.value = {
			type: "error",
			message: "Mobile number must be between 10 and 15 digits.",
		};
		return;
	}

	saving.value = true;
	try {
		const res = await crmService.updateClientOnboardingDetails(props.clientName, {
			...editForm,
			full_name: fullName,
			pan: panVal,
			email: emailVal.toLowerCase(),
		});
		clientData.value = res.client;
		submissionData.value = res.submission;
		interactions.value = res.interactions || [];
		tasks.value = res.tasks || [];
		isEditing.value = false;
		feedback.value = {
			type: "success",
			message: "Client onboarding & profile details saved successfully!",
		};
		toast.success("Client details updated");
		handleClientUpdated(res.client);
	} catch (err) {
		feedback.value = {
			type: "error",
			message: err.message || "Failed to save client onboarding details.",
		};
	} finally {
		saving.value = false;
	}
}

async function handleSaveRemark() {
	if (!remarkText.value.trim()) return;
	savingRemark.value = true;
	try {
		const res = await crmService.saveContactRemark(
			"Client",
			clientData.value.name,
			remarkText.value.trim()
		);
		remarkText.value = "";
		const updatedClient = {
			...clientData.value,
			latest_remark: res.latest_remark,
			last_contacted_by: res.last_contacted_by,
			last_contacted_on: res.last_contacted_on,
			days_since_contact: res.days_since_contact,
			is_contact_overdue: res.is_contact_overdue,
		};
		clientData.value = updatedClient;
		handleClientUpdated(updatedClient);
		toast.success("Contact remark saved");
		await loadDetails(true);
	} catch (err) {
		feedback.value = { type: "error", message: err.message || "Failed to save remark." };
	} finally {
		savingRemark.value = false;
	}
}

function copyToClipboard(text, fieldName) {
	if (!text) return;
	navigator.clipboard?.writeText(text);
	copiedField.value = fieldName;
	toast.success("Copied to clipboard");
	setTimeout(() => {
		copiedField.value = "";
	}, 2000);
}

function formatIndianDate(val) {
	if (!val) return "—";
	try {
		return new Date(val).toLocaleDateString("en-IN", {
			day: "numeric",
			month: "short",
			year: "numeric",
		});
	} catch {
		return String(val);
	}
}
</script>
