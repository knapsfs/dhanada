import { defineComponent } from "vue";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faLock, faCalendarCheck } from "@fortawesome/free-solid-svg-icons";
const InterestRateNotifications = defineComponent({
  name: "InterestRateNotifications",
  inheritAttrs: false,
  setup() {
    return () => {
      return <section class="py-12 sm:py-16 bg-white relative overflow-hidden">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div class="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
          <h2 class="text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold tracking-tight text-slate-900">
            Interest Rates & <span class="text-[#032e92]">Government Notifications</span>
          </h2>
          <p class="text-sm sm:text-base text-gray-600 font-normal max-w-2xl sm:max-w-3xl mx-auto leading-relaxed mt-3.5">
            Understand how the Ministry of Finance notifies small savings interest rates, the quarterly review cycle, and how sovereign rate lock-in protects your returns.
          </p>
        </div>

        {/* 2 Big Column Comparison & Process */}
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-12">
          {/* Left Column: The Determination Formula */}
          <div class="lg:col-span-6 p-8 sm:p-10 rounded-3xl bg-[#f7f9fc] border border-slate-200 shadow-sm space-y-5 flex flex-col justify-between">
            <div class="space-y-4">
              <span class="text-xs font-bold text-blue-600 uppercase">
                Shyamala Gopinath Committee Formula
              </span>
              <h3 class="text-2xl font-extrabold text-slate-900">
                How Notified Rates are Calculated
              </h3>
              <p class="text-sm text-gray-600 leading-relaxed">
                Small savings interest rates are linked formulaically to the secondary market yields of benchmark Government Securities (G-Secs) of comparable maturities traded over the preceding three months, plus a sovereign policy spread.
              </p>

              <div class="p-4 rounded-2xl bg-white border border-slate-200 text-xs text-gray-900 space-y-2">
                <div class="font-bold text-slate-900">Quarterly Government Review Calendar:</div>
                <div class="grid grid-cols-2 gap-2 text-xs">
                  <span class="p-2 rounded-lg bg-slate-50 border">Q1: April – June</span>
                  <span class="p-2 rounded-lg bg-slate-50 border">Q2: July – September</span>
                  <span class="p-2 rounded-lg bg-slate-50 border">Q3: October – December</span>
                  <span class="p-2 rounded-lg bg-slate-50 border">Q4: January – March</span>
                </div>
              </div>
            </div>

            <p class="text-xs text-gray-600 leading-relaxed">
              Official circulars are published by the Department of Economic Affairs, Ministry of Finance, typically in the final week before each new quarter begins.
            </p>
          </div>

          {/* Right Column: Fixed Rate Lock-in across POTD, KVP, NSC, PORD */}
          <div class="lg:col-span-6 p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-blue-50/70 via-indigo-50/40 to-slate-50 border border-blue-100 shadow-sm space-y-5 flex flex-col justify-between">
            <div class="space-y-4">
              <span class="text-xs font-bold text-[#032e92] uppercase">
                Sovereign Rate Guarantee
              </span>
              <h3 class="text-2xl font-extrabold text-slate-900">
                Day 1 Rate Lock-in Protection
              </h3>
              <p class="text-sm text-gray-600 leading-relaxed">
                All 4 Post Office schemes offered (POTD, KVP, NSC, and PORD) lock in your contracted interest rate on the date of account opening:
              </p>

              {/* Day 1 Locked */}
              <div class="p-4 rounded-2xl bg-white border border-slate-200 space-y-1.5">
                <div class="flex items-center gap-2 text-sm font-extrabold text-[#032e92]">
                  <FontAwesomeIcon icon={faLock} />
                  <span>Fixed for Entire Tenure (Immune to Future Rate Cuts)</span>
                </div>
                <p class="text-xs text-gray-600 leading-relaxed">
                  <strong>Covered Schemes:</strong> POTD (1, 2, 3, 5 Years), KVP (115 Months), NSC (5 Years), and PORD (5 Years).<br />
                  Once opened, subsequent downward quarterly revisions by the government do not affect your existing deposits. Your contracted yield is 100% sovereign-guaranteed until maturity.
                </p>
              </div>

              {/* New Deposits Timing */}
              <div class="p-4 rounded-2xl bg-white border border-slate-200 space-y-1.5">
                <div class="flex items-center gap-2 text-sm font-extrabold text-emerald-700">
                  <FontAwesomeIcon icon={faCalendarCheck} />
                  <span>When Do New Rates Apply?</span>
                </div>
                <p class="text-xs text-gray-600 leading-relaxed">
                  Newly revised rates apply strictly to fresh deposits opened on or after the effective date of the quarterly notification circular.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>;
    };
  }
});
export default InterestRateNotifications;
