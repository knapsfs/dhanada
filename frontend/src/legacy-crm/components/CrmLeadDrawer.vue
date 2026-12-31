<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import CrmSelect from "@site/legacy-crm/components/CrmSelect.vue";
import { motion, AnimatePresence } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faXmark,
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
} from "@fortawesome/free-solid-svg-icons";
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
const CrmLeadDrawer = defineComponent({
	name: "CrmLeadDrawer",
	inheritAttrs: false,
	props: ["leadName", "isOpen", "onClose", "onLeadUpdated", "onLogInteraction", "onNewTask"],
	setup(props) {
		const leadName = computed(() => props.leadName);
		const isOpen = computed(() => props.isOpen);
		const onClose = computed(() => props.onClose);
		const onLeadUpdated = computed(() => props.onLeadUpdated);
		const onLogInteraction = computed(() => props.onLogInteraction);
		const onNewTask = computed(() => props.onNewTask);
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
		const activeTab = shallowRef("overview");
		const setActiveTab = updater(activeTab);
		const loading = shallowRef(false);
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
		onDependencies(
			() => {
				if (!isOpen.value || !leadName.value) return;
				loadDetails();
			},
			() => [isOpen.value, leadName.value]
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
			const associatedClient =
				leadData.value?.client || leadData.value?.converted_client || null;

			const handleStatusChange = async (newStatus) => {
				if (!leadData.value || leadData.value.status === newStatus) return;
				setActionLoading("status");
				try {
					const updated = await crmService.updateLeadStatus(
						leadData.value.name,
						newStatus
					);
					setLeadData(updated);
					onLeadUpdated.value && onLeadUpdated.value(updated);
					setFeedback({
						type: "success",
						message: `Lead status updated to ${newStatus}`,
					});
					await loadDetails(true);
				} catch (err) {
					setFeedback({
						type: "error",
						message: err.message,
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
						message: err.message,
					});
				} finally {
					setActionLoading("");
				}
			};
			const handleConvertClient = async () => {
				if (
					!window.confirm(
						`Convert ${leadData.value.lead_name} into a formal KNAPS Client?`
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
					onLeadUpdated.value &&
						onLeadUpdated.value({
							...leadData.value,
							status: "Converted",
						});
				} catch (err) {
					setFeedback({
						type: "error",
						message: err.message,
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
					onLeadUpdated.value && onLeadUpdated.value(updatedLead);
					await loadDetails(true);
				} catch (err) {
					setFeedback({
						type: "error",
						message: err.message || "Failed to save remark",
					});
				} finally {
					setSavingRemark(false);
				}
			};
			if (!isOpen.value) return null;
			const cleanPhone = leadData.value?.mobile_no
				? leadData.value.mobile_no.replace(/\D/g, "")
				: "";
			const waPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
			return (
				<AnimatePresence>
					<div class="fixed inset-0 z-50 overflow-hidden">
						{/* Backdrop */}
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
							onClick={onClose.value}
							class="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
						/>

						{/* Slide-over panel */}
						<div class="fixed inset-y-0 right-0 max-w-full flex pl-10">
							<motion.div
								initial={{
									x: "100%",
								}}
								animate={{
									x: 0,
								}}
								exit={{
									x: "100%",
								}}
								transition={{
									type: "spring",
									damping: 28,
									stiffness: 260,
								}}
								class="w-screen max-w-xl sm:max-w-2xl bg-white shadow-2xl flex flex-col border-l border-gray-200"
							>
								{/* Drawer Header */}
								<div class="p-5 sm:p-6 bg-[#f8fafc] border-b border-gray-200">
									<div class="flex items-start justify-between gap-4">
										<div class="min-w-0 flex-1">
											<div class="flex items-center gap-2.5 mb-1.5 flex-wrap">
												<span class="font-mono text-xs font-semibold text-gray-600 bg-white px-2 py-0.5 rounded border border-gray-200">
													{leadData.value?.name || leadName.value}
												</span>
												<span
													class={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
														STATUS_COLORS[leadData.value?.status] ||
														"bg-gray-100 text-gray-900"
													}`}
												>
													{leadData.value?.status || "Loading..."}
												</span>
												{leadData.value?.source && (
													<span class="text-xs font-medium text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full">
														via {leadData.value.source}
													</span>
												)}
											</div>
											<h2 class="text-xl sm:text-2xl font-bold text-gray-900 truncate">
												{leadData.value?.lead_name || "Lead Details"}
											</h2>
											<p class="text-xs text-gray-600 mt-0.5 font-medium">
												{leadData.value?.product_interest ||
													"General Financial Services"}
											</p>
										</div>

										<button
											onClick={onClose.value}
											class="w-9 h-9 rounded-full flex items-center justify-center text-gray-600 hover:text-gray-900 hover:bg-gray-200/60 transition-colors cursor-pointer shrink-0"
										>
											<FontAwesomeIcon icon={faXmark} class="text-base" />
										</button>
									</div>

									{/* Status Change & Quick Contact Bar */}
									<div class="mt-4 pt-4 border-t border-gray-200/80 flex items-center justify-between gap-2 flex-wrap">
										<div class="flex items-center gap-2">
											<span class="text-xs font-semibold text-gray-600">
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

										{/* Direct Connect Buttons */}
										<div class="flex items-center gap-1.5">
											{cleanPhone && (
												<a
													href={`tel:${cleanPhone}`}
													class="p-2 rounded-xl bg-white border border-gray-200 text-gray-900 hover:text-[#032e92] hover:border-[#032e92] transition-colors text-xs flex items-center gap-1.5 shadow-2xs"
													title="Call Lead"
												>
													<FontAwesomeIcon icon={faPhone} />
													<span class="hidden sm:inline font-semibold">
														Call
													</span>
												</a>
											)}
										</div>
									</div>
								</div>

								{/* Notifications / Feedback */}
								{feedback.value.message && (
									<div
										class={`mx-6 mt-4 p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
											feedback.value.type === "success"
												? "bg-emerald-50 text-emerald-800 border border-emerald-200"
												: feedback.value.type === "info"
												? "bg-blue-50 text-blue-800 border border-blue-200"
												: feedback.value.type === "warning"
												? "bg-amber-50 text-amber-800 border border-amber-200"
												: "bg-red-50 text-red-800 border border-red-200"
										}`}
									>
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
								)}

								{/* Navigation Tabs */}
								<div class="flex items-center px-6 border-b border-gray-200 bg-white">
									<button
										onClick={() => setActiveTab("overview")}
										class={`py-3 px-4 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
											activeTab.value === "overview"
												? "border-[#032e92] text-[#032e92]"
												: "border-transparent text-gray-600 hover:text-gray-900"
										}`}
									>
										Overview
									</button>
									<button
										onClick={() => setActiveTab("timeline")}
										class={`py-3 px-4 text-xs font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
											activeTab.value === "timeline"
												? "border-[#032e92] text-[#032e92]"
												: "border-transparent text-gray-600 hover:text-gray-900"
										}`}
									>
										<span>Interactions</span>
										<span class="w-5 h-5 rounded-full bg-blue-50 text-[#032e92] text-[10px] flex items-center justify-center font-bold">
											{interactions.value.length}
										</span>
									</button>
									<button
										onClick={() => setActiveTab("tasks")}
										class={`py-3 px-4 text-xs font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
											activeTab.value === "tasks"
												? "border-[#032e92] text-[#032e92]"
												: "border-transparent text-gray-600 hover:text-gray-900"
										}`}
									>
										<span>Tasks</span>
										<span class="w-5 h-5 rounded-full bg-gray-100 text-gray-900 text-[10px] flex items-center justify-center font-bold">
											{tasks.value.length}
										</span>
									</button>
								</div>

								{/* Content Area */}
								<div class="flex-1 overflow-y-auto p-6 space-y-6">
									{loading.value ? (
										<div class="py-20 text-center">
											<FontAwesomeIcon
												icon={faSpinner}
												class="animate-spin text-2xl text-[#032e92] mb-3"
											/>
											<p class="text-xs text-gray-600 font-medium">
												Loading lead information...
											</p>
										</div>
									) : activeTab.value === "overview" ? (
										<div class="space-y-6">
											{/* Latest Contact Remark & Tracking Section */}
											<div class="bg-white rounded-2xl p-4 sm:p-5 border border-blue-200/90 shadow-xs space-y-4">
												<div class="flex items-center justify-between gap-3 flex-wrap">
													<div class="flex items-center gap-2">
														<span class="w-2.5 h-2.5 rounded-full bg-[#032e92]" />
														<h4 class="text-xs font-bold text-gray-900 uppercase">
															Latest Contact Remark
														</h4>
													</div>
													{/* Overdue Warning Badge */}
													{(() => {
														const contactInfo = getContactStatus(
															leadData.value?.last_contacted_on,
															leadData.value?.days_since_contact,
															leadData.value?.is_contact_overdue
														);
														if (contactInfo.isOverdue) {
															return (
																<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-amber-50 text-amber-800 border border-amber-300 shadow-2xs">
																	<FontAwesomeIcon
																		icon={
																			faTriangleExclamation
																		}
																		class="text-amber-600 text-xs"
																	/>
																	<span>
																		{contactInfo.label}
																	</span>
																</span>
															);
														}
														if (
															contactInfo.status ===
															"never_contacted"
														) {
															return (
																<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-600">
																	<span>
																		{contactInfo.label}
																	</span>
																</span>
															);
														}
														return (
															<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
																<span>{contactInfo.label}</span>
															</span>
														);
													})()}
												</div>

												{/* Current Remark Display */}
												<div class="bg-slate-50/80 rounded-xl p-3.5 border border-gray-200/80 text-xs">
													{leadData.value?.latest_remark ? (
														<div>
															<p class="text-gray-900 font-medium leading-relaxed whitespace-pre-wrap">
																"{leadData.value.latest_remark}"
															</p>
															<div class="mt-3 pt-2.5 border-t border-gray-200 flex items-center justify-between gap-3 text-xs text-gray-600 flex-wrap">
																<span class="flex items-center gap-1.5">
																	<FontAwesomeIcon
																		icon={faUser}
																		class="text-gray-600 text-[10px]"
																	/>
																	<span>
																		Contacted by:{" "}
																		<strong class="text-gray-900">
																			{leadData.value
																				.last_contacted_by ||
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
																			leadData.value
																				.last_contacted_on
																		)}
																	</span>
																</span>
															</div>
														</div>
													) : (
														<p class="text-gray-600 italic">
															No contact remark recorded yet. Enter a
															remark below to record contact.
														</p>
													)}
												</div>

												{/* New Remark Input Form */}
												<form
													onSubmit={handleSaveRemark}
													class="space-y-2.5"
												>
													<label class="block text-xs font-bold text-gray-600 uppercase">
														Record New Contact Remark
													</label>
													<textarea
														rows={2}
														value={remarkText.value}
														onInput={(e) =>
															setRemarkText(e.target.value)
														}
														placeholder="Enter the latest conversation notes, client discussion, or follow-up outcome..."
														class="w-full text-xs p-3 rounded-xl border border-gray-200 focus:outline-hidden focus:border-[#032e92] focus:ring-1 focus:ring-[#032e92] transition-colors resize-none"
													/>
													<div class="flex justify-end">
														<button
															type="submit"
															disabled={
																savingRemark.value ||
																!remarkText.value.trim()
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

											{/* Key Contacts */}
											<div class="bg-gray-50 rounded-2xl p-4 sm:p-5 border border-gray-200/80 space-y-3">
												<h4 class="text-xs font-bold text-gray-600 uppercase">
													Contact Profile
												</h4>
												<div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
													<div>
														<span class="text-gray-600 block mb-0.5">
															Mobile Number
														</span>
														<span class="font-semibold text-gray-900">
															{leadData.value?.mobile_no || "—"}
														</span>
													</div>
													<div>
														<span class="text-gray-600 block mb-0.5">
															Email Address
														</span>
														<span class="font-semibold text-gray-900">
															{leadData.value?.email || "—"}
														</span>
													</div>
													<div>
														<span class="text-gray-600 block mb-0.5">
															City / Location
														</span>
														<span class="font-semibold text-gray-900">
															{leadData.value?.city ||
																"Not Specified"}
														</span>
													</div>
													<div>
														<span class="text-gray-600 block mb-0.5">
															Created On
														</span>
														<span class="font-semibold text-gray-900">
															{leadData.value?.creation
																? new Date(
																		leadData.value.creation
																  ).toLocaleDateString("en-IN", {
																		day: "numeric",
																		month: "short",
																		year: "numeric",
																  })
																: "—"}
														</span>
													</div>
												</div>
											</div>

											{/* Wealth & Portfolio Objectives */}
											<div class="bg-gray-50 rounded-2xl p-4 sm:p-5 border border-gray-200/80 space-y-3">
												<h4 class="text-xs font-bold text-gray-600 uppercase">
													Investment Goals & Profiler
												</h4>
												<div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
													<div>
														<span class="text-gray-600 block mb-0.5">
															Investment Range
														</span>
														<span class="font-semibold text-gray-900">
															{leadData.value
																?.investment_amount_range ||
																"Not Defined"}
														</span>
													</div>
													<div>
														<span class="text-gray-600 block mb-0.5">
															Time Horizon
														</span>
														<span class="font-semibold text-gray-900">
															{leadData.value?.investment_horizon ||
																"Not Defined"}
														</span>
													</div>
													<div>
														<span class="text-gray-600 block mb-0.5">
															Risk Profile
														</span>
														<span class="font-semibold text-gray-900">
															{leadData.value?.risk_profile ||
																"Pending Profiler"}
														</span>
													</div>
													<div>
														<span class="text-gray-600 block mb-0.5">
															Risk Score
														</span>
														<span class="font-semibold text-gray-900">
															{leadData.value?.risk_score
																? `${leadData.value.risk_score} / 100`
																: "—"}
														</span>
													</div>
												</div>
											</div>

											{/* Submission Status Badges */}
											<div class="bg-gray-50 rounded-2xl p-4 sm:p-5 border border-gray-200/80 space-y-3">
												<h4 class="text-xs font-bold text-gray-600 uppercase">
													Lifecycle Tracking
												</h4>
												<div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
													<div class="bg-white p-3 rounded-xl border border-gray-200">
														<span class="text-gray-600 block text-[10px] uppercase font-semibold">
															Welcome Email
														</span>
														<span class="font-bold text-gray-900 text-xs mt-0.5 block">
															{leadData.value
																?.welcome_email_status ||
																"Not Sent"}
														</span>
													</div>
													<div class="bg-white p-3 rounded-xl border border-gray-200">
														<span class="text-gray-600 block text-[10px] uppercase font-semibold">
															Risk Profiler
														</span>
														<span class="font-bold text-gray-900 text-xs mt-0.5 block">
															{leadData.value
																?.risk_profiler_status ||
																"Not Initiated"}
														</span>
													</div>
													<div class="bg-white p-3 rounded-xl border border-gray-200">
														<span class="text-gray-600 block text-[10px] uppercase font-semibold">
															KYC / Onboarding
														</span>
														<span class="font-bold text-gray-900 text-xs mt-0.5 block">
															{leadData.value?.onboarding_status ||
																"Not Initiated"}
														</span>
													</div>
												</div>
											</div>

											{/* Lead Notes */}
											{leadData.value?.notes && (
												<div class="bg-amber-50/50 rounded-2xl p-4 border border-amber-200/60">
													<h4 class="text-xs font-bold text-amber-900 uppercase mb-1.5">
														Internal Notes
													</h4>
													<p class="text-xs text-amber-900 leading-relaxed font-normal whitespace-pre-wrap">
														{leadData.value.notes}
													</p>
												</div>
											)}
										</div>
									) : activeTab.value === "timeline" ? (
										<div class="space-y-4">
											<div class="flex items-center justify-between pb-2 border-b border-gray-100">
												<span class="text-xs font-bold text-gray-900">
													Touchpoint Log
												</span>
												<button
													type="button"
													onClick={() =>
														onLogInteraction.value &&
														onLogInteraction.value(leadData.value)
													}
													class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-50 text-[#032e92] hover:bg-blue-100 transition-colors cursor-pointer flex items-center gap-1.5"
												>
													<FontAwesomeIcon icon={faCommentDots} />
													<span>Log New Touchpoint</span>
												</button>
											</div>

											{interactions.value.length === 0 ? (
												<div class="py-12 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-200">
													<FontAwesomeIcon
														icon={faCommentDots}
														class="text-2xl text-gray-300 mb-2"
													/>
													<p class="text-xs font-semibold text-gray-600">
														No interactions recorded yet
													</p>
													<p class="text-xs text-gray-600 mt-0.5">
														Click above to log your first call or
														discussion
													</p>
												</div>
											) : (
												<div class="relative border-l-2 border-blue-100 ml-3.5 space-y-5 py-2">
													{interactions.value.map((int) => (
														<div key={int.name} class="relative pl-6">
															<div class="absolute -left-[7px] top-1.5 w-3 h-3 rounded-full bg-[#032e92] border-2 border-white shadow-xs" />
															<div class="bg-white p-3.5 rounded-xl border border-gray-200 shadow-2xs">
																<div class="flex items-center justify-between gap-2 mb-1">
																	<span class="text-xs font-bold text-gray-900">
																		{int.summary}
																	</span>
																	<span class="text-[10px] font-semibold text-gray-600">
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
																<div class="flex items-center gap-2 mb-2 text-[10px]">
																	<span class="px-2 py-0.5 rounded bg-blue-50 text-[#032e92] font-semibold">
																		{int.interaction_type}
																	</span>
																	<span class="text-gray-600 font-medium">
																		Logged by {int.logged_by}
																	</span>
																</div>
																{int.details && (
																	<p class="text-xs text-gray-600 leading-relaxed mb-2">
																		{int.details}
																	</p>
																)}
																{int.outcome && (
																	<div class="text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg font-medium inline-block">
																		Outcome: {int.outcome}
																	</div>
																)}
															</div>
														</div>
													))}
												</div>
											)}
										</div>
									) : (
										<div class="space-y-4">
											<div class="flex items-center justify-between pb-2 border-b border-gray-100">
												<span class="text-xs font-bold text-gray-900">
													Associated Tasks
												</span>
												<button
													type="button"
													onClick={() =>
														onNewTask.value &&
														onNewTask.value(leadData.value)
													}
													class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-50 text-[#032e92] hover:bg-blue-100 transition-colors cursor-pointer flex items-center gap-1.5"
												>
													<FontAwesomeIcon icon={faListCheck} />
													<span>Add Follow-up Task</span>
												</button>
											</div>

											{tasks.value.length === 0 ? (
												<div class="py-12 text-center bg-gray-50 rounded-2xl border border-dashed border-gray-200">
													<FontAwesomeIcon
														icon={faListCheck}
														class="text-2xl text-gray-300 mb-2"
													/>
													<p class="text-xs font-semibold text-gray-600">
														No open tasks for this lead
													</p>
													<p class="text-xs text-gray-600 mt-0.5">
														Add reminders for callbacks, document
														collection, or meetings
													</p>
												</div>
											) : (
												<div class="space-y-2.5">
													{tasks.value.map((t) => (
														<div
															key={t.name}
															class="p-3.5 bg-white rounded-xl border border-gray-200 shadow-2xs flex items-start justify-between gap-3"
														>
															<div>
																<h5 class="text-xs font-bold text-gray-900">
																	{t.title}
																</h5>
																<div class="flex items-center gap-2 mt-1 text-xs text-gray-600">
																	<span class="font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded text-[10px]">
																		{t.priority}
																	</span>
																	<span>Due: {t.due_date}</span>
																	<span>Status: {t.status}</span>
																</div>
																{t.description && (
																	<p class="text-xs text-gray-600 mt-1.5">
																		{t.description}
																	</p>
																)}
															</div>
														</div>
													))}
												</div>
											)}
										</div>
									)}
								</div>
							</motion.div>
						</div>
					</div>
				</AnimatePresence>
			);
		};
	},
});
export default CrmLeadDrawer;
</script>
