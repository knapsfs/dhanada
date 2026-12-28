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
						v-if="!mergedClients.length && !clientData?.is_merged"
						variant="outline"
						theme="gray"
						size="sm"
						icon-left="lucide-git-merge"
						label="Merge to Existing Client"
						@click="openMergeDialog"
					/>
					<Button
						v-if="mergedClients.length > 0"
						variant="outline"
						theme="orange"
						size="sm"
						icon-left="lucide-users"
						:label="`Merged Clients (${mergedClients.length})`"
						@click="mergedClientsModalOpen = true"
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
						label="Log Interaction"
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
								<Dropdown
									:options="clientStatusOptions"
									:button="{
										label: clientStatus,
										variant: 'subtle',
										theme: clientStatusTheme,
										size: 'sm',
										iconRight: 'lucide-chevron-down',
										loading: updatingStatus,
									}"
									:disabled="updatingStatus"
								/>
							</div>

							<div class="flex items-center gap-3 flex-wrap">
								<h1
									class="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink-gray-9"
								>
									{{ displayName }}
								</h1>
							</div>

							<p
								class="text-xs text-ink-gray-6 font-medium flex items-center gap-3 flex-wrap"
							>
								<span>
									Client since
									{{
										formatIndianDate(
											clientData?.onboarding_date || clientData?.creation
										)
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
						</div>
					</div>
				</div>
			</div>

			<!-- Main Tab Navigation -->
			<div class="overflow-x-auto pb-1">
				<TabButtons
					v-model="activeTab"
					:options="[
						{ value: 'onboarding', label: 'Client Data' },
						{
							value: 'family',
							label: `Family (${familyMemberships.length})`,
						},
						{
							value: 'portfolio',
							label: `Investment (${investmentCount})`,
						},
						{
							value: 'insurance',
							label: `Insurance (${(portfolio.insurance_policies || []).length})`,
						},
						{ value: 'emails', label: `Email (${conversationsTotal})` },
						{ value: 'whatsapp', label: `WhatsApp (${whatsappTotal})` },
						{
							value: 'remarks',
							label: `Remarks (${interactions.length})`,
						},
						{ value: 'tasks', label: `Tasks (${tasks.length})` },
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
							<FormControl
							v-if="isEditing"
							v-model="editForm.pan"
							label="PAN Number"
							placeholder="ABCDE1234F"
							@update:modelValue="editForm.pan = String($event || '').toUpperCase()"
						/>
						<div v-else>
								<h3 class="text-sm font-bold text-ink-gray-9">
									Personal & KYC Information
								</h3>
							</div>
						</div>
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
								<span class="font-bold text-ink-gray-9">{{
									panValue || "N/A"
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
								{{ submissionData?.gender || clientData?.gender || "N/A" }}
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
								{{ submissionData?.income_slab || "N/A" }}
							</p>
						</div>

						<FormControl
							v-if="isEditing"
							v-model="editForm.occupation"
							type="combobox"
							trigger="button"
							label="Occupation"
							:options="[
								'Private Sector',
								'Public Sector',
								'Government Service',
								'Salaried',
								'Self-Employed',
								'Business',
								'Professional',
								'Agriculturist',
								'Retired',
								'House Wife',
								'Homemaker',
								'Student',
								'Doctor',
								'Others',
								'Other',
							]"
						/>
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>Occupation</span
							>
							<p class="font-medium text-ink-gray-9 py-1">
								{{ submissionData?.occupation || clientData?.occupation || "N/A" }}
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
								{{ submissionData?.place_of_birth || "N/A" }}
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
						<FormControl
							v-if="isEditing"
							v-model="editForm.pan"
							label="PAN Number"
							placeholder="ABCDE1234F"
							@update:modelValue="editForm.pan = String($event || '').toUpperCase()"
						/>
						<div v-else>
							<h3 class="text-sm font-bold text-ink-gray-9">Contact Details</h3>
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
									primaryPhone || "N/A"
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
									"N/A"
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
									primaryEmail || "N/A"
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
						<FormControl
							v-if="isEditing"
							v-model="editForm.pan"
							label="PAN Number"
							placeholder="ABCDE1234F"
							@update:modelValue="editForm.pan = String($event || '').toUpperCase()"
						/>
						<div v-else>
							<h3 class="text-sm font-bold text-ink-gray-9">
								Residential / Permanent Address
							</h3>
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
										"N/A"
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
									"N/A"
								}}
							</p>
						</div>
						<FormControl v-if="isEditing" v-model="editForm.city" label="City" />
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>City</span
							>
							<p class="font-bold text-ink-gray-9 py-1">
								{{ submissionData?.city || clientData?.city || "N/A" }}
							</p>
						</div>
						<FormControl v-if="isEditing" v-model="editForm.state" label="State" />
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>State</span
							>
							<p class="font-medium text-ink-gray-9 py-1">
								{{ submissionData?.state || clientData?.state || "N/A" }}
							</p>
						</div>
						<FormControl v-if="isEditing" v-model="editForm.pincode" label="Pincode" />
						<div v-else>
							<span class="text-[10px] font-bold text-ink-gray-6 uppercase block"
								>Pincode</span
							>
							<p class="font-medium text-ink-gray-9 py-1">
								{{ submissionData?.pincode || clientData?.pincode || "N/A" }}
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

					<div
						v-if="!isEditing && secondaryAddresses.length > 0"
						class="pt-4 border-t border-outline-gray-1 space-y-4"
					>
						<div
							v-for="(addr, idx) in secondaryAddresses"
							:key="addr.name || idx"
							class="space-y-3"
						>
							<span
								class="text-[10px] font-bold text-ink-gray-6 uppercase tracking-wide block"
							>
								{{
									secondaryAddresses.length > 1
										? `Secondary Address ${idx + 1}`
										: "Secondary Address"
								}}
							</span>
							<div
								class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs"
							>
								<div class="sm:col-span-2">
									<span
										class="text-[10px] font-bold text-ink-gray-6 uppercase block"
										>Address Line 1</span
									>
									<p class="font-medium text-ink-gray-9 py-1">
										{{ addr.address_line1 || "N/A" }}
									</p>
								</div>
								<FormControl
							v-if="isEditing"
							v-model="editForm.pan"
							label="PAN Number"
							placeholder="ABCDE1234F"
							@update:modelValue="editForm.pan = String($event || '').toUpperCase()"
						/>
						<div v-else>
									<span
										class="text-[10px] font-bold text-ink-gray-6 uppercase block"
										>Address Line 2</span
									>
									<p class="font-medium text-ink-gray-9 py-1">
										{{ addr.address_line2 || "N/A" }}
									</p>
								</div>
								<FormControl
							v-if="isEditing"
							v-model="editForm.pan"
							label="PAN Number"
							placeholder="ABCDE1234F"
							@update:modelValue="editForm.pan = String($event || '').toUpperCase()"
						/>
						<div v-else>
									<span
										class="text-[10px] font-bold text-ink-gray-6 uppercase block"
										>City</span
									>
									<p class="font-bold text-ink-gray-9 py-1">
										{{ addr.city || "N/A" }}
									</p>
								</div>
								<FormControl
							v-if="isEditing"
							v-model="editForm.pan"
							label="PAN Number"
							placeholder="ABCDE1234F"
							@update:modelValue="editForm.pan = String($event || '').toUpperCase()"
						/>
						<div v-else>
									<span
										class="text-[10px] font-bold text-ink-gray-6 uppercase block"
										>State</span
									>
									<p class="font-medium text-ink-gray-9 py-1">
										{{ addr.state || "N/A" }}
									</p>
								</div>
								<FormControl
							v-if="isEditing"
							v-model="editForm.pan"
							label="PAN Number"
							placeholder="ABCDE1234F"
							@update:modelValue="editForm.pan = String($event || '').toUpperCase()"
						/>
						<div v-else>
									<span
										class="text-[10px] font-bold text-ink-gray-6 uppercase block"
										>Pincode</span
									>
									<p class="font-medium text-ink-gray-9 py-1">
										{{ addr.pincode || "N/A" }}
									</p>
								</div>
								<FormControl
							v-if="isEditing"
							v-model="editForm.pan"
							label="PAN Number"
							placeholder="ABCDE1234F"
							@update:modelValue="editForm.pan = String($event || '').toUpperCase()"
						/>
						<div v-else>
									<span
										class="text-[10px] font-bold text-ink-gray-6 uppercase block"
										>Country</span
									>
									<p class="font-medium text-ink-gray-9 py-1">
										{{ addr.country || "India" }}
									</p>
								</div>
							</div>
						</div>
					</div>
				</div>

				<!-- Section 5: Bank Account Details -->
				<div
					v-if="isEditing || hasBankAccountData"
					class="bg-surface-base rounded-7 border border-outline-gray-1 p-6 shadow-sm space-y-5"
				>
					<div class="flex items-center gap-2.5 border-b border-outline-gray-1 pb-4">
						<div
							class="w-8 h-8 rounded-5 bg-surface-blue-1 text-[#032e92] flex items-center justify-center"
						>
							<span class="lucide-landmark size-4" aria-hidden="true" />
						</div>
						<FormControl
							v-if="isEditing"
							v-model="editForm.pan"
							label="PAN Number"
							placeholder="ABCDE1234F"
							@update:modelValue="editForm.pan = String($event || '').toUpperCase()"
						/>
						<div v-else>
							<h3 class="text-sm font-bold text-ink-gray-9">
								Bank Account Information
							</h3>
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
								{{ submissionData?.bank_name || "N/A" }}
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
							<p class="font-bold text-ink-gray-9 py-1">
								{{ submissionData?.bank_account_no || "N/A" }}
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
							<p class="font-bold text-ink-gray-9 py-1">
								{{ submissionData?.bank_ifsc || "N/A" }}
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
					v-if="isEditing || hasInvestmentPreferencesData"
					class="bg-surface-base rounded-7 border border-outline-gray-1 p-6 shadow-sm space-y-5"
				>
					<div class="flex items-center gap-2.5 border-b border-outline-gray-1 pb-4">
						<div
							class="w-8 h-8 rounded-5 bg-surface-blue-1 text-[#032e92] flex items-center justify-center"
						>
							<span class="lucide-coins size-4" aria-hidden="true" />
						</div>
						<FormControl
							v-if="isEditing"
							v-model="editForm.pan"
							label="PAN Number"
							placeholder="ABCDE1234F"
							@update:modelValue="editForm.pan = String($event || '').toUpperCase()"
						/>
						<div v-else>
							<h3 class="text-sm font-bold text-ink-gray-9">
								Investment & Risk Preferences
							</h3>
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
								{{ clientData?.risk_profile || "N/A" }}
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
									"N/A"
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
									"N/A"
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
									"N/A"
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
										: "N/A")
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
									"N/A"
								}}
							</p>
						</div>
					</div>
				</div>
			</form>

			<!-- TAB 2: INTERACTIONS & REMARKS -->
			<div v-else-if="activeTab === 'remarks'" class="space-y-6">
				<div
					class="bg-surface-base rounded-7 border border-outline-gray-1 p-5 sm:p-6 shadow-sm space-y-4"
				>
					<div class="flex items-center justify-between gap-3 flex-wrap">
						<FormControl
							v-if="isEditing"
							v-model="editForm.pan"
							label="PAN Number"
							placeholder="ABCDE1234F"
							@update:modelValue="editForm.pan = String($event || '').toUpperCase()"
						/>
						<div v-else>
							<h3 class="text-sm font-bold text-ink-gray-9">
								Contact Health & Latest Remark
							</h3>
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
										int.summary || "Client Interaction"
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
								>Due: <strong>{{ t.due_date || "N/A" }}</strong>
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
						<FormControl
							v-if="isEditing"
							v-model="editForm.pan"
							label="PAN Number"
							placeholder="ABCDE1234F"
							@update:modelValue="editForm.pan = String($event || '').toUpperCase()"
						/>
						<div v-else>
							<h3 class="text-sm font-bold text-ink-gray-9">
								Family Memberships &amp; Relationships
							</h3>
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
								<FormControl
							v-if="isEditing"
							v-model="editForm.pan"
							label="PAN Number"
							placeholder="ABCDE1234F"
							@update:modelValue="editForm.pan = String($event || '').toUpperCase()"
						/>
						<div v-else>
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

							<div class="space-y-2.5">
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

			<!-- TAB: INVESTMENT -->
			<div v-else-if="activeTab === 'portfolio'" class="space-y-5">
				<div
					class="bg-surface-base rounded-7 border border-outline-gray-1 p-6 shadow-sm space-y-5"
				>
					<div class="flex items-center justify-between gap-3 flex-wrap">
						<FormControl
							v-if="isEditing"
							v-model="editForm.pan"
							label="PAN Number"
							placeholder="ABCDE1234F"
							@update:modelValue="editForm.pan = String($event || '').toUpperCase()"
						/>
						<div v-else>
							<h3 class="text-sm font-bold text-ink-gray-9">Client Investments</h3>
						</div>
						<Button
							variant="solid"
							theme="blue"
							size="sm"
							icon-left="lucide-plus"
							label="Add Investment"
							@click="openNewRecordDialog('MF Folio')"
						/>
					</div>

					<div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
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
								>SIF</span
							>
							<span class="text-base font-extrabold text-ink-gray-9">{{
								(portfolio.sif_investments || []).length
							}}</span>
						</div>
						<div class="bg-surface-gray-1 p-3 rounded-6 border border-outline-gray-1">
							<span class="text-[10px] font-bold uppercase text-ink-gray-5 block"
								>PMS</span
							>
							<span class="text-base font-extrabold text-ink-gray-9">{{
								(portfolio.pms_investments || []).length
							}}</span>
						</div>
						<div class="bg-surface-gray-1 p-3 rounded-6 border border-outline-gray-1">
							<span class="text-[10px] font-bold uppercase text-ink-gray-5 block"
								>NPS</span
							>
							<span class="text-base font-extrabold text-ink-gray-9">{{
								(portfolio.nps_accounts || []).length
							}}</span>
						</div>
						<div class="bg-surface-gray-1 p-3 rounded-6 border border-outline-gray-1">
							<span class="text-[10px] font-bold uppercase text-ink-gray-5 block"
								>AIF</span
							>
							<span class="text-base font-extrabold text-ink-gray-9">{{
								(portfolio.aif_investments || []).length
							}}</span>
						</div>
					</div>

					<div
						v-if="!investmentCount"
						class="p-8 text-center rounded-6 bg-surface-gray-1 text-xs text-ink-gray-5"
					>
						No investment holdings recorded yet for this client. Click "Add Investment"
						above to create one.
					</div>

					<div v-else class="space-y-2.5">
						<div
							v-for="sif in portfolio.sif_investments || []"
							:key="`sif-${sif.name}`"
							class="p-3.5 rounded-6 border border-outline-gray-2 bg-white flex items-center justify-between gap-3 flex-wrap text-xs cursor-pointer hover:border-outline-blue-2 hover:bg-surface-blue-1/20 transition-colors"
							@click="openInvestmentDetail('SIF Folio', sif.name)"
						>
							<div class="flex items-center gap-2 flex-wrap">
								<Badge
									label="SIF Investment"
									theme="blue"
									variant="subtle"
									size="sm"
								/>
								<span class="font-bold text-[#032e92] hover:underline">{{
									sif.amc || sif.scheme_plan || sif.name
								}}</span>
								<span v-if="sif.folio_number" class="text-ink-gray-5"
									>Folio: {{ sif.folio_number }}</span
								>
							</div>
							<div class="flex items-center gap-2">
								<span
									v-if="sif.investment_amount"
									class="font-bold text-ink-gray-9"
									>₹{{
										Number(sif.investment_amount).toLocaleString("en-IN")
									}}</span
								>
								<Badge
									:label="sif.status || 'Active'"
									theme="green"
									variant="subtle"
									size="sm"
								/>
							</div>
						</div>
						<div
							v-for="pms in portfolio.pms_investments || []"
							:key="`pms-${pms.name}`"
							class="p-3.5 rounded-6 border border-outline-gray-2 bg-white flex items-center justify-between gap-3 flex-wrap text-xs cursor-pointer hover:border-outline-blue-2 hover:bg-surface-blue-1/20 transition-colors"
							@click="openInvestmentDetail('PMS Investment', pms.name)"
						>
							<div class="flex items-center gap-2 flex-wrap">
								<Badge
									label="PMS Investment"
									theme="purple"
									variant="subtle"
									size="sm"
								/>
								<span class="font-bold text-[#032e92] hover:underline">{{
									pms.strategy_name || pms.provider || pms.name
								}}</span>
								<span v-if="pms.account_number" class="text-ink-gray-5"
									>A/c: {{ pms.account_number }}</span
								>
							</div>
							<div class="flex items-center gap-2">
								<span
									v-if="pms.investment_amount"
									class="font-bold text-ink-gray-9"
									>₹{{
										Number(pms.investment_amount).toLocaleString("en-IN")
									}}</span
								>
								<Badge
									:label="pms.status || 'Active'"
									theme="green"
									variant="subtle"
									size="sm"
								/>
							</div>
						</div>
						<div
							v-for="nps in portfolio.nps_accounts || []"
							:key="`nps-${nps.name}`"
							class="p-3.5 rounded-6 border border-outline-gray-2 bg-white flex items-center justify-between gap-3 flex-wrap text-xs cursor-pointer hover:border-outline-blue-2 hover:bg-surface-blue-1/20 transition-colors"
							@click="openInvestmentDetail('NPS Account', nps.name)"
						>
							<div class="flex items-center gap-2 flex-wrap">
								<Badge
									label="NPS Account"
									theme="orange"
									variant="subtle"
									size="sm"
								/>
								<span class="font-bold text-[#032e92] hover:underline">{{
									nps.pfm || nps.tier || nps.name
								}}</span>
								<span v-if="nps.pran" class="text-ink-gray-5"
									>PRAN: {{ nps.pran }}</span
								>
							</div>
							<div class="flex items-center gap-2">
								<span
									v-if="nps.contribution_amount"
									class="font-bold text-ink-gray-9"
									>₹{{
										Number(nps.contribution_amount).toLocaleString("en-IN")
									}}</span
								>
								<Badge
									:label="nps.status || 'Active'"
									theme="green"
									variant="subtle"
									size="sm"
								/>
							</div>
						</div>
						<div
							v-for="aif in portfolio.aif_investments || []"
							:key="`aif-${aif.name}`"
							class="p-3.5 rounded-6 border border-outline-gray-2 bg-white flex items-center justify-between gap-3 flex-wrap text-xs cursor-pointer hover:border-outline-blue-2 hover:bg-surface-blue-1/20 transition-colors"
							@click="openInvestmentDetail('AIF Investment', aif.name)"
						>
							<div class="flex items-center gap-2 flex-wrap">
								<Badge
									label="AIF Investment"
									theme="gray"
									variant="subtle"
									size="sm"
								/>
								<span class="font-bold text-[#032e92] hover:underline">{{
									aif.fund_name || aif.provider || aif.name
								}}</span>
								<span v-if="aif.aif_category" class="text-ink-gray-5">{{
									aif.aif_category
								}}</span>
							</div>
							<div class="flex items-center gap-2">
								<span
									v-if="aif.commitment_amount"
									class="font-bold text-ink-gray-9"
									>₹{{
										Number(aif.commitment_amount).toLocaleString("en-IN")
									}}</span
								>
								<Badge
									:label="aif.status || 'Active'"
									theme="green"
									variant="subtle"
									size="sm"
								/>
							</div>
						</div>
						<div
							v-for="mf in portfolio.mf_folios || []"
							:key="`mf-${mf.name}`"
							class="p-3.5 rounded-6 border border-outline-gray-2 bg-white flex items-center justify-between gap-3 flex-wrap text-xs cursor-pointer hover:border-outline-blue-2 hover:bg-surface-blue-1/20 transition-colors"
							@click="openInvestmentDetail('MF Folio', mf.name)"
						>
							<div class="flex items-center gap-2 flex-wrap">
								<Badge label="MF" theme="blue" variant="subtle" size="sm" />
								<strong class="text-[#032e92] hover:underline">{{
									mf.amc || mf.name
								}}</strong>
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
							class="p-3.5 rounded-6 border border-outline-gray-2 bg-white flex items-center justify-between gap-3 flex-wrap text-xs cursor-pointer hover:border-outline-blue-2 hover:bg-surface-blue-1/20 transition-colors"
							@click="openInvestmentDetail('Fixed Investment', fx.name)"
						>
							<div class="flex items-center gap-2 flex-wrap">
								<Badge
									:label="fx.investment_type || 'Fixed Investment'"
									theme="blue"
									variant="subtle"
									size="sm"
								/>
								<strong class="text-[#032e92] hover:underline">{{
									fx.provider || fx.name
								}}</strong>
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
							class="p-3.5 rounded-6 border border-outline-gray-2 bg-white flex items-center justify-between gap-3 flex-wrap text-xs cursor-pointer hover:border-outline-blue-2 hover:bg-surface-blue-1/20 transition-colors"
							@click="openInvestmentDetail('Post Office Investment', po.name)"
						>
							<div class="flex items-center gap-2 flex-wrap">
								<Badge
									label="Post Office"
									theme="blue"
									variant="subtle"
									size="sm"
								/>
								<strong class="text-[#032e92] hover:underline">{{
									po.scheme_name || po.name
								}}</strong>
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
							class="p-3.5 rounded-6 border border-outline-gray-2 bg-white flex items-center justify-between gap-3 flex-wrap text-xs cursor-pointer hover:border-outline-blue-2 hover:bg-surface-blue-1/20 transition-colors"
							@click="openInvestmentDetail('Demat Account', dm.name)"
						>
							<div class="flex items-center gap-2 flex-wrap">
								<Badge label="Demat" theme="blue" variant="subtle" size="sm" />
								<strong class="text-[#032e92] hover:underline">{{
									dm.company_name || dm.name
								}}</strong>
								<span class="text-ink-gray-6"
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
					</div>
				</div>
			</div>

			<!-- TAB: INSURANCE -->
			<div v-else-if="activeTab === 'insurance'" class="space-y-5">
				<div
					class="bg-surface-base rounded-7 border border-outline-gray-1 p-6 shadow-sm space-y-5"
				>
					<div class="flex items-center justify-between gap-3 flex-wrap">
						<FormControl
							v-if="isEditing"
							v-model="editForm.pan"
							label="PAN Number"
							placeholder="ABCDE1234F"
							@update:modelValue="editForm.pan = String($event || '').toUpperCase()"
						/>
						<div v-else>
							<h3 class="text-sm font-bold text-ink-gray-9">
								Client Insurance Policies
							</h3>
						</div>
						<Button
							variant="solid"
							theme="blue"
							size="sm"
							icon-left="lucide-plus"
							label="Add Insurance"
							@click="openNewRecordDialog('Insurance Policy')"
						/>
					</div>

					<div
						v-if="!(portfolio.insurance_policies || []).length"
						class="p-8 text-center rounded-6 bg-surface-gray-1 text-xs text-ink-gray-5"
					>
						No insurance policies recorded yet for this client. Click "Add Insurance"
						above to create one.
					</div>

					<div v-else class="space-y-2.5">
						<div
							v-for="ins in portfolio.insurance_policies || []"
							:key="`ins-${ins.name}`"
							class="p-3.5 rounded-6 border border-outline-gray-2 bg-white flex items-center justify-between gap-3 flex-wrap text-xs cursor-pointer hover:border-outline-blue-2 hover:bg-surface-blue-1/20 transition-colors"
							@click="openInvestmentDetail('Insurance Policy', ins.name)"
						>
							<div class="flex items-center gap-2 flex-wrap">
								<Badge
									:label="ins.insurance_type || 'Insurance'"
									theme="blue"
									variant="subtle"
									size="sm"
								/>
								<span class="font-bold text-[#032e92] hover:underline">
									{{ ins.provider || ins.name }}
								</span>
								<span v-if="ins.policy_number" class="text-ink-gray-6">
									#{{ ins.policy_number }}
								</span>
								<span v-if="ins.sum_assured" class="text-ink-gray-7">
									Cover: ₹{{ Number(ins.sum_assured).toLocaleString("en-IN") }}
								</span>
								<span v-if="ins.premium" class="text-ink-gray-6">
									· Premium: ₹{{ Number(ins.premium).toLocaleString("en-IN") }}
								</span>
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

			<Dialog
				:open="mergeDialogOpen"
				title="Merge to Existing Client"
				size="lg"
				@update:open="mergeDialogOpen = $event"
			>
				<template #default>
					<div v-if="!selectedMergeTarget" class="space-y-3">
						<FormControl
							v-model="mergeSearchQuery"
							type="search"
							placeholder="Search by Name, Client ID, Mobile, Email, or PAN..."
						/>
						<div class="max-h-64 overflow-y-auto divide-y divide-outline-gray-1 border border-outline-gray-2 rounded-6">
							<div
								v-if="filteredMergeTargets.length === 0"
								class="p-4 text-center text-xs text-ink-gray-5"
							>
								No matching clients found.
							</div>
							<button
								v-for="c in filteredMergeTargets"
								:key="c.name"
								type="button"
								class="w-full text-left px-3 py-2.5 hover:bg-surface-gray-1 flex items-center justify-between text-xs"
								@click="selectedMergeTarget = c"
							>
								<FormControl
							v-if="isEditing"
							v-model="editForm.pan"
							label="PAN Number"
							placeholder="ABCDE1234F"
							@update:modelValue="editForm.pan = String($event || '').toUpperCase()"
						/>
						<div v-else>
									<div class="font-semibold text-ink-gray-9">{{ c.client_name }} ({{ c.name }})</div>
									<div class="text-ink-gray-5">
										{{ c.pan || "No PAN" }} • {{ c.primary_mobile || "No Mobile" }} • {{ c.primary_email || "No Email" }}
									</div>
								</div>
								<Badge :label="c.type || 'Individual'" theme="blue" variant="subtle" size="sm" />
							</button>
						</div>
					</div>
					<div v-else class="space-y-4 text-xs">
						<p class="font-semibold text-ink-gray-9">
							Are you sure you want to merge this client into the selected primary client?
						</p>
						<div class="grid grid-cols-2 gap-3">
							<div class="p-3 rounded-6 bg-surface-gray-1 border border-outline-gray-2">
								<div class="text-[10px] font-bold uppercase text-ink-gray-5">Source (Will be Merged)</div>
								<div class="font-bold text-ink-gray-9 mt-1">{{ clientData?.client_name }} ({{ clientData?.name }})</div>
								<div class="text-ink-gray-6">{{ clientData?.pan || "No PAN" }} • {{ clientData?.primary_mobile || "—" }}</div>
							</div>
							<div class="p-3 rounded-6 bg-blue-50/50 border border-blue-200">
								<div class="text-[10px] font-bold uppercase text-blue-700">Primary Client (Kept)</div>
								<div class="font-bold text-ink-gray-9 mt-1">{{ selectedMergeTarget.client_name }} ({{ selectedMergeTarget.name }})</div>
								<div class="text-ink-gray-6">{{ selectedMergeTarget.pan || "No PAN" }} • {{ selectedMergeTarget.primary_mobile || "—" }}</div>
							</div>
						</div>
						<div class="flex justify-end gap-2 pt-2">
							<Button variant="outline" theme="gray" label="Back" @click="selectedMergeTarget = null" />
							<Button variant="solid" theme="blue" label="Confirm Merge" :loading="mergingClient" @click="confirmAndMerge" />
						</div>
					</div>
				</template>
			</Dialog>

			<Dialog
				:open="mergedClientsModalOpen"
				title="Merged Clients"
				size="lg"
				@update:open="mergedClientsModalOpen = $event"
			>
				<template #default>
					<div class="space-y-3 text-xs">
						<div
							v-for="mc in mergedClients"
							:key="mc.merge_log"
							class="p-3 rounded-6 border border-outline-gray-2 bg-surface-gray-1 flex items-center justify-between gap-3"
						>
							<FormControl
							v-if="isEditing"
							v-model="editForm.pan"
							label="PAN Number"
							placeholder="ABCDE1234F"
							@update:modelValue="editForm.pan = String($event || '').toUpperCase()"
						/>
						<div v-else>
								<div class="font-bold text-ink-gray-9">
									{{ mc.details?.client_name || mc.merged_client }} ({{ mc.merged_client }})
								</div>
								<div class="text-ink-gray-6">
									{{ mc.details?.pan || "No PAN" }} • {{ mc.details?.primary_mobile || "—" }} • {{ mc.moved_count }} linked record(s) moved
								</div>
							</div>
							<Button
								variant="outline"
								theme="red"
								size="sm"
								label="De-merge Client"
								:loading="demergingLog === mc.merge_log"
								@click="confirmDemerge(mc.merge_log)"
							/>
						</div>
					</div>
				</template>
			</Dialog>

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
				:default-client-label="`${displayName} (${clientStatus})`"
				:default-doctype="newInvDefaultDoctype"
				:mode="newInvDefaultDoctype === 'Insurance Policy' ? 'insurance' : 'investment'"
				:lock-client="true"
				@created="loadDetails(true)"
			/>

			<AddFamilyRelationDialog
				v-model:open="isAddFamilyModalOpen"
				:client-name="clientData?.name || clientName"
				:client-display-name="displayName"
				:family-memberships="familyMemberships"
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
	Dialog,
	Dropdown,
	FormControl,
	Spinner,
	TabButtons,
	toast,
} from "frappe-ui";
import { useCrmStore } from "../composables/useCrmStore";
import { crmService } from "../services/crmService";
import { getCsrfToken } from "../utils/csrf";
import { formatContactDate, getContactStatus } from "../utils/crmContactUtils";
import EmailConversations from "../components/conversations/EmailConversations.vue";
import WhatsAppConversations from "../components/conversations/WhatsAppConversations.vue";
import SendFormDialog from "../components/modals/SendFormDialog.vue";
import NewInvestmentDialog from "../components/modals/NewInvestmentDialog.vue";
import AddFamilyRelationDialog from "../components/modals/AddFamilyRelationDialog.vue";
import ClientStatusBadge from "../components/shared/ClientStatusBadge.vue";

