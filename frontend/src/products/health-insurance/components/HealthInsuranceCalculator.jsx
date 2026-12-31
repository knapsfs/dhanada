import { shallowRef, computed, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faArrowRight, faStar } from "@fortawesome/free-solid-svg-icons";
import { useLeadModal } from "@site/context/LeadModalContext.jsx";
const formatLakhCrore = val => {
  if (val >= 10000000) {
    return `₹ ${(val / 10000000).toFixed(2)} Crore`;
  }
  if (val >= 100000) {
    return `₹ ${(val / 100000).toFixed(0)} Lakh`;
  }
  return `₹ ${val.toLocaleString('en-IN')}`;
};
const HealthInsuranceCalculator = defineComponent({
  name: "HealthInsuranceCalculator",
  inheritAttrs: false,
  setup() {
    const {
      openLeadModal
    } = useLeadModal();
    const familyType = shallowRef('family_2');
    const setFamilyType = updater(familyType);
    const age = shallowRef(35);
    const setAge = updater(age);
    const cityTier = shallowRef('metro');
    const setCityTier = updater(cityTier);
    const corporateCover = shallowRef(500000);
    const setCorporateCover = updater(corporateCover);
    const hasSeniorParents = shallowRef(false);
    const setHasSeniorParents = updater(hasSeniorParents);
    const results = computed(() => {
      // Determine Base Cover Need based on Family + City
      let baseCover = 1500000; // 15L
      if (familyType.value === 'individual') {
        baseCover = cityTier.value === 'metro' ? 1500000 : 1000000;
      } else if (familyType.value === 'couple') {
        baseCover = cityTier.value === 'metro' ? 2500000 : 1500000;
      } else if (familyType.value === 'family_1') {
        baseCover = cityTier.value === 'metro' ? 2500000 : 2000000;
      } else if (familyType.value === 'family_2') {
        baseCover = cityTier.value === 'metro' ? 5000000 : 2500000;
      } else if (familyType.value === 'with_parents' || hasSeniorParents.value) {
        baseCover = cityTier.value === 'metro' ? 5000000 : 3500000;
      }

      // Determine Super Top-Up cushion to achieve 50L–1Cr safety buffer
      let topUpCover = 5000000; // 50 Lakh
      if (baseCover >= 5000000) {
        topUpCover = 5000000; // Total 1 Crore
      } else {
        topUpCover = 5000000; // Total 65L - 75L
      }
      const totalShield = baseCover + topUpCover;

      // Calculate Section 80D Tax Deduction
      // Self/Family: max 25,000 (or 50,000 if self age >= 60)
      // Parents: max 50,000 if senior
      let max80dDeduction = 25000;
      if (age.value >= 60) {
        max80dDeduction = 50000;
      }
      if (hasSeniorParents.value || familyType.value === 'with_parents') {
        max80dDeduction += 50000;
      }
      const estimatedTaxSaved = Math.round(max80dDeduction * 0.312); // Assumed 30% slab + 4% cess

      // Indicative Monthly & Annual Premium Estimates
      // Rough estimation based on age, family and sum insured
      let annualPremiumEstimate = 12000;
      if (familyType.value === 'individual') {
        annualPremiumEstimate = age.value < 30 ? 7500 : age.value < 45 ? 11000 : 18000;
      } else if (familyType.value === 'couple') {
        annualPremiumEstimate = age.value < 35 ? 16000 : age.value < 45 ? 22000 : 32000;
      } else {
        annualPremiumEstimate = age.value < 40 ? 24000 : age.value < 50 ? 34000 : 48000;
      }
      if (hasSeniorParents.value || familyType.value === 'with_parents') {
        annualPremiumEstimate += 28000;
      }
      const monthlyPremiumEstimate = Math.round(annualPremiumEstimate / 12);
      return {
        baseCover,
        topUpCover,
        totalShield,
        max80dDeduction,
        estimatedTaxSaved,
        annualPremiumEstimate,
        monthlyPremiumEstimate
      };
    });
    return () => {
      return <section id="health-calculator" class="py-12 sm:py-16 bg-[#f7f9fc] relative overflow-hidden">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div class="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
          <h2 class="text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold tracking-tight text-slate-900">
            How Much Health Cover{' '}
            <span class="text-[#032e92]">
              Does Your Family Really Need?
            </span>
          </h2>
          <p class="text-sm sm:text-base text-gray-600 font-normal max-w-2xl sm:max-w-3xl mx-auto leading-relaxed mt-3.5">
            Enter your family composition, age, and location to calculate the ideal baseline cover, super top-up shield, and potential tax savings under Section 80D.
          </p>
        </div>

        {/* Calculator Grid */}
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Interactive Input Controls (7 cols) */}
          <div class="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 lg:p-10 border border-gray-200/90 shadow-lg space-y-6">
            {/* Input 1: Family Composition */}
            <div>
              <label class="block text-xs font-bold uppercase text-gray-600 mb-3 flex items-center justify-between">
                <span>Who Do You Want to Cover?</span>
              </label>
              <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {[{
                    id: 'individual',
                    label: 'Self Only'
                  }, {
                    id: 'couple',
                    label: 'Self + Spouse'
                  }, {
                    id: 'family_1',
                    label: 'Couple + 1 Child'
                  }, {
                    id: 'family_2',
                    label: 'Couple + 2 Children'
                  }, {
                    id: 'with_parents',
                    label: 'Self + Parents'
                  }].map(item => <button key={item.id} onClick={() => setFamilyType(item.id)} class={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${familyType.value === item.id ? 'bg-[#032e92] text-white border-[#032e92] shadow-sm' : 'bg-gray-50 text-gray-900 border-gray-200 hover:bg-white'}`}>
                    {item.label}
                  </button>)}
              </div>
            </div>

            {/* Input 2: Age of Eldest Member */}
            <div>
              <div class="flex items-center justify-between mb-2">
                <label class="text-xs font-bold uppercase text-gray-600">
                  Age of Eldest Covered Member
                </label>
                <span class="text-base font-bold text-[#032e92] bg-blue-50 px-3 py-0.5 rounded-lg border border-blue-100">
                  {age.value} Years Old
                </span>
              </div>
              <input type="range" min={18} max={75} step={1} value={age.value} onInput={e => setAge(Number(e.target.value))} class="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#032e92]" />
              <div class="flex justify-between text-xs text-gray-600 mt-1">
                <span>18 Years</span>
                <span>45 Years</span>
                <span>75 Years</span>
              </div>
            </div>

            {/* Input 3: City Tier */}
            <div>
              <label class="block text-xs font-bold uppercase text-gray-600 mb-2.5">
                City of Residence (Hospital Cost Tier)
              </label>
              <div class="grid grid-cols-2 gap-3">
                <button onClick={() => setCityTier('metro')} class={`p-3 rounded-xl text-left border transition-all cursor-pointer ${cityTier.value === 'metro' ? 'bg-blue-50 text-[#032e92] border-blue-300 shadow-xs' : 'bg-gray-50 text-gray-900 border-gray-200 hover:bg-white'}`}>
                  <div class="font-bold text-xs sm:text-sm">Tier 1 / Metro City</div>
                  <div class="text-xs text-gray-600">Mumbai, Delhi NCR, Bengaluru, Hyderabad, etc.</div>
                </button>

                <button onClick={() => setCityTier('tier2')} class={`p-3 rounded-xl text-left border transition-all cursor-pointer ${cityTier.value === 'tier2' ? 'bg-blue-50 text-[#032e92] border-blue-300 shadow-xs' : 'bg-gray-50 text-gray-900 border-gray-200 hover:bg-white'}`}>
                  <div class="font-bold text-xs sm:text-sm">Tier 2 / Tier 3 City</div>
                  <div class="text-xs text-gray-600">Jaipur, Lucknow, Indore, Coimbatore, etc.</div>
                </button>
              </div>
            </div>

            {/* Input 4: Existing Employer / Corporate Cover */}
            <div>
              <label class="block text-xs font-bold uppercase text-gray-600 mb-2.5">
                Existing Employer / Corporate Health Cover
              </label>
              <div class="grid grid-cols-4 gap-2">
                {[{
                    val: 0,
                    label: 'No Cover'
                  }, {
                    val: 300000,
                    label: '₹3 Lakh'
                  }, {
                    val: 500000,
                    label: '₹5 Lakh'
                  }, {
                    val: 1000000,
                    label: '₹10 Lakh'
                  }].map(item => <button key={item.val} onClick={() => setCorporateCover(item.val)} class={`py-2 px-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${corporateCover.value === item.val ? 'bg-[#032e92] text-white border-[#032e92]' : 'bg-gray-50 text-gray-900 border-gray-200 hover:bg-white'}`}>
                    {item.label}
                  </button>)}
              </div>
              <p class="text-xs text-gray-600 mt-1.5">
                {corporateCover.value > 0 ? `With ₹${corporateCover.value / 100000}L employer cover, a Super Top-Up is the most affordable way to boost your protection to ₹1 Crore.` : 'Without corporate cover, a full comprehensive base floater of ₹25L–₹50L is strongly recommended.'}
              </p>
            </div>

            {/* Input 5: Senior Parents Toggle */}
            <div class="p-3.5 rounded-xl bg-blue-50/60 border border-blue-100 flex items-center justify-between">
              <div>
                <div class="text-xs font-bold text-[#0a192f]">Including Senior Citizen Parents (60+)?</div>
                <div class="text-xs text-gray-600">Unlocks an additional ₹50,000 tax deduction under Section 80D</div>
              </div>
              <button type="button" onClick={() => setHasSeniorParents(!hasSeniorParents.value)} class={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-300 ${hasSeniorParents.value || familyType.value === 'with_parents' ? 'bg-[#032e92]' : 'bg-gray-300'}`}>
                <div class={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-300 ${hasSeniorParents.value || familyType.value === 'with_parents' ? 'translate-x-6' : 'translate-x-0'}`} />
              </button>
            </div>
          </div>

          {/* Right: Real-time Recommended Output Card (5 cols) */}
          <div class="lg:col-span-5 bg-gradient-to-br from-[#0a192f] via-[#021d63] to-[#032e92] text-white rounded-3xl p-6 sm:p-8 lg:p-10 shadow-2xl space-y-6 flex flex-col justify-between">
            <div>
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-blue-200 text-xs font-semibold mb-4 border border-white/15">
                <FontAwesomeIcon icon={faStar} class="text-amber-300 text-xs" />
                <span>Recommended Coverage Architecture</span>
              </div>

              {/* Headline Sum Insured */}
              <div class="space-y-1">
                <span class="text-xs font-medium text-blue-200 uppercase">Total Recommended Safety Net</span>
                <div class="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white">
                  {formatLakhCrore(results.value.totalShield)}
                </div>
              </div>

              {/* Breakdown Stack */}
              <div class="mt-6 pt-5 border-t border-white/15 space-y-3 text-xs">
                <div class="flex items-center justify-between p-2.5 rounded-xl bg-white/10">
                  <span class="text-blue-100">Recommended Base Floater:</span>
                  <strong class="text-white text-sm">{formatLakhCrore(results.value.baseCover)}</strong>
                </div>

                <div class="flex items-center justify-between p-2.5 rounded-xl bg-white/10">
                  <span class="text-blue-100">Super Top-Up Cushion:</span>
                  <strong class="text-white text-sm">{formatLakhCrore(results.value.topUpCover)}</strong>
                </div>

                {corporateCover.value > 0 && <div class="flex items-center justify-between p-2.5 rounded-xl bg-emerald-500/20 text-emerald-200 border border-emerald-500/30">
                    <span>Existing Employer Deductible:</span>
                    <strong>{formatLakhCrore(corporateCover.value)}</strong>
                  </div>}
              </div>

              {/* Tax Savings Highlights Box */}
              <div class="mt-5 p-4 rounded-2xl bg-white/10 border border-white/20 space-y-2">
                <div class="flex items-center justify-between text-xs">
                  <span class="text-blue-200">Section 80D Deduction Limit:</span>
                  <strong class="text-amber-300 font-bold text-sm">₹{results.value.max80dDeduction.toLocaleString('en-IN')}</strong>
                </div>
                <div class="flex items-center justify-between text-xs">
                  <span class="text-blue-200">Estimated Annual Tax Saved:</span>
                  <strong class="text-emerald-300 font-bold text-sm">₹{results.value.estimatedTaxSaved.toLocaleString('en-IN')}</strong>
                </div>
                <p class="text-xs text-blue-200/80 pt-1">
                  *Calculated at 30% tax bracket + 4% cess. Health insurance premiums effectively pay for themselves in tax refunds!
                </p>
              </div>

              {/* Indicative Premium Range */}
              <div class="mt-5 text-center">
                <span class="text-xs text-blue-200">Indicative Premium Estimate:</span>
                <div class="text-xl font-bold text-white mt-0.5">
                  ~₹{results.value.monthlyPremiumEstimate.toLocaleString('en-IN')} <span class="text-xs font-normal text-blue-200">/ month</span>
                </div>
              </div>
            </div>

            {/* Action Button */}
            <div class="pt-4 space-y-2">
              <button onClick={() => openLeadModal({
                  title: `Quote for ${formatLakhCrore(results.value.totalShield)} Health Cover`,
                  defaultService: 'Health Insurance'
                })} class="w-full btn-ripple py-4 px-6 rounded-xl text-sm sm:text-base font-bold bg-white text-[#032e92] hover:bg-blue-50 shadow-xl transition-all duration-300 flex items-center justify-center gap-2 group cursor-pointer">
                <span>Get Exact Quotes for this Cover</span>
                <FontAwesomeIcon icon={faArrowRight} class="text-xs group-hover:translate-x-1 transition-transform" />
              </button>

              <p class="text-xs text-blue-200/70 text-center">
                Free comparison across 15+ top IRDAI insurers. No spam guaranteed.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>;
    };
  }
});
export default HealthInsuranceCalculator;
