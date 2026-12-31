<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import { useRoute } from "vue-router";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faShieldHalved, faArrowRight, faArrowLeft, faSpinner } from "@fortawesome/free-solid-svg-icons";
import { formWorkflowService } from "@site/services/formWorkflowService.js";
import FormHeader from "@site/forms/components/FormHeader.vue";
import RiskQuestionCard from "@site/forms/components/RiskQuestionCard.vue";
import FormReviewSection from "@site/forms/components/FormReviewSection.vue";
import FormSuccessState from "@site/forms/components/FormSuccessState.vue";
import FormErrorState from "@site/forms/components/FormErrorState.vue";
import SEO from "@site/components/seo/SEO.vue";
const RiskProfilerWorkflowPage = defineComponent({
  name: "RiskProfilerWorkflowPage",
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
    const answers = shallowRef({});
    const setAnswers = updater(answers);
    const errors = shallowRef({});
    const setErrors = updater(errors);
    const submitting = shallowRef(false);
    const setSubmitting = updater(submitting);
    const submissionResult = shallowRef(null);
    const setSubmissionResult = updater(submissionResult);
    const steps = computed(() => [{
      id: "questions",
      title: "Risk Questions"
    }, {
      id: "review",
      title: "Review & Submit"
    }]);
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
        // Restore draft answers if present
        if (res.draft?.answers) {
          setAnswers(res.draft.answers);
        }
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
      const handleSelectOption = (qid, optionText, score) => {
        const updated = {
          ...answers.value,
          [qid]: {
            questionId: qid,
            selectedOptionText: optionText,
            score
          }
        };
        setAnswers(updated);
        setErrors(prev => ({
          ...prev,
          [qid]: null
        }));

        // Auto-save draft in background
        formWorkflowService.saveFormProgress(token.value, {
          answers: updated
        }).catch(() => {});
      };
      const validateQuestions = () => {
        const qList = context.value?.risk_questions || [];
        const newErrors = {};
        let valid = true;
        for (const q of qList) {
          if (!answers.value[q.id] || !answers.value[q.id].selectedOptionText) {
            newErrors[q.id] = "Please select an answer for this question.";
            valid = false;
          }
        }
        setErrors(newErrors);
        return valid;
      };
      const handleNext = () => {
        if (currentStep.value === 0) {
          if (!validateQuestions()) return;
          setCurrentStep(1);
          window.scrollTo({
            top: 0,
            behavior: "smooth"
          });
        }
      };
      const handleSubmit = async () => {
        if (!validateQuestions()) {
          setCurrentStep(0);
          return;
        }
        setSubmitting(true);
        try {
          const ansPayload = Object.values(answers.value);
          const res = await formWorkflowService.submitRiskProfiler(token.value, ansPayload);
          setSubmissionResult(res);
        } catch (err) {
          alert(err.message || "Failed to submit risk profile");
        } finally {
          setSubmitting(false);
        }
      };
      if (loading.value) {
        return <div class="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div class="bg-white p-8 rounded-3xl border border-gray-200/80 shadow-xs text-center space-y-4 max-w-sm w-full">
          <FontAwesomeIcon icon={faSpinner} class="animate-spin text-3xl text-[#032e92]" />
          <div>
            <h3 class="text-sm font-bold text-gray-900">Loading Risk Profiler</h3>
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
        <FormHeader title="Risk Profiler Assessment" subtitle="AMFI Compliant Investor Profiling" customerName={context.value?.prefill?.full_name} />
        <FormSuccessState result={submissionResult.value} workflowType="risk_profiler" />
      </div>;
      }
      const questions = context.value?.risk_questions || [];
      return <div class="min-h-screen bg-slate-50 pb-20">
      <SEO title="Investor Risk Profiler | KNAPS" noindex={true} />
      <FormHeader title="Investor Risk Profiler Questionnaire" subtitle="Help us understand your investment horizon, risk appetite, and financial priorities." steps={steps.value} currentStep={currentStep.value} onStepClick={idx => setCurrentStep(idx)} customerName={context.value?.prefill?.full_name} />

      <main class="max-w-3xl mx-auto px-4 sm:px-6 pt-6">
        {/* STEP 1: RISK QUESTIONS */}
        {currentStep.value === 0 && <div class="space-y-5">
            <div class="bg-blue-50/70 border border-blue-200/80 rounded-2xl p-4 flex items-start gap-3">
              <FontAwesomeIcon icon={faShieldHalved} class="text-[#032e92] mt-0.5 text-base" />
              <div class="text-xs text-gray-900 leading-relaxed">
                <span class="font-extrabold text-[#032e92] block mb-0.5">
                  Transparent Risk Assessment
                </span>
                This assessment consists of 5 essential questions designed to evaluate your
                investment risk capacity and allocation profile. All answers are processed securely
                and scored by our risk profiling engine.
              </div>
            </div>

            <div class="space-y-4">
              {questions.map(q => <RiskQuestionCard key={q.id} question={q} selectedOptionText={answers.value[q.id]?.selectedOptionText} onSelect={(optText, score) => handleSelectOption(q.id, optText, score)} error={errors.value[q.id]} />)}
            </div>

            <div class="pt-4 flex justify-end">
              <button type="button" onClick={handleNext} class="px-6 py-3 rounded-xl text-xs font-extrabold bg-[#032e92] hover:bg-[#021d63] text-white shadow-xs hover:shadow-md transition-all flex items-center gap-2 cursor-pointer">
                <span>Proceed to Review</span>
                <FontAwesomeIcon icon={faArrowRight} />
              </button>
            </div>
          </div>}

        {/* STEP 2: REVIEW & SUBMIT */}
        {currentStep.value === 1 && <div class="space-y-5">
            <FormReviewSection workflowType="risk_profiler" riskAnswers={answers.value} riskQuestions={questions} onJumpToStep={() => setCurrentStep(0)} onSubmit={handleSubmit} submitting={submitting.value} />

            <div class="pt-2">
              <button type="button" onClick={() => setCurrentStep(0)} disabled={submitting.value} class="px-4 py-2.5 rounded-xl text-xs font-bold bg-white border border-gray-200 text-gray-900 hover:bg-gray-50 transition-colors flex items-center gap-2 cursor-pointer shadow-2xs">
                <FontAwesomeIcon icon={faArrowLeft} />
                <span>Back to Questions</span>
              </button>
            </div>
          </div>}
      </main>
    </div>;
    };
  }
});
export default RiskProfilerWorkflowPage;
</script>