const props = defineProps({
	clientName: { type: String, required: true },
});

const router = useRouter();
const {
	state,
	loadCrmData,
	handleClientUpdated,
	openNewInteractionModal,
	openNewTaskModal,
	openNewClientModal,
} = useCrmStore();

const CLIENT_STATUSES = ["Active", "Inactive", "Deceased"];

const clientData = ref(null);
const submissionData = ref(null);
const familyMemberships = ref([]);
const portfolio = ref({ total_count: 0 });
const interactions = ref([]);
const tasks = ref([]);
const conversations = ref([]);
const conversationsTotal = ref(0);
const whatsappMessages = ref([]);
const whatsappTotal = ref(0);

const activeTab = ref("onboarding");
const isNewInvModalOpen = ref(false);
const newInvDefaultDoctype = ref("MF Folio");
const isAddFamilyModalOpen = ref(false);
const focusEmailComposer = ref(false);
const loading = ref(true);
const saving = ref(false);
const updatingStatus = ref(false);
const isEditing = ref(false);
const editForm = reactive({});
const mergedClients = ref([]);
const mergedClientsModalOpen = ref(false);
const mergeDialogOpen = ref(false);
const mergeSearchQuery = ref("");
const selectedMergeTarget = ref(null);
const mergingClient = ref(false);
const demergingLog = ref("");

