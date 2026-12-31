<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faXmark,
	faShieldHalved,
	faAddressCard,
	faLayerGroup,
	faLink,
	faCopy,
	faCheck,
	faPaperPlane,
	faExternalLinkAlt,
	faSpinner,
	faEnvelope,
	faTriangleExclamation,
} from "@fortawesome/free-solid-svg-icons";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import { crmService } from "@site/services/crmService.js";
const CrmSendFormModal = defineComponent({
	name: "CrmSendFormModal",
	inheritAttrs: false,
	props: ["isOpen", "onClose", "record", "referenceDoctype", "onFormSent"],
	setup(props) {
		const isOpen = computed(() => props.isOpen);
		const onClose = computed(() => props.onClose);
		const record = computed(() => (props.record === undefined ? {} : props.record));
		const referenceDoctype = computed(() =>
			props.referenceDoctype === undefined ? "Lead" : props.referenceDoctype
		);
		const onFormSent = computed(() => props.onFormSent);
		const recipientName = computed(
			() =>
				record.value.lead_name ||
				record.value.client_name ||
				`${record.value.first_name || ""} ${record.value.last_name || ""}`.trim() ||
				"Customer"
		);
		const recipientEmail = computed(() => (record.value.email || "").trim().toLowerCase());
		const recipientPhone = computed(() => record.value.mobile_no || "");
		const selectedWorkflow = shallowRef("combined_onboarding");
		const setSelectedWorkflow = updater(selectedWorkflow);
		const expiresInDays = shallowRef(7);
		const setExpiresInDays = updater(expiresInDays);
		const sendEmailDirectly = shallowRef(Boolean(recipientEmail.value));
		const setSendEmailDirectly = updater(sendEmailDirectly);
		const customEmailMessage = shallowRef("");
		const setCustomEmailMessage = updater(customEmailMessage);
		const generating = shallowRef(false);
		const setGenerating = updater(generating);
		const sendingEmail = shallowRef(false);
		const setSendingEmail = updater(sendingEmail);
		const generatedResult = shallowRef(null);
		const setGeneratedResult = updater(generatedResult);
		const copied = shallowRef(false);
		const setCopied = updater(copied);
		const feedback = shallowRef({
			type: "",
			message: "",
		});
		const setFeedback = updater(feedback);
		return () => {
			if (!isOpen.value) return null;
			const workflows = [
				{
					id: "risk_profiler",
					title: "Risk Profiler Only",
					subtitle:
						"5-question assessment to determine investor risk profile and score.",
					icon: faShieldHalved,
					badge: "Questionnaire Only",
					badgeColor: "bg-amber-50 text-amber-700 border-amber-200",
				},
				{
					id: "client_onboarding",
					title: "Client Onboarding Only",
					subtitle: "Personal KYC, nominee with minor/guardian logic, and bank details.",
					icon: faAddressCard,
					badge: "Onboarding Only",
					badgeColor: "bg-blue-50 text-blue-700 border-blue-200",
				},
				{
					id: "combined_onboarding",
					title: "Combined Risk Profiler + Onboarding",
					subtitle:
						"Single integrated journey weaving risk questions directly into personal & financial steps.",
					icon: faLayerGroup,
					badge: "Recommended",
					badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
				},
			];
			const handleGenerateLink = async () => {
				setGenerating(true);
				setFeedback({
					type: "",
					message: "",
				});
				try {
					const res = await crmService.generateFormLink(
						referenceDoctype.value,
						record.value.name,
						selectedWorkflow.value,
						expiresInDays.value,
						sendEmailDirectly.value && Boolean(recipientEmail.value),
						customEmailMessage.value
					);
					setGeneratedResult(res);
					if (res.email_sent) {
						setFeedback({
							type: "success",
							message: `Form link generated and sent to ${
								res.email_recipient || recipientEmail.value
							}!`,
						});
					} else {
						setFeedback({
							type: "success",
							message: "Secure token and form link generated successfully!",
						});
					}
					if (onFormSent.value) {
						onFormSent.value(res);
					}
				} catch (err) {
					setFeedback({
						type: "error",
						message: err.message || "Failed to generate form link.",
					});
				} finally {
					setGenerating(false);
				}
			};
			const handleCopyLink = () => {
				if (!generatedResult.value?.form_url) return;
				navigator.clipboard.writeText(generatedResult.value.form_url);
				setCopied(true);
				setTimeout(() => setCopied(false), 2500);
			};
			const handleSendEmail = async () => {
				if (!generatedResult.value?.token) return;
				setSendingEmail(true);
				setFeedback({
					type: "",
					message: "",
				});
				try {
					await crmService.sendFormEmail(
						generatedResult.value.token,
						customEmailMessage.value
					);
					setFeedback({
						type: "success",
						message: `Form link successfully dispatched to ${recipientEmail.value}!`,
					});
				} catch (err) {
					setFeedback({
						type: "error",
						message: err.message || "Failed to dispatch email.",
					});
				} finally {
					setSendingEmail(false);
				}
			};
			const getWhatsAppShareUrl = () => {
				if (!generatedResult.value?.form_url) return "#";
				const text = encodeURIComponent(
					`Hello ${recipientName.value},\n\nPlease complete your ${
						selectedWorkflow.value === "risk_profiler"
							? "Risk Profiler"
							: selectedWorkflow.value === "client_onboarding"
							? "Client Onboarding"
							: "Client Onboarding & Risk Profiler"
					} form with KNAPS using this secure link:\n${
						generatedResult.value.form_url
					}\n\nRegards,\nTeam KNAPS`
				);
				const phone = recipientPhone.value.replace(/\D/g, "");
				return `https://api.whatsapp.com/send?phone=${
					phone.startsWith("91") ? phone : "91" + phone
				}&text=${text}`;
			};
			return (
				<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-xs animate-fadeIn">
					<div class="bg-white rounded-3xl border border-gray-200/80 shadow-2xl max-w-xl w-full max-h-[92vh] flex flex-col overflow-hidden">
						{/* Modal Header */}
						<div class="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
							<div class="flex items-center gap-2.5">
								<div class="w-8 h-8 rounded-xl bg-blue-50 text-[#032e92] flex items-center justify-center text-sm font-bold">
									<FontAwesomeIcon icon={faLink} />
								</div>
								<div>
									<h3 class="text-sm font-extrabold text-gray-900 leading-tight">
										Send Form Workflow
									</h3>
									<p class="text-xs text-gray-600">
										To:{" "}
										<strong class="text-gray-900">
											{recipientName.value}
										</strong>{" "}
										({referenceDoctype.value})
									</p>
								</div>
							</div>
							<button
								type="button"
								onClick={onClose.value}
								class="w-8 h-8 rounded-full text-gray-600 hover:text-gray-900 hover:bg-gray-100 flex items-center justify-center cursor-pointer transition-colors"
							>
								<FontAwesomeIcon icon={faXmark} />
							</button>
						</div>

						{/* Modal Body */}
						<div class="px-6 py-5 overflow-y-auto space-y-5">
							{/* Feedback banner */}
							{feedback.value.message && (
								<div
									class={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
										feedback.value.type === "success"
											? "bg-emerald-50 text-emerald-800 border border-emerald-200"
											: "bg-red-50 text-red-800 border border-red-200"
									}`}
								>
									<FontAwesomeIcon
										icon={
											feedback.value.type === "success" ? faCheck : faXmark
										}
									/>
									<span>{feedback.value.message}</span>
								</div>
							)}

							{/* Workflow Selection */}
							<div class="space-y-2.5">
								<label class="text-xs font-extrabold text-gray-900 uppercase tracking-wide block">
									1. Select Form Workflow
								</label>
								<div class="space-y-2">
									{workflows.map((wf) => {
										const isSelected = selectedWorkflow.value === wf.id;
										return (
											<button
												key={wf.id}
												type="button"
												onClick={() => {
													setSelectedWorkflow(wf.id);
													setGeneratedResult(null);
												}}
												class={`w-full p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3.5 ${
													isSelected
														? "border-[#032e92] bg-blue-50/70 ring-2 ring-blue-100/70 shadow-2xs"
														: "border-gray-200 hover:border-gray-300 hover:bg-slate-50/70"
												}`}
											>
												<div
													class={`w-5 h-5 rounded-full border mt-0.5 flex items-center justify-center shrink-0 ${
														isSelected
															? "border-[#032e92] bg-[#032e92]"
															: "border-gray-300 bg-white"
													}`}
												>
													{isSelected && (
														<div class="w-2 h-2 rounded-full bg-white" />
													)}
												</div>

												<div class="flex-1">
													<div class="flex items-center justify-between gap-2">
														<span class="text-xs font-extrabold text-gray-900 flex items-center gap-1.5">
															<FontAwesomeIcon
																icon={wf.icon}
																class="text-[#032e92] text-xs"
															/>
															<span>{wf.title}</span>
														</span>
														<span
															class={`text-[9px] font-extrabold px-2 py-0.5 rounded-full border ${wf.badgeColor}`}
														>
															{wf.badge}
														</span>
													</div>
													<p class="text-xs text-gray-600 mt-0.5 leading-snug">
														{wf.subtitle}
													</p>
												</div>
											</button>
										);
									})}
								</div>
							</div>

							{/* Expiration setting */}
							<div class="flex items-center justify-between bg-slate-50 p-3 rounded-xl border border-gray-100 text-xs">
								<span class="font-semibold text-gray-900">
									Link Validity Duration:
								</span>
								<select
									value={expiresInDays.value}
									onChange={(e) => setExpiresInDays(Number(e.target.value))}
									disabled={Boolean(generatedResult.value)}
									class="text-xs font-bold text-gray-900 bg-white px-2.5 py-1 rounded-lg border border-gray-300"
								>
									<option value={3}>3 Days</option>
									<option value={7}>7 Days (Standard)</option>
									<option value={14}>14 Days</option>
									<option value={30}>30 Days</option>
								</select>
							</div>

							{/* Email Delivery Options */}
							{!generatedResult.value && (
								<div class="space-y-3">
									{recipientEmail.value ? (
										<div class="bg-blue-50/60 border border-blue-200/80 rounded-2xl p-3.5 space-y-2.5">
											<label class="flex items-center gap-2.5 cursor-pointer text-xs font-bold text-gray-900">
												<input
													type="checkbox"
													checked={sendEmailDirectly.value}
													onChange={(e) =>
														setSendEmailDirectly(e.target.checked)
													}
													class="w-4 h-4 rounded text-[#032e92] focus:ring-blue-200"
												/>
												<span>
													Send form link directly to customer's email (
													<strong class="text-[#032e92]">
														{recipientEmail.value}
													</strong>
													)
												</span>
											</label>

											{sendEmailDirectly.value && (
												<input
													type="text"
													value={customEmailMessage.value}
													onInput={(e) =>
														setCustomEmailMessage(e.target.value)
													}
													placeholder="Add an optional personal message in the email..."
													class="w-full text-xs px-3 py-2 rounded-xl border border-gray-200 bg-white focus:outline-none focus:border-[#032e92]"
												/>
											)}
										</div>
									) : (
										<div class="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center gap-2">
											<FontAwesomeIcon icon={faTriangleExclamation} />
											<span>
												No email on record. Link will be generated for
												1-click copy and WhatsApp sharing.
											</span>
										</div>
									)}
								</div>
							)}

							{/* Generate & Send Button or Result Display */}
							{!generatedResult.value ? (
								<button
									type="button"
									onClick={handleGenerateLink}
									disabled={generating.value}
									class="w-full py-3.5 rounded-xl text-xs font-extrabold bg-[#032e92] hover:bg-[#021d63] text-white shadow-xs hover:shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
								>
									{generating.value ? (
										<>
											<FontAwesomeIcon
												icon={faSpinner}
												class="animate-spin"
											/>
											<span>
												{sendEmailDirectly.value && recipientEmail.value
													? "Generating Link & Dispatching Email..."
													: "Generating Customer Form Link..."}
											</span>
										</>
									) : (
										<>
											<FontAwesomeIcon
												icon={
													sendEmailDirectly.value && recipientEmail.value
														? faPaperPlane
														: faLink
												}
											/>
											<span>
												{sendEmailDirectly.value && recipientEmail.value
													? "Generate & Send Form Link to Customer"
													: "Generate Customer Form Link"}
											</span>
										</>
									)}
								</button>
							) : (
								<div class="space-y-4 pt-2 border-t border-gray-100">
									{/* Form URL Box */}
									<div>
										<label class="text-[10px] font-extrabold uppercase text-gray-600 block mb-1">
											Secure Customer Link (Expiring Token)
										</label>
										<div class="flex items-center gap-2">
											<input
												type="text"
												readOnly
												value={generatedResult.value.form_url}
												class="flex-1 text-xs font-mono px-3 py-2.5 rounded-xl border border-gray-300 bg-gray-50 text-gray-900 select-all"
											/>
											<button
												type="button"
												onClick={handleCopyLink}
												class={`px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs ${
													copied.value
														? "bg-emerald-600 text-white"
														: "bg-[#032e92] text-white hover:bg-[#021d63]"
												}`}
											>
												<FontAwesomeIcon
													icon={copied.value ? faCheck : faCopy}
												/>
												<span>{copied.value ? "Copied!" : "Copy"}</span>
											</button>
										</div>
									</div>

									{/* Share Channels */}
									<div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
										<a
											href={getWhatsAppShareUrl()}
											target="_blank"
											rel="noreferrer"
											class="p-2.5 rounded-xl text-xs font-bold bg-[#25D366]/10 text-[#128C7E] hover:bg-[#25D366]/20 transition-colors flex items-center justify-center gap-2 border border-[#25D366]/30 cursor-pointer"
										>
											<FontAwesomeIcon icon={faWhatsapp} class="text-sm" />
											<span>Share via WhatsApp</span>
										</a>

										<a
											href={generatedResult.value.form_url}
											target="_blank"
											rel="noreferrer"
											class="p-2.5 rounded-xl text-xs font-bold bg-gray-100 text-gray-900 hover:bg-gray-200 transition-colors flex items-center justify-center gap-2 border border-gray-200 cursor-pointer"
										>
											<FontAwesomeIcon icon={faExternalLinkAlt} />
											<span>Open Form Preview</span>
										</a>
									</div>

									{/* Resend Email Section if needed */}
									{recipientEmail.value && (
										<div class="bg-slate-50 p-3.5 rounded-2xl border border-gray-200 space-y-2">
											<div class="flex items-center justify-between text-xs">
												<span class="font-bold text-gray-900 flex items-center gap-1.5">
													<FontAwesomeIcon
														icon={faEnvelope}
														class="text-[#032e92]"
													/>
													<span>Email: {recipientEmail.value}</span>
												</span>
												{generatedResult.value.email_sent && (
													<span class="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 flex items-center gap-1">
														<FontAwesomeIcon icon={faCheck} /> Sent
													</span>
												)}
											</div>

											<input
												type="text"
												value={customEmailMessage.value}
												onInput={(e) =>
													setCustomEmailMessage(e.target.value)
												}
												placeholder="Optional message to include in email..."
												class="w-full text-xs px-3 py-2 rounded-lg border border-gray-300 bg-white"
											/>

											<button
												type="button"
												onClick={handleSendEmail}
												disabled={sendingEmail.value}
												class="w-full py-2 rounded-lg text-xs font-bold bg-white hover:bg-blue-50 text-[#032e92] border border-[#032e92]/30 flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
											>
												{sendingEmail.value ? (
													<>
														<FontAwesomeIcon
															icon={faSpinner}
															class="animate-spin"
														/>
														<span>Sending Email...</span>
													</>
												) : (
													<>
														<FontAwesomeIcon icon={faPaperPlane} />
														<span>
															{generatedResult.value.email_sent
																? "Resend Link via Email"
																: "Send Link via Email"}
														</span>
													</>
												)}
											</button>
										</div>
									)}
								</div>
							)}
						</div>

						{/* Modal Footer */}
						<div class="px-6 py-3.5 bg-gray-50 border-t border-gray-100 flex items-center justify-end">
							<button
								type="button"
								onClick={onClose.value}
								class="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors cursor-pointer"
							>
								Close
							</button>
						</div>
					</div>
				</div>
			);
		};
	},
});
export default CrmSendFormModal;
</script>
