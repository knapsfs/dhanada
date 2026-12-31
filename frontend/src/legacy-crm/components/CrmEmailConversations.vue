<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import DOMPurify from "dompurify";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faEnvelope,
	faPaperPlane,
	faInbox,
	faClock,
	faPaperclip,
	faChevronDown,
	faChevronUp,
	faSpinner,
	faTriangleExclamation,
	faArrowsRotate,
	faFileLines,
	faPlus,
	faXmark,
	faReply,
	faCheckCircle,
} from "@fortawesome/free-solid-svg-icons";
import { crmService } from "@site/services/crmService.js";
import { formatContactDate } from "@site/utils/crmContactUtils.js";
function sanitizeHtml(dirtyHtml) {
	if (!dirtyHtml || typeof dirtyHtml !== "string") return "";
	return DOMPurify.sanitize(dirtyHtml, {
		USE_PROFILES: {
			html: true,
		},
		ADD_ATTR: ["target", "rel"],
	});
}
const EmailCard = defineComponent({
	name: "EmailCard",
	inheritAttrs: false,
	props: ["email", "onReply"],
	setup(props) {
		const email = computed(() => props.email);
		const onReply = computed(() => props.onReply);
		const isExpanded = shallowRef(false);
		const setIsExpanded = updater(isExpanded);
		const viewMode = shallowRef("auto");
		const setViewMode = updater(viewMode);
		return () => {
			// "auto" (html if present, else plain) or "plain"

			const isSent = (email.value.sent_or_received || "").toLowerCase() === "sent";
			const subject = (email.value.subject || "").trim() || "(No Subject)";
			const sender = (email.value.sender || "").trim() || "Unknown Sender";
			const recipients = (email.value.recipients || "").trim() || "Unknown Recipient";
			const dateFormatted = formatContactDate(email.value.communication_date);
			const rawHtml = (email.value.content || "").trim();
			const rawText = (email.value.text_content || "").trim();
			const hasHtml = Boolean(rawHtml);
			const hasText = Boolean(rawText);

			// Content length estimate to decide if expandable
			const previewText =
				rawText ||
				rawHtml
					.replace(/<[^>]+>/g, " ")
					.replace(/\s+/g, " ")
					.trim();
			const isLong = previewText.length > 280 || (rawHtml && rawHtml.length > 400);
			const sanitized = hasHtml ? sanitizeHtml(rawHtml) : "";
			const attachments = Array.isArray(email.value.attachments)
				? email.value.attachments
				: [];
			const hasAttachment = Boolean(email.value.has_attachment || attachments.length > 0);
			return (
				<div
					class={`rounded-2xl border transition-all duration-200 bg-white ${
						isSent
							? "border-blue-100/90 hover:border-blue-200 shadow-2xs hover:shadow-xs"
							: "border-emerald-100/90 hover:border-emerald-200 shadow-2xs hover:shadow-xs"
					}`}
				>
					{/* Top Header */}
					<div class="p-4 sm:p-5 border-b border-gray-100/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
						<div class="flex items-start gap-3 min-w-0">
							<span
								class={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs font-bold ${
									isSent
										? "bg-blue-50 text-[#032e92] border border-blue-200/70"
										: "bg-emerald-50 text-emerald-700 border border-emerald-200/70"
								}`}
								title={isSent ? "Outgoing Email" : "Incoming Email"}
							>
								<FontAwesomeIcon icon={isSent ? faPaperPlane : faInbox} />
							</span>

							<div class="min-w-0">
								<div class="flex items-center gap-2 flex-wrap">
									<span
										class={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
											isSent
												? "bg-blue-50 text-[#032e92] border border-blue-200/60"
												: "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
										}`}
									>
										{isSent ? "Outgoing" : "Incoming"}
									</span>

									{email.value.origin_label && (
										<span class="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200/80 px-2 py-0.5 rounded-full">
											<span>{email.value.origin_label}</span>
										</span>
									)}

									{hasAttachment && (
										<span class="inline-flex items-center gap-1 text-[10px] font-semibold text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full border border-gray-200">
											<FontAwesomeIcon
												icon={faPaperclip}
												class="text-gray-600 text-[9px]"
											/>
											<span>
												{attachments.length > 0
													? `${attachments.length} attachment${
															attachments.length > 1 ? "s" : ""
													  }`
													: "Attachment"}
											</span>
										</span>
									)}
								</div>

								<h4
									class="text-xs sm:text-sm font-bold text-gray-900 mt-1 truncate"
									title={subject}
								>
									{subject}
								</h4>
							</div>
						</div>

						<div class="flex items-center gap-2 text-xs text-gray-600 self-start sm:self-center shrink-0">
							<FontAwesomeIcon icon={faClock} class="text-gray-300 text-[10px]" />
							<span>{dateFormatted}</span>
						</div>
					</div>

					{/* Sender & Recipient Details */}
					<div class="px-4 sm:px-5 py-2.5 bg-gray-50/60 text-xs text-gray-600 border-b border-gray-100/90 flex flex-wrap items-center justify-between gap-2">
						<div class="flex flex-wrap items-center gap-x-4 gap-y-1">
							<div class="truncate max-w-full">
								<span class="font-semibold text-gray-600">From: </span>
								<span class="text-gray-900 font-mono text-[10px] sm:text-xs">
									{sender}
								</span>
							</div>
							<div class="truncate max-w-full">
								<span class="font-semibold text-gray-600">To: </span>
								<span class="text-gray-900 font-mono text-[10px] sm:text-xs">
									{recipients}
								</span>
							</div>
						</div>

						{onReply.value && (
							<button
								type="button"
								onClick={() => onReply.value(email.value)}
								class="inline-flex items-center gap-1 text-xs font-bold text-[#032e92] hover:text-[#022167] py-0.5 px-2 rounded hover:bg-blue-50 transition-colors cursor-pointer"
								title="Reply to this email"
							>
								<FontAwesomeIcon icon={faReply} class="text-[10px]" />
								<span>Reply</span>
							</button>
						)}
					</div>

					{/* Message Body */}
					<div class="p-4 sm:p-5">
						<div
							class={`relative transition-all duration-300 ${
								isLong && !isExpanded.value ? "max-h-36 overflow-hidden" : ""
							}`}
						>
							{viewMode.value === "plain" || (!hasHtml && hasText) ? (
								<p class="text-xs text-gray-900 font-sans whitespace-pre-wrap break-words leading-relaxed select-text">
									{rawText || previewText || (
										<span class="italic text-gray-600">
											(Empty message body)
										</span>
									)}
								</p>
							) : hasHtml ? (
								<div
									class="text-xs text-gray-900 leading-relaxed overflow-x-auto select-text [&_a]:text-[#032e92] [&_a]:underline [&_table]:border-collapse [&_table]:w-full [&_td]:border [&_td]:border-gray-200 [&_td]:p-1.5 [&_th]:border [&_th]:border-gray-200 [&_th]:p-1.5 [&_th]:bg-gray-50 [&_blockquote]:border-l-2 [&_blockquote]:border-gray-300 [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:text-gray-600"
									innerHTML={
										{
											__html: sanitized,
										}.__html
									}
								/>
							) : (
								<p class="text-xs italic text-gray-600 select-none">
									(No message content provided)
								</p>
							)}

							{isLong && !isExpanded.value && (
								<div class="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white to-transparent pointer-events-none" />
							)}
						</div>

						{/* Card Footer: Expand/Collapse & View Toggles & Attachments */}
						<div class="mt-3 pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 text-xs">
							<div class="flex items-center gap-2">
								{isLong && (
									<button
										type="button"
										onClick={() => setIsExpanded((prev) => !prev)}
										class="inline-flex items-center gap-1.5 text-xs font-bold text-[#032e92] hover:text-[#022167] py-1 px-2 rounded-lg hover:bg-blue-50/80 transition-colors cursor-pointer"
									>
										<span>
											{isExpanded.value ? "Show Less" : "Show Full Message"}
										</span>
										<FontAwesomeIcon
											icon={isExpanded.value ? faChevronUp : faChevronDown}
											class="text-[10px]"
										/>
									</button>
								)}

								{hasHtml && hasText && (
									<button
										type="button"
										onClick={() =>
											setViewMode((m) => (m === "plain" ? "auto" : "plain"))
										}
										class="inline-flex items-center gap-1 text-xs font-semibold text-gray-600 hover:text-gray-900 py-1 px-2 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
										title="Toggle Plain Text / HTML View"
									>
										<FontAwesomeIcon icon={faFileLines} class="text-[10px]" />
										<span>
											{viewMode.value === "plain"
												? "HTML View"
												: "Plain Text"}
										</span>
									</button>
								)}
							</div>

							{/* Attachments List */}
							{attachments.length > 0 && (
								<div class="flex items-center gap-1.5 flex-wrap">
									{attachments.map((att, idx) => (
										<a
											key={att.name || idx}
											href={att.file_url || "#"}
											target="_blank"
											rel="noopener noreferrer"
											class="inline-flex items-center gap-1 text-xs font-medium text-gray-600 hover:text-[#032e92] bg-gray-50 hover:bg-blue-50 px-2 py-1 rounded-md border border-gray-200 transition-colors"
											title={att.file_name}
										>
											<FontAwesomeIcon
												icon={faPaperclip}
												class="text-gray-600 text-[10px]"
											/>
											<span class="truncate max-w-[140px]">
												{att.file_name || "Attachment"}
											</span>
										</a>
									))}
								</div>
							)}
						</div>
					</div>
				</div>
			);
		};
	},
});
const CrmEmailConversations = defineComponent({
	name: "CrmEmailConversations",
	inheritAttrs: false,
	props: [
		"doctype",
		"docName",
		"contactEmail",
		"initialConversations",
		"initialTotal",
		"initialHasMore",
		"onCountChange",
		"autoFocusComposer",
	],
	setup(props) {
		const doctype = computed(() => props.doctype);
		const docName = computed(() => props.docName);
		const contactEmail = computed(() =>
			props.contactEmail === undefined ? "" : props.contactEmail
		);
		const initialConversations = computed(() =>
			props.initialConversations === undefined ? null : props.initialConversations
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
		const conversations = shallowRef(initialConversations.value || []);
		const setConversations = updater(conversations);
		const totalCount = shallowRef(initialTotal.value);
		const setTotalCount = updater(totalCount);
		const hasMore = shallowRef(initialHasMore.value);
		const setHasMore = updater(hasMore);
		const page = shallowRef(1);
		const setPage = updater(page);
		const loading = shallowRef(initialConversations.value === null);
		const setLoading = updater(loading);
		const loadingMore = shallowRef(false);
		const setLoadingMore = updater(loadingMore);
		const error = shallowRef("");
		const setError = updater(error);
		const isComposing = shallowRef(autoFocusComposer.value);
		const setIsComposing = updater(isComposing);
		const subject = shallowRef("");
		const setSubject = updater(subject);
		const content = shallowRef("");
		const setContent = updater(content);
		const cc = shallowRef("");
		const setCc = updater(cc);
		const showCc = shallowRef(false);
		const setShowCc = updater(showCc);
		const inReplyTo = shallowRef(null);
		const setInReplyTo = updater(inReplyTo);
		const sendingEmail = shallowRef(false);
		const setSendingEmail = updater(sendingEmail);
		const sendFeedback = shallowRef({
			type: "",
			message: "",
		});
		const setSendFeedback = updater(sendFeedback);
		const sourceFilter = shallowRef("all");
		const setSourceFilter = updater(sourceFilter);
		const composerRef = shallowRef(null);
		const subjectInputRef = shallowRef(null);
		const contentInputRef = shallowRef(null);
		const pageLength = 20;
		const fetchConversations = async (targetPage = 1, append = false, sync = false) => {
			if (append) {
				setLoadingMore(true);
			} else {
				setLoading(true);
			}
			setError("");
			try {
				const res = await crmService.getConversations(
					doctype.value,
					docName.value,
					targetPage,
					pageLength,
					sync
				);
				const incoming = Array.isArray(res.conversations) ? res.conversations : [];
				const total =
					typeof res.total_count === "number" ? res.total_count : incoming.length;
				const more = Boolean(res.has_more);
				if (append) {
					setConversations((prev) => [...prev, ...incoming]);
				} else {
					setConversations(incoming);
				}
				setTotalCount(total);
				setHasMore(more);
				setPage(targetPage);
				if (onCountChange.value) {
					onCountChange.value(total);
				}
			} catch (err) {
				setError(err.message || "Failed to load email conversations.");
			} finally {
				setLoading(false);
				setLoadingMore(false);
			}
		};
		onDependencies(
			() => {
				if (!docName.value) return;
				if (
					initialConversations.value &&
					initialConversations.value.length > 0 &&
					page.value === 1
				) {
					setConversations(initialConversations.value);
					setTotalCount(initialTotal.value);
					setHasMore(initialHasMore.value);
					setLoading(false);
				} else {
					fetchConversations(1, false);
				}
			},
			() => [
				docName.value,
				doctype.value,
				fetchConversations,
				initialConversations.value,
				initialHasMore.value,
				initialTotal.value,
				page.value,
			]
		);
		onDependencies(
			() => {
				if (autoFocusComposer.value) {
					setIsComposing(true);
					setTimeout(() => {
						if (subjectInputRef.value) {
							subjectInputRef.value.focus();
						}
					}, 150);
				}
			},
			() => [autoFocusComposer.value]
		);
		return () => {
			const handleOpenComposer = () => {
				setIsComposing(true);
				setInReplyTo(null);
				setSendFeedback({
					type: "",
					message: "",
				});
				setTimeout(() => {
					if (subjectInputRef.value) {
						subjectInputRef.value.focus();
					}
				}, 100);
			};
			const handleReply = (email) => {
				setIsComposing(true);
				const prevSubj = email.subject || "";
				const cleanSubj = prevSubj.toLowerCase().startsWith("re:")
					? prevSubj
					: `Re: ${prevSubj}`;
				setSubject(cleanSubj);
				setInReplyTo(email.name);
				setSendFeedback({
					type: "",
					message: "",
				});

				// Scroll to composer
				setTimeout(() => {
					if (composerRef.value) {
						composerRef.value.scrollIntoView({
							behavior: "smooth",
							block: "center",
						});
					}
					if (contentInputRef.value) {
						contentInputRef.value.focus();
					}
				}, 100);
			};
			const handleSendEmail = async (e) => {
				e.preventDefault();
				if (!subject.value.trim() || !content.value.trim()) {
					setSendFeedback({
						type: "error",
						message: "Subject and message body are required.",
					});
					return;
				}
				if (!contactEmail.value) {
					setSendFeedback({
						type: "error",
						message: `This ${doctype.value} does not have a registered email address.`,
					});
					return;
				}
				setSendingEmail(true);
				setSendFeedback({
					type: "",
					message: "",
				});
				try {
					await crmService.sendEmail({
						doctype: doctype.value,
						name: docName.value,
						subject: subject.value.trim(),
						content: content.value.trim(),
						cc: cc.value.trim() || undefined,
						in_reply_to: inReplyTo.value || undefined,
					});
					setSendFeedback({
						type: "success",
						message: "Email sent and recorded successfully!",
					});
					setSubject("");
					setContent("");
					setCc("");
					setInReplyTo(null);

					// Refresh conversations list to show newly sent communication
					await fetchConversations(1, false);
					setTimeout(() => {
						setIsComposing(false);
						setSendFeedback({
							type: "",
							message: "",
						});
					}, 1800);
				} catch (err) {
					setSendFeedback({
						type: "error",
						message: err.message || "Failed to send email. Check SMTP configuration.",
					});
				} finally {
					setSendingEmail(false);
				}
			};
			const handleLoadMore = () => {
				if (!hasMore.value || loadingMore.value) return;
				fetchConversations(page.value + 1, true);
			};
			const handleRefresh = () => {
				fetchConversations(1, false, true);
			};
			const availableSources = Array.from(
				new Set(conversations.value.map((c) => c.origin_label).filter(Boolean))
			);
			const displayedConversations =
				sourceFilter.value === "all"
					? conversations.value
					: conversations.value.filter((c) => c.origin_label === sourceFilter.value);
			return (
				<div class="space-y-4">
					{/* Top Header Bar */}
					<div class="flex items-center justify-between gap-3 pb-2 border-b border-gray-100 flex-wrap">
						<div class="flex items-center gap-2">
							<span class="w-2 h-2 rounded-full bg-[#032e92]" />
							<h3 class="text-xs font-bold text-gray-900 uppercase">
								Email Communications
							</h3>
							<span class="text-xs font-semibold text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full">
								{totalCount.value} {totalCount.value === 1 ? "email" : "emails"}
							</span>
						</div>

						<div class="flex items-center gap-2">
							<button
								type="button"
								onClick={handleRefresh}
								disabled={loading.value}
								class="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-[#032e92] px-2.5 py-1.5 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer disabled:opacity-50"
								title="Check mailbox for new replies and refresh conversation"
							>
								<FontAwesomeIcon
									icon={faArrowsRotate}
									class={loading.value ? "animate-spin" : ""}
								/>
								<span class="hidden sm:inline">
									{loading.value ? "Checking..." : "Refresh"}
								</span>
							</button>

							{!isComposing.value && (
								<button
									type="button"
									onClick={handleOpenComposer}
									class="inline-flex items-center gap-1.5 text-xs font-bold bg-[#032e92] hover:bg-[#021d63] text-white px-3.5 py-1.5 rounded-xl transition-all shadow-2xs cursor-pointer"
								>
									<FontAwesomeIcon icon={faPlus} class="text-xs" />
									<span>Compose Email</span>
								</button>
							)}
						</div>
					</div>

					{/* IN-APP EMAIL COMPOSER */}
					{isComposing.value && (
						<div
							ref={composerRef}
							class="rounded-3xl border border-blue-200/90 bg-gradient-to-b from-[#f9fbff] to-white p-5 shadow-xs space-y-4 transition-all"
						>
							<div class="flex items-center justify-between pb-3 border-b border-blue-100">
								<div class="flex items-center gap-2.5">
									<span class="w-8 h-8 rounded-xl bg-blue-100/70 text-[#032e92] flex items-center justify-center text-xs font-bold">
										<FontAwesomeIcon
											icon={inReplyTo.value ? faReply : faEnvelope}
										/>
									</span>
									<div>
										<h4 class="text-xs font-bold text-gray-900">
											{inReplyTo.value
												? "Reply to Email Thread"
												: "Compose New Email"}
										</h4>
										<p class="text-xs text-gray-600">
											Dispatches via official company mailbox and
											automatically links to this {doctype.value}.
										</p>
									</div>
								</div>

								<button
									type="button"
									onClick={() => {
										setIsComposing(false);
										setInReplyTo(null);
										setSendFeedback({
											type: "",
											message: "",
										});
									}}
									class="w-7 h-7 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 flex items-center justify-center transition-colors cursor-pointer"
									title="Close Composer"
								>
									<FontAwesomeIcon icon={faXmark} />
								</button>
							</div>

							<form onSubmit={handleSendEmail} class="space-y-3.5 text-xs">
								{/* Recipient Field */}
								<div class="flex items-center gap-2">
									<span class="w-14 text-gray-600 font-semibold text-right shrink-0">
										To:
									</span>
									<div class="flex-1 bg-white border border-gray-200 rounded-xl px-3 py-2 text-gray-900 font-mono text-xs flex items-center justify-between">
										<span>
											{contactEmail.value || (
												<span class="text-red-500 italic">
													No email address on record
												</span>
											)}
										</span>
										{!showCc.value && (
											<button
												type="button"
												onClick={() => setShowCc(true)}
												class="text-[10px] font-bold text-[#032e92] hover:underline cursor-pointer"
											>
												+ Cc
											</button>
										)}
									</div>
								</div>

								{/* Optional Cc Field */}
								{showCc.value && (
									<div class="flex items-center gap-2">
										<span class="w-14 text-gray-600 font-semibold text-right shrink-0">
											Cc:
										</span>
										<input
											type="text"
											placeholder="Optional comma-separated email addresses..."
											value={cc.value}
											onInput={(e) => setCc(e.target.value)}
											class="flex-1 bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#032e92]/20 focus:border-[#032e92]"
										/>
									</div>
								)}

								{/* Subject Field */}
								<div class="flex items-center gap-2">
									<span class="w-14 text-gray-600 font-semibold text-right shrink-0">
										Subject:
									</span>
									<input
										ref={subjectInputRef}
										type="text"
										placeholder="Subject of the email..."
										value={subject.value}
										onInput={(e) => setSubject(e.target.value)}
										required
										class="flex-1 bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#032e92]/20 focus:border-[#032e92]"
									/>
								</div>

								{/* Message Body Field */}
								<div class="space-y-1">
									<textarea
										ref={contentInputRef}
										rows={6}
										placeholder="Type your email message here... HTML and line breaks will be formatted cleanly."
										value={content.value}
										onInput={(e) => setContent(e.target.value)}
										required
										class="w-full bg-white border border-gray-200 rounded-2xl p-3.5 text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#032e92]/20 focus:border-[#032e92] leading-relaxed resize-y"
									/>
								</div>

								{/* Feedback Message */}
								{sendFeedback.value.message && (
									<div
										class={`p-3 rounded-xl text-xs flex items-center gap-2 ${
											sendFeedback.value.type === "success"
												? "bg-emerald-50 text-emerald-800 border border-emerald-200"
												: "bg-red-50 text-red-800 border border-red-200"
										}`}
									>
										<FontAwesomeIcon
											icon={
												sendFeedback.value.type === "success"
													? faCheckCircle
													: faTriangleExclamation
											}
											class="shrink-0 text-sm"
										/>
										<span class="font-medium">
											{sendFeedback.value.message}
										</span>
									</div>
								)}

								{/* Actions Bar */}
								<div class="flex items-center justify-between pt-1">
									<button
										type="button"
										onClick={() => {
											setIsComposing(false);
											setInReplyTo(null);
											setSendFeedback({
												type: "",
												message: "",
											});
										}}
										disabled={sendingEmail.value}
										class="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer disabled:opacity-50"
									>
										Cancel
									</button>

									<button
										type="submit"
										disabled={
											sendingEmail.value ||
											!subject.value.trim() ||
											!content.value.trim() ||
											!contactEmail.value
										}
										class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-[#032e92] hover:bg-[#021d63] text-white transition-all shadow-2xs hover:shadow-xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
									>
										{sendingEmail.value ? (
											<>
												<FontAwesomeIcon
													icon={faSpinner}
													class="animate-spin text-xs"
												/>
												<span>Sending Email...</span>
											</>
										) : (
											<>
												<FontAwesomeIcon
													icon={faPaperPlane}
													class="text-xs"
												/>
												<span>Send Email</span>
											</>
										)}
									</button>
								</div>
							</form>
						</div>
					)}

					{/* Error State */}
					{error.value && (
						<div class="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 flex items-start justify-between gap-3 text-xs">
							<div class="flex items-start gap-2.5">
								<FontAwesomeIcon
									icon={faTriangleExclamation}
									class="text-red-500 text-sm mt-0.5 shrink-0"
								/>
								<div>
									<p class="font-bold">Error loading email conversations</p>
									<p class="text-red-600 mt-0.5">{error.value}</p>
								</div>
							</div>
							<button
								type="button"
								onClick={() => fetchConversations(page.value, false)}
								class="text-xs font-bold underline hover:no-underline text-red-700 shrink-0 cursor-pointer"
							>
								Retry
							</button>
						</div>
					)}

					{/* Loading State (Initial) */}
					{loading.value && (
						<div class="space-y-3 py-2">
							{[1, 2, 3].map((i) => (
								<div
									key={i}
									class="p-4 rounded-2xl border border-gray-200/70 bg-white animate-pulse space-y-3"
								>
									<div class="flex items-center justify-between">
										<div class="h-4 bg-gray-200 rounded w-1/3" />
										<div class="h-3 bg-gray-200 rounded w-24" />
									</div>
									<div class="h-3 bg-gray-100 rounded w-1/2" />
									<div class="space-y-1.5 pt-2">
										<div class="h-2.5 bg-gray-100 rounded w-full" />
										<div class="h-2.5 bg-gray-100 rounded w-4/5" />
									</div>
								</div>
							))}
						</div>
					)}

					{/* Empty State */}
					{!loading.value && !error.value && conversations.value.length === 0 && (
						<div class="py-12 px-4 text-center rounded-2xl border border-dashed border-gray-200 bg-[#fafbfe]">
							<div class="w-12 h-12 mx-auto rounded-full bg-blue-50 text-[#032e92] flex items-center justify-center text-lg mb-3">
								<FontAwesomeIcon icon={faEnvelope} />
							</div>
							<h4 class="text-xs font-bold text-gray-900">
								No email conversations yet
							</h4>
							<p class="text-xs text-gray-600 max-w-sm mx-auto mt-1 mb-4">
								Incoming emails from{" "}
								{contactEmail.value ? (
									<span class="font-semibold text-gray-900">
										{contactEmail.value}
									</span>
								) : (
									"this contact"
								)}{" "}
								and outgoing transactional emails sent via KNAPS CRM will
								automatically be linked and shown here.
							</p>

							{!isComposing.value && (
								<button
									type="button"
									onClick={handleOpenComposer}
									class="inline-flex items-center gap-1.5 text-xs font-bold bg-[#032e92] hover:bg-[#021d63] text-white px-4 py-2 rounded-xl transition-all shadow-2xs cursor-pointer"
								>
									<FontAwesomeIcon icon={faPaperPlane} class="text-xs" />
									<span>Send First Email</span>
								</button>
							)}
						</div>
					)}

					{/* Source Filter if multiple sources present */}
					{!loading.value &&
						conversations.value.length > 0 &&
						availableSources.length > 1 && (
							<div class="flex items-center gap-1.5 flex-wrap pt-1 pb-1">
								<span class="text-xs font-semibold text-gray-600 mr-1">
									Filter Source:
								</span>
								<button
									type="button"
									onClick={() => setSourceFilter("all")}
									class={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
										sourceFilter.value === "all"
											? "bg-[#032e92] text-white"
											: "bg-gray-100 hover:bg-gray-200 text-gray-900"
									}`}
								>
									All Sources ({conversations.value.length})
								</button>
								{availableSources.map((src) => {
									const count = conversations.value.filter(
										(c) => c.origin_label === src
									).length;
									return (
										<button
											key={src}
											type="button"
											onClick={() => setSourceFilter(src)}
											class={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
												sourceFilter.value === src
													? "bg-[#032e92] text-white"
													: "bg-gray-100 hover:bg-gray-200 text-gray-900"
											}`}
										>
											{src} ({count})
										</button>
									);
								})}
							</div>
						)}

					{/* Conversation List */}
					{!loading.value && displayedConversations.length > 0 && (
						<div class="space-y-3.5">
							{displayedConversations.map((email) => (
								<EmailCard
									key={email.name || email.communication_date + email.subject}
									email={email}
									onReply={handleReply}
								/>
							))}
						</div>
					)}

					{/* Pagination: Load More */}
					{!loading.value && hasMore.value && (
						<div class="pt-2 text-center">
							<button
								type="button"
								onClick={handleLoadMore}
								disabled={loadingMore.value}
								class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-bold text-gray-900 shadow-2xs hover:shadow-xs transition-all cursor-pointer disabled:opacity-50"
							>
								{loadingMore.value ? (
									<>
										<FontAwesomeIcon
											icon={faSpinner}
											class="animate-spin text-[#032e92]"
										/>
										<span>Loading more emails...</span>
									</>
								) : (
									<>
										<span>Load More Conversations</span>
										<span class="text-xs font-normal text-gray-600">
											({conversations.value.length} of {totalCount.value})
										</span>
									</>
								)}
							</button>
						</div>
					)}
				</div>
			);
		};
	},
});
export default CrmEmailConversations;
</script>
