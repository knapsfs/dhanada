import { shallowRef, computed, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faArrowRight, faPersonWalkingWithCane, faBuildingColumns, faLandmark, faCheckCircle } from "@fortawesome/free-solid-svg-icons";
import { useLeadModal } from "@site/context/LeadModalContext.jsx";
const formatCroreLakh = val => {
  if (val >= 10000000) {
    return `₹ ${(val / 10000000).toFixed(2)} Cr`;
  }
  if (val >= 100000) {
    return `₹ ${(val / 100000).toFixed(2)} Lakh`;
  }
  return `₹ ${Math.round(val).toLocaleString("en-IN")}`;
};
const FixedDepositCalculator = defineComponent({
  name: "FixedDepositCalculator",
  inheritAttrs: false,
  setup() {
    const {
      openLeadModal
    } = useLeadModal();
    const calcMode = shallowRef("fd");
    const setCalcMode = updater(calcMode);
    const principal = shallowRef(100000);
    const setPrincipal = updater(principal);
    const baseRate = shallowRef(7.25);
    const setBaseRate = updater(baseRate);
    const tenureYears = shallowRef(3);
    const setTenureYears = updater(tenureYears);
    const compoundingFreq = shallowRef(1);
    const setCompoundingFreq = updater(compoundingFreq);
    const isSenior = shallowRef(false);
    const setIsSenior = updater(isSenior);
    const bondPrincipal = shallowRef(200000);
    const setBondPrincipal = updater(bondPrincipal);
    const bondRate = shallowRef(8.05);
    const setBondRate = updater(bondRate);
    const bondTenureYears = 7;
    const effectiveRate = computed(() => {
      return Number((baseRate.value + (isSenior.value ? 0.5 : 0)).toFixed(2));
    });
    const fdResults = computed(() => {
      const P = principal.value;
      const r = effectiveRate.value / 100;
      const t = tenureYears.value;
      const n = compoundingFreq.value;

      // Compound Interest Formula: A = P * (1 + r/n)^(n*t)
      const maturityValue = P * Math.pow(1 + r / n, n * t);
      const totalInterest = Math.max(0, maturityValue - P);

      // Non-cumulative estimated periodic payouts
      const annualInterestSimple = P * r;
      const quarterlyInterest = annualInterestSimple / 4;
      const monthlyInterest = annualInterestSimple / 12;
      const principalPercent = Math.min(100, Math.max(5, P / maturityValue * 100));
      const interestPercent = 100 - principalPercent;
      return {
        P,
        maturityValue,
        totalInterest,
        annualInterestSimple,
        quarterlyInterest,
        monthlyInterest,
        principalPercent,
        interestPercent
      };
    });
    const bondResults = computed(() => {
      const P = bondPrincipal.value;
      const r = bondRate.value / 100;
      const totalCycles = bondTenureYears * 2; // 14 semi-annual payments
      const semiAnnualPayout = P * (r / 2);
      const totalInterest = semiAnnualPayout * totalCycles;
      const totalMaturityProceeds = P + totalInterest;
      const principalPercent = Math.min(100, Math.max(5, P / totalMaturityProceeds * 100));
      const interestPercent = 100 - principalPercent;
      return {
        P,
        semiAnnualPayout,
        totalInterest,
        totalMaturityProceeds,
        totalCycles,
        principalPercent,
        interestPercent
      };
    });
    return () => {
      return <section id="fd-calculator" class="py-12 sm:py-16 bg-[#f7f9fc] relative overflow-hidden">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div class="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
          <h2 class="text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold tracking-tight text-slate-900">
            Fixed Income{" "}
            <span class="text-[#032e92]">
              Maturity & Cashflow Calculator
            </span>
          </h2>
          <p class="text-sm sm:text-base text-gray-600 font-normal max-w-2xl sm:max-w-3xl mx-auto leading-relaxed mt-3.5">
            Calculate your guaranteed returns across Fixed Deposits (Bank & Corporate) and 100% Sovereign-backed Government of India (GoI) Bonds.
          </p>

          {/* Calculator Mode Switcher */}
          <div class="flex items-center justify-center gap-3 mt-8">
            <button onClick={() => setCalcMode("fd")} class={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center gap-2 ${calcMode.value === "fd" ? "bg-[#032e92] text-white shadow-md shadow-[#032e92]/20" : "bg-white text-gray-900 hover:bg-gray-100 border border-gray-200"}`}>
              <FontAwesomeIcon icon={faBuildingColumns} class="text-xs" />
              <span>Fixed Deposit (FD) Calculator</span>
            </button>
            <button onClick={() => setCalcMode("bond")} class={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center gap-2 ${calcMode.value === "bond" ? "bg-[#032e92] text-white shadow-md shadow-[#032e92]/20" : "bg-white text-gray-900 hover:bg-gray-100 border border-gray-200"}`}>
              <FontAwesomeIcon icon={faLandmark} class="text-xs" />
              <span>GoI Bond (RBI FRSB) Calculator</span>
            </button>
          </div>
        </div>

        {/* ─── Mode 1: FD Calculator ─── */}
        {calcMode.value === "fd" && <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Interactive Inputs (7 cols) */}
            <div class="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 lg:p-10 border border-gray-200/90 shadow-lg space-y-6">
              {/* Input 1: Principal Amount */}
              <div>
                <div class="flex items-center justify-between mb-2">
                  <label class="text-xs font-bold uppercase text-gray-600">
                    Total Deposit Amount
                  </label>
                  <span class="text-base font-bold text-[#032e92] bg-blue-50 px-3 py-0.5 rounded-lg border border-blue-100">
                    ₹ {principal.value.toLocaleString("en-IN")}
                  </span>
                </div>
                <input type="range" min={10000} max={2500000} step={10000} value={principal.value} onInput={e => setPrincipal(Number(e.target.value))} class="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#032e92]" />
                <div class="flex justify-between text-xs text-gray-600 mt-1">
                  <span>₹ 10,000</span>
                  <span>₹ 10,00,000</span>
                  <span>₹ 25,00,000</span>
                </div>
              </div>

              {/* Input 2: Base Interest Rate & Senior Citizen Toggle */}
              <div>
                <div class="flex items-center justify-between mb-2">
                  <label class="text-xs font-bold uppercase text-gray-600">
                    Annual Interest Rate (% p.a.)
                  </label>
                  <span class="text-base font-bold text-[#032e92] bg-blue-50 px-3 py-0.5 rounded-lg border border-blue-100">
                    {effectiveRate.value}% p.a. {isSenior.value && "(+0.5% Senior)"}
                  </span>
                </div>
                <input type="range" min={5.0} max={9.5} step={0.1} value={baseRate.value} onInput={e => setBaseRate(Number(e.target.value))} class="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#032e92]" />
                <div class="flex justify-between text-xs text-gray-600 mt-1">
                  <span>5.0%</span>
                  <span>7.25% (Typical Bank Rate)</span>
                  <span>9.5%</span>
                </div>
              </div>

              {/* Senior Citizen Toggle Card */}
              <div class="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200/80 flex items-center justify-between">
                <div class="flex items-center gap-3">
                  <div class="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
                    <FontAwesomeIcon icon={faPersonWalkingWithCane} class="text-sm" />
                  </div>
                  <div>
                    <div class="text-xs font-bold text-gray-900">Are you a Senior Citizen (Age 60+)?</div>
                    <div class="text-xs text-gray-600">Adds an illustrative +0.50% preferential interest rate</div>
                  </div>
                </div>
                <button type="button" onClick={() => setIsSenior(!isSenior.value)} class={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-300 ${isSenior.value ? "bg-[#032e92]" : "bg-gray-300"}`}>
                  <div class={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-300 ${isSenior.value ? "translate-x-6" : "translate-x-0"}`} />
                </button>
              </div>

              {/* Input 3: Tenure (Years) */}
              <div>
                <div class="flex items-center justify-between mb-2">
                  <label class="text-xs font-bold uppercase text-gray-600">
                    Deposit Tenure (Years)
                  </label>
                  <span class="text-base font-bold text-[#032e92] bg-blue-50 px-3 py-0.5 rounded-lg border border-blue-100">
                    {tenureYears.value} {tenureYears.value === 1 ? "Year" : "Years"}
                  </span>
                </div>
                <input type="range" min={1} max={10} step={1} value={tenureYears.value} onInput={e => setTenureYears(Number(e.target.value))} class="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#032e92]" />
                <div class="flex justify-between text-xs text-gray-600 mt-1">
                  <span>1 Year</span>
                  <span>5 Years (Tax Saving)</span>
                  <span>10 Years</span>
                </div>
              </div>

              {/* Input 4: Compounding Frequency */}
              <div>
                <label class="text-xs font-bold uppercase text-gray-600 block mb-2">
                  Compounding Frequency
                </label>
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[{
                    label: "Annually",
                    val: 1
                  }, {
                    label: "Half-Yearly",
                    val: 2
                  }, {
                    label: "Quarterly",
                    val: 4
                  }, {
                    label: "Monthly",
                    val: 12
                  }].map(freq => <button key={freq.val} type="button" onClick={() => setCompoundingFreq(freq.val)} class={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all cursor-pointer text-center ${compoundingFreq.value === freq.val ? "bg-[#032e92] text-white border-[#032e92] shadow-xs" : "bg-gray-50 text-gray-900 border-gray-200 hover:bg-gray-100"}`}>
                      {freq.label}
                    </button>)}
                </div>
                <p class="text-xs text-gray-600 mt-1.5">
                  Default set to standard Annual compounding. Commercial banks typically compound quarterly.
                </p>
              </div>
            </div>

            {/* Right Column: Output Summary Card (5 cols) */}
            <div class="lg:col-span-5 bg-gradient-to-br from-[#0a192f] via-[#032e92] to-[#021d63] rounded-3xl p-6 sm:p-8 text-white shadow-2xl relative overflow-hidden space-y-6">
              <div>
                <span class="text-xs font-bold uppercase text-blue-200 block mb-1">
                  Maturity Value (Cumulative)
                </span>
                <div class="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                  {formatCroreLakh(fdResults.value.maturityValue)}
                </div>
                <div class="text-xs text-blue-200 mt-1">
                  ₹ {Math.round(fdResults.value.maturityValue).toLocaleString("en-IN")} at end of {tenureYears.value} Years
                </div>
              </div>

              {/* Breakdown Grid */}
              <div class="grid grid-cols-2 gap-3 pt-2">
                <div class="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15">
                  <span class="text-xs text-blue-200 uppercase block mb-1">
                    Principal Invested
                  </span>
                  <div class="text-base sm:text-lg font-bold text-white">
                    {formatCroreLakh(fdResults.value.P)}
                  </div>
                </div>

                <div class="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15">
                  <span class="text-xs text-emerald-300 uppercase block mb-1">
                    Total Interest Earned
                  </span>
                  <div class="text-base sm:text-lg font-bold text-emerald-400">
                    +{formatCroreLakh(fdResults.value.totalInterest)}
                  </div>
                </div>
              </div>

              {/* Non-Cumulative Income Estimates */}
              <div class="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <span class="text-xs font-bold text-blue-200 uppercase block">
                  Regular Payout Estimates (Non-Cumulative)
                </span>
                <div class="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span class="text-gray-300 block">Monthly Interest:</span>
                    <span class="font-bold text-white">
                      ₹ {Math.round(fdResults.value.monthlyInterest).toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div>
                    <span class="text-gray-300 block">Quarterly Interest:</span>
                    <span class="font-bold text-white">
                      ₹ {Math.round(fdResults.value.quarterlyInterest).toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              </div>

              {/* Call to action */}
              <button onClick={() => openLeadModal({
                title: "Open a High-Yield Fixed Deposit",
                defaultService: "Fixed Deposits"
              })} class="w-full btn-ripple py-3.5 px-4 rounded-xl text-sm font-bold bg-white text-[#032e92] hover:bg-blue-50 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg">
                <span>Book This Fixed Deposit</span>
                <FontAwesomeIcon icon={faArrowRight} class="text-xs" />
              </button>
            </div>
          </div>}

        {/* ─── Mode 2: GoI Bond (RBI FRSB) Calculator ─── */}
        {calcMode.value === "bond" && <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Bond Inputs (7 cols) */}
            <div class="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 lg:p-10 border border-gray-200/90 shadow-lg space-y-6">
              <div>
                <div class="flex items-center justify-between mb-2">
                  <label class="text-xs font-bold uppercase text-gray-600">
                    Investment Amount in GoI Bonds
                  </label>
                  <span class="text-base font-bold text-[#032e92] bg-blue-50 px-3 py-0.5 rounded-lg border border-blue-100">
                    ₹ {bondPrincipal.value.toLocaleString("en-IN")}
                  </span>
                </div>
                <input type="range" min={10000} max={5000000} step={10000} value={bondPrincipal.value} onInput={e => setBondPrincipal(Number(e.target.value))} class="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#032e92]" />
                <div class="flex justify-between text-xs text-gray-600 mt-1">
                  <span>₹ 10,000</span>
                  <span>₹ 25,00,000</span>
                  <span>₹ 50,00,000</span>
                </div>
              </div>

              {/* Coupon Rate */}
              <div>
                <div class="flex items-center justify-between mb-2">
                  <label class="text-xs font-bold uppercase text-gray-600">
                    RBI FRSB Coupon Rate (% p.a.)
                  </label>
                  <span class="text-base font-bold text-emerald-700 bg-emerald-50 px-3 py-0.5 rounded-lg border border-emerald-200">
                    {bondRate.value}% p.a. (Floating, NSC + 35 bps)
                  </span>
                </div>
                <input type="range" min={6.5} max={9.0} step={0.05} value={bondRate.value} onInput={e => setBondRate(Number(e.target.value))} class="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-emerald-600" />
                <div class="flex justify-between text-xs text-gray-600 mt-1">
                  <span>6.5%</span>
                  <span>8.05% (Current Prevailing Coupon)</span>
                  <span>9.0%</span>
                </div>
              </div>

              {/* Bond Tenure Information */}
              <div class="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 space-y-2">
                <div class="flex items-center gap-2 text-emerald-800 font-bold text-xs uppercase">
                  <FontAwesomeIcon icon={faLandmark} />
                  <span>Statutory 7-Year Sovereign Tenure</span>
                </div>
                <p class="text-xs text-gray-600 leading-relaxed">
                  RBI Floating Rate Savings Bonds have a fixed 7-year maturity. Interest is paid semi-annually directly to your bank account on <strong>January 1st</strong> and <strong>July 1st</strong> every year.
                </p>
                <div class="pt-1 flex items-center gap-2 text-xs text-emerald-700 font-semibold">
                  <FontAwesomeIcon icon={faCheckCircle} class="text-xs" />
                  <span>Zero maximum investment limit • 100% sovereign guarantee</span>
                </div>
              </div>
            </div>

            {/* Right Column: Bond Output Summary (5 cols) */}
            <div class="lg:col-span-5 bg-gradient-to-br from-[#0a192f] via-[#054a36] to-[#022e22] rounded-3xl p-6 sm:p-8 text-white shadow-2xl relative overflow-hidden space-y-6">
              <div>
                <span class="text-xs font-bold uppercase text-emerald-200 block mb-1">
                  Total Interest Earnings (Across 7 Years)
                </span>
                <div class="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                  {formatCroreLakh(bondResults.value.totalInterest)}
                </div>
                <div class="text-xs text-emerald-200 mt-1">
                  Paid through 14 semi-annual bank credits of ₹ {Math.round(bondResults.value.semiAnnualPayout).toLocaleString("en-IN")} each
                </div>
              </div>

              {/* Breakdown Grid */}
              <div class="grid grid-cols-2 gap-3 pt-2">
                <div class="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15">
                  <span class="text-xs text-emerald-200 uppercase block mb-1">
                    Principal Invested
                  </span>
                  <div class="text-base sm:text-lg font-bold text-white">
                    {formatCroreLakh(bondResults.value.P)}
                  </div>
                  <span class="text-[10px] text-emerald-300">Returned at Maturity</span>
                </div>

                <div class="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15">
                  <span class="text-xs text-emerald-200 uppercase block mb-1">
                    Every 6 Months Payout
                  </span>
                  <div class="text-base sm:text-lg font-bold text-emerald-300">
                    ₹ {Math.round(bondResults.value.semiAnnualPayout).toLocaleString("en-IN")}
                  </div>
                  <span class="text-[10px] text-emerald-300">Jan 1 & Jul 1 Payout</span>
                </div>
              </div>

              {/* Total Payouts + Principal */}
              <div class="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
                <span class="text-xs font-bold text-emerald-200 uppercase block">
                  Total Cumulative Cash Realized
                </span>
                <div class="text-xl font-bold text-white">
                  {formatCroreLakh(bondResults.value.totalMaturityProceeds)}
                </div>
                <p class="text-xs text-emerald-200/90 leading-tight">
                  Principal ₹ {bondResults.value.P.toLocaleString("en-IN")} + Total Interest ₹ {Math.round(bondResults.value.totalInterest).toLocaleString("en-IN")}
                </p>
              </div>

              {/* Action Button */}
              <button onClick={() => openLeadModal({
                title: "Invest in GoI Floating Rate Savings Bonds",
                defaultService: "GoI Bonds"
              })} class="w-full btn-ripple py-3.5 px-4 rounded-xl text-sm font-bold bg-white text-emerald-800 hover:bg-emerald-50 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg">
                <span>Invest in GoI Bonds</span>
                <FontAwesomeIcon icon={faArrowRight} class="text-xs" />
              </button>
            </div>
          </div>}
      </div>
    </section>;
    };
  }
});
export default FixedDepositCalculator;
