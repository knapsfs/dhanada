<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import { useRoute } from "vue-router";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faArrowRight, faArrowLeft, faSpinner, faWallet, faChartLine } from "@fortawesome/free-solid-svg-icons";
import { formWorkflowService } from "@site/services/formWorkflowService.js";
import FormHeader from "@site/forms/components/FormHeader.vue";
import PersonalDetailsSection from "@site/forms/components/PersonalDetailsSection.vue";
import FinancialDetailsSection from "@site/forms/components/FinancialDetailsSection.vue";
import RiskQuestionCard from "@site/forms/components/RiskQuestionCard.vue";
import NomineeDetailsSection from "@site/forms/components/NomineeDetailsSection.vue";
import BankDetailsSection from "@site/forms/components/BankDetailsSection.vue";
import FormReviewSection from "@site/forms/components/FormReviewSection.vue";
import FormSuccessState from "@site/forms/components/FormSuccessState.vue";
import FormErrorState from "@site/forms/components/FormErrorState.vue";
import SEO from "@site/components/seo/SEO.vue";
const CombinedOnboardingWorkflowPage = defineComponent({
  name: "CombinedOnboardingWorkflowPage",
  inheritAttrs: false,
  setup() {
    const route = useRoute();
    const token = computed(() => route.params.token);
    const loading = shallowRef(true);
    const setLoading = updater(loading);
    const errorState = shallowRef(null);
    const setErrorState = updater(errorState);
    const context = shallowRef(null);
    const setContext = updater(context);
    const currentStep = shallowRef(0);
    const setCurrentStep = updater(currentStep);
    const formData = shallowRef({
      full_name: "",
      pan: "",
      email: "",
      mobile_no: "",
      dob: "",
      gender: "",
      place_of_birth: "",
      occupation: "",
      income_slab: "",
      address: "",
      address_line1: "",
      city: "",
      state: "",
      pincode: "",
      country: "India",
      // Nominee
      nominee_name: "",
      nominee_relationship: "",
      nominee_dob: "",
      is_nominee_minor: false,
      nominee_id_type: "",
      nominee_id_number: "",
      nominee_mobile: "",
      nominee_email: "",
      nominee_address: "",
      statement_name: "",
      guardian_name: "",
      guardian_relationship: "",
      guardian_pan: "",
      // Bank
      bank_entry_method: "Manual",
      bank_name: "",
      bank_account_no: "",
      confirm_bank_account_no: "",
      bank_ifsc: "",
      bank_proof_file: "",
      bank_proof_filename: ""
    });
    const setFormData = updater(formData);
    const riskAnswers = shallowRef({});
    const setRiskAnswers = updater(riskAnswers);
    const errors = shallowRef({});
    const setErrors = updater(errors);
    const submitting = shallowRef(false);
    const setSubmitting = updater(submitting);
    const submissionResult = shallowRef(null);
    const setSubmissionResult = updater(submissionResult);
    const steps = computed(() => [{
      id: "personal",
      title: "Personal Details"
    }, {
      id: "financial",
      title: "Financial Situation"
    }, {
      id: "investment",
      title: "Investment Priorities"
    }, {
      id: "nominee",
      title: "Nominee Details"
    }, {
      id: "bank",
      title: "Bank Details"
    }, {
      id: "review",
      title: "Review & Submit"
    }]);
    const deriveAgeBandOption = dobStr => {
      if (!dobStr) return null;
      try {
        const dob = new Date(dobStr);
        const today = new Date();
        let age = today.getFullYear() - dob.getFullYear();
        const m = today.getMonth() - dob.getMonth();
        if (m < 0 || m === 0 && today.getDate() < dob.getDate()) {
          age--;
        }
        if (age < 30) return {
          text: "Less than 30 years",
          score: 8
        };
        if (age <= 40) return {
          text: "Between 30 and 40 years",
          score: 6
        };
        if (age <= 50) return {
          text: "Between 40 and 50 years",
          score: 4
        };
        return {
          text: "Above 50 years",
          score: 2
        };
      } catch {
        return null;
      }
    };
    const loadFormContext = async () => {
      setLoading(true);
      setErrorState(null);
      try {
        const res = await formWorkflowService.getPublicFormContext(token.value);
        if (res.already_submitted) {
          setSubmissionResult({
            message: res.message || "This form has already been completed."
          });
        }
        setContext(res);
        const prefill = res.prefill || {};
        const draft = res.draft || {};
        const mergedForm = {
          ...formData.value,
          ...prefill,
          ...draft,
          address: draft.address || prefill.address_line1 || ""
        };
        setFormData(mergedForm);

        // Restore risk answers
        const restoredAnswers = draft.risk_answers || draft.answers || {};
        if (mergedForm.dob && !restoredAnswers[1]) {
          const derived = deriveAgeBandOption(mergedForm.dob);
          if (derived) {
            restoredAnswers[1] = {
              questionId: 1,
              selectedOptionText: derived.text,
              score: derived.score,
              autoDerived: true
            };
          }
        }
        setRiskAnswers(restoredAnswers);
      } catch (err) {
        setErrorState(err.message || "Failed to load form");
      } finally {
        setLoading(false);
      }
    };
    onDependencies(() => {
      if (token.value) {
        loadFormContext();
      }
    }, () => [token.value]);
    return () => {
      const handleFieldChange = (field, value) => {
        setFormData(prev => {
          const updated = {
            ...prev,
            [field]: value
          };

          // If DOB changes, automatically update Q1 Age Band
          if (field === "dob" && value) {
            const derived = deriveAgeBandOption(value);
            if (derived) {
              setRiskAnswers(rPrev => ({
                ...rPrev,
                1: {
                  questionId: 1,
                  selectedOptionText: derived.text,
                  score: derived.score,
                  autoDerived: true
                }
              }));
            }
          }

          // Auto save draft
          formWorkflowService.saveFormProgress(token.value, {
            ...updated,
            risk_answers: riskAnswers.value
          }).catch(() => {});
          return updated;
        });
        setErrors(prev => ({
          ...prev,
          [field]: null
        }));
      };
      const handleSelectRiskOption = (qid, optionText, score) => {
        setRiskAnswers(prev => {
          const updated = {
            ...prev,
            [qid]: {
              questionId: qid,
              selectedOptionText: optionText,
              score,
              autoDerived: false
            }
          };
          formWorkflowService.saveFormProgress(token.value, {
            ...formData.value,
            risk_answers: updated
          }).catch(() => {});
          return updated;
        });
        setErrors(prev => ({
          ...prev,
          [`q_${qid}`]: null
        }));
      };

      // Step Validation
      const validateStep = stepIdx => {
        const errs = {};
        let valid = true;
        if (stepIdx === 0) {
          // Step 1: Personal Details + Risk Question 1
          if (!formData.value.full_name?.trim()) {
            errs.full_name = "Full Name is required.";
            valid = false;
          }
          if (!formData.value.pan?.trim()) {
            errs.pan = "PAN Number is required.";
            valid = false;
          } else if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(formData.value.pan.trim().toUpperCase())) {
            errs.pan = "Invalid PAN format (e.g. ABCDE1234F).";
            valid = false;
          }
          if (!formData.value.dob) {
            errs.dob = "Date of Birth is required.";
            valid = false;
          }
          if (!formData.value.email?.trim()) {
            errs.email = "Email Address is required.";
            valid = false;
          }
          if (!formData.value.mobile_no || formData.value.mobile_no.length < 10) {
            errs.mobile_no = "A valid 10-digit mobile number is required.";
            valid = false;
          }
          if (!formData.value.gender) {
            errs.gender = "Please select gender.";
            valid = false;
          }
          if (!formData.value.place_of_birth?.trim()) {
            errs.place_of_birth = "Place of birth (City) is required.";
            valid = false;
          }
          if (!formData.value.occupation) {
            errs.occupation = "Please select occupation.";
            valid = false;
          }
          if (!formData.value.address?.trim() && !formData.value.address_line1?.trim()) {
            errs.address = "Address is required.";
            valid = false;
          }
          // Risk Q1 validation
          if (!riskAnswers.value[1]?.selectedOptionText) {
            errs.q_1 = "Please confirm your age band.";
            valid = false;
          }
        } else if (stepIdx === 1) {
          // Step 2: Financial Situation (Income Slab + Risk Q2 + Risk Q3)
          if (!formData.value.income_slab) {
            errs.income_slab = "Please select your income slab.";
            valid = false;
          }
          if (!riskAnswers.value[2]?.selectedOptionText) {
            errs.q_2 = "Please answer how many financial dependents you have.";
            valid = false;
          }
          if (!riskAnswers.value[3]?.selectedOptionText) {
            errs.q_3 = "Please answer regarding monthly expenses and EMI portion.";
            valid = false;
          }
        } else if (stepIdx === 2) {
          // Step 3: Investment Priorities (Risk Q5 + Risk Q14)
          if (!riskAnswers.value[5]?.selectedOptionText) {
            errs.q_5 = "Please select which investment you would withdraw from first.";
            valid = false;
          }
          if (!riskAnswers.value[14]?.selectedOptionText) {
            errs.q_14 = "Please select your investment priority.";
            valid = false;
          }
        } else if (stepIdx === 3) {
          // Step 4: Nominee
          if (!formData.value.nominee_name?.trim()) {
            errs.nominee_name = "Nominee Name is required.";
            valid = false;
          }
          if (!formData.value.nominee_relationship?.trim()) {
            errs.nominee_relationship = "Nominee Relationship is required.";
            valid = false;
          }
          if (!formData.value.nominee_dob) {
            errs.nominee_dob = "Nominee Date of Birth is required.";
            valid = false;
          }
          if (!formData.value.nominee_address?.trim()) {
            errs.nominee_address = "Nominee Address is required.";
            valid = false;
          }
          if (formData.value.is_nominee_minor && !formData.value.guardian_name?.trim()) {
            errs.guardian_name = "Guardian Name is required when nominee is a minor.";
            valid = false;
          }
        } else if (stepIdx === 4) {
          // Step 5: Bank
          if (formData.value.bank_entry_method === "Manual") {
            if (!formData.value.bank_ifsc?.trim()) {
              errs.bank_ifsc = "Bank IFSC code is required.";
              valid = false;
            } else if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(formData.value.bank_ifsc.trim().toUpperCase())) {
              errs.bank_ifsc = "Invalid IFSC format.";
              valid = false;
            }
            if (!formData.value.bank_name?.trim()) {
              errs.bank_name = "Bank Name is required.";
              valid = false;
            }
            if (!formData.value.bank_account_no?.trim()) {
              errs.bank_account_no = "Bank account number is required.";
              valid = false;
            }
            if (!formData.value.confirm_bank_account_no?.trim()) {
              errs.confirm_bank_account_no = "Please confirm your bank account number.";
              valid = false;
            } else if (formData.value.bank_account_no !== formData.value.confirm_bank_account_no) {
              errs.confirm_bank_account_no = "Bank account numbers do not match.";
              valid = false;
            }
          } else if (formData.value.bank_entry_method === "Upload") {
            if (!formData.value.bank_proof_file) {
              errs.bank_proof_file = "Please upload a cancelled cheque or bank passbook document.";
              valid = false;
            }
          }
        }
        setErrors(errs);
        return valid;
      };
      const handleNext = () => {
        if (!validateStep(currentStep.value)) return;
        setCurrentStep(prev => Math.min(prev + 1, steps.value.length - 1));
        window.scrollTo({
          top: 0,
          behavior: "smooth"
        });
      };
      const handlePrev = () => {
        setCurrentStep(prev => Math.max(prev - 1, 0));
        window.scrollTo({
          top: 0,
          behavior: "smooth"
        });
      };
      const handleJumpToStep = section => {
        if (section === "personal") setCurrentStep(0);else if (section === "risk") setCurrentStep(1);else if (section === "nominee") setCurrentStep(3);else if (section === "bank") setCurrentStep(4);
        window.scrollTo({
          top: 0,
          behavior: "smooth"
        });
      };
      const handleSubmit = async () => {
        for (let s = 0; s < 5; s++) {
          if (!validateStep(s)) {
            setCurrentStep(s);
            return;
          }
        }
        setSubmitting(true);
        try {
          const payload = {
            ...formData.value,
            answers: Object.values(riskAnswers.value)
          };
          const res = await formWorkflowService.submitCombinedOnboarding(token.value, payload);
          setSubmissionResult(res);
        } catch (err) {
          alert(err.message || "Failed to submit combined onboarding form");
        } finally {
          setSubmitting(false);
        }
      };
      if (loading.value) {
        return <div class="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div class="bg-white p-8 rounded-3xl border border-gray-200/80 shadow-xs text-center space-y-4 max-w-sm w-full">
          <FontAwesomeIcon icon={faSpinner} class="animate-spin text-3xl text-[#032e92]" />
          <div>
            <h3 class="text-sm font-bold text-gray-900">Loading Combined Onboarding</h3>
            <p class="text-xs text-gray-600 mt-1">Verifying secure token...</p>
          </div>
        </div>
      </div>;
      }
      if (errorState.value) {
        return <div class="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <FormErrorState message={errorState.value} onRetry={loadFormContext} />
      </div>;
      }
      if (submissionResult.value) {
        return <div class="min-h-screen bg-slate-50">
        <FormHeader title="Client Onboarding & Risk Profiler" subtitle="Integrated Financial Onboarding Journey" customerName={formData.value.full_name} />
        <FormSuccessState result={submissionResult.value} workflowType="combined_onboarding" />
      </div>;
      }
      const questions = context.value?.risk_questions || [];
      const q1 = questions.find(q => q.id === 1);
      const q2 = questions.find(q => q.id === 2);
      const q3 = questions.find(q => q.id === 3);
      const q5 = questions.find(q => q.id === 5);
      const q14 = questions.find(q => q.id === 14);
      return <div class="min-h-screen bg-slate-50 pb-20">
      <SEO title="Client Onboarding & Risk Profiler | KNAPS" noindex={true} />
      <FormHeader title="Client Onboarding & Risk Profiler" subtitle="Complete your comprehensive account setup and investor assessment in one seamless journey." steps={steps.value} currentStep={currentStep.value} onStepClick={idx => setCurrentStep(idx)} customerName={context.value?.prefill?.full_name} />

      <main class="max-w-3xl mx-auto px-4 sm:px-6 pt-6">
        <div class="bg-white rounded-3xl border border-gray-200/90 shadow-2xs p-6 sm:p-8">
          {/* STEP 1: PERSONAL INFORMATION + RISK QUESTION 1 (AGE BAND) */}
          {currentStep.value === 0 && <div class="space-y-6">
              <PersonalDetailsSection data={formData.value} onChange={handleFieldChange} errors={errors.value} prefill={context.value?.prefill || {}} />

              {/* INTEGRATED RISK QUESTION 1: AGE BAND */}
              {q1 && <div class="pt-4 border-t border-gray-100">
                  <div class="mb-3">
                    <span class="text-xs font-extrabold text-[#032e92] uppercase block">
                      Financial Profile Integration
                    </span>
                    <p class="text-xs text-gray-600">
                      Based on your date of birth, we have pre-selected your age band for your
                      indicative risk profile. You can confirm or adjust below.
                    </p>
                  </div>
                  <RiskQuestionCard question={q1} selectedOptionText={riskAnswers.value[1]?.selectedOptionText} onSelect={(optText, score) => handleSelectRiskOption(1, optText, score)} note={riskAnswers.value[1]?.autoDerived ? "Automatically calculated from Date of Birth" : null} error={errors.value.q_1} />
                </div>}

              <div class="pt-6 flex justify-end">
                <button type="button" onClick={handleNext} class="px-6 py-3 rounded-xl text-xs font-extrabold bg-[#032e92] hover:bg-[#021d63] text-white shadow-xs hover:shadow-md transition-all flex items-center gap-2 cursor-pointer">
                  <span>Continue to Financial Situation</span>
                  <FontAwesomeIcon icon={faArrowRight} />
                </button>
              </div>
            </div>}

          {/* STEP 2: FINANCIAL SITUATION (INCOME SLAB + RISK Q2 & Q3) */}
          {currentStep.value === 1 && <div class="space-y-6">
              <div class="border-b border-gray-100 pb-3">
                <h2 class="text-base font-extrabold text-gray-900 flex items-center gap-2">
                  <FontAwesomeIcon icon={faWallet} class="text-[#032e92] text-sm" />
                  <span>Step 2: Financial Situation & Dependents</span>
                </h2>
                <p class="text-xs text-gray-600 mt-0.5">
                  These details help us align your investment portfolio with your monthly cash flows
                  and financial obligations.
                </p>
              </div>

              {/* 1. Income Slab */}
              <FinancialDetailsSection incomeSlab={formData.value.income_slab} onChange={val => handleFieldChange("income_slab", val)} error={errors.value.income_slab} />

              {/* 2. Risk Q2: Dependents */}
              {q2 && <div class="pt-4 border-t border-gray-100">
                  <RiskQuestionCard question={q2} selectedOptionText={riskAnswers.value[2]?.selectedOptionText} onSelect={(optText, score) => handleSelectRiskOption(2, optText, score)} error={errors.value.q_2} />
                </div>}

              {/* 3. Risk Q3: Monthly income to expenses & EMI */}
              {q3 && <div class="pt-4 border-t border-gray-100">
                  <RiskQuestionCard question={q3} selectedOptionText={riskAnswers.value[3]?.selectedOptionText} onSelect={(optText, score) => handleSelectRiskOption(3, optText, score)} error={errors.value.q_3} />
                </div>}

              <div class="pt-6 flex items-center justify-between">
                <button type="button" onClick={handlePrev} class="px-4 py-2.5 rounded-xl text-xs font-bold bg-white border border-gray-200 text-gray-900 hover:bg-gray-50 transition-colors flex items-center gap-2 cursor-pointer">
                  <FontAwesomeIcon icon={faArrowLeft} />
                  <span>Back</span>
                </button>
                <button type="button" onClick={handleNext} class="px-6 py-3 rounded-xl text-xs font-extrabold bg-[#032e92] hover:bg-[#021d63] text-white shadow-xs hover:shadow-md transition-all flex items-center gap-2 cursor-pointer">
                  <span>Continue to Investment Priorities</span>
                  <FontAwesomeIcon icon={faArrowRight} />
                </button>
              </div>
            </div>}

          {/* STEP 3: INVESTMENT BEHAVIOR & PRIORITIES (RISK Q5 & Q14) */}
          {currentStep.value === 2 && <div class="space-y-6">
              <div class="border-b border-gray-100 pb-3">
                <h2 class="text-base font-extrabold text-gray-900 flex items-center gap-2">
                  <FontAwesomeIcon icon={faChartLine} class="text-[#032e92] text-sm" />
                  <span>Step 3: Investment Behavior & Priorities</span>
                </h2>
                <p class="text-xs text-gray-600 mt-0.5">
                  Tell us about your emergency liquidity preferences and long-term investment goals.
                </p>
              </div>

              {/* Risk Q5: Emergency withdrawal */}
              {q5 && <RiskQuestionCard question={q5} selectedOptionText={riskAnswers.value[5]?.selectedOptionText} onSelect={(optText, score) => handleSelectRiskOption(5, optText, score)} error={errors.value.q_5} />}

              {/* Risk Q14: Investment priority */}
              {q14 && <div class="pt-4 border-t border-gray-100">
                  <RiskQuestionCard question={q14} selectedOptionText={riskAnswers.value[14]?.selectedOptionText} onSelect={(optText, score) => handleSelectRiskOption(14, optText, score)} error={errors.value.q_14} />
                </div>}

              <div class="pt-6 flex items-center justify-between">
                <button type="button" onClick={handlePrev} class="px-4 py-2.5 rounded-xl text-xs font-bold bg-white border border-gray-200 text-gray-900 hover:bg-gray-50 transition-colors flex items-center gap-2 cursor-pointer">
                  <FontAwesomeIcon icon={faArrowLeft} />
                  <span>Back</span>
                </button>
                <button type="button" onClick={handleNext} class="px-6 py-3 rounded-xl text-xs font-extrabold bg-[#032e92] hover:bg-[#021d63] text-white shadow-xs hover:shadow-md transition-all flex items-center gap-2 cursor-pointer">
                  <span>Continue to Nominee Details</span>
                  <FontAwesomeIcon icon={faArrowRight} />
                </button>
              </div>
            </div>}

          {/* STEP 4: NOMINEE DETAILS */}
          {currentStep.value === 3 && <div class="space-y-6">
              <NomineeDetailsSection data={formData.value} onChange={handleFieldChange} clientAddress={formData.value.address || formData.value.address_line1} errors={errors.value} />

              <div class="pt-6 flex items-center justify-between">
                <button type="button" onClick={handlePrev} class="px-4 py-2.5 rounded-xl text-xs font-bold bg-white border border-gray-200 text-gray-900 hover:bg-gray-50 transition-colors flex items-center gap-2 cursor-pointer">
                  <FontAwesomeIcon icon={faArrowLeft} />
                  <span>Back</span>
                </button>
                <button type="button" onClick={handleNext} class="px-6 py-3 rounded-xl text-xs font-extrabold bg-[#032e92] hover:bg-[#021d63] text-white shadow-xs hover:shadow-md transition-all flex items-center gap-2 cursor-pointer">
                  <span>Continue to Bank Details</span>
                  <FontAwesomeIcon icon={faArrowRight} />
                </button>
              </div>
            </div>}

          {/* STEP 5: BANK DETAILS */}
          {currentStep.value === 4 && <div class="space-y-6">
              <BankDetailsSection data={formData.value} onChange={handleFieldChange} token={token.value} errors={errors.value} />

              <div class="pt-6 flex items-center justify-between">
                <button type="button" onClick={handlePrev} class="px-4 py-2.5 rounded-xl text-xs font-bold bg-white border border-gray-200 text-gray-900 hover:bg-gray-50 transition-colors flex items-center gap-2 cursor-pointer">
                  <FontAwesomeIcon icon={faArrowLeft} />
                  <span>Back</span>
                </button>
                <button type="button" onClick={handleNext} class="px-6 py-3 rounded-xl text-xs font-extrabold bg-[#032e92] hover:bg-[#021d63] text-white shadow-xs hover:shadow-md transition-all flex items-center gap-2 cursor-pointer">
                  <span>Review and Submit</span>
                  <FontAwesomeIcon icon={faArrowRight} />
                </button>
              </div>
            </div>}

          {/* STEP 6: REVIEW & SUBMIT */}
          {currentStep.value === 5 && <div class="space-y-6">
              <FormReviewSection workflowType="combined_onboarding" personalData={formData.value} riskAnswers={riskAnswers.value} riskQuestions={questions} nomineeData={formData.value} bankData={formData.value} onJumpToStep={handleJumpToStep} onSubmit={handleSubmit} submitting={submitting.value} />

              <div class="pt-2">
                <button type="button" onClick={handlePrev} disabled={submitting.value} class="px-4 py-2.5 rounded-xl text-xs font-bold bg-white border border-gray-200 text-gray-900 hover:bg-gray-50 transition-colors flex items-center gap-2 cursor-pointer shadow-2xs">
                  <FontAwesomeIcon icon={faArrowLeft} />
                  <span>Back to Bank Details</span>
                </button>
              </div>
            </div>}
        </div>
      </main>
    </div>;
    };
  }
});
export default CombinedOnboardingWorkflowPage;
</script>
