<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faCheckCircle,
	faPenToSquare,
	faUser,
	faUsers,
	faBuildingColumns,
	faShieldHalved,
	faTriangleExclamation,
	faLock,
	faSpinner,
} from "@fortawesome/free-solid-svg-icons";
const FormReviewSection = defineComponent({
	name: "FormReviewSection",
	inheritAttrs: false,
	props: [
		"personalData",
		"riskAnswers",
		"riskQuestions",
		"nomineeData",
		"bankData",
		"workflowType",
		"onJumpToStep",
		"onSubmit",
		"submitting",
		"missingErrors",
	],
	setup(props) {
		const personalData = computed(() =>
			props.personalData === undefined ? {} : props.personalData
		);
		const riskAnswers = computed(() =>
			props.riskAnswers === undefined ? {} : props.riskAnswers
		);
		const riskQuestions = computed(() =>
			props.riskQuestions === undefined ? [] : props.riskQuestions
		);
		const nomineeData = computed(() =>
			props.nomineeData === undefined ? {} : props.nomineeData
		);
		const bankData = computed(() => (props.bankData === undefined ? {} : props.bankData));
		const workflowType = computed(() =>
			props.workflowType === undefined ? "combined_onboarding" : props.workflowType
		);
		const onJumpToStep = computed(() => props.onJumpToStep);
		const onSubmit = computed(() => props.onSubmit);
		const submitting = computed(() =>
			props.submitting === undefined ? false : props.submitting
		);
		const missingErrors = computed(() =>
			props.missingErrors === undefined ? [] : props.missingErrors
		);
		const agreedToTerms = shallowRef(false);
		const setAgreedToTerms = updater(agreedToTerms);
		const consentError = shallowRef("");
		const setConsentError = updater(consentError);
		return () => {
			const handleSubmit = (e) => {
				e.preventDefault();
				if (!agreedToTerms.value) {
					setConsentError("Please review and accept the declaration to submit.");
					return;
				}
				setConsentError("");
				onSubmit.value && onSubmit.value();
			};
			const hasPersonal = workflowType.value !== "risk_profiler";
			const hasRisk = workflowType.value !== "client_onboarding";
			const hasNominee = workflowType.value !== "risk_profiler";
			const hasBank = workflowType.value !== "risk_profiler";
			return (
				<div class="space-y-6">
					<div class="border-b border-gray-100 pb-3">
						<h2 class="text-base font-extrabold text-gray-900 flex items-center gap-2">
							<FontAwesomeIcon icon={faCheckCircle} class="text-[#032e92] text-sm" />
							<span>Section D: Review Your Information & Submit</span>
						</h2>
						<p class="text-xs text-gray-600 mt-0.5">
							Please verify all details carefully before final submission. Click
							"Edit" on any section if you need to make changes.
						</p>
					</div>

					{missingErrors.value.length > 0 && (
						<div class="bg-red-50 border border-red-200 rounded-2xl p-4 text-xs text-red-900 space-y-1">
							<div class="flex items-center gap-2 font-bold text-red-800">
								<FontAwesomeIcon icon={faTriangleExclamation} />
								<span>
									Please complete the following mandatory fields before
									submitting:
								</span>
							</div>
							<ul class="list-disc list-inside text-xs space-y-0.5 pt-1 text-red-700">
								{missingErrors.value.map((err, idx) => (
									<li key={idx}>{err}</li>
								))}
							</ul>
						</div>
					)}

					{/* 1. PERSONAL DETAILS SUMMARY */}
					{hasPersonal && (
						<div class="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 space-y-3">
							<div class="flex items-center justify-between pb-2 border-b border-gray-100">
								<h3 class="text-xs font-extrabold text-gray-900 flex items-center gap-2 uppercase tracking-wide">
									<FontAwesomeIcon icon={faUser} class="text-[#032e92]" />
									<span>Personal & KYC Details</span>
								</h3>
								{onJumpToStep.value && (
									<button
										type="button"
										onClick={() => onJumpToStep.value("personal")}
										class="text-xs font-bold text-[#032e92] hover:underline flex items-center gap-1 cursor-pointer"
									>
										<FontAwesomeIcon icon={faPenToSquare} />
										<span>Edit</span>
									</button>
								)}
							</div>

							<div class="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
								<div>
									<span class="text-gray-600 block text-[10px] uppercase font-bold">
										Full Name
									</span>
									<span class="font-bold text-gray-900">
										{personalData.value.full_name || "—"}
									</span>
								</div>
								<div>
									<span class="text-gray-600 block text-[10px] uppercase font-bold">
										PAN
									</span>
									<span class="font-bold text-gray-900 uppercase">
										{personalData.value.pan || "—"}
									</span>
								</div>
								<div>
									<span class="text-gray-600 block text-[10px] uppercase font-bold">
										Date of Birth
									</span>
									<span class="font-bold text-gray-900">
										{personalData.value.dob || "—"}
									</span>
								</div>
								<div>
									<span class="text-gray-600 block text-[10px] uppercase font-bold">
										Mobile Number
									</span>
									<span class="font-bold text-gray-900">
										{personalData.value.mobile_no || "—"}
									</span>
								</div>
								<div>
									<span class="text-gray-600 block text-[10px] uppercase font-bold">
										Email Address
									</span>
									<span class="font-bold text-gray-900 truncate block">
										{personalData.value.email || "—"}
									</span>
								</div>
								<div>
									<span class="text-gray-600 block text-[10px] uppercase font-bold">
										Gender
									</span>
									<span class="font-bold text-gray-900">
										{personalData.value.gender || "—"}
									</span>
								</div>
								<div>
									<span class="text-gray-600 block text-[10px] uppercase font-bold">
										Place of Birth
									</span>
									<span class="font-bold text-gray-900">
										{personalData.value.place_of_birth ||
											personalData.value.city ||
											"—"}
									</span>
								</div>
								<div>
									<span class="text-gray-600 block text-[10px] uppercase font-bold">
										Occupation
									</span>
									<span class="font-bold text-gray-900">
										{personalData.value.occupation || "—"}
									</span>
								</div>
								<div>
									<span class="text-gray-600 block text-[10px] uppercase font-bold">
										Income Slab
									</span>
									<span class="font-bold text-gray-900">
										{personalData.value.income_slab || "—"}
									</span>
								</div>
								<div class="col-span-2 sm:col-span-3">
									<span class="text-gray-600 block text-[10px] uppercase font-bold">
										Address
									</span>
									<span class="font-bold text-gray-900">
										{personalData.value.address ||
											personalData.value.address_line1 ||
											"—"}
										{personalData.value.city
											? `, ${personalData.value.city}`
											: ""}
										{personalData.value.state
											? `, ${personalData.value.state}`
											: ""}
										{personalData.value.pincode
											? ` - ${personalData.value.pincode}`
											: ""}
									</span>
								</div>
							</div>
						</div>
					)}

					{/* 2. RISK ASSESSMENT SUMMARY */}
					{hasRisk && (
						<div class="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 space-y-3">
							<div class="flex items-center justify-between pb-2 border-b border-gray-100">
								<h3 class="text-xs font-extrabold text-gray-900 flex items-center gap-2 uppercase tracking-wide">
									<FontAwesomeIcon
										icon={faShieldHalved}
										class="text-[#032e92]"
									/>
									<span>Financial Risk Assessment Answers</span>
								</h3>
								{onJumpToStep.value && (
									<button
										type="button"
										onClick={() => onJumpToStep.value("risk")}
										class="text-xs font-bold text-[#032e92] hover:underline flex items-center gap-1 cursor-pointer"
									>
										<FontAwesomeIcon icon={faPenToSquare} />
										<span>Edit</span>
									</button>
								)}
							</div>

							<div class="space-y-2 text-xs">
								{riskQuestions.value.map((q) => {
									const ansText =
										typeof riskAnswers.value[q.id] === "string"
											? riskAnswers.value[q.id]
											: riskAnswers.value[q.id]?.selectedOptionText ||
											  "Not answered";
									return (
										<div
											key={q.id}
											class="p-2.5 rounded-xl bg-slate-50 flex items-start justify-between gap-3"
										>
											<span class="text-gray-600 font-medium text-xs leading-snug">
												Q{q.id}. {q.title}
											</span>
											<span class="font-bold text-gray-900 text-right text-xs shrink-0">
												{ansText}
											</span>
										</div>
									);
								})}
							</div>
						</div>
					)}

					{/* 3. NOMINEE DETAILS SUMMARY */}
					{hasNominee && (
						<div class="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 space-y-3">
							<div class="flex items-center justify-between pb-2 border-b border-gray-100">
								<h3 class="text-xs font-extrabold text-gray-900 flex items-center gap-2 uppercase tracking-wide">
									<FontAwesomeIcon icon={faUsers} class="text-[#032e92]" />
									<span>Nominee Details</span>
								</h3>
								{onJumpToStep.value && (
									<button
										type="button"
										onClick={() => onJumpToStep.value("nominee")}
										class="text-xs font-bold text-[#032e92] hover:underline flex items-center gap-1 cursor-pointer"
									>
										<FontAwesomeIcon icon={faPenToSquare} />
										<span>Edit</span>
									</button>
								)}
							</div>

							<div class="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
								<div>
									<span class="text-gray-600 block text-[10px] uppercase font-bold">
										Nominee Name
									</span>
									<span class="font-bold text-gray-900">
										{nomineeData.value.nominee_name || "—"}
									</span>
								</div>
								<div>
									<span class="text-gray-600 block text-[10px] uppercase font-bold">
										Relationship
									</span>
									<span class="font-bold text-gray-900">
										{nomineeData.value.nominee_relationship || "—"}
									</span>
								</div>
								<div>
									<span class="text-gray-600 block text-[10px] uppercase font-bold">
										Date of Birth
									</span>
									<span class="font-bold text-gray-900">
										{nomineeData.value.nominee_dob || "—"}
									</span>
								</div>
								<div>
									<span class="text-gray-600 block text-[10px] uppercase font-bold">
										Is Minor
									</span>
									<span class="font-bold text-gray-900">
										{nomineeData.value.is_nominee_minor
											? "Yes (Minor)"
											: "No (Major)"}
									</span>
								</div>
								{nomineeData.value.is_nominee_minor && (
									<>
										<div>
											<span class="text-gray-600 block text-[10px] uppercase font-bold">
												Guardian Name
											</span>
											<span class="font-bold text-gray-900">
												{nomineeData.value.guardian_name || "—"}
											</span>
										</div>
										<div>
											<span class="text-gray-600 block text-[10px] uppercase font-bold">
												Guardian Relation
											</span>
											<span class="font-bold text-gray-900">
												{nomineeData.value.guardian_relationship || "—"}
											</span>
										</div>
									</>
								)}
								<div class="col-span-2 sm:col-span-3">
									<span class="text-gray-600 block text-[10px] uppercase font-bold">
										Nominee Address
									</span>
									<span class="font-bold text-gray-900">
										{nomineeData.value.nominee_address || "—"}
									</span>
								</div>
							</div>
						</div>
					)}

					{/* 4. BANK DETAILS SUMMARY */}
					{hasBank && (
						<div class="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 space-y-3">
							<div class="flex items-center justify-between pb-2 border-b border-gray-100">
								<h3 class="text-xs font-extrabold text-gray-900 flex items-center gap-2 uppercase tracking-wide">
									<FontAwesomeIcon
										icon={faBuildingColumns}
										class="text-[#032e92]"
									/>
									<span>Bank Details</span>
								</h3>
								{onJumpToStep.value && (
									<button
										type="button"
										onClick={() => onJumpToStep.value("bank")}
										class="text-xs font-bold text-[#032e92] hover:underline flex items-center gap-1 cursor-pointer"
									>
										<FontAwesomeIcon icon={faPenToSquare} />
										<span>Edit</span>
									</button>
								)}
							</div>

							<div class="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
								<div>
									<span class="text-gray-600 block text-[10px] uppercase font-bold">
										Entry Method
									</span>
									<span class="font-bold text-gray-900">
										{bankData.value.bank_entry_method === "Upload"
											? "Upload Bank Proof"
											: "Manual Entry"}
									</span>
								</div>
								{bankData.value.bank_entry_method === "Upload" ? (
									<div class="col-span-2">
										<span class="text-gray-600 block text-[10px] uppercase font-bold">
											Uploaded Document
										</span>
										<span class="font-bold text-emerald-700">
											{bankData.value.bank_proof_filename ||
												"Bank Cheque / Passbook Uploaded"}
										</span>
									</div>
								) : (
									<>
										<div>
											<span class="text-gray-600 block text-[10px] uppercase font-bold">
												Bank Name
											</span>
											<span class="font-bold text-gray-900">
												{bankData.value.bank_name || "—"}
											</span>
										</div>
										<div>
											<span class="text-gray-600 block text-[10px] uppercase font-bold">
												IFSC Code
											</span>
											<span class="font-bold text-gray-900 uppercase">
												{bankData.value.bank_ifsc || "—"}
											</span>
										</div>
										<div>
											<span class="text-gray-600 block text-[10px] uppercase font-bold">
												Account Number
											</span>
											<span class="font-bold text-gray-900">
												{bankData.value.bank_account_no
													? `•••• •••• ${bankData.value.bank_account_no.slice(
															-4
													  )}`
													: "—"}
											</span>
										</div>
									</>
								)}
							</div>
						</div>
					)}

					{/* CONSENT & DECLARATION */}
					<div class="bg-blue-50/70 border border-blue-200 rounded-2xl p-4 sm:p-5 space-y-3">
						<label class="flex items-start gap-3 cursor-pointer">
							<input
								type="checkbox"
								checked={agreedToTerms.value}
								onChange={(e) => {
									setAgreedToTerms(e.target.checked);
									if (e.target.checked) setConsentError("");
								}}
								class="w-4 h-4 text-[#032e92] rounded mt-0.5"
							/>
							<div class="text-xs text-gray-900 leading-relaxed">
								<strong class="block text-gray-950 font-bold mb-0.5">
									Investor Declaration & Electronic Consent
								</strong>
								I hereby declare that all information furnished above is complete,
								correct, and true to the best of my knowledge. I authorize KNAPS
								and its AMFI-registered partners to process my investment profile,
								KYC records, nomination details, and bank account in accordance
								with SEBI and AMFI regulations.
							</div>
						</label>
						{consentError.value && (
							<p class="text-xs text-red-600 font-semibold">{consentError.value}</p>
						)}
					</div>

					{/* SUBMIT BUTTON */}
					<div class="pt-2 flex items-center justify-end">
						<button
							type="button"
							onClick={handleSubmit}
							disabled={submitting.value}
							class="w-full sm:w-auto px-8 py-3.5 rounded-xl text-sm font-extrabold bg-[#032e92] hover:bg-[#021d63] text-white shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
						>
							{submitting.value ? (
								<>
									<FontAwesomeIcon icon={faSpinner} class="animate-spin" />
									<span>Submitting Secure Form...</span>
								</>
							) : (
								<>
									<FontAwesomeIcon icon={faLock} class="text-xs" />
									<span>Confirm & Submit Information</span>
								</>
							)}
						</button>
					</div>
				</div>
			);
		};
	},
});
export default FormReviewSection;
</script>
