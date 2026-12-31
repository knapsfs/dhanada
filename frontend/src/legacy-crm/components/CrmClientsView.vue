<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faSearch,
	faPhone,
	faEnvelope,
	faUsers,
	faCommentDots,
	faTriangleExclamation,
	faClock,
	faUser,
	faFloppyDisk,
	faSpinner,
	faXmark,
	faCheckCircle,
	faCircleExclamation,
	faPaperPlane,
	faComments,
} from "@fortawesome/free-solid-svg-icons";
import { crmService } from "@site/services/crmService.js";
import CrmSendFormModal from "@site/legacy-crm/components/CrmSendFormModal.vue";
import CrmEmailConversations from "@site/legacy-crm/components/CrmEmailConversations.vue";
import CrmWhatsAppConversations from "@site/legacy-crm/components/CrmWhatsAppConversations.vue";
import { getContactStatus, formatContactDate } from "@site/utils/crmContactUtils.js";
const CrmClientsView = defineComponent({
	name: "CrmClientsView",
	inheritAttrs: false,
	props: ["clients", "loading", "onClientUpdated", "onSelectClient"],
	setup(props) {
		const clients = computed(() => (props.clients === undefined ? [] : props.clients));
		const loading = computed(() => (props.loading === undefined ? false : props.loading));
		const onClientUpdated = computed(() => props.onClientUpdated);
		const onSelectClient = computed(() => props.onSelectClient);
		const searchTerm = shallowRef("");
		const setSearchTerm = updater(searchTerm);
		const selectedClientForRemark = shallowRef(null);
		const setSelectedClientForRemark = updater(selectedClientForRemark);
		const selectedClientForForm = shallowRef(null);
		const setSelectedClientForForm = updater(selectedClientForForm);
		const selectedClientForConversations = shallowRef(null);
		const setSelectedClientForConversations = updater(selectedClientForConversations);
		const selectedClientForWhatsApp = shallowRef(null);
		const setSelectedClientForWhatsApp = updater(selectedClientForWhatsApp);
		const focusClientEmailComposer = shallowRef(false);
		const setFocusClientEmailComposer = updater(focusClientEmailComposer);
		const remarkText = shallowRef("");
		const setRemarkText = updater(remarkText);
		const savingRemark = shallowRef(false);
		const setSavingRemark = updater(savingRemark);
		const feedback = shallowRef({
			type: "",
			message: "",
		});
		const setFeedback = updater(feedback);
		return () => {
			const filtered = clients.value.filter((c) => {
				if (!searchTerm.value) return true;
				const s = searchTerm.value.toLowerCase();
				return (
					(c.client_name && c.client_name.toLowerCase().includes(s)) ||
					(c.email && c.email.toLowerCase().includes(s)) ||
					(c.mobile_no && c.mobile_no.includes(s)) ||
					(c.pan && c.pan.toLowerCase().includes(s)) ||
					(c.name && c.name.toLowerCase().includes(s))
				);
			});
			const handleSaveClientRemark = async (e) => {
				e.preventDefault();
				if (!remarkText.value.trim() || !selectedClientForRemark.value) return;
				setSavingRemark(true);
				setFeedback({
					type: "",
					message: "",
				});
				try {
					const res = await crmService.saveContactRemark(
						"Client",
						selectedClientForRemark.value.name,
						remarkText.value.trim()
					);
					const updatedClient = {
						...selectedClientForRemark.value,
						latest_remark: res.latest_remark,
						last_contacted_by: res.last_contacted_by,
						last_contacted_on: res.last_contacted_on,
						days_since_contact: res.days_since_contact,
						is_contact_overdue: res.is_contact_overdue,
					};
					setSelectedClientForRemark(updatedClient);
					setRemarkText("");
					setFeedback({
						type: "success",
						message: "Latest remark and contact timestamp saved successfully!",
					});
					onClientUpdated.value && onClientUpdated.value(updatedClient);
				} catch (err) {
					setFeedback({
						type: "error",
						message: err.message || "Failed to save remark",
					});
				} finally {
					setSavingRemark(false);
				}
			};
			return (
				<div class="bg-white rounded-2xl border border-gray-200/90 shadow-2xs overflow-hidden flex flex-col relative">
					{/* Top Search Bar */}
					<div class="p-4 sm:p-5 border-b border-gray-100 flex items-center justify-between gap-4">
						<div class="relative flex-1 max-w-md">
							<FontAwesomeIcon
								icon={faSearch}
								class="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-600 text-xs"
							/>
							<input
								type="text"
								placeholder="Search by client name, mobile, PAN, or email..."
								value={searchTerm.value}
								onInput={(e) => setSearchTerm(e.target.value)}
								class="w-full bg-gray-50 border border-gray-200 rounded-xl pl-9 pr-4 py-2 text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#032e92]/20 focus:border-[#032e92] transition-all"
							/>
						</div>

						<div class="text-xs font-semibold text-gray-600">
							Showing <span class="font-bold text-gray-900">{filtered.length}</span>{" "}
							Clients
						</div>
					</div>

					{/* Table */}
					<div class="overflow-x-auto">
						<table class="w-full text-left border-collapse">
							<thead>
								<tr class="bg-[#f8fafc] text-xs font-bold text-gray-600 uppercase border-b border-gray-200/80">
									<th class="py-3 px-4 sm:px-6">Client</th>
									<th class="py-3 px-4">Contact</th>
									<th class="py-3 px-4">PAN & KYC</th>
									<th class="py-3 px-4">Family Role</th>
									<th class="py-3 px-4">Category</th>
									<th class="py-3 px-4">Status</th>
									<th class="py-3 px-4 sm:px-6 text-right">Actions</th>
								</tr>
							</thead>
							<tbody class="divide-y divide-gray-100 text-xs">
								{filtered.length === 0 ? (
									<tr>
										<td
											colSpan="7"
											class="py-12 text-center text-gray-600 font-medium"
										>
											{loading.value
												? "Loading clients..."
												: "No clients found in records."}
										</td>
									</tr>
								) : (
									filtered.map((client) => {
										const cleanPhone = client.mobile_no
											? client.mobile_no.replace(/\D/g, "")
											: "";
										return (
											<tr
												key={client.name}
												onClick={() =>
													onSelectClient.value &&
													onSelectClient.value(client.name)
												}
												class="hover:bg-blue-50/50 transition-colors cursor-pointer group"
												title="Click to view & edit client onboarding details"
											>
												<td class="py-3.5 px-4 sm:px-6">
													<div class="font-bold text-gray-900 group-hover:text-[#032e92] transition-colors">
														{client.client_name}
													</div>
													<div class="flex items-center gap-1.5 mt-0.5 flex-wrap">
														<span class="text-[10px] text-gray-600 font-mono">
															{client.name}
														</span>
														{(() => {
															const contactInfo = getContactStatus(
																client.last_contacted_on,
																client.days_since_contact,
																client.is_contact_overdue
															);
															if (contactInfo.isOverdue) {
																return (
																	<span class="inline-flex items-center gap-1 px-1.5 py-0.2 rounded text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-300">
																		<FontAwesomeIcon
																			icon={
																				faTriangleExclamation
																			}
																			class="text-amber-600 text-[9px]"
																		/>
																		<span>
																			{contactInfo.label}
																		</span>
																	</span>
																);
															}
															return (
																<span class="text-[10px] text-gray-600">
																	· {contactInfo.label}
																</span>
															);
														})()}
													</div>
													{client.latest_remark && (
														<p class="text-xs text-gray-600 italic mt-1 line-clamp-1 max-w-xs">
															<span class="font-semibold not-italic text-gray-900">
																Remark:{" "}
															</span>
															{client.latest_remark}
														</p>
													)}
												</td>

												<td class="py-3.5 px-4">
													<div class="font-semibold text-gray-900">
														{client.mobile_no || "—"}
													</div>
													<div class="text-xs text-gray-600">
														{client.email || ""}
													</div>
												</td>

												<td class="py-3.5 px-4">
													<div class="font-mono text-xs font-bold text-gray-900">
														{client.pan || "PAN Pending"}
													</div>
													<span
														class={`inline-block px-2 py-0.5 rounded text-[10px] font-bold mt-0.5 ${
															client.kyc_status === "Verified"
																? "bg-emerald-50 text-emerald-700"
																: "bg-amber-50 text-amber-700"
														}`}
													>
														KYC: {client.kyc_status || "Pending"}
													</span>
												</td>

												<td class="py-3.5 px-4">
													{client.family ? (
														<div class="flex items-center gap-1.5">
															<FontAwesomeIcon
																icon={faUsers}
																class="text-[#032e92] text-[10px]"
															/>
															<span class="font-semibold text-gray-900">
																{client.family_role || "Member"}
															</span>
														</div>
													) : (
														<span class="text-gray-600">
															Individual
														</span>
													)}
												</td>

												<td class="py-3.5 px-4">
													<span class="inline-block px-2.5 py-0.5 rounded-md text-xs font-semibold bg-gray-100 text-gray-900">
														{client.investor_category || "Retail"}
													</span>
												</td>

												<td class="py-3.5 px-4">
													<span
														class={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold border ${
															client.client_status === "Active"
																? "bg-emerald-50 text-emerald-700 border-emerald-200"
																: "bg-gray-100 text-gray-900 border-gray-200"
														}`}
													>
														{client.client_status || "Active"}
													</span>
												</td>

												<td class="py-3.5 px-4 sm:px-6 text-right">
													<div
														class="flex items-center justify-end gap-1.5"
														onClick={(e) => e.stopPropagation()}
													>
														<button
															type="button"
															onClick={(e) => {
																e.stopPropagation();
																setSelectedClientForForm(client);
															}}
															class="w-7 h-7 rounded-lg bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white flex items-center justify-center transition-colors text-xs cursor-pointer"
															title="Send Form Workflow (Risk Profiler / Onboarding / Combined)"
														>
															<FontAwesomeIcon icon={faPaperPlane} />
														</button>
														<button
															type="button"
															onClick={(e) => {
																e.stopPropagation();
																setSelectedClientForRemark(client);
																setRemarkText("");
																setFeedback({
																	type: "",
																	message: "",
																});
															}}
															class="w-7 h-7 rounded-lg bg-blue-50 hover:bg-[#032e92] text-[#032e92] hover:text-white flex items-center justify-center transition-colors text-xs cursor-pointer"
															title="Record / View Contact Remark"
														>
															<FontAwesomeIcon
																icon={faCommentDots}
															/>
														</button>

														{cleanPhone && (
															<>
																<a
																	href={`tel:${cleanPhone}`}
																	onClick={(e) =>
																		e.stopPropagation()
																	}
																	class="w-7 h-7 rounded-lg bg-gray-100 hover:bg-blue-50 text-gray-600 hover:text-[#032e92] flex items-center justify-center transition-colors text-xs"
																	title="Call Client"
																>
																	<FontAwesomeIcon
																		icon={faPhone}
																	/>
																</a>
																<button
																	type="button"
																	onClick={(e) => {
																		e.stopPropagation();
																		setSelectedClientForWhatsApp(
																			client
																		);
																	}}
																	class="w-7 h-7 rounded-lg bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white flex items-center justify-center transition-colors text-xs cursor-pointer"
																	title="Open Integrated WhatsApp Conversations"
																>
																	<FontAwesomeIcon
																		icon={faComments}
																	/>
																</button>
															</>
														)}
														<button
															type="button"
															onClick={(e) => {
																e.stopPropagation();
																setSelectedClientForConversations(
																	client
																);
																setFocusClientEmailComposer(true);
															}}
															class="w-7 h-7 rounded-lg bg-indigo-50 hover:bg-[#032e92] text-[#032e92] hover:text-white flex items-center justify-center transition-colors text-xs cursor-pointer"
															title="Open Integrated Email Conversations & Compose"
														>
															<FontAwesomeIcon icon={faEnvelope} />
														</button>
													</div>
												</td>
											</tr>
										);
									})
								)}
							</tbody>
						</table>
					</div>

					{/* Client Latest Remark Modal */}
					{selectedClientForRemark.value && (
						<div class="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
							<div class="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-gray-200 space-y-4">
								<div class="flex items-start justify-between gap-3">
									<div>
										<span class="font-mono text-[10px] text-gray-600 block">
											{selectedClientForRemark.value.name}
										</span>
										<h3 class="text-lg font-bold text-gray-900">
											{selectedClientForRemark.value.client_name}
										</h3>
									</div>
									<button
										type="button"
										onClick={() => setSelectedClientForRemark(null)}
										class="w-8 h-8 rounded-full flex items-center justify-center text-gray-600 hover:text-gray-900 hover:bg-gray-100 cursor-pointer"
									>
										<FontAwesomeIcon icon={faXmark} />
									</button>
								</div>

								{/* Overdue Warning Badge */}
								<div>
									{(() => {
										const contactInfo = getContactStatus(
											selectedClientForRemark.value.last_contacted_on,
											selectedClientForRemark.value.days_since_contact,
											selectedClientForRemark.value.is_contact_overdue
										);
										if (contactInfo.isOverdue) {
											return (
												<div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-amber-50 text-amber-800 border border-amber-300">
													<FontAwesomeIcon
														icon={faTriangleExclamation}
														class="text-amber-600"
													/>
													<span>{contactInfo.label}</span>
												</div>
											);
										}
										if (contactInfo.status === "never_contacted") {
											return (
												<div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium bg-gray-100 text-gray-600">
													<span>{contactInfo.label}</span>
												</div>
											);
										}
										return (
											<div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
												<span>{contactInfo.label}</span>
											</div>
										);
									})()}
								</div>

								{/* Current Latest Remark Box */}
								<div class="bg-slate-50 rounded-xl p-3.5 border border-gray-200 text-xs">
									<span class="text-[10px] font-bold text-gray-600 uppercase block mb-1">
										Current Latest Remark
									</span>
									{selectedClientForRemark.value.latest_remark ? (
										<div>
											<p class="text-gray-900 font-medium leading-relaxed whitespace-pre-wrap">
												"{selectedClientForRemark.value.latest_remark}"
											</p>
											<div class="mt-3 pt-2 border-t border-gray-200 flex items-center justify-between gap-3 text-xs text-gray-600 flex-wrap">
												<span class="flex items-center gap-1">
													<FontAwesomeIcon
														icon={faUser}
														class="text-gray-600 text-[10px]"
													/>
													<span>
														Contacted by:{" "}
														<strong class="text-gray-900">
															{selectedClientForRemark.value
																.last_contacted_by || "Unknown"}
														</strong>
													</span>
												</span>
												<span class="flex items-center gap-1">
													<FontAwesomeIcon
														icon={faClock}
														class="text-gray-600 text-[10px]"
													/>
													<span>
														{formatContactDate(
															selectedClientForRemark.value
																.last_contacted_on
														)}
													</span>
												</span>
											</div>
										</div>
									) : (
										<p class="text-gray-600 italic">
											No contact remark recorded yet.
										</p>
									)}
								</div>

								{/* Notifications */}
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
												feedback.value.type === "success"
													? faCheckCircle
													: faCircleExclamation
											}
										/>
										<span>{feedback.value.message}</span>
									</div>
								)}

								{/* Record New Remark Form */}
								<form onSubmit={handleSaveClientRemark} class="space-y-3 pt-1">
									<label class="block text-xs font-bold text-gray-900 uppercase">
										Record New Contact Remark
									</label>
									<textarea
										rows={3}
										value={remarkText.value}
										onInput={(e) => setRemarkText(e.target.value)}
										placeholder="Enter client portfolio review notes, follow-up call, or discussion outcome..."
										class="w-full text-xs p-3 rounded-xl border border-gray-200 focus:outline-hidden focus:border-[#032e92] focus:ring-1 focus:ring-[#032e92] transition-colors resize-none"
									/>
									<div class="flex items-center justify-end gap-2 pt-1">
										<button
											type="button"
											onClick={() => setSelectedClientForRemark(null)}
											class="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
										>
											Close
										</button>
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
						</div>
					)}

					<CrmSendFormModal
						isOpen={Boolean(selectedClientForForm.value)}
						onClose={() => setSelectedClientForForm(null)}
						record={selectedClientForForm.value || {}}
						referenceDoctype="Client"
						onFormSent={(res) => {
							setFeedback({
								type: "success",
								message:
									"Form link generated for " +
									(selectedClientForForm.value?.client_name || "client"),
							});
						}}
					/>

					{/* Client Email Conversations Modal */}
					{selectedClientForConversations.value && (
						<div class="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
							<div class="bg-white rounded-3xl max-w-3xl w-full p-6 shadow-2xl border border-gray-200 space-y-4 max-h-[90vh] flex flex-col">
								{/* Modal Header */}
								<div class="flex items-start justify-between gap-3 pb-3 border-b border-gray-100 shrink-0">
									<div class="flex items-center gap-3">
										<span class="w-10 h-10 rounded-2xl bg-blue-50 text-[#032e92] flex items-center justify-center text-sm font-bold">
											<FontAwesomeIcon icon={faEnvelope} />
										</span>
										<div>
											<h3 class="text-sm font-bold text-gray-900">
												Email Conversations ·{" "}
												{selectedClientForConversations.value.client_name}
											</h3>
											<div class="flex items-center gap-2 text-xs text-gray-600 mt-0.5">
												<span class="font-mono text-[10px] bg-gray-100 px-1.5 py-0.5 rounded text-gray-600">
													{selectedClientForConversations.value.name}
												</span>
												{selectedClientForConversations.value.email && (
													<span>
														·{" "}
														{
															selectedClientForConversations.value
																.email
														}
													</span>
												)}
											</div>
										</div>
									</div>
									<button
										type="button"
										onClick={() => setSelectedClientForConversations(null)}
										class="w-8 h-8 rounded-xl text-gray-600 hover:text-gray-900 hover:bg-gray-100 flex items-center justify-center transition-colors cursor-pointer"
									>
										<FontAwesomeIcon icon={faXmark} />
									</button>
								</div>

								{/* Modal Body: Reused CrmEmailConversations Component */}
								<div class="overflow-y-auto flex-1 pr-1 -mr-1">
									<CrmEmailConversations
										doctype="Client"
										docName={selectedClientForConversations.value.name}
										contactEmail={selectedClientForConversations.value.email}
										autoFocusComposer={focusClientEmailComposer.value}
									/>
								</div>

								{/* Modal Footer */}
								<div class="pt-3 border-t border-gray-100 flex items-center justify-end shrink-0">
									<button
										type="button"
										onClick={() => {
											setSelectedClientForConversations(null);
											setFocusClientEmailComposer(false);
										}}
										class="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
									>
										Close
									</button>
								</div>
							</div>
						</div>
					)}

					{/* Client WhatsApp Conversations Modal */}
					{selectedClientForWhatsApp.value && (
						<div class="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
							<div class="bg-white rounded-3xl max-w-3xl w-full p-6 shadow-2xl border border-gray-200 space-y-4 max-h-[90vh] flex flex-col">
								{/* Modal Header */}
								<div class="flex items-start justify-between gap-3 pb-3 border-b border-gray-100 shrink-0">
									<div class="flex items-center gap-3">
										<span class="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center text-sm font-bold">
											<FontAwesomeIcon icon={faComments} />
										</span>
										<div>
											<h3 class="text-sm font-bold text-gray-900">
												WhatsApp Conversations ·{" "}
												{selectedClientForWhatsApp.value.client_name}
											</h3>
											<div class="flex items-center gap-2 text-xs text-gray-600 mt-0.5">
												<span class="font-mono text-[10px] bg-gray-100 px-1.5 py-0.5 rounded text-gray-600">
													{selectedClientForWhatsApp.value.name}
												</span>
												{selectedClientForWhatsApp.value.mobile_no && (
													<span class="font-mono">
														· +
														{selectedClientForWhatsApp.value.mobile_no}
													</span>
												)}
											</div>
										</div>
									</div>
									<button
										type="button"
										onClick={() => setSelectedClientForWhatsApp(null)}
										class="w-8 h-8 rounded-xl text-gray-600 hover:text-gray-900 hover:bg-gray-100 flex items-center justify-center transition-colors cursor-pointer"
									>
										<FontAwesomeIcon icon={faXmark} />
									</button>
								</div>

								{/* Modal Body: Reused CrmWhatsAppConversations Component */}
								<div class="overflow-y-auto flex-1 pr-1 -mr-1">
									<CrmWhatsAppConversations
										doctype="Client"
										docName={selectedClientForWhatsApp.value.name}
										recipientPhone={selectedClientForWhatsApp.value.mobile_no}
										contactName={selectedClientForWhatsApp.value.client_name}
										autoFocusComposer={true}
									/>
								</div>

								{/* Modal Footer */}
								<div class="pt-3 border-t border-gray-100 flex items-center justify-end shrink-0">
									<button
										type="button"
										onClick={() => setSelectedClientForWhatsApp(null)}
										class="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
									>
										Close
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
export default CrmClientsView;
</script>