const filteredMergeTargets = computed(() => {
	const q = mergeSearchQuery.value.trim().toLowerCase();
	const currentId = clientData.value?.name;
	return (state.clients || [])
		.filter((c) => c.name !== currentId && !c.is_merged)
		.filter((c) => {
			if (!q) return true;
			return (
				String(c.client_name ?? "").toLowerCase().includes(q) ||
				String(c.name ?? "").toLowerCase().includes(q) ||
				String(c.pan ?? "").toLowerCase().includes(q) ||
				String(c.primary_mobile ?? "").toLowerCase().includes(q) ||
				String(c.primary_email ?? "").toLowerCase().includes(q)
			);
		})
		.slice(0, 20);
});

function openMergeDialog() {
	mergeSearchQuery.value = "";
	selectedMergeTarget.value = null;
	mergeDialogOpen.value = true;
}

async function loadMergedClients() {
	if (!clientData.value?.name) return;
	try {
		const res = await fetch(
			`/api/method/dhanada.crm_api.get_merged_clients?primary_client=${encodeURIComponent(clientData.value.name)}`
		);
		const data = await res.json();
		if (Array.isArray(data.message)) {
			mergedClients.value = data.message;
		}
	} catch {}
}

async function confirmAndMerge() {
	if (!clientData.value?.name || !selectedMergeTarget.value?.name) return;
	mergingClient.value = true;
	try {
		const res = await fetch("/api/method/dhanada.crm_api.merge_clients", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				"X-Frappe-CSRF-Token": await getCsrfToken(),
			},
			body: JSON.stringify({
				source_client: clientData.value.name,
				target_client: selectedMergeTarget.value.name,
			}),
		});
		const data = await res.json();
		if (!res.ok || data.exc) {
			throw new Error(data._server_messages || data.exception || "Merge failed.");
		}
		toast.success(`Merged into ${selectedMergeTarget.value.client_name}.`);
		mergeDialogOpen.value = false;
		await loadCrmData(true).catch(() => {});
		router.push(`/clients/${selectedMergeTarget.value.name}`);
	} catch (err) {
		toast.error(err.message || "Failed to merge clients.");
	} finally {
		mergingClient.value = false;
	}
}

