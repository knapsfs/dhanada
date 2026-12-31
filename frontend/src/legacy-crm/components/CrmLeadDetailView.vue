<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import { motion, AnimatePresence } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faArrowLeft,
	faPhone,
	faCommentDots,
	faListCheck,
	faSpinner,
	faCheckCircle,
	faCircleExclamation,
	faTriangleExclamation,
	faClock,
	faFloppyDisk,
	faUser,
	faTrash,
	faCopy,
	faCheck,
	faLocationDot,
	faCoins,
	faFileLines,
	faPlus,
	faXmark,
} from "@fortawesome/free-solid-svg-icons";
import CrmSelect from "@site/legacy-crm/components/CrmSelect.vue";
import { crmService } from "@site/services/crmService.js";
import { getContactStatus, formatContactDate } from "@site/utils/crmContactUtils.js";
const STATUS_COLORS = {
	New: "bg-blue-50 text-[#032e92] border-blue-200",
	Interested: "bg-amber-50 text-amber-700 border-amber-200",
	Nurturing: "bg-purple-50 text-purple-700 border-purple-200",
	Converted: "bg-emerald-50 text-emerald-700 border-emerald-200",
	"Not Interested": "bg-gray-100 text-gray-900 border-gray-300",
	Junk: "bg-red-50 text-red-700 border-red-200",
};
const CrmLeadDetailView = defineComponent({
	name: "CrmLeadDetailView",
	inheritAttrs: false,
	props: [
		"leadName",
		"onBack",
		"onLeadUpdated",
		"onDeleteLead",
		"onLogInteraction",
		"onNewTask",
		"onNavigateToClient",
		"refreshKey",
	],
	setup(props) {
		const leadName = computed(() => props.leadName);
		const onBack = computed(() => props.onBack);
		const onLeadUpdated = computed(() => props.onLeadUpdated);
		const onDeleteLead = computed(() => props.onDeleteLead);
		const onLogInteraction = computed(() => props.onLogInteraction);
		const onNewTask = computed(() => props.onNewTask);
		const onNavigateToClient = computed(() => props.onNavigateToClient);
		const refreshKey = computed(() => (props.refreshKey === undefined ? 0 : props.refreshKey));
		const leadData = shallowRef(null);
		const setLeadData = updater(leadData);
		const sendFormModalOpen = shallowRef(false);
		const setSendFormModalOpen = updater(sendFormModalOpen);
		const mapModalOpen = shallowRef(false);
		const setMapModalOpen = updater(mapModalOpen);
		const interactions = shallowRef([]);
		const setInteractions = updater(interactions);
		const tasks = shallowRef([]);
		const setTasks = updater(tasks);
		const conversations = shallowRef([]);
		const setConversations = updater(conversations);
		const conversationsTotal = shallowRef(0);
		const setConversationsTotal = updater(conversationsTotal);
		const conversationsHasMore = shallowRef(false);
		const setConversationsHasMore = updater(conversationsHasMore);
		const whatsappMessages = shallowRef([]);
		const setWhatsappMessages = updater(whatsappMessages);
		const whatsappTotal = shallowRef(0);
		const setWhatsappTotal = updater(whatsappTotal);
		const whatsappHasMore = shallowRef(false);
		const setWhatsappHasMore = updater(whatsappHasMore);
		const focusEmailComposer = shallowRef(false);
		const setFocusEmailComposer = updater(focusEmailComposer);
		const focusWhatsAppComposer = shallowRef(false);
		const setFocusWhatsAppComposer = updater(focusWhatsAppComposer);
		const activeTab = shallowRef("overview");
		const setActiveTab = updater(activeTab);
		const loading = shallowRef(true);
		const setLoading = updater(loading);
		const actionLoading = shallowRef("");
		const setActionLoading = updater(actionLoading);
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
		const isDeleteModalOpen = shallowRef(false);
		const setIsDeleteModalOpen = updater(isDeleteModalOpen);
		const isDeleting = shallowRef(false);
		const setIsDeleting = updater(isDeleting);
		const activityHubRef = shallowRef(null);
		onDependencies(
			() => {
				if (!leadName.value) return;
				loadDetails();
			},
			() => [leadName.value, refreshKey.value]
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
				const res = await crmService.getLeadDetails(leadName.value);
				setLeadData(res.lead);
				setInteractions(res.interactions || []);
				setTasks(res.tasks || []);
				setConversations(res.conversations || []);
				setConversationsTotal(res.conversations_total || (res.conversations || []).length);
				setConversationsHasMore(Boolean(res.conversations_has_more));
				setWhatsappMessages(res.whatsapp_messages || []);
				setWhatsappTotal(res.whatsapp_total || (res.whatsapp_messages || []).length);
				setWhatsappHasMore(Boolean(res.whatsapp_has_more));
			} catch (err) {
				setFeedback({
					type: "error",
					message: err.message || "Failed to load lead details.",
				});
			} finally {
				setLoading(false);
			}
		};
		return () => {
			const isWelcomeSent = leadData.value?.welcome_email_status === "Sent";

			const handleStatusChange = async (newStatus) => {
				if (!leadData.value || leadData.value.status === newStatus) return;
				setActionLoading("status");
				try {
					const updated = await crmService.updateLeadStatus(
						leadData.value.name,
						newStatus
					);
					setLeadData(updated);
					if (onLeadUpdated.value) onLeadUpdated.value(updated);
					setFeedback({
						type: "success",
						message: `Lead status updated to ${newStatus}`,
					});
					await loadDetails(true);
				} catch (err) {
					setFeedback({
						type: "error",
						message: err.message || "Failed to update status.",
					});
				} finally {
					setActionLoading("");
				}
			};
			const handleSendWelcome = async () => {
				if (isWelcomeSent) {
					setFeedback({
						type: "info",
						message: "Welcome email has already been sent to this lead.",
					});
					return;
				}
				setActionLoading("welcome");
				try {
					await crmService.sendWelcomeEmail(leadData.value.name);
					setFeedback({
						type: "success",
						message: "Welcome email queued successfully!",
					});
					await loadDetails(true);
					if (onLeadUpdated.value) {
						onLeadUpdated.value({
							...leadData.value,
							welcome_email_status: "Sent",
						});
					}
				} catch (err) {
					if (
						err.status === 409 ||
						(err.message &&
							(err.message.toLowerCase().includes("already been sent") ||
								err.message.toLowerCase().includes("duplicate")))
					) {
						setFeedback({
							type: "info",
							message: "Welcome email has already been sent to this lead.",
						});
					} else {
						setFeedback({
							type: "error",
							message: err.message || "Failed to send welcome email.",
						});
					}
					await loadDetails(true);
				} finally {
					setActionLoading("");
				}
			};
			const handleSendProfiler = async () => {
				if (actionLoading.value) return;
				setActionLoading("profiler");
				try {
					await crmService.sendRiskProfiler(leadData.value.name);
					setFeedback({
						type: "success",
						message: "Risk Profiler link sent successfully!",
					});
					await loadDetails(true);
					if (onLeadUpdated.value) {
						onLeadUpdated.value({
							...leadData.value,
							risk_profiler_status: "Sent",
						});
					}
				} catch (err) {
					setFeedback({
						type: "error",
						message: err.message || "Failed to send Risk Profiler link.",
					});
					await loadDetails(true);
				} finally {
					setActionLoading("");
				}
			};
			const handleSendOnboarding = async () => {
				setActionLoading("onboarding");
				try {
					await crmService.sendOnboardingAndProfiler(leadData.value.name);
					setFeedback({
						type: "success",
						message: "Onboarding & Risk Profiler links sent!",
					});
					await loadDetails(true);
				} catch (err) {
					setFeedback({
						type: "error",
						message: err.message || "Failed to send onboarding links.",
					});
				} finally {
					setActionLoading("");
				}
			};
			const handleConvertClient = async () => {
				if (
					!window.confirm(
						`Convert ${
							leadData.value?.lead_name || "this lead"
						} into a formal KNAPS Client?`
					)
				)
					return;
				setActionLoading("convert");
				try {
					const res = await crmService.convertToClient(leadData.value.name);
					setFeedback({
						type: "success",
						message: `Lead successfully converted to Client ${res.client_id || ""}!`,
					});
					await loadDetails(true);
					if (onLeadUpdated.value)
						onLeadUpdated.value({
							...leadData.value,
							status: "Converted",
						});
				} catch (err) {
					setFeedback({
						type: "error",
						message: err.message || "Failed to convert lead.",
					});
				} finally {
					setActionLoading("");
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
						"Lead",
						leadData.value.name,
						remarkText.value.trim()
					);
					setFeedback({
						type: "success",
						message: "Latest remark and contact timestamp saved successfully!",
					});
					setRemarkText("");
					const updatedLead = {
						...leadData.value,
						latest_remark: res.latest_remark,
						last_contacted_by: res.last_contacted_by,
						last_contacted_on: res.last_contacted_on,
						days_since_contact: res.days_since_contact,
						is_contact_overdue: res.is_contact_overdue,
					};
					setLeadData(updatedLead);
					if (onLeadUpdated.value) onLeadUpdated.value(updatedLead);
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
			const handleDeleteConfirm = async () => {
				if (!leadData.value) return;
				setIsDeleting(true);
				try {
					await crmService.deleteLead(leadData.value.name);
					setIsDeleteModalOpen(false);
					if (onDeleteLead.value) {
						onDeleteLead.value(leadData.value.name);
					}
					if (onBack.value) {
						onBack.value();
					}
				} catch (err) {
					setFeedback({
						type: "error",
						message: err.message || "Failed to delete lead.",
					});
					setIsDeleting(false);
				}
			};
			const handleCopyText = (text, fieldName) => {
				if (!text) return;
				navigator.clipboard?.writeText(text);
				setCopiedField(fieldName);
				setTimeout(() => setCopiedField(""), 2000);
			};
			const handleTaskStatusToggle = async (taskName, currentStatus) => {
				const newStatus = currentStatus === "Completed" ? "Open" : "Completed";
				try {
					await crmService.updateTaskStatus(taskName, newStatus);
					await loadDetails(true);
				} catch (err) {
					setFeedback({
						type: "error",
						message: err.message || "Failed to update task.",
					});
				}
			};
			const cleanPhone = leadData.value?.mobile_no
				? leadData.value.mobile_no.replace(/\D/g, "")
				: "";
			const associatedClient =
				leadData.value?.client || leadData.value?.converted_client || null;
			const contactInfo = getContactStatus(
				leadData.value?.last_contacted_on,
				leadData.value?.days_since_contact,
				leadData.value?.is_contact_overdue
			);
			const handleOpenEmailSection = () => {
				setActiveTab("emails");
				setFocusEmailComposer((prev) => !prev);
				setTimeout(() => {
					if (activityHubRef.value) {
						activityHubRef.value.scrollIntoView({
							behavior: "smooth",
							block: "start",
						});
					}
				}, 60);
			};
			const handleOpenWhatsAppSection = () => {
				setActiveTab("whatsapp");
				setFocusWhatsAppComposer((prev) => !prev);
				setTimeout(() => {
					if (activityHubRef.value) {
						activityHubRef.value.scrollIntoView({
							behavior: "smooth",
							block: "start",
						});
					}
				}, 60);
			};
			if (loading.value && !leadData.value) {
				return (
					<div class="flex h-96 items-center justify-center">
						<div class="flex flex-col items-center gap-3">
							<FontAwesomeIcon
								icon={faSpinner}
								class="animate-spin text-3xl text-[#032e92]"
							/>
							<p class="text-sm font-medium text-gray-600">
								Loading lead details...
							</p>
						</div>
					</div>
				);
			}
			return (
				<div class="max-w-7xl mx-auto space-y-6 pb-12">
					{/* Top Navigation & Action Toolbar */}
					<div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
						<div class="flex items-center gap-3 flex-wrap">
							<button
								type="button"
								onClick={onBack.value}
								class="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-gray-200 text-gray-900 hover:text-[#032e92] hover:border-[#032e92]/40 hover:bg-blue-50/50 text-xs font-bold transition-all shadow-2xs cursor-pointer"
							>
								<FontAwesomeIcon icon={faArrowLeft} class="text-xs" />
								<span>Back to Leads</span>
							</button>

							<div class="h-5 w-px bg-gray-200 hidden sm:block" />

							{/* Monospace Lead ID badge */}
							<span class="font-mono text-xs font-bold text-gray-600 bg-white px-2.5 py-1.5 rounded-xl border border-gray-200 shadow-2xs flex items-center gap-1.5">
								<span>{leadData.value?.name || leadName.value}</span>
								<button
									type="button"
									onClick={() =>
										handleCopyText(
											leadData.value?.name || leadName.value,
											"leadId"
										)
									}
									class="text-gray-600 hover:text-[#032e92] transition-colors cursor-pointer"
									title="Copy ID"
								>
									<FontAwesomeIcon
										icon={copiedField.value === "leadId" ? faCheck : faCopy}
										class="text-[10px]"
									/>
								</button>
							</span>

							{/* Stage Selector */}
							<div class="flex items-center gap-2">
								<span class="text-xs font-semibold text-gray-600 hidden sm:inline">
									Stage:
								</span>
								<CrmSelect
									value={leadData.value?.status || "New"}
									disabled={actionLoading.value === "status"}
									onChange={(val) => handleStatusChange(val)}
									options={[
										"New",
										"Interested",
										"Nurturing",
										"Converted",
										"Not Interested",
										"Junk",
									]}
									size="sm"
									className="w-36"
								/>
							</div>
						</div>

						{/* Action Buttons Toolbar */}
						<div class="flex items-center gap-2 flex-wrap">
							{/* Direct Phone Link */}
							{cleanPhone && (
								<a
									href={`tel:${cleanPhone}`}
									class="px-3 py-2 rounded-xl bg-white border border-gray-200 text-gray-900 hover:text-[#032e92] hover:border-[#032e92] text-xs font-semibold flex items-center gap-1.5 shadow-2xs transition-colors"
									title="Call Lead"
								>
									<FontAwesomeIcon
										icon={faPhone}
										class="text-xs text-blue-600"
									/>
									<span class="hidden md:inline">Call</span>
								</a>
							)}

							{/* Delete Lead Button */}
							<button
								type="button"
								onClick={() => setIsDeleteModalOpen(true)}
								class="p-2 rounded-xl bg-white border border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors text-xs shadow-2xs cursor-pointer"
								title="Delete Lead"
							>
								<FontAwesomeIcon icon={faTrash} />
							</button>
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
									: feedback.value.type === "warning"
									? "bg-amber-50 text-amber-800 border border-amber-200"
									: "bg-red-50 text-red-800 border border-red-200"
							}`}
						>
							<div class="flex items-center gap-2">
								<FontAwesomeIcon
									icon={
										feedback.value.type === "success"
											? faCheckCircle
											: feedback.value.type === "warning"
											? faTriangleExclamation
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

					{/* Hero Lead Banner */}
					<div class="bg-white rounded-3xl border border-gray-200/90 p-6 sm:p-7 shadow-xs">
						<div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
							{/* Name & Identity */}
							<div class="space-y-2">
								<div class="flex items-center gap-2.5 flex-wrap">
									<span
										class={`px-3 py-1 rounded-full text-xs font-bold border ${
											STATUS_COLORS[leadData.value?.status] ||
											"bg-gray-100 text-gray-900"
										}`}
									>
										{leadData.value?.status || "New"}
									</span>
									{leadData.value?.source && (
										<span class="text-xs font-medium text-gray-600 bg-gray-100 px-2.5 py-1 rounded-full">
											Source: {leadData.value.source}
										</span>
									)}
									{leadData.value?.product_interest && (
										<span class="text-xs font-semibold text-[#032e92] bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100">
											{leadData.value.product_interest}
										</span>
									)}
								</div>

								<h1 class="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
									{leadData.value?.lead_name || "Lead Details"}
								</h1>

								<p class="text-xs text-gray-600 font-medium flex items-center gap-4 flex-wrap">
									<span>
										Created on{" "}
										{leadData.value?.creation
											? new Date(leadData.value.creation).toLocaleDateString(
													"en-IN",
													{
														day: "numeric",
														month: "short",
														year: "numeric",
													}
											  )
											: "—"}
									</span>
									<span>•</span>
									<span>
										City:{" "}
										<strong class="text-gray-900">
											{leadData.value?.city || "Not Specified"}
										</strong>
									</span>
								</p>
							</div>

							{/* Quick Metrics Bar */}
							<div class="grid grid-cols-2 sm:grid-cols-3 gap-3 shrink-0">
								{/* Contact Status */}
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
										{leadData.value?.risk_profile || "Pending Profiler"}
									</p>
								</div>

								{/* Total Touchpoints */}
								<div class="bg-slate-50 p-3.5 rounded-2xl border border-gray-100 col-span-2 sm:col-span-1">
									<span class="text-[10px] uppercase font-bold text-gray-600 block">
										Touchpoints
									</span>
									<p class="text-xs font-bold text-gray-900 mt-1">
										{interactions.value.length}{" "}
										{interactions.value.length === 1
											? "interaction"
											: "interactions"}
									</p>
								</div>
							</div>
						</div>
					</div>

					{/* Main Content Multi-Column Grid */}
					<div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
						{/* LEFT COLUMN: Main Activity, Remarks & History (8 Cols) */}
						<div class="lg:col-span-8 space-y-6">
							{/* Card: Contact Health & Latest Remark */}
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
												Track all communication and maintain team
												compliance
											</p>
										</div>
									</div>

									{/* Overdue Warning Pill */}
									{contactInfo.isOverdue ? (
										<span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-amber-50 text-amber-800 border border-amber-300 shadow-2xs">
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

								{/* Overdue Warning Alert Box */}
								{contactInfo.isOverdue && (
									<div class="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
										<FontAwesomeIcon
											icon={faTriangleExclamation}
											class="text-amber-600 text-sm mt-0.5 shrink-0"
										/>
										<div>
											<p class="font-bold">Follow-up Overdue Warning</p>
											<p class="text-xs text-amber-800 mt-0.5">
												This lead has not been contacted in{" "}
												{contactInfo.days} days. Please record an
												interaction remark below to reset the contact
												timer.
											</p>
										</div>
									</div>
								)}

								{/* Current Recorded Remark */}
								<div class="bg-slate-50/90 rounded-2xl p-4 border border-gray-200/80 text-xs">
									{leadData.value?.latest_remark ? (
										<div class="space-y-3">
											<p class="text-gray-900 font-medium leading-relaxed whitespace-pre-wrap text-sm italic">
												"{leadData.value.latest_remark}"
											</p>
											<div class="pt-3 border-t border-gray-200 flex items-center justify-between gap-3 text-xs text-gray-600 flex-wrap">
												<span class="flex items-center gap-1.5">
													<FontAwesomeIcon
														icon={faUser}
														class="text-gray-600 text-[10px]"
													/>
													<span>
														Contacted by:{" "}
														<strong class="text-gray-900">
															{leadData.value.last_contacted_by ||
																"Team Member"}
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
															leadData.value.last_contacted_on
														)}
													</span>
												</span>
											</div>
										</div>
									) : (
										<p class="text-gray-600 italic py-2">
											No contact remark recorded yet. Enter a remark below to
											record contact and reset the compliance timer.
										</p>
									)}
								</div>

								{/* New Remark Input Form */}
								<form onSubmit={handleSaveRemark} class="space-y-3 pt-1">
									<label class="block text-xs font-bold text-gray-600 uppercase">
										Record New Contact Remark
									</label>
									<textarea
										rows={3}
										value={remarkText.value}
										onInput={(e) => setRemarkText(e.target.value)}
										placeholder="Enter latest conversation notes, client discussion, investment interest, or follow-up outcome..."
										class="w-full text-xs p-3.5 rounded-2xl border border-gray-200 bg-[#fbfcfd] focus:bg-white focus:outline-none focus:border-[#032e92] focus:ring-2 focus:ring-[#032e92]/20 transition-all resize-none shadow-2xs"
									/>

									<div class="flex items-center justify-between gap-3 flex-wrap">
										<div class="flex items-center gap-1.5 flex-wrap">
											{[
												"Connected on Call",
												"WhatsApp Shared",
												"Meeting Scheduled",
												"Requested Proposal",
											].map((chip) => (
												<button
													key={chip}
													type="button"
													onClick={() =>
														setRemarkText((prev) =>
															prev ? `${prev} - ${chip}` : chip
														)
													}
													class="px-2.5 py-1 rounded-lg text-[10px] font-semibold bg-gray-100 hover:bg-gray-200 text-gray-600 transition-colors cursor-pointer"
												>
													+ {chip}
												</button>
											))}
										</div>

										<button
											type="submit"
											disabled={
												savingRemark.value || !remarkText.value.trim()
											}
											class="px-4 py-2 rounded-xl text-xs font-bold bg-[#032e92] hover:bg-[#021d63] text-white flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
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

							{/* Card: Activity Hub (Overview, Interactions, Tasks) */}
							<div
								ref={activityHubRef}
								class="bg-white rounded-3xl border border-gray-200/90 shadow-xs overflow-hidden scroll-mt-6"
							>
								{/* Tabs Header */}
								<div class="flex items-center px-6 border-b border-gray-200 bg-[#fcfdfe] overflow-x-auto">
									<button
										type="button"
										onClick={() => setActiveTab("overview")}
										class={`py-3.5 px-4 text-xs font-bold border-b-2 transition-colors cursor-pointer shrink-0 ${
											activeTab.value === "overview"
												? "border-[#032e92] text-[#032e92]"
												: "border-transparent text-gray-600 hover:text-gray-900"
										}`}
									>
										Overview & Activity
									</button>

									<button
										type="button"
										onClick={() => setActiveTab("timeline")}
										class={`py-3.5 px-4 text-xs font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
											activeTab.value === "timeline"
												? "border-[#032e92] text-[#032e92]"
												: "border-transparent text-gray-600 hover:text-gray-900"
										}`}
									>
										<span>Interactions Timeline</span>
										<span class="w-5 h-5 rounded-full bg-blue-50 text-[#032e92] text-[10px] flex items-center justify-center font-bold">
											{interactions.value.length}
										</span>
									</button>

									<button
										type="button"
										onClick={() => setActiveTab("tasks")}
										class={`py-3.5 px-4 text-xs font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-2 ${
											activeTab.value === "tasks"
												? "border-[#032e92] text-[#032e92]"
												: "border-transparent text-gray-600 hover:text-gray-900"
										}`}
									>
										<span>Tasks & Follow-ups</span>
										<span class="w-5 h-5 rounded-full bg-gray-100 text-gray-900 text-[10px] flex items-center justify-center font-bold">
											{tasks.value.length}
										</span>
									</button>
								</div>

								{/* Tab Contents */}
								<div class="p-6">
									{/* TAB 1: OVERVIEW */}
									{activeTab.value === "overview" && (
										<div class="space-y-6">
											{/* Two Column Grid for Tasks & Recent Touchpoints */}
											<div class="grid grid-cols-1 md:grid-cols-2 gap-5">
												{/* Next Steps / Pending Tasks */}
												<div class="bg-slate-50/80 rounded-2xl p-4 border border-gray-200/80 space-y-3">
													<div class="flex items-center justify-between">
														<span class="text-xs font-bold text-gray-900 flex items-center gap-1.5">
															<FontAwesomeIcon
																icon={faListCheck}
																class="text-[#032e92]"
															/>
															<span>Pending Tasks</span>
														</span>
														<button
															type="button"
															onClick={() =>
																onNewTask.value &&
																onNewTask.value(leadData.value)
															}
															class="text-xs font-bold text-[#032e92] hover:underline cursor-pointer flex items-center gap-1"
														>
															<FontAwesomeIcon
																icon={faPlus}
																class="text-[10px]"
															/>
															<span>Add Task</span>
														</button>
													</div>

													{tasks.value.length === 0 ? (
														<p class="text-xs text-gray-600 italic py-4 text-center">
															No open tasks for this lead.
														</p>
													) : (
														<div class="space-y-2">
															{tasks.value.slice(0, 3).map((t) => (
																<div
																	key={t.name}
																	class="p-2.5 bg-white rounded-xl border border-gray-200/80 shadow-2xs text-xs space-y-1"
																>
																	<div class="flex items-center justify-between gap-2">
																		<span class="font-semibold text-gray-900 truncate">
																			{t.title}
																		</span>
																		<span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-50 text-amber-700">
																			{t.priority}
																		</span>
																	</div>
																	<div class="text-[10px] text-gray-600 flex items-center justify-between">
																		<span>
																			Due: {t.due_date}
																		</span>
																		<span>{t.status}</span>
																	</div>
																</div>
															))}
														</div>
													)}
												</div>

												{/* Recent Touchpoints Preview */}
												<div class="bg-slate-50/80 rounded-2xl p-4 border border-gray-200/80 space-y-3">
													<div class="flex items-center justify-between">
														<span class="text-xs font-bold text-gray-900 flex items-center gap-1.5">
															<FontAwesomeIcon
																icon={faCommentDots}
																class="text-[#032e92]"
															/>
															<span>Recent Touchpoints</span>
														</span>
														<button
															type="button"
															onClick={() =>
																onLogInteraction.value &&
																onLogInteraction.value(
																	leadData.value
																)
															}
															class="text-xs font-bold text-[#032e92] hover:underline cursor-pointer flex items-center gap-1"
														>
															<FontAwesomeIcon
																icon={faPlus}
																class="text-[10px]"
															/>
															<span>Log Touchpoint</span>
														</button>
													</div>

													{interactions.value.length === 0 ? (
														<p class="text-xs text-gray-600 italic py-4 text-center">
															No touchpoints recorded yet.
														</p>
													) : (
														<div class="space-y-2">
															{interactions.value
																.slice(0, 3)
																.map((int) => (
																	<div
																		key={int.name}
																		class="p-2.5 bg-white rounded-xl border border-gray-200/80 shadow-2xs text-xs space-y-1"
																	>
																		<div class="flex items-center justify-between gap-2">
																			<span class="font-semibold text-gray-900 truncate">
																				{int.summary}
																			</span>
																			<span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-50 text-[#032e92]">
																				{
																					int.interaction_type
																				}
																			</span>
																		</div>
																		<p class="text-[10px] text-gray-600">
																			{new Date(
																				int.interaction_date
																			).toLocaleString(
																				"en-IN",
																				{
																					month: "short",
																					day: "numeric",
																					hour: "2-digit",
																					minute: "2-digit",
																				}
																			)}
																		</p>
																	</div>
																))}
														</div>
													)}
												</div>
											</div>

											{/* Lifecycle Milestones */}
											<div class="space-y-3">
												<h4 class="text-xs font-bold text-gray-600 uppercase">
													Client Lifecycle Milestones
												</h4>
												<div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
													<div class="bg-slate-50 p-3.5 rounded-2xl border border-gray-200/70">
														<span class="text-gray-600 block text-[10px] uppercase font-bold">
															Welcome Email
														</span>
														<span class="font-bold text-gray-900 text-xs mt-1 block">
															{leadData.value
																?.welcome_email_status ||
																"Not Sent"}
														</span>
													</div>
													<div class="bg-slate-50 p-3.5 rounded-2xl border border-gray-200/70">
														<span class="text-gray-600 block text-[10px] uppercase font-bold">
															Risk Profiler
														</span>
														<span class="font-bold text-gray-900 text-xs mt-1 block">
															{leadData.value
																?.risk_profiler_status ||
																"Not Initiated"}
														</span>
													</div>
													<div class="bg-slate-50 p-3.5 rounded-2xl border border-gray-200/70">
														<span class="text-gray-600 block text-[10px] uppercase font-bold">
															KYC & Onboarding
														</span>
														<span class="font-bold text-gray-900 text-xs mt-1 block">
															{leadData.value?.onboarding_status ||
																"Not Initiated"}
														</span>
													</div>
												</div>
											</div>
										</div>
									)}

									{/* TAB 2: INTERACTIONS TIMELINE */}
									{activeTab.value === "timeline" && (
										<div class="space-y-5">
											<div class="flex items-center justify-between pb-3 border-b border-gray-100">
												<div>
													<h4 class="text-xs font-bold text-gray-900">
														Complete Touchpoint History
													</h4>
													<p class="text-xs text-gray-600">
														Chronological history of calls, meetings,
														emails, and client discussions
													</p>
												</div>
												<button
													type="button"
													onClick={() =>
														onLogInteraction.value &&
														onLogInteraction.value(leadData.value)
													}
													class="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#032e92] hover:bg-[#021d63] text-white transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
												>
													<FontAwesomeIcon icon={faCommentDots} />
													<span>Log New Touchpoint</span>
												</button>
											</div>

											{interactions.value.length === 0 ? (
												<div class="py-16 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-200 space-y-2">
													<FontAwesomeIcon
														icon={faCommentDots}
														class="text-3xl text-gray-300"
													/>
													<p class="text-xs font-bold text-gray-900">
														No interactions recorded yet
													</p>
													<p class="text-xs text-gray-600 max-w-sm mx-auto">
														Click "Log New Touchpoint" to record your
														calls, discussions, or meeting notes with
														this lead.
													</p>
												</div>
											) : (
												<div class="relative border-l-2 border-blue-100 ml-4 space-y-6 py-2">
													{interactions.value.map((int) => (
														<div key={int.name} class="relative pl-7">
															{/* Timeline Node */}
															<div class="absolute -left-[7px] top-1.5 w-3.5 h-3.5 rounded-full bg-[#032e92] border-2 border-white shadow-xs" />

															<div class="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs space-y-2 hover:border-[#032e92]/30 transition-colors">
																<div class="flex items-start justify-between gap-3 flex-wrap">
																	<span class="text-xs font-bold text-gray-900">
																		{int.summary}
																	</span>
																	<span class="text-xs font-semibold text-gray-600">
																		{new Date(
																			int.interaction_date
																		).toLocaleString("en-IN", {
																			month: "short",
																			day: "numeric",
																			year: "numeric",
																			hour: "2-digit",
																			minute: "2-digit",
																		})}
																	</span>
																</div>

																<div class="flex items-center gap-2 text-xs flex-wrap">
																	<span class="px-2.5 py-0.5 rounded-md bg-blue-50 text-[#032e92] font-bold">
																		{int.interaction_type}
																	</span>
																	<span class="text-gray-600 font-medium">
																		Logged by{" "}
																		{int.logged_by ||
																			"Team Member"}
																	</span>
																</div>

																{int.details && (
																	<p class="text-xs text-gray-900 leading-relaxed bg-slate-50/70 p-3 rounded-xl border border-gray-100 whitespace-pre-wrap">
																		{int.details}
																	</p>
																)}

																{int.outcome && (
																	<div class="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-lg font-medium inline-block">
																		Outcome:{" "}
																		<strong>
																			{int.outcome}
																		</strong>
																	</div>
																)}
															</div>
														</div>
													))}
												</div>
											)}
										</div>
									)}

									{/* TAB 3: TASKS */}
									{activeTab.value === "tasks" && (
										<div class="space-y-5">
											<div class="flex items-center justify-between pb-3 border-b border-gray-100">
												<div>
													<h4 class="text-xs font-bold text-gray-900">
														Associated Follow-up Tasks
													</h4>
													<p class="text-xs text-gray-600">
														Scheduled reminders, document collections,
														and client action items
													</p>
												</div>
												<button
													type="button"
													onClick={() =>
														onNewTask.value &&
														onNewTask.value(leadData.value)
													}
													class="px-3.5 py-2 rounded-xl text-xs font-bold bg-[#032e92] hover:bg-[#021d63] text-white transition-colors cursor-pointer flex items-center gap-1.5 shadow-2xs"
												>
													<FontAwesomeIcon icon={faListCheck} />
													<span>Add Follow-up Task</span>
												</button>
											</div>

											{tasks.value.length === 0 ? (
												<div class="py-16 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-200 space-y-2">
													<FontAwesomeIcon
														icon={faListCheck}
														class="text-3xl text-gray-300"
													/>
													<p class="text-xs font-bold text-gray-900">
														No open tasks for this lead
													</p>
													<p class="text-xs text-gray-600 max-w-sm mx-auto">
														Add reminders for callbacks, document
														collection, KYC submission, or portfolio
														reviews.
													</p>
												</div>
											) : (
												<div class="space-y-3">
													{tasks.value.map((t) => {
														const isCompleted =
															t.status === "Completed";
														return (
															<div
																key={t.name}
																class={`p-4 rounded-2xl border transition-all ${
																	isCompleted
																		? "bg-gray-50/80 border-gray-200 opacity-60"
																		: "bg-white border-gray-200 shadow-2xs hover:border-[#032e92]/30"
																}`}
															>
																<div class="flex items-start justify-between gap-3">
																	<div class="flex items-start gap-3 flex-1">
																		<button
																			type="button"
																			onClick={() =>
																				handleTaskStatusToggle(
																					t.name,
																					t.status
																				)
																			}
																			class={`mt-0.5 w-5 h-5 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
																				isCompleted
																					? "bg-emerald-600 border-emerald-600 text-white"
																					: "border-gray-300 hover:border-[#032e92] bg-white text-transparent"
																			}`}
																			title="Toggle Status"
																		>
																			<FontAwesomeIcon
																				icon={faCheck}
																				class="text-[10px]"
																			/>
																		</button>
																		<div>
																			<h5
																				class={`text-xs font-bold ${
																					isCompleted
																						? "line-through text-gray-600"
																						: "text-gray-900"
																				}`}
																			>
																				{t.title}
																			</h5>
																			<div class="flex items-center gap-3 mt-1 text-xs text-gray-600 flex-wrap">
																				<span class="font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded text-[10px]">
																					{t.priority}
																				</span>
																				<span>
																					Due:{" "}
																					<strong class="text-gray-900">
																						{
																							t.due_date
																						}
																					</strong>
																				</span>
																				<span>
																					Status:{" "}
																					<strong class="text-gray-900">
																						{t.status}
																					</strong>
																				</span>
																			</div>
																			{t.description && (
																				<p class="text-xs text-gray-600 mt-2 bg-slate-50 p-2.5 rounded-xl border border-gray-100">
																					{t.description}
																				</p>
																			)}
																		</div>
																	</div>
																</div>
															</div>
														);
													})}
												</div>
											)}
										</div>
									)}
								</div>
							</div>
						</div>

						{/* RIGHT COLUMN: Sidebar Detail Cards (4 Cols) */}
						<div class="lg:col-span-4 space-y-6">
							{/* Card: Contact Profile */}
							<div class="bg-white rounded-3xl border border-gray-200/90 p-5 sm:p-6 shadow-xs space-y-4">
								<h4 class="text-xs font-bold text-gray-600 uppercase flex items-center gap-2">
									<FontAwesomeIcon icon={faUser} class="text-[#032e92]" />
									<span>Contact Profile</span>
								</h4>

								<div class="space-y-3.5 text-xs">
									{/* Mobile */}
									<div class="p-3 bg-slate-50 rounded-2xl border border-gray-100">
										<span class="text-[10px] text-gray-600 font-bold uppercase block mb-1">
											Mobile Number
										</span>
										<div class="flex items-center justify-between">
											<span class="font-bold text-gray-900 text-sm font-mono">
												{leadData.value?.mobile_no || "—"}
											</span>
											{leadData.value?.mobile_no && (
												<button
													type="button"
													onClick={() =>
														handleCopyText(
															leadData.value.mobile_no,
															"mobile"
														)
													}
													class="text-gray-600 hover:text-[#032e92] transition-colors cursor-pointer text-xs p-1"
													title="Copy Mobile"
												>
													<FontAwesomeIcon
														icon={
															copiedField.value === "mobile"
																? faCheck
																: faCopy
														}
													/>
												</button>
											)}
										</div>
									</div>

									{/* Email */}
									<div class="p-3 bg-slate-50 rounded-2xl border border-gray-100">
										<span class="text-[10px] text-gray-600 font-bold uppercase block mb-1">
											Email Address
										</span>
										<div class="flex items-center justify-between">
											<span class="font-medium text-gray-900 truncate">
												{leadData.value?.email || "—"}
											</span>
											{leadData.value?.email && (
												<button
													type="button"
													onClick={() =>
														handleCopyText(
															leadData.value.email,
															"email"
														)
													}
													class="text-gray-600 hover:text-[#032e92] transition-colors cursor-pointer text-xs p-1 shrink-0"
													title="Copy Email"
												>
													<FontAwesomeIcon
														icon={
															copiedField.value === "email"
																? faCheck
																: faCopy
														}
													/>
												</button>
											)}
										</div>
									</div>

									{/* City / Location */}
									<div class="p-3 bg-slate-50 rounded-2xl border border-gray-100 flex items-center justify-between">
										<div>
											<span class="text-[10px] text-gray-600 font-bold uppercase block mb-0.5">
												City / Location
											</span>
											<span class="font-semibold text-gray-900">
												{leadData.value?.city || "Not Specified"}
											</span>
										</div>
										<FontAwesomeIcon
											icon={faLocationDot}
											class="text-gray-600 text-sm"
										/>
									</div>

									{/* Lead Source */}
									<div class="p-3 bg-slate-50 rounded-2xl border border-gray-100">
										<span class="text-[10px] text-gray-600 font-bold uppercase block mb-0.5">
											Lead Acquisition Source
										</span>
										<span class="font-semibold text-gray-900">
											{leadData.value?.source || "Direct Form / Portal"}
										</span>
									</div>
								</div>
							</div>

							{/* Card: Investment Goals & Profiler */}
							<div class="bg-white rounded-3xl border border-gray-200/90 p-5 sm:p-6 shadow-xs space-y-4">
								<h4 class="text-xs font-bold text-gray-600 uppercase flex items-center gap-2">
									<FontAwesomeIcon icon={faCoins} class="text-amber-500" />
									<span>Investment Goals & Profiler</span>
								</h4>

								<div class="space-y-3.5 text-xs">
									<div class="p-3 bg-slate-50 rounded-2xl border border-gray-100">
										<span class="text-[10px] text-gray-600 font-bold uppercase block mb-0.5">
											Investment Range
										</span>
										<span class="font-bold text-gray-900 text-sm">
											{leadData.value?.investment_amount_range ||
												"Not Defined"}
										</span>
									</div>

									<div class="p-3 bg-slate-50 rounded-2xl border border-gray-100">
										<span class="text-[10px] text-gray-600 font-bold uppercase block mb-0.5">
											Time Horizon
										</span>
										<span class="font-semibold text-gray-900">
											{leadData.value?.investment_horizon || "Not Defined"}
										</span>
									</div>

									<div class="p-3 bg-slate-50 rounded-2xl border border-gray-100">
										<div class="flex items-center justify-between mb-1.5">
											<span class="text-[10px] text-gray-600 font-bold uppercase">
												Risk Profiler Score
											</span>
											<span class="font-bold text-[#032e92]">
												{leadData.value?.risk_score
													? `${leadData.value.risk_score} / 50`
													: "—"}
											</span>
										</div>
										{leadData.value?.risk_score ? (
											<div class="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
												<div
													class="bg-[#032e92] h-full rounded-full transition-all"
													style={{
														width: `${Math.min(
															100,
															Math.max(
																0,
																Number(leadData.value.risk_score)
															)
														)}%`,
													}}
												/>
											</div>
										) : null}
										<span class="text-xs text-gray-600 font-medium block mt-1.5">
											Category:{" "}
											<strong class="text-gray-900">
												{leadData.value?.risk_profile ||
													"Pending Profiler"}
											</strong>
										</span>
									</div>
								</div>
							</div>

							{/* Card: Internal Notes */}
							{leadData.value?.notes && (
								<div class="bg-amber-50/50 rounded-3xl border border-amber-200/70 p-5 sm:p-6 shadow-xs space-y-2">
									<h4 class="text-xs font-bold text-amber-900 uppercase flex items-center gap-2">
										<FontAwesomeIcon
											icon={faFileLines}
											class="text-amber-700"
										/>
										<span>Internal Private Notes</span>
									</h4>
									<p class="text-xs text-amber-950 leading-relaxed font-normal whitespace-pre-wrap bg-white/70 p-3.5 rounded-2xl border border-amber-200/50">
										{leadData.value.notes}
									</p>
								</div>
							)}
						</div>
					</div>

					{/* Delete Confirmation Modal */}
					<AnimatePresence>
						{isDeleteModalOpen.value && (
							<div class="fixed inset-0 z-50 flex items-center justify-center p-4">
								<motion.div
									initial={{
										opacity: 0,
									}}
									animate={{
										opacity: 1,
									}}
									exit={{
										opacity: 0,
									}}
									onClick={() =>
										!isDeleting.value && setIsDeleteModalOpen(false)
									}
									class="absolute inset-0 bg-slate-900/60 backdrop-blur-xs"
								/>
								<motion.div
									initial={{
										scale: 0.95,
										opacity: 0,
										y: 10,
									}}
									animate={{
										scale: 1,
										opacity: 1,
										y: 0,
									}}
									exit={{
										scale: 0.95,
										opacity: 0,
										y: 10,
									}}
									class="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-gray-100 p-6 space-y-4"
								>
									<div class="flex items-center gap-3">
										<div class="w-10 h-10 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center text-sm shrink-0">
											<FontAwesomeIcon icon={faTrash} />
										</div>
										<div>
											<h3 class="text-base font-bold text-gray-900">
												Delete Lead
											</h3>
											<p class="text-xs text-gray-600">
												This action cannot be undone
											</p>
										</div>
									</div>

									<p class="text-xs text-gray-600 leading-relaxed">
										Are you sure you want to delete{" "}
										<strong class="text-gray-900 font-semibold">
											{leadData.value?.lead_name}
										</strong>{" "}
										({leadData.value?.name})? This will permanently delete the
										lead record and all touchpoint logs.
									</p>

									<div class="flex items-center justify-end gap-2.5 pt-2">
										<button
											type="button"
											disabled={isDeleting.value}
											onClick={() => setIsDeleteModalOpen(false)}
											class="px-4 py-2 rounded-xl text-xs font-semibold bg-gray-100 text-gray-900 hover:bg-gray-200 transition-colors cursor-pointer"
										>
											Cancel
										</button>
										<button
											type="button"
											disabled={isDeleting.value}
											onClick={handleDeleteConfirm}
											class="px-4 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
										>
											{isDeleting.value ? (
												<>
													<FontAwesomeIcon
														icon={faSpinner}
														class="animate-spin text-xs"
													/>
													<span>Deleting...</span>
												</>
											) : (
												<>
													<FontAwesomeIcon
														icon={faTrash}
														class="text-xs"
													/>
													<span>Delete Lead</span>
												</>
											)}
										</button>
									</div>
								</motion.div>
							</div>
						)}
					</AnimatePresence>
				</div>
			);
		};
	},
});
export default CrmLeadDetailView;
</script>
