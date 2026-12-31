<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faPaperPlane,
	faComments,
	faClock,
	faCheck,
	faCheckDouble,
	faSpinner,
	faTriangleExclamation,
	faCircleExclamation,
	faCheckCircle,
	faArrowsRotate,
	faXmark,
	faPhone,
	faShieldHalved,
	faFileLines,
} from "@fortawesome/free-solid-svg-icons";
import { crmService } from "@site/services/crmService.js";
const MessageBubble = defineComponent({
	name: "MessageBubble",
	inheritAttrs: false,
	props: ["msg"],
	setup(props) {
		const msg = computed(() => props.msg);
		return () => {
			const isOutbound = (msg.value.direction || "").toLowerCase() === "outbound";
			const isTemplate = (msg.value.message_type || "").toLowerCase() === "template";
			const status = msg.value.status || "Sent";
			const renderStatusIcon = () => {
				switch (status) {
					case "Read":
						return (
							<span
								class="text-cyan-300 inline-flex items-center gap-0.5"
								title="Read by recipient"
							>
								<FontAwesomeIcon icon={faCheckDouble} class="text-[10px]" />
							</span>
						);
					case "Delivered":
						return (
							<span
								class="text-gray-300 inline-flex items-center gap-0.5"
								title="Delivered to recipient"
							>
								<FontAwesomeIcon icon={faCheckDouble} class="text-[10px]" />
							</span>
						);
					case "Sent":
						return (
							<span
								class="text-gray-300 inline-flex items-center gap-0.5"
								title="Sent by server"
							>
								<FontAwesomeIcon icon={faCheck} class="text-[10px]" />
							</span>
						);
					case "Queued":
						return (
							<span
								class="text-amber-300 inline-flex items-center gap-1"
								title="Queued in KNAPS CRM"
							>
								<FontAwesomeIcon icon={faClock} class="text-[9px]" />
								<span class="text-[9px] uppercase font-bold">Queued</span>
							</span>
						);
					case "Failed":
						return (
							<span
								class="text-red-300 inline-flex items-center gap-1"
								title={msg.value.error_message || "Message delivery failed"}
							>
								<FontAwesomeIcon
									icon={faTriangleExclamation}
									class="text-[10px]"
								/>
								<span class="text-[9px] uppercase font-bold">Failed</span>
							</span>
						);
					default:
						return null;
				}
			};
			return (
				<div class={`flex w-full ${isOutbound ? "justify-end" : "justify-start"} mb-3`}>
					<div
						class={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 shadow-2xs transition-all relative ${
							isOutbound
								? "bg-[#032e92] text-white rounded-br-xs"
								: "bg-white text-gray-900 border border-gray-200/90 rounded-bl-xs"
						}`}
					>
						{/* Template Header Badge */}
						{isTemplate && (
							<div
								class={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase mb-1.5 ${
									isOutbound
										? "bg-blue-900/60 text-blue-200 border border-blue-400/30"
										: "bg-purple-50 text-purple-700 border border-purple-200"
								}`}
							>
								<FontAwesomeIcon icon={faFileLines} class="text-[9px]" />
								<span>Template · {msg.value.template_name || "Official"}</span>
							</div>
						)}

						{/* Origin Label Badge (e.g., MPS Lead, SIF Lead, Client Direct) */}
						{msg.value.origin_label && (
							<div
								class={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold mb-1.5 ${
									isTemplate ? "ml-1.5" : ""
								} ${
									isOutbound
										? "bg-blue-950/60 text-blue-200 border border-blue-400/30"
										: "bg-indigo-50 text-indigo-700 border border-indigo-200"
								}`}
							>
								<span>{msg.value.origin_label}</span>
							</div>
						)}

						{/* Message Body */}
						<p class="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap break-words">
							{msg.value.content || ""}
						</p>

						{/* Bottom Metadata: Timestamp & Status */}
						<div
							class={`flex items-center justify-end gap-1.5 mt-1 text-[10px] ${
								isOutbound ? "text-blue-200/90" : "text-gray-600"
							}`}
						>
							<span>{msg.value.sent_at_formatted || msg.value.creation || ""}</span>
							{isOutbound && renderStatusIcon()}
						</div>

						{/* Failed reason hint if present */}
						{status === "Failed" && msg.value.error_message && (
							<div class="mt-1.5 pt-1.5 border-t border-red-400/30 text-[10px] text-red-200">
								{msg.value.error_message}
							</div>
						)}
					</div>
				</div>
			);
		};
	},
});
const CrmWhatsAppConversations = defineComponent({
	name: "CrmWhatsAppConversations",
	inheritAttrs: false,
	props: [
		"doctype",
		"docName",
		"recipientPhone",
		"contactName",
		"initialMessages",
		"initialTotal",
		"initialHasMore",
		"onCountChange",
		"autoFocusComposer",
	],
	setup(props) {
		const doctype = computed(() => props.doctype);
		const docName = computed(() => props.docName);
		const recipientPhone = computed(() =>
			props.recipientPhone === undefined ? "" : props.recipientPhone
		);
		const contactName = computed(() =>
			props.contactName === undefined ? "" : props.contactName
		);
		const initialMessages = computed(() =>
			props.initialMessages === undefined ? null : props.initialMessages
		);
		const initialTotal = computed(() =>
			props.initialTotal === undefined ? 0 : props.initialTotal
		);
		const initialHasMore = computed(() =>
			props.initialHasMore === undefined ? false : props.initialHasMore
		);
		const onCountChange = computed(() =>
			props.onCountChange === undefined ? null : props.onCountChange
		);
		const autoFocusComposer = computed(() =>
			props.autoFocusComposer === undefined ? false : props.autoFocusComposer
		);
		const messages = shallowRef(initialMessages.value || []);
		const setMessages = updater(messages);
		const totalCount = shallowRef(initialTotal.value);
		const setTotalCount = updater(totalCount);
		const hasMore = shallowRef(initialHasMore.value);
		const setHasMore = updater(hasMore);
		const page = shallowRef(1);
		const setPage = updater(page);
		const loading = shallowRef(initialMessages.value === null);
		const setLoading = updater(loading);
		const loadingMore = shallowRef(false);
		const setLoadingMore = updater(loadingMore);
		const error = shallowRef("");
		const setError = updater(error);
		const sourceFilter = shallowRef("all");
		const setSourceFilter = updater(sourceFilter);
		const isSessionActive = shallowRef(false);
		const setIsSessionActive = updater(isSessionActive);
		const sessionExpiresAt = shallowRef(null);
		const setSessionExpiresAt = updater(sessionExpiresAt);
		const templates = shallowRef([]);
		const setTemplates = updater(templates);
		const providerConfigured = shallowRef(true);
		const setProviderConfigured = updater(providerConfigured);
		const phoneToUse = shallowRef(recipientPhone.value);
		const setPhoneToUse = updater(phoneToUse);
		const messageText = shallowRef("");
		const setMessageText = updater(messageText);
		const selectedTemplate = shallowRef("");
		const setSelectedTemplate = updater(selectedTemplate);
		const templateParamValues = shallowRef({});
		const setTemplateParamValues = updater(templateParamValues);
		const isTemplateModalOpen = shallowRef(false);
		const setIsTemplateModalOpen = updater(isTemplateModalOpen);
		const sending = shallowRef(false);
		const setSending = updater(sending);
		const feedback = shallowRef({
			type: "",
			message: "",
		});
		const setFeedback = updater(feedback);
		const messagesEndRef = shallowRef(null);
		const composerInputRef = shallowRef(null);
		const pageLength = 50;
		const scrollToBottom = (behavior = "smooth") => {
			if (messagesEndRef.value) {
				messagesEndRef.value.scrollIntoView({
					behavior,
					block: "end",
				});
			}
		};
		const fetchConversations = async (targetPage = 1, append = false) => {
			if (append) {
				setLoadingMore(true);
			} else {
				setLoading(true);
			}
			setError("");
			try {
				const res = await crmService.getWhatsAppConversations(
					doctype.value,
					docName.value,
					targetPage,
					pageLength
				);
				const incoming = Array.isArray(res.messages) ? res.messages : [];
				const total =
					typeof res.total_count === "number" ? res.total_count : incoming.length;
				const more = Boolean(res.has_more);
				if (append) {
					// Prepend older messages
					setMessages((prev) => [...incoming, ...prev]);
				} else {
					setMessages(incoming);
					setTimeout(() => scrollToBottom("auto"), 100);
				}
				setTotalCount(total);
				setHasMore(more);
				setPage(targetPage);
				setIsSessionActive(Boolean(res.is_session_active));
				setSessionExpiresAt(res.session_expires_at);
				if (Array.isArray(res.templates) && res.templates.length > 0) {
					setTemplates(res.templates);
				}
				if (typeof res.provider_configured === "boolean") {
					setProviderConfigured(res.provider_configured);
				}
				if (res.recipient_phone) {
					setPhoneToUse(res.recipient_phone);
				}
				if (onCountChange.value) {
					onCountChange.value(total);
				}
			} catch (err) {
				setError(err.message || "Failed to load WhatsApp conversations.");
			} finally {
				setLoading(false);
				setLoadingMore(false);
			}
		};
		onDependencies(
			() => {
				if (!docName.value) return;
				fetchConversations(1, false);
			},
			() => [docName.value, doctype.value, fetchConversations]
		);
		onDependencies(
			() => {
				if (autoFocusComposer.value) {
					setTimeout(() => {
						if (composerInputRef.value) {
							composerInputRef.value.focus();
						}
					}, 200);
				}
			},
			() => [autoFocusComposer.value]
		);
		return () => {
			const handleSendMessage = async (e) => {
				if (e) e.preventDefault();
				if (!messageText.value.trim()) return;
				if (!phoneToUse.value) {
					setFeedback({
						type: "error",
						message: `This ${doctype.value} does not have a registered mobile number.`,
					});
					return;
				}
				setSending(true);
				setFeedback({
					type: "",
					message: "",
				});
				try {
					const res = await crmService.sendWhatsAppMessage({
						doctype: doctype.value,
						name: docName.value,
						message: messageText.value.trim(),
					});
					setMessageText("");
					const warning = res.warning;
					if (warning) {
						setFeedback({
							type: "warning",
							message: warning,
						});
					} else {
						setFeedback({
							type: "success",
							message: "WhatsApp message dispatched successfully!",
						});
					}
					await fetchConversations(1, false);
					setTimeout(() => scrollToBottom("smooth"), 150);
				} catch (err) {
					setFeedback({
						type: "error",
						message: err.message || "Failed to send WhatsApp message.",
					});
				} finally {
					setSending(false);
				}
			};
			const handleSendTemplate = async (templateObj) => {
				if (!phoneToUse.value) {
					setFeedback({
						type: "error",
						message: `This ${doctype.value} does not have a registered mobile number.`,
					});
					return;
				}
				setSending(true);
				setFeedback({
					type: "",
					message: "",
				});
				try {
					const paramsList = (templateObj.params || []).map(
						(paramName) => templateParamValues.value[paramName] || ""
					);
					const res = await crmService.sendWhatsAppMessage({
						doctype: doctype.value,
						name: docName.value,
						template_name: templateObj.name,
						template_params: paramsList,
					});
					setIsTemplateModalOpen(false);
					setSelectedTemplate("");
					setTemplateParamValues({});
					if (res.warning) {
						setFeedback({
							type: "warning",
							message: res.warning,
						});
					} else {
						setFeedback({
							type: "success",
							message: `Template "${
								templateObj.label || templateObj.name
							}" dispatched!`,
						});
					}
					await fetchConversations(1, false);
					setTimeout(() => scrollToBottom("smooth"), 150);
				} catch (err) {
					setFeedback({
						type: "error",
						message: err.message || "Failed to send WhatsApp template message.",
					});
				} finally {
					setSending(false);
				}
			};
			const handleOpenTemplatePicker = (tplName = "") => {
				const tpl = templates.value.find((t) => t.name === tplName) || templates.value[0];
				if (tpl) {
					setSelectedTemplate(tpl.name);
					// Pre-fill Customer Name param if available
					const initialParams = {};
					(tpl.params || []).forEach((p) => {
						if (
							p.toLowerCase().includes("customer") ||
							p.toLowerCase().includes("client") ||
							p.toLowerCase().includes("name")
						) {
							initialParams[p] = contactName.value || "";
						} else {
							initialParams[p] = "";
						}
					});
					setTemplateParamValues(initialParams);
				}
				setIsTemplateModalOpen(true);
			};
			const currentTemplateObj = templates.value.find(
				(t) => t.name === selectedTemplate.value
			);
			const availableSources = Array.from(
				new Set(messages.value.map((m) => m.origin_label).filter(Boolean))
			);
			const displayedMessages =
				sourceFilter.value === "all"
					? messages.value
					: messages.value.filter((m) => m.origin_label === sourceFilter.value);
			return (
				<div class="space-y-4">
					{/* Top Header Bar */}
					<div class="flex items-center justify-between gap-3 pb-2 border-b border-gray-100 flex-wrap">
						<div class="flex items-center gap-2 flex-wrap">
							<span class="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
							<h3 class="text-xs font-bold text-gray-900 uppercase">
								WhatsApp Communications
							</h3>
							<span class="text-xs font-semibold text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full">
								{totalCount.value}{" "}
								{totalCount.value === 1 ? "message" : "messages"}
							</span>

							{phoneToUse.value && (
								<span class="inline-flex items-center gap-1 text-xs font-mono text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
									<FontAwesomeIcon
										icon={faPhone}
										class="text-[9px] text-emerald-600"
									/>
									<span>+{phoneToUse.value}</span>
								</span>
							)}
						</div>

						<div class="flex items-center gap-2">
							{/* 24-Hour Session Status Badge */}
							{isSessionActive.value ? (
								<span
									class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200"
									title={`Customer service session open until ${
										sessionExpiresAt.value || "24 hours"
									}`}
								>
									<FontAwesomeIcon icon={faClock} class="text-[9px]" />
									<span>24h Session Open</span>
								</span>
							) : (
								<span
									class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200"
									title="Outside 24-hour service window. Meta requires approved WhatsApp templates."
								>
									<FontAwesomeIcon icon={faShieldHalved} class="text-[9px]" />
									<span>Template Window</span>
								</span>
							)}

							<button
								type="button"
								onClick={() => fetchConversations(1, false)}
								disabled={loading.value}
								class="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-[#032e92] px-2.5 py-1.5 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer disabled:opacity-50"
								title="Refresh WhatsApp messages"
							>
								<FontAwesomeIcon
									icon={faArrowsRotate}
									class={loading.value ? "animate-spin" : ""}
								/>
								<span class="hidden sm:inline">Refresh</span>
							</button>

							<button
								type="button"
								onClick={() => handleOpenTemplatePicker()}
								class="inline-flex items-center gap-1.5 text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white px-3 py-1.5 rounded-xl transition-all shadow-2xs cursor-pointer"
							>
								<FontAwesomeIcon icon={faFileLines} class="text-xs" />
								<span>Templates</span>
							</button>
						</div>
					</div>

					{/* Source Filter if multiple sources present */}
					{!loading.value && messages.value.length > 0 && availableSources.length > 1 && (
						<div class="flex items-center gap-1.5 flex-wrap pt-1 pb-1">
							<span class="text-xs font-semibold text-gray-600 mr-1">
								Filter Source:
							</span>
							<button
								type="button"
								onClick={() => setSourceFilter("all")}
								class={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
									sourceFilter.value === "all"
										? "bg-emerald-700 text-white"
										: "bg-gray-100 hover:bg-gray-200 text-gray-900"
								}`}
							>
								All Sources ({messages.value.length})
							</button>
							{availableSources.map((src) => {
								const count = messages.value.filter(
									(m) => m.origin_label === src
								).length;
								return (
									<button
										key={src}
										type="button"
										onClick={() => setSourceFilter(src)}
										class={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
											sourceFilter.value === src
												? "bg-emerald-700 text-white"
												: "bg-gray-100 hover:bg-gray-200 text-gray-900"
										}`}
									>
										{src} ({count})
									</button>
								);
							})}
						</div>
					)}

					{/* Provider Advisory if not yet configured with Meta Graph API */}
					{!providerConfigured.value && (
						<div class="p-3 bg-amber-50/90 border border-amber-200 rounded-2xl flex items-start gap-2.5 text-xs text-amber-900">
							<FontAwesomeIcon
								icon={faTriangleExclamation}
								class="text-amber-600 shrink-0 mt-0.5"
							/>
							<div class="leading-relaxed">
								<span class="font-bold">WhatsApp API Integration Ready: </span>
								Meta WhatsApp Cloud API credentials (
								<code class="font-mono text-xs bg-amber-100/80 px-1 py-0.5 rounded">
									phone_number_id
								</code>{" "}
								and{" "}
								<code class="font-mono text-xs bg-amber-100/80 px-1 py-0.5 rounded">
									whatsapp_access_token
								</code>
								) can be registered in{" "}
								<strong class="font-semibold">Dhanada Settings</strong>. Outbound
								messages sent from KNAPS CRM are safely tracked and queued in the
								CRM.
							</div>
						</div>
					)}

					{/* Feedback Alerts */}
					{feedback.value.message && (
						<div
							class={`p-3 rounded-2xl text-xs font-semibold flex items-center justify-between gap-2 ${
								feedback.value.type === "success"
									? "bg-emerald-50 text-emerald-800 border border-emerald-200"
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
								class="w-5 h-5 rounded-full hover:bg-black/5 flex items-center justify-center cursor-pointer"
							>
								<FontAwesomeIcon icon={faXmark} class="text-[10px]" />
							</button>
						</div>
					)}

					{/* Error State */}
					{error.value && (
						<div class="p-4 rounded-2xl bg-red-50 border border-red-200 flex items-start gap-3 text-red-800 text-xs">
							<FontAwesomeIcon
								icon={faTriangleExclamation}
								class="mt-0.5 text-red-600"
							/>
							<div class="flex-1">
								<h4 class="font-bold">Error Loading WhatsApp History</h4>
								<p class="mt-0.5 text-red-700">{error.value}</p>
							</div>
							<button
								type="button"
								onClick={() => fetchConversations(1, false)}
								class="text-xs font-bold text-red-700 underline cursor-pointer"
							>
								Retry
							</button>
						</div>
					)}

					{/* Chat Messages Container */}
					<div class="rounded-3xl border border-gray-200/90 bg-[#f7f9fc] flex flex-col h-[460px] overflow-hidden shadow-2xs">
						{/* Messages Scroll Area */}
						<div class="flex-1 p-4 sm:p-5 overflow-y-auto space-y-1">
							{/* Loading Initial */}
							{loading.value && (
								<div class="h-full flex flex-col items-center justify-center py-16 gap-2 text-gray-600">
									<FontAwesomeIcon
										icon={faSpinner}
										class="animate-spin text-2xl text-emerald-600"
									/>
									<p class="text-xs font-semibold">
										Loading WhatsApp conversations...
									</p>
								</div>
							)}

							{/* Empty State */}
							{!loading.value && messages.value.length === 0 && (
								<div class="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
									<div class="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl shadow-2xs">
										<FontAwesomeIcon icon={faComments} />
									</div>
									<div>
										<h4 class="text-xs font-bold text-gray-900">
											No WhatsApp messages yet
										</h4>
										<p class="text-xs text-gray-600 max-w-sm mx-auto mt-1">
											Start communicating with{" "}
											{contactName.value || "this contact"} via integrated
											WhatsApp. Messages sent here are stored directly in
											KNAPS CRM.
										</p>
									</div>
									<div class="pt-2 flex items-center gap-2">
										<button
											type="button"
											onClick={() =>
												handleOpenTemplatePicker("knaps_welcome")
											}
											class="px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors cursor-pointer shadow-2xs"
										>
											Send Welcome Template
										</button>
									</div>
								</div>
							)}

							{/* Message Bubbles */}
							{!loading.value && messages.value.length > 0 && (
								<>
									{hasMore.value && (
										<div class="text-center py-2">
											<button
												type="button"
												onClick={() =>
													fetchConversations(page.value + 1, true)
												}
												disabled={loadingMore.value}
												class="text-xs font-semibold text-gray-600 hover:text-emerald-700 px-3 py-1 bg-white rounded-full border border-gray-200 shadow-2xs hover:shadow-xs transition-all cursor-pointer disabled:opacity-50"
											>
												{loadingMore.value ? (
													<span class="inline-flex items-center gap-1.5">
														<FontAwesomeIcon
															icon={faSpinner}
															class="animate-spin text-emerald-600"
														/>
														<span>Loading older messages...</span>
													</span>
												) : (
													"Load Older Messages"
												)}
											</button>
										</div>
									)}
									{displayedMessages.map((m) => (
										<MessageBubble
											key={m.name || m.message_id || m.creation}
											msg={m}
										/>
									))}
									<div ref={messagesEndRef} />
								</>
							)}
						</div>

						{/* Message Composer Area */}
						<div class="p-3 bg-white border-t border-gray-200 shrink-0">
							{!isSessionActive.value && (
								<div class="mb-2 px-3 py-1.5 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-800 flex items-center justify-between gap-2">
									<span class="flex items-center gap-1.5">
										<FontAwesomeIcon
											icon={faShieldHalved}
											class="text-amber-600"
										/>
										<span>
											24h window closed. Use an approved template for best
											delivery.
										</span>
									</span>
									<button
										type="button"
										onClick={() => handleOpenTemplatePicker()}
										class="text-[10px] font-bold text-amber-900 underline cursor-pointer hover:text-black"
									>
										Choose Template
									</button>
								</div>
							)}

							<form onSubmit={handleSendMessage} class="flex items-end gap-2">
								<div class="flex-1 relative">
									<textarea
										ref={composerInputRef}
										rows={2}
										value={messageText.value}
										onInput={(e) => setMessageText(e.target.value)}
										onKeydown={(e) => {
											if (e.key === "Enter" && !e.shiftKey) {
												e.preventDefault();
												handleSendMessage();
											}
										}}
										placeholder={
											phoneToUse.value
												? `Type a message to +${phoneToUse.value} (Press Enter to send)...`
												: "No mobile number available for this contact..."
										}
										disabled={sending.value || !phoneToUse.value}
										class="w-full text-xs p-3 rounded-2xl border border-gray-200 focus:outline-hidden focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition-colors resize-none disabled:bg-gray-50 disabled:text-gray-600"
									/>
								</div>

								<div class="flex items-center gap-1.5 pb-1">
									<button
										type="button"
										onClick={() => handleOpenTemplatePicker()}
										class="p-2.5 rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 text-gray-900 text-xs font-semibold transition-colors cursor-pointer"
										title="Send WhatsApp Template"
									>
										<FontAwesomeIcon icon={faFileLines} />
									</button>

									<button
										type="submit"
										disabled={
											sending.value ||
											!messageText.value.trim() ||
											!phoneToUse.value
										}
										class="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-2xs"
									>
										{sending.value ? (
											<>
												<FontAwesomeIcon
													icon={faSpinner}
													class="animate-spin text-xs"
												/>
												<span class="hidden sm:inline">Sending...</span>
											</>
										) : (
											<>
												<FontAwesomeIcon
													icon={faPaperPlane}
													class="text-xs"
												/>
												<span class="hidden sm:inline">Send</span>
											</>
										)}
									</button>
								</div>
							</form>
						</div>
					</div>

					{/* TEMPLATE PICKER MODAL */}
					{isTemplateModalOpen.value && (
						<div class="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
							<div class="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-gray-200 space-y-4">
								<div class="flex items-start justify-between pb-3 border-b border-gray-100">
									<div class="flex items-center gap-2.5">
										<span class="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center text-sm font-bold">
											<FontAwesomeIcon icon={faFileLines} />
										</span>
										<div>
											<h3 class="text-sm font-bold text-gray-900">
												Approved WhatsApp Templates
											</h3>
											<p class="text-xs text-gray-600">
												Compliant with Meta WhatsApp Business policies
											</p>
										</div>
									</div>
									<button
										type="button"
										onClick={() => setIsTemplateModalOpen(false)}
										class="w-7 h-7 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 flex items-center justify-center cursor-pointer"
									>
										<FontAwesomeIcon icon={faXmark} />
									</button>
								</div>

								<div class="space-y-3">
									<div>
										<label class="block text-xs font-bold text-gray-900 uppercase mb-1">
											Select Template
										</label>
										<select
											value={selectedTemplate.value}
											onChange={(e) => {
												const chosen = templates.value.find(
													(t) => t.name === e.target.value
												);
												setSelectedTemplate(e.target.value);
												if (chosen) {
													const paramsObj = {};
													(chosen.params || []).forEach((p) => {
														if (
															p.toLowerCase().includes("customer") ||
															p.toLowerCase().includes("client") ||
															p.toLowerCase().includes("name")
														) {
															paramsObj[p] = contactName.value || "";
														} else {
															paramsObj[p] = "";
														}
													});
													setTemplateParamValues(paramsObj);
												}
											}}
											class="w-full text-xs p-2.5 rounded-xl border border-gray-200 bg-white focus:outline-hidden focus:border-emerald-600"
										>
											{templates.value.map((tpl) => (
												<option key={tpl.name} value={tpl.name}>
													{tpl.label} ({tpl.category})
												</option>
											))}
										</select>
									</div>

									{currentTemplateObj && (
										<>
											{/* Parameter Inputs */}
											{Array.isArray(currentTemplateObj.params) &&
												currentTemplateObj.params.length > 0 && (
													<div class="space-y-2 pt-1">
														<label class="block text-xs font-bold text-gray-900 uppercase">
															Template Parameters
														</label>
														{currentTemplateObj.params.map((param) => (
															<div key={param}>
																<span class="text-[10px] text-gray-600 font-semibold">
																	{param}
																</span>
																<input
																	type="text"
																	value={
																		templateParamValues.value[
																			param
																		] || ""
																	}
																	onInput={(e) =>
																		setTemplateParamValues({
																			...templateParamValues.value,
																			[param]:
																				e.target.value,
																		})
																	}
																	placeholder={`Enter ${param}...`}
																	class="w-full text-xs p-2 rounded-lg border border-gray-200 focus:outline-hidden focus:border-emerald-600"
																/>
															</div>
														))}
													</div>
												)}

											{/* Live Template Preview */}
											<div class="pt-2">
												<span class="block text-xs font-bold text-gray-900 uppercase mb-1">
													Preview
												</span>
												<div class="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-3.5 text-xs text-gray-900 leading-relaxed font-sans">
													{(() => {
														let text =
															currentTemplateObj.body_template || "";
														(currentTemplateObj.params || []).forEach(
															(p, idx) => {
																const val =
																	templateParamValues.value[p] ||
																	`{${p}}`;
																text = text.replace(
																	`{${idx}}`,
																	val
																);
															}
														);
														return text;
													})()}
												</div>
											</div>
										</>
									)}
								</div>

								<div class="pt-3 border-t border-gray-100 flex items-center justify-end gap-2">
									<button
										type="button"
										onClick={() => setIsTemplateModalOpen(false)}
										class="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 cursor-pointer"
									>
										Cancel
									</button>
									<button
										type="button"
										disabled={
											sending.value ||
											!currentTemplateObj ||
											!phoneToUse.value
										}
										onClick={() => handleSendTemplate(currentTemplateObj)}
										class="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
									>
										{sending.value ? (
											<>
												<FontAwesomeIcon
													icon={faSpinner}
													class="animate-spin text-xs"
												/>
												<span>Sending...</span>
											</>
										) : (
											<>
												<FontAwesomeIcon
													icon={faPaperPlane}
													class="text-xs"
												/>
												<span>Send Template</span>
											</>
										)}
									</button>
								</div>
							</div>
						</div>
					)}
				</div>
			);
		};
	},
});
export default CrmWhatsAppConversations;
</script>
