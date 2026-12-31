<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faBuildingColumns,
	faCloudArrowUp,
	faFileCircleCheck,
	faTrashCan,
	faSpinner,
	faCircleCheck,
	faInfoCircle,
} from "@fortawesome/free-solid-svg-icons";
import { formWorkflowService } from "@site/services/formWorkflowService.js";
const BankDetailsSection = defineComponent({
	name: "BankDetailsSection",
	inheritAttrs: false,
	props: ["data", "onChange", "token", "errors"],
	setup(props) {
		const data = computed(() => (props.data === undefined ? {} : props.data));
		const onChange = computed(() => props.onChange);
		const token = computed(() => props.token);
		const errors = computed(() => (props.errors === undefined ? {} : props.errors));
		const lookupLoading = shallowRef(false);
		const setLookupLoading = updater(lookupLoading);
		const lookupResult = shallowRef(null);
		const setLookupResult = updater(lookupResult);
		const uploading = shallowRef(false);
		const setUploading = updater(uploading);
		const uploadError = shallowRef("");
		const setUploadError = updater(uploadError);
		return () => {
			const method = data.value.bank_entry_method || "Manual";
			const handleChange = (field, value) => {
				onChange.value && onChange.value(field, value);
			};
			const handleIfscBlur = async () => {
				const code = (data.value.bank_ifsc || "").trim().toUpperCase();
				if (!code || code.length !== 11) return;
				setLookupLoading(true);
				try {
					const res = await formWorkflowService.lookupIfsc(code);
					if (res.valid && res.bank) {
						setLookupResult(res);
						handleChange("bank_name", res.bank);
					} else {
						setLookupResult(null);
					}
				} catch {
					setLookupResult(null);
				} finally {
					setLookupLoading(false);
				}
			};
			const handleFileUpload = async (e) => {
				const file = e.target.files?.[0];
				if (!file) return;
				if (file.size > 5 * 1024 * 1024) {
					setUploadError("File size exceeds 5MB limit.");
					return;
				}
				setUploadError("");
				setUploading(true);
				try {
					const res = await formWorkflowService.uploadBankProof(token.value, file);
					handleChange("bank_proof_file", res.file_url);
					handleChange("bank_proof_filename", file.name);
				} catch (err) {
					setUploadError(err.message || "Failed to upload file");
				} finally {
					setUploading(false);
				}
			};
			const handleRemoveFile = () => {
				handleChange("bank_proof_file", "");
				handleChange("bank_proof_filename", "");
				setUploadError("");
			};
			return (
				<div class="space-y-6">
					<div class="border-b border-gray-100 pb-3 flex items-center justify-between flex-wrap gap-2">
						<div>
							<h2 class="text-base font-extrabold text-gray-900 flex items-center gap-2">
								<FontAwesomeIcon
									icon={faBuildingColumns}
									class="text-[#032e92] text-sm"
								/>
								<span>Section C: Bank Details</span>
							</h2>
							<p class="text-xs text-gray-600 mt-0.5">
								Registered bank account will be used for all investment settlements
								and redemptions.
							</p>
						</div>
					</div>

					{/* Method Selection Radio Cards */}
					<div>
						<label class="text-xs font-bold text-gray-900 block mb-2">
							How would you like to provide your bank details?{" "}
							<span class="text-red-500">*</span>
						</label>
						<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
							<button
								type="button"
								onClick={() => handleChange("bank_entry_method", "Manual")}
								class={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3.5 ${
									method === "Manual"
										? "border-[#032e92] bg-blue-50/60 ring-2 ring-blue-100 shadow-2xs"
										: "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50/60"
								}`}
							>
								<div
									class={`w-5 h-5 rounded-full border mt-0.5 flex items-center justify-center shrink-0 ${
										method === "Manual"
											? "border-[#032e92] bg-[#032e92]"
											: "border-gray-300 bg-white"
									}`}
								>
									{method === "Manual" && (
										<div class="w-2 h-2 rounded-full bg-white" />
									)}
								</div>
								<div>
									<span class="text-xs font-extrabold text-gray-900 block">
										Method 1 — Enter Bank Details Manually
									</span>
									<span class="text-xs text-gray-600 mt-0.5 block leading-relaxed">
										Provide your bank name, account number, and verified IFSC
										code.
									</span>
								</div>
							</button>

							<button
								type="button"
								onClick={() => handleChange("bank_entry_method", "Upload")}
								class={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3.5 ${
									method === "Upload"
										? "border-[#032e92] bg-blue-50/60 ring-2 ring-blue-100 shadow-2xs"
										: "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50/60"
								}`}
							>
								<div
									class={`w-5 h-5 rounded-full border mt-0.5 flex items-center justify-center shrink-0 ${
										method === "Upload"
											? "border-[#032e92] bg-[#032e92]"
											: "border-gray-300 bg-white"
									}`}
								>
									{method === "Upload" && (
										<div class="w-2 h-2 rounded-full bg-white" />
									)}
								</div>
								<div>
									<span class="text-xs font-extrabold text-gray-900 block">
										Method 2 — Upload Bank Proof Document
									</span>
									<span class="text-xs text-gray-600 mt-0.5 block leading-relaxed">
										Upload a scanned copy or photo of your cancelled cheque or
										bank passbook.
									</span>
								</div>
							</button>
						</div>
					</div>

					{/* METHOD 1: MANUAL BANK DETAILS */}
					{method === "Manual" && (
						<div class="bg-slate-50/60 p-5 rounded-2xl border border-gray-200/80 space-y-4">
							<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
								{/* IFSC Code */}
								<div>
									<div class="flex items-center justify-between mb-1.5">
										<label class="text-xs font-bold text-gray-900">
											Bank IFSC Code <span class="text-red-500">*</span>
										</label>
										{lookupLoading.value && (
											<span class="text-[10px] text-blue-700 font-semibold flex items-center gap-1">
												<FontAwesomeIcon
													icon={faSpinner}
													class="animate-spin"
												/>{" "}
												Verifying IFSC...
											</span>
										)}
									</div>
									<input
										type="text"
										maxLength={11}
										value={data.value.bank_ifsc || ""}
										onInput={(e) =>
											handleChange(
												"bank_ifsc",
												e.target.value.toUpperCase().trim()
											)
										}
										onBlur={handleIfscBlur}
										placeholder="e.g. HDFC0000001"
										class={`w-full text-xs font-bold uppercase px-3.5 py-2.5 rounded-xl border bg-white focus:outline-none focus:ring-2 transition-all ${
											errors.value.bank_ifsc
												? "border-red-400 focus:ring-red-200 text-red-950"
												: "border-gray-300 focus:border-[#032e92] focus:ring-blue-100 text-gray-900"
										}`}
									/>
									{lookupResult.value && lookupResult.value.bank && (
										<div class="mt-2 text-xs font-semibold text-emerald-800 bg-emerald-50 p-2 rounded-lg border border-emerald-200 flex items-center gap-1.5">
											<FontAwesomeIcon
												icon={faCircleCheck}
												class="text-emerald-600"
											/>
											<span>
												Verified:{" "}
												<strong>{lookupResult.value.bank}</strong> (
												{lookupResult.value.branch || "Branch"})
											</span>
										</div>
									)}
									{errors.value.bank_ifsc && (
										<p class="text-xs text-red-600 font-semibold mt-1">
											{errors.value.bank_ifsc}
										</p>
									)}
								</div>

								{/* Bank Name */}
								<div>
									<label class="text-xs font-bold text-gray-900 block mb-1.5">
										Bank Name <span class="text-red-500">*</span>
									</label>
									<input
										type="text"
										value={data.value.bank_name || ""}
										onInput={(e) => handleChange("bank_name", e.target.value)}
										placeholder="e.g. HDFC Bank"
										class={`w-full text-xs font-semibold px-3.5 py-2.5 rounded-xl border bg-white focus:outline-none focus:ring-2 transition-all ${
											errors.value.bank_name
												? "border-red-400 focus:ring-red-200 text-red-950"
												: "border-gray-300 focus:border-[#032e92] focus:ring-blue-100 text-gray-900"
										}`}
									/>
									{errors.value.bank_name && (
										<p class="text-xs text-red-600 font-semibold mt-1">
											{errors.value.bank_name}
										</p>
									)}
								</div>

								{/* Account Number */}
								<div>
									<label class="text-xs font-bold text-gray-900 block mb-1.5">
										Bank Account Number <span class="text-red-500">*</span>
									</label>
									<input
										type="text"
										value={data.value.bank_account_no || ""}
										onInput={(e) =>
											handleChange(
												"bank_account_no",
												e.target.value.replace(/\D/g, "")
											)
										}
										placeholder="Enter bank account number"
										class={`w-full text-xs font-semibold px-3.5 py-2.5 rounded-xl border bg-white focus:outline-none focus:ring-2 transition-all ${
											errors.value.bank_account_no
												? "border-red-400 focus:ring-red-200 text-red-950"
												: "border-gray-300 focus:border-[#032e92] focus:ring-blue-100 text-gray-900"
										}`}
									/>
									{errors.value.bank_account_no && (
										<p class="text-xs text-red-600 font-semibold mt-1">
											{errors.value.bank_account_no}
										</p>
									)}
								</div>

								{/* Confirm Account Number */}
								<div>
									<label class="text-xs font-bold text-gray-900 block mb-1.5">
										Confirm Bank Account Number{" "}
										<span class="text-red-500">*</span>
									</label>
									<input
										type="text"
										value={data.value.confirm_bank_account_no || ""}
										onInput={(e) =>
											handleChange(
												"confirm_bank_account_no",
												e.target.value.replace(/\D/g, "")
											)
										}
										placeholder="Re-enter bank account number"
										class={`w-full text-xs font-semibold px-3.5 py-2.5 rounded-xl border bg-white focus:outline-none focus:ring-2 transition-all ${
											errors.value.confirm_bank_account_no
												? "border-red-400 focus:ring-red-200 text-red-950"
												: "border-gray-300 focus:border-[#032e92] focus:ring-blue-100 text-gray-900"
										}`}
									/>
									{errors.value.confirm_bank_account_no && (
										<p class="text-xs text-red-600 font-semibold mt-1">
											{errors.value.confirm_bank_account_no}
										</p>
									)}
								</div>
							</div>
						</div>
					)}

					{/* METHOD 2: UPLOAD PROOF */}
					{method === "Upload" && (
						<div class="bg-slate-50/60 p-5 rounded-2xl border border-gray-200/80 space-y-4">
							<div class="text-xs text-gray-600 leading-relaxed">
								Please upload a clear scanned copy or high-resolution photo of
								either your <strong>Cancelled Cheque</strong> (with your printed
								name) or the{" "}
								<strong>
									First Page of your Bank Passbook / Recent Statement
								</strong>
								.
							</div>

							{!data.value.bank_proof_file ? (
								<label class="border-2 border-dashed border-gray-300 hover:border-[#032e92] bg-white rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-colors group">
									<input
										type="file"
										accept=".pdf,.png,.jpg,.jpeg"
										onChange={handleFileUpload}
										disabled={uploading.value}
										class="hidden"
									/>
									{uploading.value ? (
										<div class="flex flex-col items-center gap-2">
											<FontAwesomeIcon
												icon={faSpinner}
												class="animate-spin text-2xl text-[#032e92]"
											/>
											<span class="text-xs font-bold text-gray-900">
												Uploading Bank Document...
											</span>
										</div>
									) : (
										<div class="flex flex-col items-center gap-2">
											<div class="w-12 h-12 rounded-full bg-blue-50 text-[#032e92] flex items-center justify-center text-xl group-hover:scale-105 transition-transform">
												<FontAwesomeIcon icon={faCloudArrowUp} />
											</div>
											<span class="text-xs font-bold text-gray-900 mt-1">
												Click to browse or drop document here
											</span>
											<span class="text-xs text-gray-600">
												Supported formats: PDF, PNG, JPG, JPEG (Max 5MB)
											</span>
										</div>
									)}
								</label>
							) : (
								<div class="bg-white border border-emerald-200 rounded-2xl p-4 flex items-center justify-between gap-3 shadow-2xs">
									<div class="flex items-center gap-3">
										<div class="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center text-lg">
											<FontAwesomeIcon icon={faFileCircleCheck} />
										</div>
										<div>
											<span class="text-xs font-bold text-gray-900 block truncate max-w-xs">
												{data.value.bank_proof_filename ||
													"Uploaded Bank Proof Document"}
											</span>
											<span class="text-xs font-semibold text-emerald-700 flex items-center gap-1 mt-0.5">
												<FontAwesomeIcon
													icon={faCircleCheck}
													class="text-[10px]"
												/>
												Uploaded successfully
											</span>
										</div>
									</div>
									<button
										type="button"
										onClick={handleRemoveFile}
										class="px-3 py-1.5 rounded-lg text-xs font-bold text-red-600 hover:bg-red-50 transition-colors flex items-center gap-1.5 cursor-pointer"
									>
										<FontAwesomeIcon icon={faTrashCan} />
										<span>Remove</span>
									</button>
								</div>
							)}

							{uploadError.value && (
								<p class="text-xs text-red-600 font-semibold">
									{uploadError.value}
								</p>
							)}
							{errors.value.bank_proof_file && (
								<p class="text-xs text-red-600 font-semibold">
									{errors.value.bank_proof_file}
								</p>
							)}
						</div>
					)}

					{/* Compliance Notice */}
					<div class="flex items-start gap-2.5 p-3.5 bg-amber-50/60 rounded-xl border border-amber-200/70 text-xs text-amber-900 leading-relaxed">
						<FontAwesomeIcon icon={faInfoCircle} class="text-amber-700 mt-0.5" />
						<span>
							<strong>Verification Notice:</strong> Bank account details and uploaded
							documents will be verified by our compliance operations desk against
							regulatory depository standards prior to transaction execution. Format
							validation does not constitute final verification.
						</span>
					</div>
				</div>
			);
		};
	},
});
export default BankDetailsSection;
</script>
