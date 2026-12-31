<script lang="jsx">
import { computed, defineComponent, shallowRef } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import { motion, AnimatePresence } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faXmark,
	faLink,
	faMagnifyingGlass,
	faSpinner,
	faCheckCircle,
	faTriangleExclamation,
	faPhone,
	faEnvelope,
	faIdCard,
	faArrowUpRightFromSquare,
	faBuilding,
	faUser,
	faCheck,
} from "@fortawesome/free-solid-svg-icons";
import { crmService } from "@site/services/crmService.js";
const CrmMapToClientModal = defineComponent({
	name: "CrmMapToClientModal",
	inheritAttrs: false,
	props: ["isOpen", "onClose", "leadData", "onMapped", "onOpenClientProfile"],
	setup(props) {
		const isOpen = computed(() => props.isOpen);
		const onClose = computed(() => props.onClose);
		const leadData = computed(() => props.leadData);
		const onMapped = computed(() => props.onMapped);
		const onOpenClientProfile = computed(() => props.onOpenClientProfile);
		const loading = shallowRef(false);
		const setLoading = updater(loading);
		const searchQuery = shallowRef("");
		const setSearchQuery = updater(searchQuery);
		const suggestedClients = shallowRef([]);
		const setSuggestedClients = updater(suggestedClients);
		const searchResults = shallowRef([]);
		const setSearchResults = updater(searchResults);
		const selectedClient = shallowRef(null);
		const setSelectedClient = updater(selectedClient);
		const confirming = shallowRef(false);
		const setConfirming = updater(confirming);
		const submitting = shallowRef(false);
		const setSubmitting = updater(submitting);
		const error = shallowRef("");
		const setError = updater(error);
		const successResult = shallowRef(null);
		const setSuccessResult = updater(successResult);
		onDependencies(
			() => {
				if (!isOpen.value || !leadData.value?.name) return;
				setSearchQuery("");
				setSelectedClient(null);
				setConfirming(false);
				setError("");
				setSuccessResult(null);
				loadSuggestions("");
			},
			() => [isOpen.value, leadData.value?.name]
		);
		const loadSuggestions = async (q = "") => {
			if (!leadData.value?.name) return;
			setLoading(true);
			setError("");
			try {
				const res = await crmService.searchClientsForMapping(leadData.value.name, q);
				setSuggestedClients(res.suggested || []);
				setSearchResults(res.results || []);
			} catch (err) {
				setError(err.message || "Failed to search clients.");
			} finally {
				setLoading(false);
			}
		};
		return () => {
			const handleSearchChange = (e) => {
				const val = e.target.value;
				setSearchQuery(val);
				if (val.trim().length >= 2 || val.trim().length === 0) {
					loadSuggestions(val.trim());
				}
			};
			const handleSelectClient = (client) => {
				if (client.is_current) {
					setError("This lead is already mapped to this client.");
					return;
				}
				setError("");
				setSelectedClient(client);
				setConfirming(true);
			};
			const handleConfirmMapping = async () => {
				if (!selectedClient.value || !leadData.value?.name) return;
				setSubmitting(true);
				setError("");
				try {
					const res = await crmService.mapLeadToClient(
						leadData.value.name,
						selectedClient.value.name
					);
					setSuccessResult({
						client_id: selectedClient.value.name,
						client_name: selectedClient.value.client_name,
						message: res.message || "Lead mapped successfully!",
					});
					if (onMapped.value) {
						onMapped.value({
							...leadData.value,
							client: selectedClient.value.name,
							client_name: selectedClient.value.client_name,
						});
					}
				} catch (err) {
					setError(err.message || "Failed to map lead to client.");
				} finally {
					setSubmitting(false);
				}
			};
			if (!isOpen.value) return null;
			return (
				<AnimatePresence>
					<div class="fixed inset-0 z-50 flex items-center justify-center p-4">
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
							onClick={() => (!submitting.value ? onClose.value() : null)}
							class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
						/>

						{/* Modal Window */}
						<motion.div
							initial={{
								opacity: 0,
								scale: 0.96,
								y: 12,
							}}
							animate={{
								opacity: 1,
								scale: 1,
								y: 0,
							}}
							exit={{
								opacity: 0,
								scale: 0.96,
								y: 12,
							}}
							class="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden z-10 flex flex-col max-h-[90vh]"
						>
							{/* Header */}
							<div class="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-blue-50/60 to-slate-50/40">
								<div class="flex items-center gap-3">
									<span class="w-10 h-10 rounded-2xl bg-[#032e92]/10 text-[#032e92] flex items-center justify-center text-base">
										<FontAwesomeIcon icon={faLink} />
									</span>
									<div>
										<h3 class="text-base font-bold text-gray-900">
											Map to Existing Client
										</h3>
										<p class="text-xs text-gray-600">
											Link{" "}
											<span class="font-semibold text-gray-900">
												{leadData.value?.lead_name}
											</span>{" "}
											(
											{leadData.value?.product_interest ||
												"General Opportunity"}
											) to an existing client profile
										</p>
									</div>
								</div>

								<button
									onClick={onClose.value}
									disabled={submitting.value}
									class="w-8 h-8 rounded-xl text-gray-600 hover:text-gray-900 hover:bg-gray-100 flex items-center justify-center transition-colors cursor-pointer"
								>
									<FontAwesomeIcon icon={faXmark} />
								</button>
							</div>

							{/* Body Content */}
							<div class="p-6 overflow-y-auto flex-1 space-y-5">
								{/* Success State */}
								{successResult.value ? (
									<div class="py-8 text-center space-y-4">
										<div class="w-16 h-16 mx-auto rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-2xl shadow-inner">
											<FontAwesomeIcon icon={faCheckCircle} />
										</div>
										<div>
											<h4 class="text-base font-bold text-gray-900">
												Successfully Mapped!
											</h4>
											<p class="text-xs text-gray-600 mt-1 max-w-md mx-auto">
												Lead{" "}
												<span class="font-semibold text-gray-900">
													{leadData.value?.lead_name}
												</span>{" "}
												is now linked to client{" "}
												<span class="font-semibold text-gray-900">
													{successResult.value.client_name}
												</span>{" "}
												({successResult.value.client_id}).
											</p>
											<p class="text-xs text-gray-600 mt-2">
												Lead conversations remain isolated to this lead
												while being aggregated on the client’s profile.
											</p>
										</div>

										<div class="pt-4 flex items-center justify-center gap-3">
											{onOpenClientProfile.value && (
												<button
													type="button"
													onClick={() => {
														onClose.value();
														onOpenClientProfile.value(
															successResult.value.client_id
														);
													}}
													class="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#032e92] hover:bg-[#021d63] text-white flex items-center gap-2 shadow-sm cursor-pointer transition-colors"
												>
													<span>Open Client Profile</span>
													<FontAwesomeIcon
														icon={faArrowUpRightFromSquare}
														class="text-xs"
													/>
												</button>
											)}
											<button
												type="button"
												onClick={onClose.value}
												class="px-4 py-2.5 rounded-xl text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-900 cursor-pointer transition-colors"
											>
												Stay on Lead
											</button>
										</div>
									</div>
								) : confirming.value &&
								  selectedClient.value /* Confirmation Screen */ ? (
									<div class="space-y-4">
										<div class="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 text-amber-900 flex items-start gap-3">
											<FontAwesomeIcon
												icon={faTriangleExclamation}
												class="text-amber-600 mt-0.5"
											/>
											<div class="text-xs space-y-1">
												<p class="font-bold">Confirm Client Mapping</p>
												<p class="text-amber-800 leading-relaxed">
													You are about to map this opportunity (
													<strong>
														{leadData.value?.product_interest ||
															"Opportunity"}
													</strong>
													) to{" "}
													<strong>
														{selectedClient.value.client_name}
													</strong>{" "}
													({selectedClient.value.name}).
												</p>
												<p class="text-amber-700 text-xs leading-relaxed">
													• The lead's opportunity details and
													interaction timeline will remain independent.
													<br />
													• The client's existing identity, KYC, and
													portfolio data will NOT be overwritten.
													<br />• Conversations will be aggregated on the
													client profile with clear attribution.
												</p>
											</div>
										</div>

										{/* Target Client Summary Card */}
										<div class="p-4 rounded-2xl border border-blue-200 bg-blue-50/40 space-y-2">
											<div class="flex items-center justify-between">
												<div class="flex items-center gap-2">
													<span class="w-7 h-7 rounded-lg bg-[#032e92] text-white flex items-center justify-center text-xs">
														<FontAwesomeIcon
															icon={
																selectedClient.value
																	.client_type === "Organization"
																	? faBuilding
																	: faUser
															}
														/>
													</span>
													<div>
														<h4 class="text-sm font-bold text-gray-900">
															{selectedClient.value.client_name}
														</h4>
														<p class="text-xs text-gray-600 font-mono">
															{selectedClient.value.name}
														</p>
													</div>
												</div>
												<span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
													{selectedClient.value.kyc_status}
												</span>
											</div>

											<div class="grid grid-cols-2 gap-2 pt-2 border-t border-blue-100 text-xs text-gray-600">
												<div>
													<span class="text-gray-600">Mobile: </span>
													<span class="font-medium text-gray-900">
														{selectedClient.value.mobile_no || "N/A"}
													</span>
												</div>
												<div>
													<span class="text-gray-600">Email: </span>
													<span class="font-medium text-gray-900">
														{selectedClient.value.email || "N/A"}
													</span>
												</div>
												<div>
													<span class="text-gray-600">PAN: </span>
													<span class="font-mono font-medium text-gray-900">
														{selectedClient.value.pan || "N/A"}
													</span>
												</div>
												<div>
													<span class="text-gray-600">
														Risk Profile:{" "}
													</span>
													<span class="font-medium text-gray-900">
														{selectedClient.value.risk_profile ||
															"Not Assessed"}
													</span>
												</div>
											</div>
										</div>

										{error.value && (
											<div class="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
												{error.value}
											</div>
										)}

										{/* Actions */}
										<div class="flex items-center justify-end gap-2.5 pt-2">
											<button
												type="button"
												onClick={() => {
													setConfirming(false);
													setSelectedClient(null);
												}}
												disabled={submitting.value}
												class="px-4 py-2 rounded-xl text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-900 cursor-pointer transition-colors"
											>
												Back to Search
											</button>
											<button
												type="button"
												onClick={handleConfirmMapping}
												disabled={submitting.value}
												class="px-4 py-2 rounded-xl text-xs font-bold bg-[#032e92] hover:bg-[#021d63] text-white flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50 transition-colors"
											>
												{submitting.value ? (
													<>
														<FontAwesomeIcon
															icon={faSpinner}
															class="animate-spin text-xs"
														/>
														<span>Mapping Lead...</span>
													</>
												) : (
													<>
														<FontAwesomeIcon
															icon={faCheck}
															class="text-xs"
														/>
														<span>Confirm & Map</span>
													</>
												)}
											</button>
										</div>
									</div> /* Search & Candidate Selection View */
								) : (
									<div class="space-y-5">
										{/* Search Bar */}
										<div class="relative">
											<FontAwesomeIcon
												icon={faMagnifyingGlass}
												class="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-600 text-xs"
											/>
											<input
												type="text"
												value={searchQuery.value}
												onInput={handleSearchChange}
												placeholder="Search by Client Name, Phone, Email, PAN, or Client ID..."
												class="w-full bg-[#f8fafc] border border-gray-200 rounded-xl pl-9 pr-4 py-2.5 text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#032e92]/20 focus:border-[#032e92] transition-all"
											/>
											{loading.value && (
												<FontAwesomeIcon
													icon={faSpinner}
													class="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-600 animate-spin text-xs"
												/>
											)}
										</div>

										{error.value && (
											<div class="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
												{error.value}
											</div>
										)}

										{/* Section A: Suggested Matches */}
										{suggestedClients.value.length > 0 &&
											!searchQuery.value.trim() && (
												<div class="space-y-2.5">
													<div class="flex items-center justify-between">
														<h4 class="text-xs font-bold text-gray-900 uppercase flex items-center gap-1.5">
															<span class="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
															<span>
																Suggested Matches (
																{suggestedClients.value.length})
															</span>
														</h4>
														<span class="text-xs text-gray-600">
															Based on Lead phone, email, or name
														</span>
													</div>

													<div class="space-y-2 max-h-60 overflow-y-auto pr-1">
														{suggestedClients.value.map((client) => (
															<ClientCandidateCard
																key={client.name}
																client={client}
																onSelect={handleSelectClient}
															/>
														))}
													</div>
												</div>
											)}

										{/* Section B: Search Results */}
										{searchQuery.value.trim() && (
											<div class="space-y-2.5">
												<h4 class="text-xs font-bold text-gray-900 uppercase">
													Search Results ({searchResults.value.length})
												</h4>

												{searchResults.value.length === 0 &&
												!loading.value ? (
													<div class="py-8 text-center text-xs text-gray-600">
														No matching clients found for "
														{searchQuery.value}".
													</div>
												) : (
													<div class="space-y-2 max-h-72 overflow-y-auto pr-1">
														{searchResults.value.map((client) => (
															<ClientCandidateCard
																key={client.name}
																client={client}
																onSelect={handleSelectClient}
															/>
														))}
													</div>
												)}
											</div>
										)}

										{/* Empty State when no query and no suggestions */}
										{!loading.value &&
											suggestedClients.value.length === 0 &&
											!searchQuery.value.trim() && (
												<div class="py-8 text-center text-xs text-gray-600 space-y-1">
													<p class="font-semibold text-gray-900">
														No automatic matches found
													</p>
													<p class="text-gray-600">
														Use the search bar above to look up
														existing clients by name, phone, email, or
														PAN.
													</p>
												</div>
											)}
									</div>
								)}
							</div>

							{/* Footer Notice */}
							<div class="px-6 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-xs text-gray-600">
								<span>
									Linking maintains a single client identity while preserving
									distinct lead pipelines.
								</span>
								<button
									type="button"
									onClick={onClose.value}
									disabled={submitting.value}
									class="text-gray-600 hover:text-gray-900 font-semibold cursor-pointer"
								>
									Cancel
								</button>
							</div>
						</motion.div>
					</div>
				</AnimatePresence>
			);
		};
	},
});
export default CrmMapToClientModal;
const ClientCandidateCard = defineComponent({
	name: "ClientCandidateCard",
	inheritAttrs: false,
	props: ["client", "onSelect"],
	setup(props) {
		const client = computed(() => props.client);
		const onSelect = computed(() => props.onSelect);
		return () => {
			const isCurrent = Boolean(client.value.is_current);
			return (
				<div
					onClick={() => (!isCurrent ? onSelect.value(client.value) : null)}
					class={`p-3.5 rounded-2xl border transition-all text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
						isCurrent
							? "bg-gray-50 border-gray-200 opacity-60 cursor-not-allowed"
							: "bg-white border-gray-200 hover:border-[#032e92]/50 hover:bg-blue-50/30 cursor-pointer shadow-2xs hover:shadow-xs"
					}`}
				>
					<div class="space-y-1 min-w-0">
						<div class="flex items-center gap-2 flex-wrap">
							<span class="font-bold text-xs text-gray-900 truncate">
								{client.value.client_name}
							</span>
							<span class="text-[10px] font-mono text-gray-600 bg-gray-100 px-1.5 py-0.5 rounded">
								{client.value.name}
							</span>
							{client.value.match_reason && (
								<span class="text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full">
									{client.value.match_reason}
								</span>
							)}
							{isCurrent && (
								<span class="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
									Currently Linked
								</span>
							)}
						</div>

						<div class="flex items-center gap-x-4 gap-y-1 flex-wrap text-xs text-gray-600">
							{client.value.mobile_no && (
								<span class="inline-flex items-center gap-1">
									<FontAwesomeIcon
										icon={faPhone}
										class="text-gray-600 text-[10px]"
									/>
									<span>{client.value.mobile_no}</span>
								</span>
							)}
							{client.value.email && (
								<span class="inline-flex items-center gap-1">
									<FontAwesomeIcon
										icon={faEnvelope}
										class="text-gray-600 text-[10px]"
									/>
									<span class="truncate max-w-[160px]">
										{client.value.email}
									</span>
								</span>
							)}
							{client.value.pan && (
								<span class="inline-flex items-center gap-1 font-mono text-[10px] bg-slate-100 px-1.5 py-0.2 rounded text-slate-700">
									<FontAwesomeIcon
										icon={faIdCard}
										class="text-slate-400 text-[9px]"
									/>
									<span>PAN: {client.value.pan}</span>
								</span>
							)}
						</div>

						<div class="flex items-center gap-2 text-[10px] text-gray-600 pt-0.5">
							<span>
								KYC:{" "}
								<strong class="text-gray-900">{client.value.kyc_status}</strong>
							</span>
							<span>•</span>
							<span>
								Risk:{" "}
								<strong class="text-gray-900">{client.value.risk_profile}</strong>
							</span>
							{client.value.linked_leads_count > 0 && (
								<>
									<span>•</span>
									<span class="text-[#032e92] font-semibold">
										{client.value.linked_leads_count} other lead
										{client.value.linked_leads_count > 1 ? "s" : ""}
									</span>
								</>
							)}
						</div>
					</div>

					<div class="shrink-0 self-end sm:self-center">
						{isCurrent ? (
							<span class="text-xs text-gray-600 font-semibold px-3 py-1.5">
								Already Mapped
							</span>
						) : (
							<button
								type="button"
								onClick={(e) => {
									e.stopPropagation();
									onSelect.value(client.value);
								}}
								class="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#032e92] hover:bg-[#021d63] text-white transition-colors cursor-pointer shadow-2xs"
							>
								Select & Map
							</button>
						)}
					</div>
				</div>
			);
		};
	},
});
</script>
