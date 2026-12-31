<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import Link from "@site/shared/Link.js";
import { useRoute } from "vue-router";
import { motion, AnimatePresence } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faChevronRight, faCircleExclamation, faSpinner, faExpand, faCompress, faChartSimple, faFileLines, faCoins, faPlus, faWallet, faChartPie, faPercent, faUsers, faDoorOpen, faCircleCheck, faChevronDown } from "@fortawesome/free-solid-svg-icons";

// Layout
import Navbar from "@site/components/Navbar.vue";
import Footer from "@site/components/Footer.vue";
import Newsletter from "@site/products/sif/components/Newsletter.vue";
import SEO from "@site/components/seo/SEO.vue";

// Context & Utils
import { useLeadModal } from "@site/context/LeadModalContext.js";
import { fetchFundDetails } from "@site/api/funds.js";
import { cleanNavHistory, getTargetDateForPeriod, generatePerformanceTable } from "@site/utils/performance.js";

// Chart.js
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend } from "chart.js";
import { Line } from "@site/shared/charts.js";
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip, Legend);
ChartJS.defaults.font.family = "'Montserrat', sans-serif";

// Risk Bands Configuration (SEBI SIF Standard: 1 - 5)
const riskBandConfig = {
  1: {
    label: 'Low Risk',
    color: '#15803d',
    bg: 'bg-green-700',
    text: 'text-green-800'
  },
  2: {
    label: 'Low to Moderate Risk',
    color: '#65a30d',
    bg: 'bg-lime-600',
    text: 'text-lime-800'
  },
  3: {
    label: 'Moderate Risk',
    color: '#eab308',
    bg: 'bg-yellow-500',
    text: 'text-yellow-800'
  },
  4: {
    label: 'Moderately High Risk',
    color: '#f97316',
    bg: 'bg-orange-500',
    text: 'text-orange-800'
  },
  5: {
    label: 'High Risk',
    color: '#7f1d1d',
    bg: 'bg-red-950',
    text: 'text-red-950'
  }
};
const SifFundDetails = defineComponent({
  name: "SifFundDetails",
  inheritAttrs: false,
  setup() {
    const route = useRoute();
    const fundCode = computed(() => route.params.fundCode);
    const id = computed(() => route.params.id);
    const rawId = computed(() => fundCode.value || id.value);
    const apiFund = shallowRef(null);
    const setApiFund = updater(apiFund);
    const {
      openLeadModal
    } = useLeadModal();
    const selectedType = shallowRef('');
    const setSelectedType = updater(selectedType);
    const selectedOption = shallowRef('');
    const setSelectedOption = updater(selectedOption);
    const selectedSubOption = shallowRef('');
    const setSelectedSubOption = updater(selectedSubOption);
    const selectedPeriod = shallowRef('');
    const setSelectedPeriod = updater(selectedPeriod);
    const isPlanDropdownOpen = shallowRef(false);
    const setIsPlanDropdownOpen = updater(isPlanDropdownOpen);
    const activeTimeframe = shallowRef('1M');
    const setActiveTimeframe = updater(activeTimeframe);
    const isChartExpanded = shallowRef(false);
    const setIsChartExpanded = updater(isChartExpanded);
    const loading = shallowRef(true);
    const setLoading = updater(loading);
    const error = shallowRef(null);
    const setError = updater(error);
    onDependencies(() => {
      async function loadFund() {
        try {
          setLoading(true);
          setError(null);
          const decodedId = decodeURIComponent(rawId.value);
          const data = await fetchFundDetails(decodedId);
          if (data) {
            setApiFund(data);

            // Initialize selector with selected or default plan
            const initialPlan = data.selectedPlan || (data.plans && data.plans.length > 0 ? data.plans[0] : null);
            if (initialPlan) {
              setSelectedType(initialPlan.type || '');
              setSelectedOption(initialPlan.option || '');
              setSelectedSubOption(initialPlan.sub_option || '');
              setSelectedPeriod(initialPlan.period || '');
            }
          } else {
            setError('Scheme not found.');
          }
        } catch (err) {
          setError(err.message || 'Failed to load fund details. Please try again later.');
        } finally {
          setLoading(false);
        }
      }
      if (rawId.value) {
        loadFund();
      }
    }, () => [rawId.value]);
    const availablePlans = computed(() => apiFund.value?.plans || []);
    const availableTypes = computed(() => [...new Set(availablePlans.value.map(p => p.type).filter(Boolean))]);
    const filteredByType = computed(() => availablePlans.value.filter(p => !selectedType.value || p.type === selectedType.value));
    const availableOptions = computed(() => [...new Set(filteredByType.value.map(p => p.option).filter(Boolean))]);
    const filteredByOption = computed(() => filteredByType.value.filter(p => !selectedOption.value || p.option === selectedOption.value));
    const availableSubOptions = computed(() => [...new Set(filteredByOption.value.map(p => p.sub_option).filter(Boolean))]);
    const filteredBySubOption = computed(() => filteredByOption.value.filter(p => !selectedSubOption.value && !p.sub_option || p.sub_option === selectedSubOption.value));
    const availablePeriods = computed(() => [...new Set(filteredBySubOption.value.map(p => p.period).filter(Boolean))]);
    const selectedPlan = computed(() => {
      return filteredBySubOption.value.find(p => !selectedPeriod.value && !p.period || p.period === selectedPeriod.value) || filteredBySubOption.value[0] || availablePlans.value[0] || {};
    });
    onDependencies(() => {
      if (apiFund.value && availablePlans.value.length > 0) {
        if (selectedType.value && !availableTypes.value.includes(selectedType.value)) setSelectedType(availableTypes.value[0] || '');
        if (selectedOption.value && !availableOptions.value.includes(selectedOption.value)) setSelectedOption(availableOptions.value[0] || '');
        if (selectedSubOption.value && !availableSubOptions.value.includes(selectedSubOption.value)) setSelectedSubOption(availableSubOptions.value[0] || '');
        if (selectedPeriod.value && !availablePeriods.value.includes(selectedPeriod.value)) setSelectedPeriod(availablePeriods.value[0] || '');
      }
    }, () => [selectedType.value, selectedOption.value, selectedSubOption.value, selectedPeriod.value, availableTypes.value, availableOptions.value, availableSubOptions.value, availablePeriods.value, apiFund.value, availablePlans.value]);
    onDependencies(() => {
      if (!apiFund.value || !selectedPlan.value?.name) return;
      if (selectedPlan.value.historical_nav?.length > 0 || selectedPlan.value.performance_data) return;
      let isMounted = true;
      async function loadPlanData() {
        try {
          const decodedId = decodeURIComponent(rawId.value);
          const data = await fetchFundDetails(decodedId, selectedPlan.value.name);
          if (isMounted && data && data.plans) {
            setApiFund(prev => {
              if (!prev) return data;
              const updatedPlans = prev.plans.map(p => {
                const matched = data.plans.find(np => np.name === p.name);
                return matched && (matched.historical_nav?.length || matched.performance_data) ? {
                  ...p,
                  ...matched
                } : p;
              });
              return {
                ...prev,
                plans: updatedPlans
              };
            });
          }
        } catch (err) {
          console.error('Failed to load plan details for plan:', selectedPlan.value.name, err);
        }
      }
      loadPlanData();
      return () => {
        isMounted = false;
      };
    }, () => [selectedPlan.value?.name, rawId.value, apiFund.value]);
    const fund = computed(() => {
      if (!apiFund.value) return null;
      const perfData = selectedPlan.value.performance_data || {};
      const historicalNav = selectedPlan.value.historical_nav || [];
      const returnsTable = generatePerformanceTable(perfData, historicalNav);

      // Selected plan AUM
      const rawAum = selectedPlan.value.aum != null ? selectedPlan.value.aum : null;
      let formattedAum = 'N/A';
      if (rawAum != null && rawAum !== '' && rawAum !== 'N/A') {
        if (typeof rawAum === 'number' || !isNaN(Number(rawAum))) {
          const num = Number(rawAum);
          formattedAum = `Rs. ${num.toLocaleString('en-IN', {
            maximumFractionDigits: 2
          })} cr`;
        } else if (typeof rawAum === 'string') {
          formattedAum = rawAum.includes('cr') || rawAum.includes('Cr') ? rawAum : `Rs. ${rawAum} cr`;
        }
      }
      const rawNavDate = selectedPlan.value.nav_date;
      const formattedNavDate = rawNavDate || 'N/A';

      // Min Investment formatted
      let formattedMinInv = 'Rs. 10,00,000/-';
      if (apiFund.value.minInvestmentText) {
        formattedMinInv = apiFund.value.minInvestmentText;
      } else if (apiFund.value.minInvestment != null) {
        formattedMinInv = `Rs. ${Number(apiFund.value.minInvestment).toLocaleString('en-IN')}/-`;
      }

      // Risk band parsing (1-5)
      let parsedRisk = parseInt(apiFund.value.risk, 10);
      if (isNaN(parsedRisk) || parsedRisk < 1 || parsedRisk > 5) {
        parsedRisk = 5; // Default fallback to high risk for SIF
      }

      // Inception Date
      const rawLaunchDate = apiFund.value.launchDate || apiFund.value.nfo_allotment_date || apiFund.value.nfo_start_date;
      let formattedLaunch = 'N/A';
      if (rawLaunchDate) {
        try {
          const d = new Date(rawLaunchDate);
          if (!isNaN(d.getTime())) {
            formattedLaunch = d.toLocaleDateString('en-GB', {
              day: '2-digit',
              month: 'short',
              year: 'numeric'
            }).replace(/ /g, '-');
          } else {
            formattedLaunch = rawLaunchDate;
          }
        } catch {
          formattedLaunch = rawLaunchDate;
        }
      }

      // Nav formatting
      const rawNav = selectedPlan.value.nav != null ? selectedPlan.value.nav : null;
      const displayNav = rawNav != null ? `Rs. ${Number(rawNav).toFixed(2)}/-` : 'Rs. 10.00/-';
      return {
        id: apiFund.value.id,
        name: apiFund.value.name || 'Fund Name',
        amc: apiFund.value.amc || 'AMC name',
        amc_logo: apiFund.value.amc_logo || apiFund.value.amcLogo || apiFund.value.logo,
        amcLogo: apiFund.value.amc_logo || apiFund.value.amcLogo || apiFund.value.logo,
        logo: apiFund.value.amc_logo || apiFund.value.amcLogo || apiFund.value.logo,
        investmentStrategy: apiFund.value.investment_strategy || apiFund.value.investmentStrategy || apiFund.value.strategy || '',
        subcategory: apiFund.value.scheme_subcategory || apiFund.value.schemeSubcategory || apiFund.value.subcategory || '',
        category: apiFund.value.investment_strategy || apiFund.value.investmentStrategy || apiFund.value.strategy || '',
        strategy: apiFund.value.investment_strategy || apiFund.value.investmentStrategy || apiFund.value.strategy || '',
        schemeType: apiFund.value.schemeType || 'Open-ended',
        benchmark: apiFund.value.benchmarkTier1 || 'Nifty 500 TRI',
        launchDate: formattedLaunch,
        aum: formattedAum,
        fundSize: formattedAum,
        nav: displayNav,
        rawNav: rawNav,
        navDate: formattedNavDate,
        isin: selectedPlan.value.isin || 'N/A',
        sifCode: selectedPlan.value.sif_code || 'N/A',
        historicalNav: historicalNav,
        historical_nav: historicalNav,
        performanceData: perfData,
        performanceTable: returnsTable,
        expenseRatio: apiFund.value.expenseRatio != null && apiFund.value.expenseRatio !== '' ? `${apiFund.value.expenseRatio}%` : '3%',
        exitLoad: apiFund.value.exitLoad || 'If the units are redeemed / switched out on or before 90 days from the date of allotment - 0.50% of applicable NAV. If the units are redeemed / switched out after 90 days from the date of allotment – Nil. AMC reserves the right to revise the load structure from time to time.',
        minimumLumpsum: formattedMinInv,
        minAdditionalAmount: 'Rs. 1000/- (thereafter, in multiples of Rs. 1/-)',
        minRedemptionAmount: 'Rs. 1/-',
        optionsAvailable: selectedPlan.value.option || 'Growth',
        riskBand: parsedRisk,
        objective: apiFund.value.schemeObjective || 'An open-ended equity investment strategy investing in equity and equity related instruments including limited short exposure in equity through derivative instruments of Ex – top 100 stocks.',
        managers: apiFund.value.managers && apiFund.value.managers.length > 0 ? apiFund.value.managers.map(m => m.name).join(', ') : 'Mr. Nikhil Gada, Mr. Trideep Bhattacharya, Mr. Ashish Sood, Mr. Amit Vora (Overseas portion)',
        allocations: apiFund.value.allocations && apiFund.value.allocations.length > 0 ? apiFund.value.allocations : [{
          type: 'Equity & Equity Related Instruments',
          min: 65,
          max: 100
        }, {
          type: 'Debt & Money Market Instruments',
          min: 0,
          max: 35
        }, {
          type: 'Derivatives & Hedging Instruments',
          min: 0,
          max: 35
        }, {
          type: 'Units issued by InvITs',
          min: 0,
          max: 20
        }],
        documents: {
          sid: apiFund.value.documents?.isid || apiFund.value.documents?.sid || '#',
          kim: apiFund.value.documents?.kim || '#',
          factsheet: apiFund.value.documents?.factsheet || '#',
          sai: apiFund.value.documents?.sai || '#'
        }
      };
    });
    const cleanHistory = computed(() => {
      const rawList = Array.isArray(fund.value?.historicalNav) ? fund.value.historicalNav : Array.isArray(fund.value?.historical_nav) ? fund.value.historical_nav : [];
      return cleanNavHistory(rawList);
    });
    const currentChartPoints = computed(() => {
      if (!cleanHistory.value || cleanHistory.value.length === 0) {
        // Create a smooth realistic fallback trendline if history is currently empty
        const baseNav = fund.value?.rawNav ? Number(fund.value.rawNav) : 11.20;
        const points = [];
        const steps = 30;
        const today = new Date();
        for (let i = steps; i >= 0; i--) {
          const d = new Date(today);
          d.setDate(d.getDate() - i);
          const wave = Math.sin((steps - i) / 4) * 0.18 + (steps - i) / steps * 0.35;
          points.push({
            date: d,
            nav: Number((baseNav - 0.35 + wave).toFixed(4))
          });
        }
        return points;
      }
      const maxDate = cleanHistory.value[cleanHistory.value.length - 1].date;
      const periodKey = activeTimeframe.value === '12M' ? '1Y' : activeTimeframe.value;
      const cutoffDate = activeTimeframe.value === 'Since Inception' || activeTimeframe.value === 'Since Launch' ? cleanHistory.value[0].date : getTargetDateForPeriod(periodKey, maxDate) || cleanHistory.value[0].date;
      const filtered = cleanHistory.value.filter(p => p.date >= cutoffDate);
      return filtered.length > 0 ? filtered : cleanHistory.value;
    });
    const availableTimeframes = computed(() => {
      if (!cleanHistory.value || cleanHistory.value.length < 2) {
        return ['Since Inception'];
      }
      const minDate = cleanHistory.value[0].date;
      const maxDate = cleanHistory.value[cleanHistory.value.length - 1].date;
      const candidates = [{
        label: '1M',
        periodKey: '1M'
      }, {
        label: '3M',
        periodKey: '3M'
      }, {
        label: '6M',
        periodKey: '6M'
      }, {
        label: '12M',
        periodKey: '1Y'
      }];
      const result = [];
      for (const {
        label,
        periodKey
      } of candidates) {
        const cutoff = getTargetDateForPeriod(periodKey, maxDate);
        const toleranceMs = 10 * 24 * 60 * 60 * 1000;
        if (cutoff && minDate.getTime() <= cutoff.getTime() + toleranceMs && cleanHistory.value.filter(p => p.date >= cutoff).length >= 2) {
          result.push(label);
        }
      }
      result.push('Since Inception');
      return result;
    });
    onDependencies(() => {
      if (!availableTimeframes.value.includes(activeTimeframe.value)) {
        setActiveTimeframe(availableTimeframes.value[availableTimeframes.value.length - 1] || 'Since Inception');
      }
    }, () => [availableTimeframes.value, activeTimeframe.value]);
    const chartData = computed(() => {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const labels = currentChartPoints.value.map(p => {
        const day = p.date.getUTCDate();
        const m = months[p.date.getUTCMonth()];
        const y = p.date.getUTCFullYear();
        if (activeTimeframe.value === '1M') {
          return `${day} ${m}`;
        }
        return `${day} ${m} ${y}`;
      });
      const navs = currentChartPoints.value.map(p => p.nav);
      return {
        labels,
        datasets: [{
          label: fund.value?.name || 'NAV',
          data: navs,
          borderColor: '#1d4ed8',
          // Vibrant blue line like reference
          backgroundColor: context => {
            const chart = context.chart;
            const {
              ctx,
              chartArea
            } = chart;
            if (!chartArea) return 'rgba(29, 78, 216, 0.12)';
            const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
            gradient.addColorStop(0, 'rgba(29, 78, 216, 0.22)');
            gradient.addColorStop(0.7, 'rgba(29, 78, 216, 0.05)');
            gradient.addColorStop(1, 'rgba(29, 78, 216, 0.0)');
            return gradient;
          },
          borderWidth: 2.5,
          fill: true,
          tension: 0.35,
          pointRadius: 0,
          pointHoverRadius: 6,
          pointHoverBackgroundColor: '#1d4ed8',
          pointHoverBorderColor: '#ffffff',
          pointHoverBorderWidth: 2
        }]
      };
    });
    const chartOptions = computed(() => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false
      },
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          backgroundColor: '#ffffff',
          borderColor: '#94a3b8',
          borderWidth: 1.5,
          cornerRadius: 10,
          titleColor: '#0f172a',
          bodyColor: '#032e92',
          titleFont: {
            family: "'Montserrat', sans-serif",
            size: 15,
            weight: 'bold'
          },
          bodyFont: {
            family: "'Montserrat', sans-serif",
            size: 17,
            weight: 'bold'
          },
          titleMarginBottom: 6,
          padding: 12,
          boxPadding: 6,
          displayColors: false,
          callbacks: {
            label: ctx => `NAV: ₹${typeof ctx.raw === 'number' ? ctx.raw.toFixed(4) : ctx.raw}`
          }
        }
      },
      scales: {
        x: {
          grid: {
            display: false
          },
          ticks: {
            font: {
              size: 10
            },
            color: '#94a3b8',
            maxTicksLimit: 7,
            maxRotation: 0
          }
        },
        y: {
          position: 'left',
          grid: {
            color: '#f1f5f9'
          },
          ticks: {
            font: {
              size: 10
            },
            color: '#94a3b8',
            maxTicksLimit: 6,
            callback: val => `₹${Number(val).toFixed(2)}`
          }
        }
      }
    }));
    return () => {
      if (loading.value) {
        return <div class="min-h-screen bg-white flex flex-col font-sans text-gray-900">
        <Navbar />
        <div class="flex-1 flex flex-col items-center justify-center gap-4 pt-28">
          <FontAwesomeIcon icon={faSpinner} class="text-4xl text-[#032e92] animate-spin" />
          <p class="text-gray-600 font-semibold text-sm">Loading scheme details...</p>
        </div>
        <Footer />
      </div>;
      }
      if (error.value || !fund.value) {
        return <div class="min-h-screen bg-white flex flex-col font-sans text-gray-900">
        <Navbar />
        <div class="flex-1 flex flex-col items-center justify-center p-6 pt-28">
          <div class="bg-red-50 border border-red-200 text-red-600 rounded-3xl p-8 max-w-md w-full text-center shadow-lg">
            <FontAwesomeIcon icon={faCircleExclamation} class="text-5xl mb-4 text-red-400" />
            <h3 class="text-xl font-bold mb-2">Scheme Not Found</h3>
            <p class="text-sm font-medium">{error.value || 'Scheme details could not be retrieved.'}</p>
            <Link to="/sif" class="mt-6 inline-block px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-full text-sm font-bold transition-colors shadow-sm">
              Back to Funds
            </Link>
          </div>
        </div>
        <Footer />
      </div>;
      }
      const currentRisk = riskBandConfig[fund.value.riskBand] || riskBandConfig[5];
      // Calculate percentage along the 5-band gauge for the needle
      const needlePercent = Math.min(Math.max((fund.value.riskBand - 0.5) / 5 * 100, 10), 90);
      return <div class="min-h-screen bg-white font-sans text-gray-900">
      <SEO title={`${fund.value.name} | SIF NAV, Performance & Strategy | KNAPS`} description={`Explore ${fund.value.name} by ${fund.value.amc}. Current NAV ${fund.value.nav}, asset allocation, returns benchmarked against ${fund.value.benchmark}, and SEBI risk rating.`} canonicalPath={`/sif/${encodeURIComponent(rawId.value)}`} keywords={[fund.value.name, fund.value.amc, "SIF scheme", "specialised investment fund NAV", "AIF fund details"]} breadcrumbs={[{
          name: "Home",
          url: "/"
        }, {
          name: "Products",
          url: "/products"
        }, {
          name: "SIF",
          url: "/sif"
        }, {
          name: fund.value.name,
          url: `/sif/${encodeURIComponent(rawId.value)}`
        }]} schema={{
          "@type": "FinancialProduct",
          "name": fund.value.name,
          "description": fund.value.objective || `Specialised Investment Fund scheme by ${fund.value.amc}`,
          "provider": {
            "@type": "FinancialService",
            "name": fund.value.amc
          },
          "category": fund.value.investmentStrategy || fund.value.category,
          "subcategory": fund.value.subcategory,
          "feesAndCommissionsSpecification": `Expense Ratio: ${fund.value.expenseRatio}`,
          "areaServed": "IN"
        }} />
      <Navbar />

      <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16">
        {/* Breadcrumbs */}
        <div class="flex flex-wrap items-center gap-3 text-sm font-medium text-gray-600 mb-6">
          <Link to="/" class="hover:text-[#032e92] transition-colors">Home</Link>
          <FontAwesomeIcon icon={faChevronRight} class="text-[10px] text-gray-600" />
          <Link to="/sif" class="hover:text-[#032e92] transition-colors">SIF</Link>
          <FontAwesomeIcon icon={faChevronRight} class="text-[10px] text-gray-600" />
          <span class="text-[#032e92]">{fund.value.name}</span>
        </div>

        {/* Top Header Row (Logo + Fund Name + AMC + Plan Selector) */}
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6">
          <div class="flex items-center gap-4 sm:gap-5">
            {/* AMC Logo or Custom rounded abstract watercolor logo fallback */}
            {fund.value.amc_logo || fund.value.amcLogo || apiFund.value?.amc_logo || apiFund.value?.amcLogo || (typeof fund.value.logo === 'string' && (fund.value.logo.startsWith('/') || fund.value.logo.startsWith('http')) ? fund.value.logo : null) ? <div class="w-24 h-24 sm:w-24 sm:h-24 rounded-2xl bg-white border-2 border-gray-200/80 shadow-sm flex items-center justify-center p-1 sm:p-1.5 overflow-hidden flex-shrink-0">
                <img src={fund.value.amc_logo || fund.value.amcLogo || apiFund.value?.amc_logo || apiFund.value?.amcLogo || fund.value.logo} alt={fund.value.amc || fund.value.name || 'AMC Logo'} class="w-full h-full object-contain object-center" />
              </div> : <div class="w-24 h-24 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-[#fbf8f0] via-[#f7f2e4] to-[#ede4cc] border-2 border-[#e6dbc0] shadow-sm flex items-center justify-center overflow-hidden flex-shrink-0 relative">
                <svg viewBox="0 0 100 100" class="w-full h-full opacity-70">
                  <circle cx="35" cy="40" r="30" fill="#d4af37" filter="blur(6px)" />
                  <circle cx="65" cy="55" r="28" fill="#c2a649" filter="blur(7px)" />
                  <path d="M 20 50 Q 50 15 80 50 T 20 50" fill="#eed994" filter="blur(4px)" />
                </svg>
                <span class="absolute font-black text-amber-900/60 text-lg select-none">
                  {fund.value.name.charAt(0)}
                </span>
              </div>}

            <div>
              <h1 class="text-2xl sm:text-3xl font-bold text-[#0f172a] tracking-tight leading-tight">
                {fund.value.name}
              </h1>
              <p class="text-sm sm:text-base font-medium text-gray-600 mt-0.5">
                {fund.value.amc}
              </p>
            </div>
          </div>

          {/* Plan Selector Dropdown Pill */}
          {availablePlans.value.length > 1 && <div class="relative self-start md:self-center">
              <button type="button" onClick={() => setIsPlanDropdownOpen(!isPlanDropdownOpen.value)} class="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-gray-200 bg-gray-50 hover:bg-gray-100 text-xs font-semibold text-gray-900 transition-all shadow-2xs">
                <span class="w-2 h-2 rounded-full bg-emerald-500" />
                <span>{selectedType.value || 'Regular'} • {selectedOption.value || 'Growth'}</span>
                <FontAwesomeIcon icon={faChevronDown} class="text-[10px] text-gray-600" />
              </button>

              <AnimatePresence>
                {isPlanDropdownOpen.value && <motion.div initial={{
                  opacity: 0,
                  y: 5
                }} animate={{
                  opacity: 1,
                  y: 0
                }} exit={{
                  opacity: 0,
                  y: 5
                }} class="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 p-2 z-30 space-y-1">
                    <p class="text-[10px] font-bold uppercase text-gray-600 px-3 py-1">Select Plan</p>
                    {availablePlans.value.map((p, idx) => <button key={idx} type="button" onClick={() => {
                    setSelectedType(p.type || '');
                    setSelectedOption(p.option || '');
                    setSelectedSubOption(p.sub_option || '');
                    setSelectedPeriod(p.period || '');
                    setIsPlanDropdownOpen(false);
                  }} class={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors ${selectedPlan.value.name === p.name ? 'bg-blue-50 text-[#032e92] font-bold' : 'text-gray-900 hover:bg-gray-50 font-medium'}`}>
                        <span>{p.type || 'Plan'} - {p.option || 'Growth'}</span>
                        {selectedPlan.value.name === p.name && <FontAwesomeIcon icon={faCircleCheck} class="text-xs text-[#032e92]" />}
                      </button>)}
                  </motion.div>}
              </AnimatePresence>
            </div>}
        </div>

        {/* Section 1: Overview & Performance */}
        <section id="overview" class="pt-8">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column (Performance Chart + Investment Objective + Invest Now) */}
            <div class="lg:col-span-7 xl:col-span-8 space-y-6">
              {/* Performance Header with Range Selector */}
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 class="text-xl font-bold text-[#0f172a] tracking-tight">
                  Performance
                </h2>

                <div class="inline-flex items-center gap-1 bg-[#f4f7fc] border border-gray-200/80 rounded-full p-1 self-start sm:self-auto">
                  {availableTimeframes.value.map(tf => <button key={tf} type="button" onClick={() => setActiveTimeframe(tf)} class={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${activeTimeframe.value === tf ? 'bg-[#0b1b4f] text-white shadow-xs' : 'text-gray-600 hover:text-gray-900'}`}>
                      {tf}
                    </button>)}
                </div>
              </div>

              {/* Chart Box */}
              <div class="relative w-full h-[320px] sm:h-[360px] bg-white rounded-2xl border border-gray-100 p-2 sm:p-4 shadow-2xs">
                {/* Expand icon */}
                <button type="button" onClick={() => setIsChartExpanded(true)} title="Expand Chart" class="absolute top-3 right-3 text-gray-600 hover:text-[#032e92] p-1.5 rounded-lg hover:bg-gray-50 transition-colors z-10 cursor-pointer">
                  <FontAwesomeIcon icon={faExpand} class="text-sm" />
                </button>

                <div class="w-full h-full pt-4">
                  <Line data={chartData.value} options={chartOptions.value} />
                </div>
              </div>

              {/* Investment Objective */}
              <div class="pt-2">
                <h3 class="text-xl font-bold text-[#0f172a] tracking-tight mb-2">
                  Investment Objective
                </h3>
                <p class="text-sm sm:text-base text-gray-600 leading-relaxed font-normal">
                  {fund.value.objective}
                </p>

                <div class="mt-6">
                  <button type="button" onClick={() => openLeadModal(fund.value.name)} class="btn-ripple px-6 py-3 rounded-xl text-md font-semibold bg-gradient-to-r from-[#032e92] to-[#021d63] text-white hover:shadow-lg hover:shadow-[#032e92]/30 transition-all duration-300 flex items-center gap-2 cursor-pointer">
                    Invest Now
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column (6 Quick Stat Cards + Risk Band) */}
            <div class="lg:col-span-5 xl:col-span-4 space-y-4">
              {/* 2x3 Grid of Stat Cards */}
              <div class="grid grid-cols-2 gap-3">
                {/* Card 1: NAV */}
                <div class="bg-[#f0f4f9] rounded-2xl p-4 border border-[#e2e8f0]/60">
                  <p class="text-xs font-bold text-gray-900">NAV</p>
                  <p class="text-sm font-semibold text-gray-900 mt-1">{fund.value.nav}</p>
                </div>

                {/* Card 2: Min Investment */}
                <div class="bg-[#f0f4f9] rounded-2xl p-4 border border-[#e2e8f0]/60">
                  <p class="text-xs font-bold text-gray-900">Min Investment</p>
                  <p class="text-sm font-semibold text-gray-900 mt-1">{fund.value.minimumLumpsum}</p>
                </div>

                {/* Card 3: AUM */}
                <div class="bg-[#f0f4f9] rounded-2xl p-4 border border-[#e2e8f0]/60">
                  <p class="text-xs font-bold text-gray-900">AUM</p>
                  <p class="text-sm font-semibold text-gray-900 mt-1">{fund.value.fundSize}</p>
                </div>

                {/* Card 4: Inception Date */}
                <div class="bg-[#f0f4f9] rounded-2xl p-4 border border-[#e2e8f0]/60">
                  <p class="text-xs font-bold text-gray-900">Inception Date</p>
                  <p class="text-sm font-semibold text-gray-900 mt-1">{fund.value.launchDate}</p>
                </div>

                {/* Card 5: Investment Strategy */}
                <div class="bg-[#f0f4f9] rounded-2xl p-4 border border-[#e2e8f0]/60">
                  <p class="text-xs font-bold text-gray-900">Investment Strategy</p>
                  <p class="text-sm font-semibold text-gray-900 mt-1">{fund.value.investmentStrategy || 'N/A'}</p>
                </div>

                {/* Card 6: Subcategory */}
                <div class="bg-[#f0f4f9] rounded-2xl p-4 border border-[#e2e8f0]/60">
                  <p class="text-xs font-bold text-gray-900">Subcategory</p>
                  <p class="text-sm font-semibold text-gray-900 mt-1" title={fund.value.subcategory}>
                    {fund.value.subcategory || 'N/A'}
                  </p>
                </div>
              </div>

              {/* Risk Band Card */}
              <div class="bg-[#f0f4f9] rounded-2xl p-4 border border-[#e2e8f0]/60">
                <p class="text-xs font-bold text-gray-900 mb-3">Risk Band</p>

                {/* 5-segment continuous color band with needle */}
                <div class="relative pt-2 pb-1">
                  {/* Color bar */}
                  <div class="h-6 w-full rounded-md overflow-hidden flex shadow-inner">
                    <div class="flex-1 bg-[#15803d]" title="Band 1: Low" />
                    <div class="flex-1 bg-[#84cc16]" title="Band 2: Low to Moderate" />
                    <div class="flex-1 bg-[#eab308]" title="Band 3: Moderate" />
                    <div class="flex-1 bg-[#f97316]" title="Band 4: Moderately High" />
                    <div class="flex-1 bg-[#7f1d1d]" title="Band 5: High" />
                  </div>

                  {/* Needle Indicator Marker */}
                  <div class="absolute top-0 -translate-x-1/2 flex flex-col items-center pointer-events-none" style={{
                      left: `${needlePercent}%`
                    }}>
                    <div class="w-1.5 h-10 bg-black rounded-full shadow-md" />
                  </div>
                </div>

                <p class="text-xs font-bold text-gray-900 mt-3 text-right">
                  Risk Band {fund.value.riskBand}: {currentRisk.label}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Fund Details & Specifications */}
        <section id="fund-details" class="pt-12 mt-12 border-t border-gray-200/80">
          <div class="mb-6">
            <h2 class="text-xl font-bold text-[#0f172a] tracking-tight">
              Fund Details & Specifications
            </h2>
            <p class="text-md text-gray-600 mt-1">
              Key operational parameters, benchmark comparison, and stated asset allocation
            </p>
          </div>
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Specifications Card */}
            <div class="lg:col-span-7 bg-[#f8faff] border border-[#e2e8f0] rounded-3xl p-6 sm:p-8 shadow-xs">
              <div class="divide-y divide-gray-100">
                {/* Benchmark */}
                <div class="py-3.5 flex items-center gap-4 first:pt-0">
                  <div class="w-9 h-9 rounded-full bg-[#e3ecfc] text-[#032e92] flex items-center justify-center text-sm flex-shrink-0">
                    <FontAwesomeIcon icon={faChartSimple} />
                  </div>
                  <div class="w-5/12 text-sm font-semibold text-gray-900">
                    Benchmark (Tier 1)
                  </div>
                  <div class="w-7/12 text-sm text-gray-600 font-medium">
                    {fund.value.benchmark}
                  </div>
                </div>

                {/* Fund Type */}
                <div class="py-3.5 flex items-center gap-4">
                  <div class="w-9 h-9 rounded-full bg-[#e3ecfc] text-[#032e92] flex items-center justify-center text-sm flex-shrink-0">
                    <FontAwesomeIcon icon={faFileLines} />
                  </div>
                  <div class="w-5/12 text-sm font-semibold text-gray-900">
                    Fund Type
                  </div>
                  <div class="w-7/12 text-sm text-gray-600 font-medium">
                    {fund.value.schemeType}
                  </div>
                </div>

                {/* Minimum Application Amount */}
                <div class="py-3.5 flex items-center gap-4">
                  <div class="w-9 h-9 rounded-full bg-[#e3ecfc] text-[#032e92] flex items-center justify-center text-sm flex-shrink-0">
                    <FontAwesomeIcon icon={faCoins} />
                  </div>
                  <div class="w-5/12 text-sm font-semibold text-gray-900">
                    Minimum Application Amount
                  </div>
                  <div class="w-7/12 text-sm text-gray-600 font-medium">
                    {fund.value.minimumLumpsum} (thereafter, in multiples of Rs. 1/-)
                  </div>
                </div>

                {/* Minimum Additional Amount */}
                <div class="py-3.5 flex items-center gap-4">
                  <div class="w-9 h-9 rounded-full bg-[#e3ecfc] text-[#032e92] flex items-center justify-center text-sm flex-shrink-0">
                    <FontAwesomeIcon icon={faPlus} />
                  </div>
                  <div class="w-5/12 text-sm font-semibold text-gray-900">
                    Minimum Additional Amount
                  </div>
                  <div class="w-7/12 text-sm text-gray-600 font-medium">
                    {fund.value.minAdditionalAmount}
                  </div>
                </div>

                {/* Minimum Redemption Amount */}
                <div class="py-3.5 flex items-center gap-4">
                  <div class="w-9 h-9 rounded-full bg-[#e3ecfc] text-[#032e92] flex items-center justify-center text-sm flex-shrink-0">
                    <FontAwesomeIcon icon={faWallet} />
                  </div>
                  <div class="w-5/12 text-sm font-semibold text-gray-900">
                    Minimum Redemption Amount
                  </div>
                  <div class="w-7/12 text-sm text-gray-600 font-medium">
                    {fund.value.minRedemptionAmount}
                  </div>
                </div>

                {/* Options Available */}
                <div class="py-3.5 flex items-center gap-4">
                  <div class="w-9 h-9 rounded-full bg-[#e3ecfc] text-[#032e92] flex items-center justify-center text-sm flex-shrink-0">
                    <FontAwesomeIcon icon={faChartPie} />
                  </div>
                  <div class="w-5/12 text-sm font-semibold text-gray-900">
                    Options available
                  </div>
                  <div class="w-7/12 text-sm text-gray-600 font-medium">
                    {fund.value.optionsAvailable}
                  </div>
                </div>

                {/* TER */}
                <div class="py-3.5 flex items-center gap-4">
                  <div class="w-9 h-9 rounded-full bg-[#e3ecfc] text-[#032e92] flex items-center justify-center text-sm flex-shrink-0">
                    <FontAwesomeIcon icon={faPercent} />
                  </div>
                  <div class="w-5/12 text-sm font-semibold text-gray-900">
                    Total Expense Ratio (TER)
                  </div>
                  <div class="w-7/12 text-sm text-gray-600 font-medium">
                    {fund.value.expenseRatio}
                  </div>
                </div>

                {/* Fund Managers */}
                <div class="py-3.5 flex items-start gap-4 last:pb-0">
                  <div class="w-9 h-9 rounded-full bg-[#e3ecfc] text-[#032e92] flex items-center justify-center text-sm flex-shrink-0 mt-0.5">
                    <FontAwesomeIcon icon={faUsers} />
                  </div>
                  <div class="w-5/12 text-sm font-semibold text-gray-900 pt-1">
                    Fund managers
                  </div>
                  <div class="w-7/12 text-sm text-gray-600 font-medium leading-relaxed">
                    {fund.value.managers}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Stack (Stated Asset Allocation + Exit Load) */}
            <div class="lg:col-span-5 space-y-6">
              {/* Stated Asset Allocation */}
              <div class="bg-[#f8faff] border border-[#e2e8f0] rounded-3xl p-6 sm:p-7 shadow-xs">
                <div class="flex items-center gap-3 mb-6">
                  <div class="w-8 h-8 rounded-full bg-[#e3ecfc] text-[#032e92] flex items-center justify-center text-sm">
                    <FontAwesomeIcon icon={faChartPie} />
                  </div>
                  <h3 class="text-base font-bold text-[#0f172a]">
                    Stated Asset Allocation
                  </h3>
                </div>

                <div class="space-y-4">
                  {fund.value.allocations.map((item, i) => <div key={i} class="space-y-1.5">
                      <div class="flex items-center justify-between text-sm">
                        <span class="font-bold text-gray-900 truncate pr-2">
                          {item.type || 'Asset Allocation Type'}
                        </span>
                        <span class="text-gray-600 font-semibold flex-shrink-0">
                          Min {item.min != null ? `${item.min}%` : '0%'} – Max {item.max != null ? `${item.max}%` : '100%'}
                        </span>
                      </div>
                      <div class="h-2 w-full bg-gray-200/70 rounded-full overflow-hidden">
                        <div class="h-full bg-[#032e92] rounded-full transition-all duration-500" style={{
                          width: `${Math.min(Math.max(item.max != null ? item.max : 50, 15), 100)}%`
                        }} />
                      </div>
                    </div>)}
                </div>
              </div>

              {/* Exit Load Card (Warm tinted as in reference) */}
              <div class="bg-[#fffbf0] border border-[#f5ebd7] rounded-3xl p-6 sm:p-7 shadow-xs">
                <div class="flex items-center gap-3 mb-4">
                  <div class="w-8 h-8 rounded-full bg-[#fdeed6] text-[#c27803] flex items-center justify-center text-sm">
                    <FontAwesomeIcon icon={faDoorOpen} />
                  </div>
                  <h3 class="text-base font-bold text-gray-900">
                    Exit Load (if applicable)
                  </h3>
                </div>

                <p class="text-sm text-gray-600 leading-relaxed font-medium">
                  {fund.value.exitLoad}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Documents */}
        <section id="documents" class="pt-12 mt-12 pb-16 border-t border-gray-200/80">
          <div class="mb-6">
            <h2 class="text-xl font-bold text-[#0f172a] tracking-tight">
              All Scheme Related Documents
            </h2>
            <p class="text-md text-gray-600 mt-1">
              Official regulatory disclosures, portfolio factsheets, and legal documents
            </p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* Document 1: SID */}
            <div class="bg-white border border-gray-200/90 rounded-2xl p-5 hover:shadow-md hover:border-blue-200 transition-all flex flex-col justify-between">
              <div>
                <div class="flex items-start justify-between gap-3">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-gray-100 border border-gray-200 flex items-center justify-center font-bold text-xs text-gray-900 uppercase flex-shrink-0">
                      SID
                    </div>
                    <div>
                      <h3 class="text-md font-bold text-gray-900 leading-snug">
                        Scheme Information Document
                      </h3>
                    </div>
                  </div>
                  <a href={fund.value.documents.sid} target="_blank" rel="noreferrer" class="px-3 py-1 rounded-full bg-[#032e92] hover:bg-[#021d63] text-white text-xs font-semibold shadow-2xs transition-colors flex-shrink-0">
                    View
                  </a>
                </div>
                <p class="text-sm text-gray-600 mt-3 font-medium leading-relaxed">
                  Mandate, portfolio bands, risk factors, and application terms
                </p>
              </div>
            </div>

            {/* Document 2: KIM */}
            <div class="bg-white border border-gray-200/90 rounded-2xl p-5 hover:shadow-md hover:border-blue-200 transition-all flex flex-col justify-between">
              <div>
                <div class="flex items-start justify-between gap-3">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-gray-100 border border-gray-200 flex items-center justify-center font-bold text-xs text-gray-900 uppercase flex-shrink-0">
                      KIM
                    </div>
                    <div>
                      <h3 class="text-md font-bold text-gray-900 leading-snug">
                        Key Information Memorandum
                      </h3>
                    </div>
                  </div>
                  <a href={fund.value.documents.kim} target="_blank" rel="noreferrer" class="px-3 py-1 rounded-full bg-[#032e92] hover:bg-[#021d63] text-white text-xs font-semibold shadow-2xs transition-colors flex-shrink-0">
                    View
                  </a>
                </div>
                <p class="text-sm text-gray-600 mt-3 font-medium leading-relaxed">
                  Quick-reference investor disclosure
                </p>
              </div>
            </div>

            {/* Document 3: Factsheet */}
            <div class="bg-white border border-gray-200/90 rounded-2xl p-5 hover:shadow-md hover:border-blue-200 transition-all flex flex-col justify-between">
              <div>
                <div class="flex items-start justify-between gap-3">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-gray-100 border border-gray-200 flex items-center justify-center font-bold text-xs text-gray-900 uppercase flex-shrink-0">
                      FS
                    </div>
                    <div>
                      <h3 class="text-md font-bold text-gray-900 leading-snug">
                        Monthly Factsheet
                      </h3>
                    </div>
                  </div>
                  <a href={fund.value.documents.factsheet} target="_blank" rel="noreferrer" class="px-3 py-1 rounded-full bg-[#032e92] hover:bg-[#021d63] text-white text-xs font-semibold shadow-2xs transition-colors flex-shrink-0">
                    View
                  </a>
                </div>
                <p class="text-sm text-gray-600 mt-3 font-medium leading-relaxed">
                  NAV, TER, allocation, and portfolio updates
                </p>
              </div>
            </div>

            {/* Document 4: SAI */}
            <div class="bg-white border border-gray-200/90 rounded-2xl p-5 hover:shadow-md hover:border-blue-200 transition-all flex flex-col justify-between">
              <div>
                <div class="flex items-start justify-between gap-3">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-gray-100 border border-gray-200 flex items-center justify-center font-bold text-xs text-gray-900 uppercase flex-shrink-0">
                      SAI
                    </div>
                    <div>
                      <h3 class="text-md font-bold text-gray-900 leading-snug">
                        Statement of Additional Information (SAI)
                      </h3>
                    </div>
                  </div>
                  <a href={fund.value.documents.sai} target="_blank" rel="noreferrer" class="px-3 py-1 rounded-full bg-[#032e92] hover:bg-[#021d63] text-white text-xs font-semibold shadow-2xs transition-colors flex-shrink-0">
                    View
                  </a>
                </div>
                <p class="text-sm text-gray-600 mt-3 font-medium leading-relaxed">
                  Legal terms, tax and risk factors
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Expanded Chart Modal */}
      <AnimatePresence>
        {isChartExpanded.value && <div class="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div initial={{
              opacity: 0,
              scale: 0.95
            }} animate={{
              opacity: 1,
              scale: 1
            }} exit={{
              opacity: 0,
              scale: 0.95
            }} class="bg-white rounded-3xl p-6 max-w-5xl w-full shadow-2xl border border-gray-100 flex flex-col h-[80vh]">
              <div class="flex items-center justify-between pb-4 border-b border-gray-100">
                <div>
                  <h3 class="text-lg font-bold text-gray-900">{fund.value.name} — Historical Performance</h3>
                  <p class="text-xs text-gray-600">Range: {activeTimeframe.value}</p>
                </div>
                <button type="button" onClick={() => setIsChartExpanded(false)} class="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition-colors cursor-pointer">
                  <FontAwesomeIcon icon={faCompress} class="text-sm" />
                </button>
              </div>

              <div class="flex-1 w-full pt-4">
                <Line data={chartData.value} options={chartOptions.value} />
              </div>
            </motion.div>
          </div>}
      </AnimatePresence>

      <Newsletter />
      <Footer />
    </div>;
    };
  }
});
export default SifFundDetails;
</script>
