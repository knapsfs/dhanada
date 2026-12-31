<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faArrowLeft,
	faPhone,
	faEnvelope,
	faPaperPlane,
	faCommentDots,
	faListCheck,
	faSpinner,
	faCheckCircle,
	faCircleExclamation,
	faTriangleExclamation,
	faClock,
	faFloppyDisk,
	faUser,
	faCopy,
	faCheck,
	faLocationDot,
	faCoins,
	faFileLines,
	faPlus,
	faXmark,
	faPenToSquare,
	faBuildingColumns,
	faIdCard,
	faUserShield,
	faArrowUpRightFromSquare,
	faComments,
} from "@fortawesome/free-solid-svg-icons";
import CrmSelect from "@site/legacy-crm/components/CrmSelect.vue";
import CrmSendFormModal from "@site/legacy-crm/components/CrmSendFormModal.vue";
import CrmEmailConversations from "@site/legacy-crm/components/CrmEmailConversations.vue";
import CrmWhatsAppConversations from "@site/legacy-crm/components/CrmWhatsAppConversations.vue";
import { crmService } from "@site/services/crmService.js";
import { getContactStatus, formatContactDate } from "@site/utils/crmContactUtils.js";
const KYC_COLORS = {
	Verified: "bg-emerald-50 text-emerald-700 border-emerald-200",
	"In Progress": "bg-blue-50 text-blue-700 border-blue-200",
	Pending: "bg-amber-50 text-amber-700 border-amber-200",
	Rejected: "bg-red-50 text-red-700 border-red-200",
};
const STATUS_COLORS = {
	Active: "bg-emerald-50 text-emerald-700 border-emerald-200",
	Dormant: "bg-amber-50 text-amber-700 border-amber-200",
	Closed: "bg-gray-100 text-gray-900 border-gray-300",
};
const CrmClientDetailView = defineComponent({
	name: "CrmClientDetailView",
	inheritAttrs: false,
	props: [
		"clientName",
		"onBack",
		"onClientUpdated",
		"onLogInteraction",
		"onNewTask",
		"onNavigateToLead",
		"refreshKey",
	],
	setup(props) {
		const clientName = computed(() => props.clientName);
		const onBack = computed(() => props.onBack);
		const onClientUpdated = computed(() => props.onClientUpdated);
		const onLogInteraction = computed(() => props.onLogInteraction);
		const onNewTask = computed(() => props.onNewTask);
		const onNavigateToLead = computed(() => props.onNavigateToLead);
		const refreshKey = computed(() => (props.refreshKey === undefined ? 0 : props.refreshKey));
		const clientData = shallowRef(null);
		const setClientData = updater(clientData);
		const submissionData = shallowRef(null);
		const setSubmissionData = updater(submissionData);
		const linkedLeads = shallowRef([]);
		const setLinkedLeads = updater(linkedLeads);
		const interactions = shallowRef([]);
		const setInteractions = updater(interactions);
		const tasks = shallowRef([]);
		const setTasks = updater(tasks);
		const conversations = shallowRef([]);
		const setConversations = updater(conversations);
		const conversationsTotal = shallowRef(0);
		const setConversationsTotal = updater(conversationsTotal);
		const whatsappMessages = shallowRef([]);
		const setWhatsappMessages = updater(whatsappMessages);
		const whatsappTotal = shallowRef(0);
		const setWhatsappTotal = updater(whatsappTotal);
		const focusEmailComposer = shallowRef(false);
		const setFocusEmailComposer = updater(focusEmailComposer);
		const focusWhatsAppComposer = shallowRef(false);
		const setFocusWhatsAppComposer = updater(focusWhatsAppComposer);
		const activeTab = shallowRef("onboarding");
		const setActiveTab = updater(activeTab);
		const loading = shallowRef(true);
		const setLoading = updater(loading);
		const saving = shallowRef(false);
		const setSaving = updater(saving);
		const isEditing = shallowRef(false);
		const setIsEditing = updater(isEditing);
		const editFormData = shallowRef({});
		const setEditFormData = updater(editFormData);
		const sendFormModalOpen = shallowRef(false);
		const setSendFormModalOpen = updater(sendFormModalOpen);
		const feedback = shallowRef({
			type: "",
			message: "",
		});
		const setFeedback = updater(feedback);
		const remarkText = shallowRef("");
		const setRemarkText = updater(remarkText);
		const savingRemark = shallowRef(false);
		const setSavingRemark = updater(savingRemark);
		const copiedField = shallowRef("");
		const setCopiedField = updater(copiedField);
		onDependencies(
			() => {
				if (!clientName.value) return;
				loadDetails();
			},
			() => [clientName.value, refreshKey.value]
		);
		const loadDetails = async (preserveFeedback = false) => {
			setLoading(true);
			if (!preserveFeedback) {
				setFeedback({
					type: "",
					message: "",
				});
			}
			try {
				const res = await crmService.getClientDetails(clientName.value);
				setClientData(res.client || {});
				setSubmissionData(res.submission || null);
				setLinkedLeads(res.linked_leads || []);
				setInteractions(res.interactions || []);
				setTasks(res.tasks || []);
				setConversations(res.conversations || []);
				setConversationsTotal(res.conversations_total || (res.conversations || []).length);
				setWhatsappMessages(res.whatsapp_messages || []);
				setWhatsappTotal(res.whatsapp_total || (res.whatsapp_messages || []).length);
				initFormData(res.client || {}, res.submission || {});
			} catch (err) {
				setFeedback({
					type: "error",
					message: err.message || "Failed to load client details.",
				});
			} finally {
				setLoading(false);
			}
		};
		const initFormData = (client, sub) => {
			setEditFormData({
				// Personal & KYC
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
				// Contact
				email: sub.email || client.email || "",
				mobile_no: sub.mobile_no || client.mobile_no || "",
				alternate_mobile_no: sub.alternate_mobile_no || client.alternate_mobile_no || "",
				// Address
				address_line1: sub.address_line1 || client.address_line1 || "",
				address_line2: sub.address_line2 || client.address_line2 || "",
				city: sub.city || client.city || "",
				state: sub.state || client.state || "",
				pincode: sub.pincode || client.pincode || "",
				country: sub.country || client.country || "India",
				// Nominee
				nominee_name: sub.nominee_name || "",
				nominee_relationship: sub.nominee_relationship || "Mother",
				nominee_dob: sub.nominee_dob || "",
				is_nominee_minor: Boolean(sub.is_nominee_minor),
				statement_name: sub.statement_name || "",
				nominee_id_type: sub.nominee_id_type || "PAN",
				nominee_id_number: sub.nominee_id_number || "",
				nominee_mobile: sub.nominee_mobile || "",
				nominee_email: sub.nominee_email || "",
				nominee_address: sub.nominee_address || "",
				// Guardian
				guardian_name: sub.guardian_name || "",
				guardian_relationship: sub.guardian_relationship || "",
				guardian_pan: sub.guardian_pan || "",
				// Bank
				bank_entry_method: sub.bank_entry_method || "Manual",
				bank_name: sub.bank_name || "",
				bank_account_no: sub.bank_account_no || "",
				bank_ifsc: sub.bank_ifsc || "",
				bank_proof_file: sub.bank_proof_file || "",
				// Investment & Risk
				investor_category: sub.investor_category || client.investor_category || "Retail",
				risk_profile: client.risk_profile || "Moderate",
				investment_horizon:
					sub.investment_horizon || client.investment_horizon || "Long Term (3-5 years)",
				investment_experience:
					sub.investment_experience || client.investment_experience || "Intermediate",
				investment_capacity:
					sub.investment_capacity ||
					(client.investment_capacity
						? String(client.investment_capacity)
						: "Below 10 Lakhs"),
				investment_objectives:
					client.investment_objectives ||
					sub.investment_objectives ||
					"Wealth Accumulation",
			});
		};
		return () => {
			const handleStartEdit = () => {
				initFormData(clientData.value || {}, submissionData.value || {});
				setIsEditing(true);
				setFeedback({
					type: "",
					message: "",
				});
			};
			const handleCancelEdit = () => {
				initFormData(clientData.value || {}, submissionData.value || {});
				setIsEditing(false);
			};
			const handleFieldChange = (field, value) => {
				setEditFormData((prev) => ({
					...prev,
					[field]: value,
				}));
			};
			const handleSaveDetails = async (e) => {
				e?.preventDefault();
				setFeedback({
					type: "",
					message: "",
				});

				// Client-side validations
				const fullName = (editFormData.value.full_name || "").trim();
				if (!fullName) {
					setFeedback({
						type: "error",
						message: "Full Name is required.",
					});
					window.scrollTo({
						top: 0,
						behavior: "smooth",
					});
					return;
				}
				const panVal = (editFormData.value.pan || "").trim().toUpperCase();
				if (panVal && !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(panVal)) {
					setFeedback({
						type: "error",
						message:
							"Invalid PAN format. PAN must be exactly 10 alphanumeric characters (e.g. ABCDE1234F).",
					});
					window.scrollTo({
						top: 0,
						behavior: "smooth",
					});
					return;
				}
				const emailVal = (editFormData.value.email || "").trim();
				if (emailVal && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
					setFeedback({
						type: "error",
						message: "Please enter a valid email address.",
					});
					window.scrollTo({
						top: 0,
						behavior: "smooth",
					});
					return;
				}
				const mobileVal = (editFormData.value.mobile_no || "").replace(/\D/g, "");
				if (
					editFormData.value.mobile_no &&
					(mobileVal.length < 10 || mobileVal.length > 15)
				) {
					setFeedback({
						type: "error",
						message: "Mobile number must be between 10 and 15 digits.",
					});
					window.scrollTo({
						top: 0,
						behavior: "smooth",
					});
					return;
				}
				setSaving(true);
				try {
					const cleanPayload = {
						...editFormData.value,
						full_name: fullName,
						pan: panVal,
						email: emailVal.toLowerCase(),
					};
					const res = await crmService.updateClientOnboardingDetails(
						clientName.value,
						cleanPayload
					);
					setClientData(res.client);
					setSubmissionData(res.submission);
					setInteractions(res.interactions || []);
					setTasks(res.tasks || []);
					setIsEditing(false);
					setFeedback({
						type: "success",
						message: "Client onboarding & profile details saved successfully!",
					});
					if (onClientUpdated.value) {
						onClientUpdated.value(res.client);
					}
					window.scrollTo({
						top: 0,
						behavior: "smooth",
					});
				} catch (err) {
					setFeedback({
						type: "error",
						message: err.message || "Failed to save client onboarding details.",
					});
					window.scrollTo({
						top: 0,
						behavior: "smooth",
					});
				} finally {
					setSaving(false);
				}
			};
			const handleSaveRemark = async (e) => {
				e?.preventDefault();
				if (!remarkText.value.trim()) {
					setFeedback({
						type: "error",
						message: "Remark text cannot be empty.",
					});
					return;
				}
				setSavingRemark(true);
				try {
					const res = await crmService.saveContactRemark(
						"Client",
						clientData.value.name,
						remarkText.value.trim()
					);
					setFeedback({
						type: "success",
						message: "Contact remark saved successfully!",
					});
					setRemarkText("");
					const updatedClient = {
						...clientData.value,
						latest_remark: res.latest_remark,
						last_contacted_by: res.last_contacted_by,
						last_contacted_on: res.last_contacted_on,
						days_since_contact: res.days_since_contact,
						is_contact_overdue: res.is_contact_overdue,
					};
					setClientData(updatedClient);
					if (onClientUpdated.value) onClientUpdated.value(updatedClient);
					await loadDetails(true);
				} catch (err) {
					setFeedback({
						type: "error",
						message: err.message || "Failed to save remark.",
					});
				} finally {
					setSavingRemark(false);
				}
			};
			const copyToClipboard = (text, fieldName) => {
				if (!text) return;
				navigator.clipboard.writeText(text);
				setCopiedField(fieldName);
				setTimeout(() => setCopiedField(""), 2000);
			};
			if (loading.value && !clientData.value) {
				return (
					<div class="bg-white rounded-3xl border border-gray-200/90 p-12 text-center shadow-xs flex flex-col items-center justify-center min-h-[400px]">
						<FontAwesomeIcon
							icon={faSpinner}
							class="animate-spin text-3xl text-[#032e92] mb-3"
						/>
						<p class="text-xs font-semibold text-gray-600">
							Loading Client Onboarding Details...
						</p>
					</div>
				);
			}
			const primaryPhone =
				submissionData.value?.mobile_no || clientData.value?.mobile_no || "";
			const cleanPhone = primaryPhone.replace(/\D/g, "");
			const waPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
			const primaryEmail = submissionData.value?.email || clientData.value?.email || "";
			const displayName =
				submissionData.value?.full_name ||
				clientData.value?.client_name ||
				"Client Details";
			const panValue = submissionData.value?.pan || clientData.value?.pan || "";
			const kycStatus =
				submissionData.value?.kyc_status || clientData.value?.kyc_status || "Pending";
			const clientStatus = clientData.value?.client_status || "Active";
			const contactInfo = getContactStatus(
				clientData.value?.last_contacted_on,
				clientData.value?.days_since_contact,
				clientData.value?.is_contact_overdue
			);
			return (
				<div class="space-y-6 max-w-7xl mx-auto">
					{/* Top Action Bar */}
					<div class="flex items-center justify-between gap-4 flex-wrap">
						<button
							type="button"
							onClick={onBack.value}
							class="px-3.5 py-2 rounded-xl bg-white border border-gray-200 text-gray-900 hover:text-[#032e92] hover:border-[#032e92] text-xs font-semibold flex items-center gap-2 shadow-2xs transition-colors cursor-pointer"
						>
							<FontAwesomeIcon icon={faArrowLeft} />
							<span>Back to Clients</span>
						</button>

						<div class="flex items-center gap-2 flex-wrap">
							{/* Quick Communication Actions */}
							{cleanPhone && (
								<>
									<a
										href={`tel:${cleanPhone}`}
										class="px-3 py-2 rounded-xl bg-white border border-gray-200 text-gray-900 hover:text-[#032e92] hover:border-[#032e92] text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-colors"
										title="Call Client"
									>
										<FontAwesomeIcon
											icon={faPhone}
											class="text-xs text-blue-600"
										/>
										<span class="hidden md:inline">Call</span>
									</a>
									<button
										type="button"
										onClick={() => {
											setActiveTab("whatsapp");
											setFocusWhatsAppComposer(true);
										}}
										class="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
										title="Open Integrated WhatsApp Conversations"
									>
										<FontAwesomeIcon
											icon={faComments}
											class="text-xs text-emerald-600"
										/>
										<span class="font-bold">WhatsApp</span>
									</button>
								</>
							)}

							{primaryEmail && (
								<button
									type="button"
									onClick={() => {
										setActiveTab("emails");
										setFocusEmailComposer(true);
									}}
									class="px-3 py-2 rounded-xl bg-white border border-gray-200 text-gray-900 hover:text-[#032e92] hover:border-[#032e92] text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
									title="Open Integrated Email Conversations & Compose"
								>
									<FontAwesomeIcon
										icon={faEnvelope}
										class="text-xs text-amber-600"
									/>
									<span class="hidden md:inline">Email</span>
								</button>
							)}

							{/* Send Form Workflows */}
							<button
								type="button"
								onClick={() => setSendFormModalOpen(true)}
								class="px-3 py-2 rounded-xl text-xs font-semibold bg-white border border-blue-200 text-[#032e92] hover:bg-blue-50 flex items-center gap-1.5 shadow-2xs cursor-pointer transition-colors"
								title="Send Form Workflows (Risk Profiler, Onboarding, or Combined)"
							>
								<FontAwesomeIcon
									icon={faPaperPlane}
									class="text-[#032e92] text-xs"
								/>
								<span class="hidden sm:inline">Send Form</span>
							</button>

							{/* Quick Task & Interaction */}
							<button
								type="button"
								onClick={() =>
									onLogInteraction.value &&
									onLogInteraction.value({
										...clientData.value,
										client_name: displayName,
									})
								}
								class="px-3 py-2 rounded-xl text-xs font-semibold bg-white border border-gray-200 text-gray-900 hover:bg-gray-50 flex items-center gap-1.5 shadow-2xs cursor-pointer transition-colors"
								title="Log Interaction"
							>
								<FontAwesomeIcon
									icon={faCommentDots}
									class="text-[#032e92] text-xs"
								/>
								<span class="hidden sm:inline">Log Touchpoint</span>
							</button>

							<button
								type="button"
								onClick={() =>
									onNewTask.value &&
									onNewTask.value({
										...clientData.value,
										client_name: displayName,
									})
								}
								class="px-3 py-2 rounded-xl text-xs font-semibold bg-white border border-gray-200 text-gray-900 hover:bg-gray-50 flex items-center gap-1.5 shadow-2xs cursor-pointer transition-colors"
								title="Create Task"
							>
								<FontAwesomeIcon icon={faPlus} class="text-[#032e92] text-xs" />
								<span class="hidden sm:inline">Add Task</span>
							</button>

							{/* EDIT BUTTON / SAVE & CANCEL BUTTONS */}
							{isEditing.value ? (
								<div class="flex items-center gap-2">
									<button
										type="button"
										onClick={handleCancelEdit}
										disabled={saving.value}
										class="px-3.5 py-2 rounded-xl text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-900 transition-colors cursor-pointer"
									>
										Cancel
									</button>
									<button
										type="button"
										onClick={handleSaveDetails}
										disabled={saving.value}
										class="px-4 py-2 rounded-xl text-xs font-bold bg-[#032e92] hover:bg-[#021d63] text-white flex items-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-50"
									>
										{saving.value ? (
											<>
												<FontAwesomeIcon
													icon={faSpinner}
													class="animate-spin text-xs"
												/>
												<span>Saving...</span>
											</>
										) : (
											<>
												<FontAwesomeIcon
													icon={faFloppyDisk}
													class="text-xs"
												/>
												<span>Save Changes</span>
											</>
										)}
									</button>
								</div>
							) : (
								<button
									type="button"
									onClick={handleStartEdit}
									class="px-4 py-2 rounded-xl text-xs font-bold bg-[#032e92] hover:bg-[#021d63] text-white flex items-center gap-2 shadow-sm transition-all cursor-pointer"
								>
									<FontAwesomeIcon icon={faPenToSquare} class="text-xs" />
									<span>Edit Details</span>
								</button>
							)}
						</div>
					</div>

					{/* Notifications / Feedback Bar */}
					{feedback.value.message && (
						<div
							class={`p-3.5 rounded-2xl text-xs font-semibold flex items-center justify-between gap-3 shadow-2xs ${
								feedback.value.type === "success"
									? "bg-emerald-50 text-emerald-800 border border-emerald-200"
									: feedback.value.type === "info"
									? "bg-blue-50 text-blue-800 border border-blue-200"
									: "bg-red-50 text-red-800 border border-red-200"
							}`}
						>
							<div class="flex items-center gap-2">
								<FontAwesomeIcon
									icon={
										feedback.value.type === "success"
											? faCheckCircle
											: faCircleExclamation
									}
								/>
								<span>{feedback.value.message}</span>
							</div>
							<button
								type="button"
								onClick={() =>
									setFeedback({
										type: "",
										message: "",
									})
								}
								class="text-gray-600 hover:text-gray-900 cursor-pointer text-xs"
							>
								<FontAwesomeIcon icon={faXmark} />
							</button>
						</div>
					)}

					{/* Hero Client Banner */}
					<div class="bg-white rounded-3xl border border-gray-200/90 p-6 sm:p-7 shadow-xs">
						<div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
							{/* Identity & Basic Tags */}
							<div class="space-y-2">
								<div class="flex items-center gap-2.5 flex-wrap">
									<span
										class={`px-3 py-1 rounded-full text-xs font-bold border ${
											STATUS_COLORS[clientStatus] ||
											"bg-emerald-50 text-emerald-700"
										}`}
									>
										{clientStatus}
									</span>
									<span
										class={`px-3 py-1 rounded-full text-xs font-bold border ${
											KYC_COLORS[kycStatus] || "bg-amber-50 text-amber-700"
										}`}
									>
										KYC: {kycStatus}
									</span>
									<span class="text-xs font-semibold text-[#032e92] bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100">
										{submissionData.value?.investor_category ||
											clientData.value?.investor_category ||
											"Retail"}
									</span>
									{submissionData.value?.workflow_type && (
										<span class="text-xs font-medium text-gray-600 bg-gray-100 px-2.5 py-1 rounded-full">
											Workflow:{" "}
											{submissionData.value.workflow_type.replace(/_/g, " ")}
										</span>
									)}
								</div>

								<div class="flex items-center gap-3 flex-wrap">
									<h1 class="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
										{displayName}
									</h1>
									<span class="font-mono text-xs px-2 py-1 rounded-lg bg-gray-100 text-gray-600 font-bold">
										{clientName.value}
									</span>
									{submissionData.value?.name && (
										<span
											class="font-mono text-xs px-2 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-100 font-medium"
											title="Linked Onboarding Submission"
										>
											{submissionData.value.name}
										</span>
									)}
								</div>

								<p class="text-xs text-gray-600 font-medium flex items-center gap-4 flex-wrap">
									<span>
										Client since{" "}
										{clientData.value?.onboarding_date
											? formatContactDate(clientData.value.onboarding_date)
											: clientData.value?.creation
											? new Date(
													clientData.value.creation
											  ).toLocaleDateString("en-IN")
											: "—"}
									</span>
									<span>•</span>
									<span>
										Location:{" "}
										<strong class="text-gray-900">
											{submissionData.value?.city ||
												clientData.value?.city ||
												"Not Specified"}
											,{" "}
											{submissionData.value?.state ||
												clientData.value?.state ||
												"India"}
										</strong>
									</span>
								</p>

								{/* Linked Opportunities / Multi-Lead Badges */}
								<div class="flex items-center gap-2 flex-wrap pt-1">
									<span class="text-xs font-bold text-gray-600 uppercase">
										Linked Opportunities (
										{linkedLeads.value.length ||
											(clientData.value?.lead ? 1 : 0)}
										):
									</span>
									{linkedLeads.value.length > 0 ? (
										linkedLeads.value.map((ld) => (
											<button
												key={ld.name}
												type="button"
												onClick={() => {
													if (onNavigateToLead.value) {
														onNavigateToLead.value(ld.name);
													} else {
														window.location.href = `/crm?view=leads&lead=${encodeURIComponent(
															ld.name
														)}`;
													}
												}}
												class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-semibold bg-white hover:bg-blue-50 border border-blue-200 text-[#032e92] transition-colors cursor-pointer shadow-2xs group"
												title={`Open Lead: ${ld.lead_name} (${ld.name})`}
											>
												<span class="font-bold">
													{ld.product_interest || "General"}
												</span>
												<span class="text-[10px] px-1.5 py-0.2 rounded-md bg-blue-100/70 text-blue-800 font-mono">
													{ld.status}
												</span>
												<FontAwesomeIcon
													icon={faArrowUpRightFromSquare}
													class="text-[9px] opacity-60 group-hover:opacity-100"
												/>
											</button>
										))
									) : clientData.value?.lead ? (
										<button
											type="button"
											onClick={() => {
												if (onNavigateToLead.value) {
													onNavigateToLead.value(clientData.value.lead);
												} else {
													window.location.href = `/crm?view=leads&lead=${encodeURIComponent(
														clientData.value.lead
													)}`;
												}
											}}
											class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-semibold bg-white hover:bg-blue-50 border border-blue-200 text-[#032e92] transition-colors cursor-pointer shadow-2xs"
										>
											<span>{clientData.value.lead}</span>
											<FontAwesomeIcon
												icon={faArrowUpRightFromSquare}
												class="text-[9px]"
											/>
										</button>
									) : (
										<span class="text-xs text-gray-600 italic">
											No linked leads
										</span>
									)}
								</div>
							</div>

							{/* Vital Stats Bar */}
							<div class="grid grid-cols-2 sm:grid-cols-3 gap-3 shrink-0">
								{/* Contact Health */}
								<div class="bg-slate-50 p-3.5 rounded-2xl border border-gray-100">
									<span class="text-[10px] uppercase font-bold text-gray-600 block">
										Contact Health
									</span>
									<div class="mt-1">
										{contactInfo.isOverdue ? (
											<span class="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700">
												<FontAwesomeIcon
													icon={faTriangleExclamation}
													class="text-amber-600 text-xs"
												/>
												<span>Overdue ({contactInfo.days}d)</span>
											</span>
										) : contactInfo.status === "never_contacted" ? (
											<span class="text-xs font-medium text-gray-600">
												No contact yet
											</span>
										) : (
											<span class="text-xs font-bold text-emerald-700">
												{contactInfo.label}
											</span>
										)}
									</div>
								</div>

								{/* Risk Profile */}
								<div class="bg-slate-50 p-3.5 rounded-2xl border border-gray-100">
									<span class="text-[10px] uppercase font-bold text-gray-600 block">
										Risk Profile
									</span>
									<p class="text-xs font-bold text-gray-900 mt-1 truncate">
										{clientData.value?.risk_profile || "Moderate"}
									</p>
								</div>

								{/* Submission Status */}
								<div class="bg-slate-50 p-3.5 rounded-2xl border border-gray-100 col-span-2 sm:col-span-1">
									<span class="text-[10px] uppercase font-bold text-gray-600 block">
										Onboarding Form
									</span>
									<p class="text-xs font-bold text-[#032e92] mt-1 flex items-center gap-1 truncate">
										<FontAwesomeIcon
											icon={submissionData.value ? faCheckCircle : faClock}
											class={
												submissionData.value
													? "text-emerald-600"
													: "text-amber-500"
											}
										/>
										<span>
											{submissionData.value
												? submissionData.value.status || "Submitted"
												: "No Submission"}
										</span>
									</p>
								</div>
							</div>
						</div>
					</div>

					{/* Main Tab Navigation */}
					<div class="flex items-center gap-2 border-b border-gray-200">
						<button
							type="button"
							onClick={() => setActiveTab("onboarding")}
							class={`pb-3 px-4 text-xs font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
								activeTab.value === "onboarding"
									? "border-[#032e92] text-[#032e92]"
									: "border-transparent text-gray-600 hover:text-gray-900"
							}`}
						>
							<FontAwesomeIcon icon={faIdCard} />
							<span>Client Onboarding Submission Data</span>
						</button>

						<button
							type="button"
							onClick={() => setActiveTab("emails")}
							class={`pb-3 px-4 text-xs font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
								activeTab.value === "emails"
									? "border-[#032e92] text-[#032e92]"
									: "border-transparent text-gray-600 hover:text-gray-900"
							}`}
						>
							<FontAwesomeIcon icon={faEnvelope} />
							<span>Email Conversations</span>
							<span class="w-5 h-5 rounded-full bg-blue-50 text-[#032e92] text-[10px] flex items-center justify-center font-bold">
								{conversationsTotal.value}
							</span>
						</button>

						<button
							type="button"
							onClick={() => setActiveTab("whatsapp")}
							class={`pb-3 px-4 text-xs font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
								activeTab.value === "whatsapp"
									? "border-emerald-600 text-emerald-700"
									: "border-transparent text-gray-600 hover:text-gray-900"
							}`}
						>
							<FontAwesomeIcon icon={faComments} class="text-emerald-600" />
							<span>WhatsApp</span>
							<span class="w-5 h-5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] flex items-center justify-center font-bold">
								{whatsappTotal.value}
							</span>
						</button>

						<button
							type="button"
							onClick={() => setActiveTab("remarks")}
							class={`pb-3 px-4 text-xs font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
								activeTab.value === "remarks"
									? "border-[#032e92] text-[#032e92]"
									: "border-transparent text-gray-600 hover:text-gray-900"
							}`}
						>
							<FontAwesomeIcon icon={faCommentDots} />
							<span>Touchpoints & Remarks</span>
							<span class="w-5 h-5 rounded-full bg-blue-50 text-[#032e92] text-[10px] flex items-center justify-center font-bold">
								{interactions.value.length}
							</span>
						</button>

						<button
							type="button"
							onClick={() => setActiveTab("tasks")}
							class={`pb-3 px-4 text-xs font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
								activeTab.value === "tasks"
									? "border-[#032e92] text-[#032e92]"
									: "border-transparent text-gray-600 hover:text-gray-900"
							}`}
						>
							<FontAwesomeIcon icon={faListCheck} />
							<span>Client Tasks</span>
							<span class="w-5 h-5 rounded-full bg-gray-100 text-gray-900 text-[10px] flex items-center justify-center font-bold">
								{tasks.value.length}
							</span>
						</button>
					</div>

					{/* TAB 1: ONBOARDING SUBMISSION DATA & PROFILE */}
					{activeTab.value === "onboarding" && (
						<form onSubmit={handleSaveDetails} class="space-y-6">
							{/* Status banner when editing */}
							{isEditing.value && (
								<div class="p-4 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-between gap-4">
									<div class="flex items-center gap-2.5">
										<FontAwesomeIcon
											icon={faPenToSquare}
											class="text-[#032e92] text-sm"
										/>
										<div>
											<h4 class="text-xs font-bold text-gray-900">
												Editing Client Onboarding Submission
											</h4>
											<p class="text-xs text-gray-600">
												Modify any personal, contact, nominee, or bank
												details below. Changes sync automatically to both
												the submission record and client profile.
											</p>
										</div>
									</div>
									<div class="flex items-center gap-2 shrink-0">
										<button
											type="button"
											onClick={handleCancelEdit}
											class="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white border border-gray-300 text-gray-900 hover:bg-gray-50 cursor-pointer"
										>
											Cancel
										</button>
										<button
											type="submit"
											disabled={saving.value}
											class="px-4 py-1.5 rounded-xl text-xs font-bold bg-[#032e92] hover:bg-[#021d63] text-white flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
										>
											{saving.value ? (
												<FontAwesomeIcon
													icon={faSpinner}
													class="animate-spin text-xs"
												/>
											) : (
												<FontAwesomeIcon
													icon={faFloppyDisk}
													class="text-xs"
												/>
											)}
											<span>Save</span>
										</button>
									</div>
								</div>
							)}

							{/* Section 1: Personal & KYC Information */}
							<div class="bg-white rounded-3xl border border-gray-200/90 p-6 sm:p-7 shadow-xs space-y-5">
								<div class="flex items-center justify-between border-b border-gray-100 pb-4">
									<div class="flex items-center gap-2.5">
										<div class="w-8 h-8 rounded-xl bg-blue-50 text-[#032e92] flex items-center justify-center text-xs">
											<FontAwesomeIcon icon={faIdCard} />
										</div>
										<div>
											<h3 class="text-sm font-bold text-gray-900">
												Personal & KYC Information
											</h3>
											<p class="text-xs text-gray-600">
												Identity details recorded during onboarding
											</p>
										</div>
									</div>

									{!isEditing.value && (
										<button
											type="button"
											onClick={handleStartEdit}
											class="text-xs font-bold text-[#032e92] hover:underline flex items-center gap-1 cursor-pointer"
										>
											<FontAwesomeIcon
												icon={faPenToSquare}
												class="text-xs"
											/>
											<span>Edit</span>
										</button>
									)}
								</div>

								<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 text-xs">
									{/* Full Name */}
									<div class="space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											Full Name
										</label>
										{isEditing.value ? (
											<input
												type="text"
												value={editFormData.value.full_name}
												onInput={(e) =>
													handleFieldChange("full_name", e.target.value)
												}
												class="w-full p-2.5 rounded-xl border border-gray-200 focus:border-[#032e92] focus:ring-1 focus:ring-[#032e92] font-semibold text-gray-900 text-xs"
												placeholder="Enter full name"
											/>
										) : (
											<p class="font-bold text-gray-900 py-1">
												{displayName}
											</p>
										)}
									</div>

									{/* PAN */}
									<div class="space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											PAN Number
										</label>
										{isEditing.value ? (
											<input
												type="text"
												value={editFormData.value.pan}
												onInput={(e) =>
													handleFieldChange(
														"pan",
														e.target.value.toUpperCase()
													)
												}
												class="w-full p-2.5 rounded-xl border border-gray-200 focus:border-[#032e92] focus:ring-1 focus:ring-[#032e92] font-mono font-bold text-gray-900 text-xs uppercase"
												placeholder="ABCDE1234F"
												maxLength={10}
											/>
										) : (
											<div class="flex items-center gap-2 py-1">
												<span class="font-mono font-bold text-gray-900">
													{panValue || "—"}
												</span>
												{panValue && (
													<button
														type="button"
														onClick={() =>
															copyToClipboard(panValue, "pan")
														}
														class="text-gray-600 hover:text-[#032e92] cursor-pointer"
														title="Copy PAN"
													>
														<FontAwesomeIcon
															icon={
																copiedField.value === "pan"
																	? faCheck
																	: faCopy
															}
															class="text-xs"
														/>
													</button>
												)}
											</div>
										)}
									</div>

									{/* KYC Status */}
									<div class="space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											KYC Status
										</label>
										{isEditing.value ? (
											<CrmSelect
												value={editFormData.value.kyc_status}
												onChange={(val) =>
													handleFieldChange("kyc_status", val)
												}
												options={[
													"Pending",
													"In Progress",
													"Verified",
													"Rejected",
												]}
												size="sm"
											/>
										) : (
											<div class="py-1">
												<span
													class={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
														KYC_COLORS[kycStatus] ||
														"bg-amber-50 text-amber-700"
													}`}
												>
													{kycStatus}
												</span>
											</div>
										)}
									</div>

									{/* Date of Birth */}
									<div class="space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											Date of Birth
										</label>
										{isEditing.value ? (
											<input
												type="date"
												value={editFormData.value.dob}
												onInput={(e) =>
													handleFieldChange("dob", e.target.value)
												}
												class="w-full p-2 rounded-xl border border-gray-200 focus:border-[#032e92] focus:ring-1 focus:ring-[#032e92] text-gray-900 text-xs"
											/>
										) : (
											<p class="font-medium text-gray-900 py-1">
												{submissionData.value?.dob || clientData.value?.dob
													? new Date(
															submissionData.value?.dob ||
																clientData.value?.dob
													  ).toLocaleDateString("en-IN", {
															day: "numeric",
															month: "short",
															year: "numeric",
													  })
													: "—"}
											</p>
										)}
									</div>

									{/* Gender */}
									<div class="space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											Gender
										</label>
										{isEditing.value ? (
											<CrmSelect
												value={editFormData.value.gender}
												onChange={(val) =>
													handleFieldChange("gender", val)
												}
												options={["Male", "Female", "Other"]}
												size="sm"
											/>
										) : (
											<p class="font-medium text-gray-900 py-1">
												{submissionData.value?.gender ||
													clientData.value?.gender ||
													"—"}
											</p>
										)}
									</div>

									{/* Client Type */}
									<div class="space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											Client Type
										</label>
										{isEditing.value ? (
											<CrmSelect
												value={editFormData.value.client_type}
												onChange={(val) =>
													handleFieldChange("client_type", val)
												}
												options={["Individual", "Organization", "Family"]}
												size="sm"
											/>
										) : (
											<p class="font-medium text-gray-900 py-1">
												{submissionData.value?.client_type ||
													clientData.value?.client_type ||
													"Individual"}
											</p>
										)}
									</div>

									{/* Income Slab */}
									<div class="space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											Income Slab
										</label>
										{isEditing.value ? (
											<CrmSelect
												value={editFormData.value.income_slab}
												onChange={(val) =>
													handleFieldChange("income_slab", val)
												}
												options={[
													"Below 5 Lakhs",
													"5-10 Lakhs",
													"10-25 Lakhs",
													"25 Lakhs - 1 Crore",
													"Above 1 Crore",
												]}
												size="sm"
											/>
										) : (
											<p class="font-medium text-gray-900 py-1">
												{submissionData.value?.income_slab || "—"}
											</p>
										)}
									</div>

									{/* Occupation */}
									<div class="space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											Occupation
										</label>
										{isEditing.value ? (
											<CrmSelect
												value={editFormData.value.occupation}
												onChange={(val) =>
													handleFieldChange("occupation", val)
												}
												options={[
													"Salaried",
													"Self-Employed",
													"Business",
													"Professional",
													"Retired",
													"Student",
													"Homemaker",
													"Other",
												]}
												size="sm"
											/>
										) : (
											<p class="font-medium text-gray-900 py-1">
												{submissionData.value?.occupation || "—"}
											</p>
										)}
									</div>

									{/* Place of Birth */}
									<div class="space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											Place of Birth
										</label>
										{isEditing.value ? (
											<input
												type="text"
												value={editFormData.value.place_of_birth}
												onInput={(e) =>
													handleFieldChange(
														"place_of_birth",
														e.target.value
													)
												}
												class="w-full p-2.5 rounded-xl border border-gray-200 focus:border-[#032e92] focus:ring-1 focus:ring-[#032e92] text-gray-900 text-xs"
												placeholder="Enter city / birth place"
											/>
										) : (
											<p class="font-medium text-gray-900 py-1">
												{submissionData.value?.place_of_birth || "—"}
											</p>
										)}
									</div>
								</div>
							</div>

							{/* Section 2: Contact Information */}
							<div class="bg-white rounded-3xl border border-gray-200/90 p-6 sm:p-7 shadow-xs space-y-5">
								<div class="flex items-center justify-between border-b border-gray-100 pb-4">
									<div class="flex items-center gap-2.5">
										<div class="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center text-xs">
											<FontAwesomeIcon icon={faPhone} />
										</div>
										<div>
											<h3 class="text-sm font-bold text-gray-900">
												Contact Details
											</h3>
											<p class="text-xs text-gray-600">
												Communication coordinates verified during
												onboarding
											</p>
										</div>
									</div>
								</div>

								<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
									{/* Primary Mobile */}
									<div class="space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											Primary Mobile
										</label>
										{isEditing.value ? (
											<input
												type="text"
												value={editFormData.value.mobile_no}
												onInput={(e) =>
													handleFieldChange("mobile_no", e.target.value)
												}
												class="w-full p-2.5 rounded-xl border border-gray-200 focus:border-[#032e92] focus:ring-1 focus:ring-[#032e92] font-semibold text-gray-900 text-xs"
												placeholder="e.g. 9876543210"
											/>
										) : (
											<div class="flex items-center gap-2 py-1">
												<span class="font-bold text-gray-900">
													{primaryPhone || "—"}
												</span>
												{primaryPhone && (
													<button
														type="button"
														onClick={() =>
															copyToClipboard(primaryPhone, "phone")
														}
														class="text-gray-600 hover:text-[#032e92] cursor-pointer"
														title="Copy Phone"
													>
														<FontAwesomeIcon
															icon={
																copiedField.value === "phone"
																	? faCheck
																	: faCopy
															}
															class="text-xs"
														/>
													</button>
												)}
											</div>
										)}
									</div>

									{/* Alternate Mobile */}
									<div class="space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											Alternate Mobile
										</label>
										{isEditing.value ? (
											<input
												type="text"
												value={editFormData.value.alternate_mobile_no}
												onInput={(e) =>
													handleFieldChange(
														"alternate_mobile_no",
														e.target.value
													)
												}
												class="w-full p-2.5 rounded-xl border border-gray-200 focus:border-[#032e92] focus:ring-1 focus:ring-[#032e92] text-gray-900 text-xs"
												placeholder="Alternate contact number"
											/>
										) : (
											<p class="font-medium text-gray-900 py-1">
												{submissionData.value?.alternate_mobile_no ||
													clientData.value?.alternate_mobile_no ||
													"—"}
											</p>
										)}
									</div>

									{/* Email Address */}
									<div class="space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											Email Address
										</label>
										{isEditing.value ? (
											<input
												type="email"
												value={editFormData.value.email}
												onInput={(e) =>
													handleFieldChange("email", e.target.value)
												}
												class="w-full p-2.5 rounded-xl border border-gray-200 focus:border-[#032e92] focus:ring-1 focus:ring-[#032e92] font-semibold text-gray-900 text-xs"
												placeholder="client@example.com"
											/>
										) : (
											<div class="flex items-center gap-2 py-1">
												<span class="font-semibold text-gray-900">
													{primaryEmail || "—"}
												</span>
												{primaryEmail && (
													<button
														type="button"
														onClick={() =>
															copyToClipboard(primaryEmail, "email")
														}
														class="text-gray-600 hover:text-[#032e92] cursor-pointer"
														title="Copy Email"
													>
														<FontAwesomeIcon
															icon={
																copiedField.value === "email"
																	? faCheck
																	: faCopy
															}
															class="text-xs"
														/>
													</button>
												)}
											</div>
										)}
									</div>
								</div>
							</div>

							{/* Section 3: Address Information */}
							<div class="bg-white rounded-3xl border border-gray-200/90 p-6 sm:p-7 shadow-xs space-y-5">
								<div class="flex items-center justify-between border-b border-gray-100 pb-4">
									<div class="flex items-center gap-2.5">
										<div class="w-8 h-8 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center text-xs">
											<FontAwesomeIcon icon={faLocationDot} />
										</div>
										<div>
											<h3 class="text-sm font-bold text-gray-900">
												Residential / Permanent Address
											</h3>
											<p class="text-xs text-gray-600">
												Postal and residential address registered during
												onboarding
											</p>
										</div>
									</div>
								</div>

								<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
									{/* Address Line 1 */}
									<div class="sm:col-span-2 space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											Address Line 1
										</label>
										{isEditing.value ? (
											<input
												type="text"
												value={editFormData.value.address_line1}
												onInput={(e) =>
													handleFieldChange(
														"address_line1",
														e.target.value
													)
												}
												class="w-full p-2.5 rounded-xl border border-gray-200 focus:border-[#032e92] focus:ring-1 focus:ring-[#032e92] text-gray-900 text-xs"
												placeholder="House / Flat / Street"
											/>
										) : (
											<p class="font-medium text-gray-900 py-1">
												{submissionData.value?.address_line1 ||
													clientData.value?.address_line1 ||
													"—"}
											</p>
										)}
									</div>

									{/* Address Line 2 */}
									<div class="space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											Address Line 2
										</label>
										{isEditing.value ? (
											<input
												type="text"
												value={editFormData.value.address_line2}
												onInput={(e) =>
													handleFieldChange(
														"address_line2",
														e.target.value
													)
												}
												class="w-full p-2.5 rounded-xl border border-gray-200 focus:border-[#032e92] focus:ring-1 focus:ring-[#032e92] text-gray-900 text-xs"
												placeholder="Locality / Landmark"
											/>
										) : (
											<p class="font-medium text-gray-900 py-1">
												{submissionData.value?.address_line2 ||
													clientData.value?.address_line2 ||
													"—"}
											</p>
										)}
									</div>

									{/* City */}
									<div class="space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											City
										</label>
										{isEditing.value ? (
											<input
												type="text"
												value={editFormData.value.city}
												onInput={(e) =>
													handleFieldChange("city", e.target.value)
												}
												class="w-full p-2.5 rounded-xl border border-gray-200 focus:border-[#032e92] focus:ring-1 focus:ring-[#032e92] text-gray-900 text-xs"
												placeholder="City"
											/>
										) : (
											<p class="font-bold text-gray-900 py-1">
												{submissionData.value?.city ||
													clientData.value?.city ||
													"—"}
											</p>
										)}
									</div>

									{/* State */}
									<div class="space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											State
										</label>
										{isEditing.value ? (
											<input
												type="text"
												value={editFormData.value.state}
												onInput={(e) =>
													handleFieldChange("state", e.target.value)
												}
												class="w-full p-2.5 rounded-xl border border-gray-200 focus:border-[#032e92] focus:ring-1 focus:ring-[#032e92] text-gray-900 text-xs"
												placeholder="State"
											/>
										) : (
											<p class="font-medium text-gray-900 py-1">
												{submissionData.value?.state ||
													clientData.value?.state ||
													"—"}
											</p>
										)}
									</div>

									{/* Pincode */}
									<div class="space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											Pincode
										</label>
										{isEditing.value ? (
											<input
												type="text"
												value={editFormData.value.pincode}
												onInput={(e) =>
													handleFieldChange("pincode", e.target.value)
												}
												class="w-full p-2.5 rounded-xl border border-gray-200 focus:border-[#032e92] focus:ring-1 focus:ring-[#032e92] font-mono font-semibold text-gray-900 text-xs"
												placeholder="Pincode"
												maxLength={6}
											/>
										) : (
											<p class="font-mono font-medium text-gray-900 py-1">
												{submissionData.value?.pincode ||
													clientData.value?.pincode ||
													"—"}
											</p>
										)}
									</div>

									{/* Country */}
									<div class="space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											Country
										</label>
										{isEditing.value ? (
											<input
												type="text"
												value={editFormData.value.country}
												onInput={(e) =>
													handleFieldChange("country", e.target.value)
												}
												class="w-full p-2.5 rounded-xl border border-gray-200 focus:border-[#032e92] focus:ring-1 focus:ring-[#032e92] text-gray-900 text-xs"
												placeholder="Country"
											/>
										) : (
											<p class="font-medium text-gray-900 py-1">
												{submissionData.value?.country ||
													clientData.value?.country ||
													"India"}
											</p>
										)}
									</div>
								</div>
							</div>

							{/* Section 4: Nominee & Guardian Details */}
							<div class="bg-white rounded-3xl border border-gray-200/90 p-6 sm:p-7 shadow-xs space-y-5">
								<div class="flex items-center justify-between border-b border-gray-100 pb-4">
									<div class="flex items-center gap-2.5">
										<div class="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center text-xs">
											<FontAwesomeIcon icon={faUserShield} />
										</div>
										<div>
											<h3 class="text-sm font-bold text-gray-900">
												Nominee & Guardian Details
											</h3>
											<p class="text-xs text-gray-600">
												Beneficiary nomination submitted during client
												onboarding
											</p>
										</div>
									</div>
								</div>

								<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 text-xs">
									{/* Nominee Name */}
									<div class="space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											Nominee Name
										</label>
										{isEditing.value ? (
											<input
												type="text"
												value={editFormData.value.nominee_name}
												onInput={(e) =>
													handleFieldChange(
														"nominee_name",
														e.target.value
													)
												}
												class="w-full p-2.5 rounded-xl border border-gray-200 focus:border-[#032e92] focus:ring-1 focus:ring-[#032e92] font-semibold text-gray-900 text-xs"
												placeholder="Nominee full name"
											/>
										) : (
											<p class="font-bold text-gray-900 py-1">
												{submissionData.value?.nominee_name || "—"}
											</p>
										)}
									</div>

									{/* Relationship */}
									<div class="space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											Relationship
										</label>
										{isEditing.value ? (
											<CrmSelect
												value={editFormData.value.nominee_relationship}
												onChange={(val) =>
													handleFieldChange("nominee_relationship", val)
												}
												options={[
													"Mother",
													"Father",
													"Spouse",
													"Child",
													"Brother",
													"Sister",
													"Other",
												]}
												size="sm"
											/>
										) : (
											<p class="font-medium text-gray-900 py-1">
												{submissionData.value?.nominee_relationship || "—"}
											</p>
										)}
									</div>

									{/* Nominee DOB */}
									<div class="space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											Nominee Date of Birth
										</label>
										{isEditing.value ? (
											<input
												type="date"
												value={editFormData.value.nominee_dob}
												onInput={(e) =>
													handleFieldChange(
														"nominee_dob",
														e.target.value
													)
												}
												class="w-full p-2 rounded-xl border border-gray-200 focus:border-[#032e92] focus:ring-1 focus:ring-[#032e92] text-gray-900 text-xs"
											/>
										) : (
											<p class="font-medium text-gray-900 py-1">
												{submissionData.value?.nominee_dob
													? new Date(
															submissionData.value.nominee_dob
													  ).toLocaleDateString("en-IN", {
															day: "numeric",
															month: "short",
															year: "numeric",
													  })
													: "—"}
											</p>
										)}
									</div>

									{/* Is Minor Toggle */}
									<div class="space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											Is Nominee Minor?
										</label>
										{isEditing.value ? (
											<label class="inline-flex items-center gap-2 py-2 cursor-pointer">
												<input
													type="checkbox"
													checked={editFormData.value.is_nominee_minor}
													onChange={(e) =>
														handleFieldChange(
															"is_nominee_minor",
															e.target.checked
														)
													}
													class="w-4 h-4 rounded text-[#032e92] border-gray-300 focus:ring-[#032e92]"
												/>
												<span class="font-semibold text-gray-900">
													Yes, Nominee is Minor
												</span>
											</label>
										) : (
											<div class="py-1">
												<span
													class={`px-2 py-0.5 rounded text-xs font-bold ${
														submissionData.value?.is_nominee_minor
															? "bg-amber-50 text-amber-800 border border-amber-200"
															: "bg-gray-100 text-gray-600"
													}`}
												>
													{submissionData.value?.is_nominee_minor
														? "Yes (Minor)"
														: "No (Major)"}
												</span>
											</div>
										)}
									</div>

									{/* Statement / Allocation Name */}
									<div class="space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											Statement / Allocation
										</label>
										{isEditing.value ? (
											<input
												type="text"
												value={editFormData.value.statement_name}
												onInput={(e) =>
													handleFieldChange(
														"statement_name",
														e.target.value
													)
												}
												class="w-full p-2.5 rounded-xl border border-gray-200 focus:border-[#032e92] focus:ring-1 focus:ring-[#032e92] text-gray-900 text-xs"
												placeholder="Statement name or %"
											/>
										) : (
											<p class="font-medium text-gray-900 py-1">
												{submissionData.value?.statement_name || "—"}
											</p>
										)}
									</div>

									{/* ID Type */}
									<div class="space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											Nominee ID Type
										</label>
										{isEditing.value ? (
											<CrmSelect
												value={editFormData.value.nominee_id_type}
												onChange={(val) =>
													handleFieldChange("nominee_id_type", val)
												}
												options={[
													"PAN",
													"Aadhaar",
													"Passport",
													"Voter ID",
													"Other",
												]}
												size="sm"
											/>
										) : (
											<p class="font-medium text-gray-900 py-1">
												{submissionData.value?.nominee_id_type || "—"}
											</p>
										)}
									</div>

									{/* Nominee ID Number */}
									<div class="space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											Nominee ID Number
										</label>
										{isEditing.value ? (
											<input
												type="text"
												value={editFormData.value.nominee_id_number}
												onInput={(e) =>
													handleFieldChange(
														"nominee_id_number",
														e.target.value
													)
												}
												class="w-full p-2.5 rounded-xl border border-gray-200 focus:border-[#032e92] focus:ring-1 focus:ring-[#032e92] font-mono text-gray-900 text-xs"
												placeholder="ID number"
											/>
										) : (
											<p class="font-mono font-medium text-gray-900 py-1">
												{submissionData.value?.nominee_id_number || "—"}
											</p>
										)}
									</div>

									{/* Nominee Contact Mobile */}
									<div class="space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											Nominee Mobile
										</label>
										{isEditing.value ? (
											<input
												type="text"
												value={editFormData.value.nominee_mobile}
												onInput={(e) =>
													handleFieldChange(
														"nominee_mobile",
														e.target.value
													)
												}
												class="w-full p-2.5 rounded-xl border border-gray-200 focus:border-[#032e92] focus:ring-1 focus:ring-[#032e92] text-gray-900 text-xs"
												placeholder="Mobile number"
											/>
										) : (
											<p class="font-medium text-gray-900 py-1">
												{submissionData.value?.nominee_mobile || "—"}
											</p>
										)}
									</div>

									{/* Nominee Address */}
									<div class="sm:col-span-2 space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											Nominee Address
										</label>
										{isEditing.value ? (
											<input
												type="text"
												value={editFormData.value.nominee_address}
												onInput={(e) =>
													handleFieldChange(
														"nominee_address",
														e.target.value
													)
												}
												class="w-full p-2.5 rounded-xl border border-gray-200 focus:border-[#032e92] focus:ring-1 focus:ring-[#032e92] text-gray-900 text-xs"
												placeholder="Nominee address"
											/>
										) : (
											<p class="font-medium text-gray-900 py-1">
												{submissionData.value?.nominee_address || "—"}
											</p>
										)}
									</div>
								</div>

								{/* Guardian Information (Conditional or always editable) */}
								{(isEditing.value ||
									editFormData.value.is_nominee_minor ||
									submissionData.value?.guardian_name) && (
									<div class="mt-4 pt-4 border-t border-gray-100 space-y-3">
										<div class="flex items-center gap-2">
											<span class="text-xs font-bold uppercase text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-lg border border-amber-200">
												Guardian Details (Required if Nominee is Minor)
											</span>
										</div>

										<div class="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
											<div class="space-y-1">
												<label class="text-[10px] font-bold text-gray-600 uppercase block">
													Guardian Name
												</label>
												{isEditing.value ? (
													<input
														type="text"
														value={editFormData.value.guardian_name}
														onInput={(e) =>
															handleFieldChange(
																"guardian_name",
																e.target.value
															)
														}
														class="w-full p-2.5 rounded-xl border border-gray-200 focus:border-[#032e92] text-gray-900 text-xs"
														placeholder="Guardian full name"
													/>
												) : (
													<p class="font-bold text-gray-900 py-1">
														{submissionData.value?.guardian_name ||
															"—"}
													</p>
												)}
											</div>

											<div class="space-y-1">
												<label class="text-[10px] font-bold text-gray-600 uppercase block">
													Guardian Relationship
												</label>
												{isEditing.value ? (
													<input
														type="text"
														value={
															editFormData.value
																.guardian_relationship
														}
														onInput={(e) =>
															handleFieldChange(
																"guardian_relationship",
																e.target.value
															)
														}
														class="w-full p-2.5 rounded-xl border border-gray-200 focus:border-[#032e92] text-gray-900 text-xs"
														placeholder="e.g. Father, Court Guardian"
													/>
												) : (
													<p class="font-medium text-gray-900 py-1">
														{submissionData.value
															?.guardian_relationship || "—"}
													</p>
												)}
											</div>

											<div class="space-y-1">
												<label class="text-[10px] font-bold text-gray-600 uppercase block">
													Guardian PAN
												</label>
												{isEditing.value ? (
													<input
														type="text"
														value={editFormData.value.guardian_pan}
														onInput={(e) =>
															handleFieldChange(
																"guardian_pan",
																e.target.value.toUpperCase()
															)
														}
														class="w-full p-2.5 rounded-xl border border-gray-200 focus:border-[#032e92] font-mono text-gray-900 text-xs uppercase"
														placeholder="ABCDE1234F"
														maxLength={10}
													/>
												) : (
													<p class="font-mono font-medium text-gray-900 py-1">
														{submissionData.value?.guardian_pan || "—"}
													</p>
												)}
											</div>
										</div>
									</div>
								)}
							</div>

							{/* Section 5: Bank Account Details */}
							<div class="bg-white rounded-3xl border border-gray-200/90 p-6 sm:p-7 shadow-xs space-y-5">
								<div class="flex items-center justify-between border-b border-gray-100 pb-4">
									<div class="flex items-center gap-2.5">
										<div class="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center text-xs">
											<FontAwesomeIcon icon={faBuildingColumns} />
										</div>
										<div>
											<h3 class="text-sm font-bold text-gray-900">
												Bank Account Information
											</h3>
											<p class="text-xs text-gray-600">
												Bank mandate provided for payouts & verification
											</p>
										</div>
									</div>
								</div>

								<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
									{/* Bank Name */}
									<div class="space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											Bank Name
										</label>
										{isEditing.value ? (
											<input
												type="text"
												value={editFormData.value.bank_name}
												onInput={(e) =>
													handleFieldChange("bank_name", e.target.value)
												}
												class="w-full p-2.5 rounded-xl border border-gray-200 focus:border-[#032e92] focus:ring-1 focus:ring-[#032e92] font-semibold text-gray-900 text-xs"
												placeholder="e.g. HDFC Bank Ltd"
											/>
										) : (
											<p class="font-bold text-gray-900 py-1">
												{submissionData.value?.bank_name || "—"}
											</p>
										)}
									</div>

									{/* Bank Account Number */}
									<div class="space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											Account Number
										</label>
										{isEditing.value ? (
											<input
												type="text"
												value={editFormData.value.bank_account_no}
												onInput={(e) =>
													handleFieldChange(
														"bank_account_no",
														e.target.value
													)
												}
												class="w-full p-2.5 rounded-xl border border-gray-200 focus:border-[#032e92] focus:ring-1 focus:ring-[#032e92] font-mono font-bold text-gray-900 text-xs"
												placeholder="Account Number"
											/>
										) : (
											<p class="font-mono font-bold text-gray-900 py-1">
												{submissionData.value?.bank_account_no || "—"}
											</p>
										)}
									</div>

									{/* IFSC Code */}
									<div class="space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											IFSC Code
										</label>
										{isEditing.value ? (
											<input
												type="text"
												value={editFormData.value.bank_ifsc}
												onInput={(e) =>
													handleFieldChange(
														"bank_ifsc",
														e.target.value.toUpperCase()
													)
												}
												class="w-full p-2.5 rounded-xl border border-gray-200 focus:border-[#032e92] focus:ring-1 focus:ring-[#032e92] font-mono font-bold text-gray-900 text-xs uppercase"
												placeholder="HDFC0001234"
											/>
										) : (
											<p class="font-mono font-bold text-gray-900 py-1">
												{submissionData.value?.bank_ifsc || "—"}
											</p>
										)}
									</div>

									{/* Entry Method */}
									<div class="space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											Verification Method
										</label>
										{isEditing.value ? (
											<CrmSelect
												value={editFormData.value.bank_entry_method}
												onChange={(val) =>
													handleFieldChange("bank_entry_method", val)
												}
												options={["Manual", "Upload"]}
												size="sm"
											/>
										) : (
											<p class="font-medium text-gray-900 py-1">
												{submissionData.value?.bank_entry_method ||
													"Manual"}
											</p>
										)}
									</div>

									{/* Bank Proof File */}
									<div class="sm:col-span-2 space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											Bank Proof Attachment
										</label>
										{submissionData.value?.bank_proof_file ? (
											<div class="py-1 flex items-center gap-2">
												<a
													href={submissionData.value.bank_proof_file}
													target="_blank"
													rel="noopener noreferrer"
													class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 text-[#032e92] hover:bg-blue-100 font-semibold transition-colors"
												>
													<FontAwesomeIcon
														icon={faArrowUpRightFromSquare}
														class="text-[10px]"
													/>
													<span>View Uploaded Bank Proof</span>
												</a>
											</div>
										) : (
											<p class="text-gray-600 italic py-1">
												No proof file attached
											</p>
										)}
									</div>
								</div>
							</div>

							{/* Section 6: Investment & Risk Preferences */}
							<div class="bg-white rounded-3xl border border-gray-200/90 p-6 sm:p-7 shadow-xs space-y-5">
								<div class="flex items-center justify-between border-b border-gray-100 pb-4">
									<div class="flex items-center gap-2.5">
										<div class="w-8 h-8 rounded-xl bg-blue-50 text-[#032e92] flex items-center justify-center text-xs">
											<FontAwesomeIcon icon={faCoins} />
										</div>
										<div>
											<h3 class="text-sm font-bold text-gray-900">
												Investment & Risk Preferences
											</h3>
											<p class="text-xs text-gray-600">
												Risk profiling and portfolio preferences
											</p>
										</div>
									</div>
								</div>

								<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs">
									{/* Risk Profile */}
									<div class="space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											Risk Profile
										</label>
										{isEditing.value ? (
											<CrmSelect
												value={editFormData.value.risk_profile}
												onChange={(val) =>
													handleFieldChange("risk_profile", val)
												}
												options={[
													"Conservative",
													"Moderate",
													"Aggressive",
													"Very Aggressive",
												]}
												size="sm"
											/>
										) : (
											<p class="font-bold text-gray-900 py-1">
												{clientData.value?.risk_profile || "Moderate"}
											</p>
										)}
									</div>

									{/* Investor Category */}
									<div class="space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											Investor Category
										</label>
										{isEditing.value ? (
											<CrmSelect
												value={editFormData.value.investor_category}
												onChange={(val) =>
													handleFieldChange("investor_category", val)
												}
												options={[
													"Retail",
													"HNI",
													"Ultra HNI",
													"Corporate",
													"Institutional",
												]}
												size="sm"
											/>
										) : (
											<p class="font-semibold text-gray-900 py-1">
												{submissionData.value?.investor_category ||
													clientData.value?.investor_category ||
													"Retail"}
											</p>
										)}
									</div>

									{/* Investment Horizon */}
									<div class="space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											Investment Horizon
										</label>
										{isEditing.value ? (
											<CrmSelect
												value={editFormData.value.investment_horizon}
												onChange={(val) =>
													handleFieldChange("investment_horizon", val)
												}
												options={[
													"Short Term (< 1 year)",
													"Medium Term (1-3 years)",
													"Long Term (3-5 years)",
													"Multi-Year (5+ years)",
												]}
												size="sm"
											/>
										) : (
											<p class="font-medium text-gray-900 py-1">
												{submissionData.value?.investment_horizon ||
													clientData.value?.investment_horizon ||
													"3-5 years"}
											</p>
										)}
									</div>

									{/* Investment Experience */}
									<div class="space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											Investment Experience
										</label>
										{isEditing.value ? (
											<CrmSelect
												value={editFormData.value.investment_experience}
												onChange={(val) =>
													handleFieldChange("investment_experience", val)
												}
												options={[
													"Beginner",
													"Intermediate",
													"Experienced",
													"Expert",
												]}
												size="sm"
											/>
										) : (
											<p class="font-medium text-gray-900 py-1">
												{submissionData.value?.investment_experience ||
													clientData.value?.investment_experience ||
													"Moderate"}
											</p>
										)}
									</div>

									{/* Investment Capacity */}
									<div class="space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											Investment Capacity
										</label>
										{isEditing.value ? (
											<CrmSelect
												value={editFormData.value.investment_capacity}
												onChange={(val) =>
													handleFieldChange("investment_capacity", val)
												}
												options={[
													"Below 10 Lakhs",
													"10-25 Lakhs",
													"25-50 Lakhs",
													"50 Lakhs - 1 Crore",
													"Above 1 Crore",
												]}
												size="sm"
											/>
										) : (
											<p class="font-medium text-gray-900 py-1">
												{submissionData.value?.investment_capacity ||
													(clientData.value?.investment_capacity
														? `₹ ${Number(
																clientData.value
																	.investment_capacity
														  ).toLocaleString("en-IN")}`
														: "—")}
											</p>
										)}
									</div>

									{/* Objectives */}
									<div class="space-y-1">
										<label class="text-[10px] font-bold text-gray-600 uppercase block">
											Investment Objectives
										</label>
										{isEditing.value ? (
											<CrmSelect
												value={editFormData.value.investment_objectives}
												onChange={(val) =>
													handleFieldChange("investment_objectives", val)
												}
												options={[
													"Capital Preservation",
													"Wealth Accumulation",
													"Income Generation",
													"Aggressive Growth",
												]}
												size="sm"
											/>
										) : (
											<p class="font-medium text-gray-900 py-1">
												{submissionData.value?.investment_objectives ||
													clientData.value?.investment_objectives ||
													"Wealth Accumulation"}
											</p>
										)}
									</div>
								</div>
							</div>

							{/* Section 7: Submission Metadata & Audit */}
							{submissionData.value && (
								<div class="bg-slate-50 rounded-3xl border border-gray-200/70 p-5 sm:p-6 text-xs text-gray-600">
									<h4 class="font-bold text-gray-900 uppercase text-xs mb-3 flex items-center gap-1.5">
										<FontAwesomeIcon
											icon={faFileLines}
											class="text-gray-600"
										/>
										<span>Onboarding Submission System Audit</span>
									</h4>
									<div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
										<div>
											<span class="text-[10px] text-gray-600 block font-semibold uppercase">
												Submission Record
											</span>
											<span class="font-mono font-bold text-gray-900">
												{submissionData.value.name}
											</span>
										</div>
										<div>
											<span class="text-[10px] text-gray-600 block font-semibold uppercase">
												Submitted On
											</span>
											<span class="font-medium text-gray-900">
												{submissionData.value.submitted_on
													? new Date(
															submissionData.value.submitted_on
													  ).toLocaleString("en-IN")
													: "—"}
											</span>
										</div>
										<div>
											<span class="text-[10px] text-gray-600 block font-semibold uppercase">
												Client Link
											</span>
											<span class="font-mono font-medium text-gray-900">
												{clientName.value}
											</span>
										</div>
										<div>
											<span class="text-[10px] text-gray-600 block font-semibold uppercase">
												Submission IP
											</span>
											<span class="font-mono text-gray-600">
												{submissionData.value.ip_address || "127.0.0.1"}
											</span>
										</div>
									</div>
								</div>
							)}
						</form>
					)}

					{/* TAB 2: TOUCHPOINTS & REMARKS */}
					{activeTab.value === "remarks" && (
						<div class="space-y-6">
							{/* Contact Health & Record Remark Card */}
							<div class="bg-white rounded-3xl border border-gray-200/90 p-5 sm:p-6 shadow-xs space-y-4">
								<div class="flex items-center justify-between gap-3 flex-wrap">
									<div class="flex items-center gap-2.5">
										<div class="w-8 h-8 rounded-xl bg-blue-50 text-[#032e92] flex items-center justify-center text-xs">
											<FontAwesomeIcon icon={faCommentDots} />
										</div>
										<div>
											<h3 class="text-sm font-bold text-gray-900">
												Contact Health & Latest Remark
											</h3>
											<p class="text-xs text-gray-600">
												Track client touchpoints and maintain team
												compliance
											</p>
										</div>
									</div>

									{contactInfo.isOverdue ? (
										<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-amber-50 text-amber-800 border border-amber-300">
											<FontAwesomeIcon
												icon={faTriangleExclamation}
												class="text-amber-600 text-xs"
											/>
											<span>{contactInfo.label}</span>
										</span>
									) : contactInfo.status === "never_contacted" ? (
										<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-medium bg-gray-100 text-gray-600">
											<span>{contactInfo.label}</span>
										</span>
									) : (
										<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
											<FontAwesomeIcon
												icon={faCheckCircle}
												class="text-emerald-600 text-xs"
											/>
											<span>{contactInfo.label}</span>
										</span>
									)}
								</div>

								{/* Current Latest Remark Box */}
								<div class="bg-slate-50 rounded-2xl p-4 border border-gray-200/80 text-xs">
									<span class="text-[10px] font-bold text-gray-600 uppercase block mb-1.5">
										Current Latest Remark
									</span>
									{clientData.value?.latest_remark ? (
										<div>
											<p class="text-gray-900 font-medium leading-relaxed whitespace-pre-wrap">
												"{clientData.value.latest_remark}"
											</p>
											<div class="mt-3 pt-2.5 border-t border-gray-200/80 flex items-center justify-between gap-3 text-xs text-gray-600 flex-wrap">
												<span class="flex items-center gap-1.5">
													<FontAwesomeIcon
														icon={faUser}
														class="text-gray-600 text-[10px]"
													/>
													<span>
														Contacted by:{" "}
														<strong class="text-gray-900">
															{clientData.value.last_contacted_by ||
																"Unknown"}
														</strong>
													</span>
												</span>
												<span class="flex items-center gap-1.5">
													<FontAwesomeIcon
														icon={faClock}
														class="text-gray-600 text-[10px]"
													/>
													<span>
														{formatContactDate(
															clientData.value.last_contacted_on
														)}
													</span>
												</span>
											</div>
										</div>
									) : (
										<p class="text-gray-600 italic">
											No contact remark recorded yet for this client.
										</p>
									)}
								</div>

								{/* Record New Remark Form */}
								<form onSubmit={handleSaveRemark} class="space-y-3 pt-2">
									<label class="block text-xs font-bold text-gray-900 uppercase">
										Record New Contact Remark
									</label>
									<textarea
										rows={3}
										value={remarkText.value}
										onInput={(e) => setRemarkText(e.target.value)}
										placeholder="Enter client portfolio review notes, periodic review call, or discussion summary..."
										class="w-full text-xs p-3 rounded-2xl border border-gray-200 focus:outline-hidden focus:border-[#032e92] focus:ring-1 focus:ring-[#032e92] transition-colors resize-none"
									/>
									<div class="flex items-center justify-end gap-2">
										<button
											type="submit"
											disabled={
												savingRemark.value || !remarkText.value.trim()
											}
											class="px-4 py-2 rounded-xl text-xs font-semibold bg-[#032e92] hover:bg-[#021d63] text-white flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-2xs"
										>
											{savingRemark.value ? (
												<>
													<FontAwesomeIcon
														icon={faSpinner}
														class="animate-spin text-xs"
													/>
													<span>Saving Remark...</span>
												</>
											) : (
												<>
													<FontAwesomeIcon
														icon={faFloppyDisk}
														class="text-xs"
													/>
													<span>Save Remark</span>
												</>
											)}
										</button>
									</div>
								</form>
							</div>

							{/* Interactions Timeline */}
							<div class="bg-white rounded-3xl border border-gray-200/90 p-6 shadow-xs space-y-4">
								<div class="flex items-center justify-between">
									<h3 class="text-sm font-bold text-gray-900 flex items-center gap-2">
										<FontAwesomeIcon
											icon={faCommentDots}
											class="text-[#032e92]"
										/>
										<span>
											Interactions Timeline ({interactions.value.length})
										</span>
									</h3>
									<button
										type="button"
										onClick={() =>
											onLogInteraction.value &&
											onLogInteraction.value({
												...clientData.value,
												client_name: displayName,
											})
										}
										class="text-xs font-bold text-[#032e92] hover:underline cursor-pointer flex items-center gap-1"
									>
										<FontAwesomeIcon icon={faPlus} class="text-[10px]" />
										<span>Log New Interaction</span>
									</button>
								</div>

								{interactions.value.length === 0 ? (
									<p class="text-xs text-gray-600 italic py-6 text-center">
										No interactions logged yet for this client.
									</p>
								) : (
									<div class="relative pl-6 space-y-6 before:content-[''] before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-100">
										{interactions.value.map((int) => (
											<div key={int.name} class="relative group">
												<div class="absolute -left-6 top-1 w-3 h-3 rounded-full bg-[#032e92] ring-4 ring-white" />
												<div class="bg-slate-50/80 hover:bg-slate-50 p-4 rounded-2xl border border-gray-200/70 text-xs transition-colors space-y-2">
													<div class="flex items-center justify-between gap-3">
														<span class="font-bold text-gray-900 text-sm">
															{int.summary || "Client Touchpoint"}
														</span>
														<div class="flex items-center gap-2">
															<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-[#032e92] border border-blue-100">
																{int.interaction_type || "Note"}
															</span>
															<span class="text-[10px] text-gray-600">
																{new Date(
																	int.interaction_date
																).toLocaleString("en-IN", {
																	month: "short",
																	day: "numeric",
																	hour: "2-digit",
																	minute: "2-digit",
																})}
															</span>
														</div>
													</div>
													{int.details && (
														<p class="text-gray-600 leading-relaxed whitespace-pre-wrap">
															{int.details}
														</p>
													)}
													<div class="text-[10px] text-gray-600 pt-1 border-t border-gray-100 flex items-center justify-between">
														<span>
															Logged by:{" "}
															{int.logged_by || "Team Member"}
														</span>
														{int.outcome && (
															<span>
																Outcome:{" "}
																<strong class="text-gray-600">
																	{int.outcome}
																</strong>
															</span>
														)}
													</div>
												</div>
											</div>
										))}
									</div>
								)}
							</div>
						</div>
					)}

					{/* TAB 3: CLIENT TASKS */}
					{activeTab.value === "tasks" && (
						<div class="bg-white rounded-3xl border border-gray-200/90 p-6 shadow-xs space-y-4">
							<div class="flex items-center justify-between">
								<h3 class="text-sm font-bold text-gray-900 flex items-center gap-2">
									<FontAwesomeIcon icon={faListCheck} class="text-[#032e92]" />
									<span>Client Tasks & Follow-ups ({tasks.value.length})</span>
								</h3>
								<button
									type="button"
									onClick={() =>
										onNewTask.value &&
										onNewTask.value({
											...clientData.value,
											client_name: displayName,
										})
									}
									class="text-xs font-bold text-[#032e92] hover:underline cursor-pointer flex items-center gap-1"
								>
									<FontAwesomeIcon icon={faPlus} class="text-[10px]" />
									<span>Create Task</span>
								</button>
							</div>

							{tasks.value.length === 0 ? (
								<p class="text-xs text-gray-600 italic py-8 text-center">
									No open tasks for this client.
								</p>
							) : (
								<div class="space-y-3">
									{tasks.value.map((t) => (
										<div
											key={t.name}
											class="p-4 bg-slate-50/80 rounded-2xl border border-gray-200/80 text-xs space-y-2"
										>
											<div class="flex items-center justify-between gap-3">
												<span class="font-bold text-gray-900 text-sm">
													{t.title}
												</span>
												<span
													class={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
														t.priority === "High"
															? "bg-red-50 text-red-700 border border-red-200"
															: "bg-amber-50 text-amber-700 border border-amber-200"
													}`}
												>
													{t.priority}
												</span>
											</div>
											{t.description && (
												<p class="text-gray-600">{t.description}</p>
											)}
											<div class="text-[10px] text-gray-600 flex items-center justify-between pt-1">
												<span>
													Due: <strong>{t.due_date || "—"}</strong>{" "}
													{t.due_time ? `at ${t.due_time}` : ""}
												</span>
												<span>
													Status:{" "}
													<strong class="text-gray-900">
														{t.status}
													</strong>
												</span>
											</div>
										</div>
									))}
								</div>
							)}
						</div>
					)}

					{/* TAB 4: EMAIL CONVERSATIONS */}
					{activeTab.value === "emails" && (
						<div class="bg-white rounded-3xl border border-gray-200/90 p-6 shadow-xs">
							<CrmEmailConversations
								doctype="Client"
								docName={clientData.value?.name || clientName.value}
								contactEmail={primaryEmail}
								initialConversations={conversations.value}
								initialTotal={conversationsTotal.value}
								onCountChange={(count) => setConversationsTotal(count)}
								autoFocusComposer={focusEmailComposer.value}
							/>
						</div>
					)}

					{/* TAB 5: WHATSAPP CONVERSATIONS */}
					{activeTab.value === "whatsapp" && (
						<div class="bg-white rounded-3xl border border-gray-200/90 p-6 shadow-xs">
							<CrmWhatsAppConversations
								doctype="Client"
								docName={clientData.value?.name || clientName.value}
								recipientPhone={cleanPhone}
								contactName={displayName}
								initialMessages={whatsappMessages.value}
								initialTotal={whatsappTotal.value}
								onCountChange={(count) => setWhatsappTotal(count)}
								autoFocusComposer={focusWhatsAppComposer.value}
							/>
						</div>
					)}

					{/* Send Form Modal */}
					<CrmSendFormModal
						isOpen={sendFormModalOpen.value}
						onClose={() => setSendFormModalOpen(false)}
						record={{
							...clientData.value,
							client_name: displayName,
						}}
						referenceDoctype="Client"
						onFormSent={() => {
							setFeedback({
								type: "success",
								message: `Form workflow link generated for ${displayName}`,
							});
						}}
					/>
				</div>
			);
		};
	},
});
export default CrmClientDetailView;
</script>