async function confirmDemerge(mergeLogName) {
	if (!window.confirm("Are you sure you want to de-merge and restore this client?")) return;
	demergingLog.value = mergeLogName;
	try {
		const res = await fetch("/api/method/dhanada.crm_api.demerge_client", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				"X-Frappe-CSRF-Token": await getCsrfToken(),
			},
			body: JSON.stringify({ merge_log: mergeLogName }),
		});
		const data = await res.json();
		if (!res.ok || data.exc) {
			throw new Error(data._server_messages || data.exception || "De-merge failed.");
		}
		toast.success(`Restored client ${data.message?.restored_client || ""}.`);
		mergedClientsModalOpen.value = false;
		await loadMergedClients();
		await loadCrmData(true).catch(() => {});
	} catch (err) {
		toast.error(err.message || "Failed to de-merge client.");
	} finally {
		demergingLog.value = "";
	}
}

watch(
	() => clientData.value?.name,
	(val) => {
		if (val) loadMergedClients();
	},
	{ immediate: true }
);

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

const clientStatusTheme = computed(() => {
	if (clientStatus.value === "Active") return "green";
	if (clientStatus.value === "Deceased") return "red";
	return "amber";
});

const secondaryAddresses = computed(() =>
	(clientData.value?.addresses || []).filter((addr, idx) => idx > 0 && !addr.is_primary_address)
);

const investmentCount = computed(() => {
	const p = portfolio.value || {};
	return (
		(p.mf_folios || []).length +
		(p.fixed_investments || []).length +
		(p.po_investments || []).length +
		(p.demat_accounts || []).length +
		(p.sif_investments || []).length +
		(p.pms_investments || []).length +
		(p.nps_accounts || []).length +
		(p.aif_investments || []).length
	);
});

function openNewRecordDialog(doctype = "MF Folio") {
	newInvDefaultDoctype.value = doctype;
	isNewInvModalOpen.value = true;
}

function openInvestmentDetail(doctype, name) {
	if (!doctype || !name) return;
	router.push(`/investments/${encodeURIComponent(doctype)}/${encodeURIComponent(name)}`);
}

const hasBankAccountData = computed(() => {
	const s = submissionData.value || {};
	return Boolean(s.bank_name || s.bank_account_no || s.bank_ifsc || s.bank_proof_file);
});

const hasInvestmentPreferencesData = computed(() => {
	const s = submissionData.value || {};
	const c = clientData.value || {};
	return Boolean(
		c.risk_profile ||
			s.investor_category ||
			c.investor_category ||
			s.investment_horizon ||
			c.investment_horizon ||
			s.investment_experience ||
			c.investment_experience ||
			s.investment_capacity ||
			c.investment_capacity ||
			s.investment_objectives ||
			c.investment_objectives
	);
});

const clientStatusOptions = computed(() =>
	CLIENT_STATUSES.map((st) => ({
		label: st,
		icon: clientStatus.value === st ? "lucide-check" : undefined,
		onClick: () => handleClientStatusChange(st),
	}))
);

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
		occupation: sub.occupation || client.occupation || "Salaried",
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
		familyMemberships.value = res.family_memberships || [];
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

async function handleClientStatusChange(newStatus) {
	if (!newStatus || newStatus === clientStatus.value || updatingStatus.value) return;
	updatingStatus.value = true;
	feedback.value = { type: "", message: "" };
	try {
		await crmService.updateClientStatus(props.clientName, newStatus);
		const updatedClient = {
			...(clientData.value || {}),
			client_status: newStatus,
			status: newStatus,
		};
		clientData.value = updatedClient;
		handleClientUpdated(updatedClient);
		toast.success(`Client status updated to ${newStatus}`);
		await loadDetails(true);
		loadCrmData(true).catch(() => {});
	} catch (err) {
		const msg = err.message || "Failed to update client status.";
		feedback.value = { type: "error", message: msg };
		toast.error(msg);
	} finally {
		updatingStatus.value = false;
	}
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
	if (!val) return "N/A";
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
