import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faChartLine,
  faShieldHalved,
  faScaleBalanced,
  faArrowTrendUp,
  faFileInvoiceDollar,
  faCoins,
  faClock,
  faTriangleExclamation,
  faPercent,
  faLayerGroup,
  faArrowRight
} from '@fortawesome/free-solid-svg-icons';
import { MF_CATEGORIES } from '../../data/mutualFundsData';
import { useLeadModal } from '../../context/LeadModalContext';

export default function MfTypes() {
  const [activeCategoryId, setActiveCategoryId] = useState('equity');
  const { openLeadModal } = useLeadModal();

  const getCategoryIcon = (id) => {
    switch (id) {
      case 'equity': return faChartLine;
      case 'debt': return faShieldHalved;
      case 'hybrid': return faScaleBalanced;
      case 'index': return faArrowTrendUp;
      case 'elss': return faFileInvoiceDollar;
      case 'liquid': return faCoins;
      default: return faLayerGroup;
    }
  };

  const activeCategory = MF_CATEGORIES.find((c) => c.id === activeCategoryId) || MF_CATEGORIES[0];

  return (
    <section id="mf-types" className="py-12 sm:py-16 bg-[#f7f9fc] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-4xl font-bold tracking-tight text-slate-900">
            Types of <span className="text-[#032e92]">Mutual Funds</span> in India
          </h2>
          <p className="text-sm sm:text-base text-gray-600 font-normal max-w-2xl sm:max-w-3xl mx-auto leading-relaxed mt-3.5">
            SEBI categorizes mutual funds into distinct classes based on asset allocation, market cap, and risk profile. Explore each category to find the ideal match for your financial roadmap.
          </p>
        </div>

        {/* Tab Navigation Pill Bar */}
        <div className="flex items-center justify-start sm:justify-center overflow-x-auto pb-2 gap-2.5 sm:gap-3 scrollbar-none mb-5">
          {MF_CATEGORIES.map((cat) => {
            const isSelected = activeCategoryId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategoryId(cat.id)}
                className={`flex-shrink-0 flex items-center gap-2 px-4 sm:px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer ${isSelected
                  ? 'bg-[#032e92] text-white shadow-md shadow-[#032e92]/20 scale-[1.02]'
                  : 'bg-white text-gray-900 border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50'
                  }`}
              >
                {/* <FontAwesomeIcon icon={getCategoryIcon(cat.id)} className={isSelected ? 'text-blue-300' : 'text-[#032e92]'} /> */}
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Display Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-3xl border border-blue-100 shadow-xl shadow-blue-900/5 p-6 sm:p-8 lg:p-10"
          >
            {/* Top Bar with Category Overview & Metrics */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pb-4 border-b border-slate-100 items-start">
              <div className="lg:col-span-5 space-y-3">
                <div className="flex items-center gap-3">
                  {/* <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center text-[#032e92]">
                    <FontAwesomeIcon icon={getCategoryIcon(activeCategory.id)} className="text-xl" />
                  </div> */}
                  <div>
                    <h3 className="text-xl sm:text-2xl font-extrabold text-[#032e92]">
                      {activeCategory.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-600 font-medium">SEBI Regulated Asset Category</p>
                  </div>
                </div>
                {activeCategory.id === 'elss' && (
                  <div className="pt-1 space-y-1">
                    <p className="text-xs sm:text-sm font-bold text-gray-900 leading-snug">
                      {activeCategory.tagline || 'Tax-saving investments with long-term growth potential.'}
                    </p>
                    <p className="text-xs sm:text-sm text-gray-600 font-normal leading-relaxed">
                      {activeCategory.shortDesc}
                    </p>
                  </div>
                )}
                {/* <p className="text-sm sm:text-base text-gray-900 leading-relaxed pt-1">
                  {activeCategory.shortDesc}
                </p> */}
              </div>

              {/* 3 Metric Pills */}
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-2xl bg-[#f8fbff] border border-blue-100/80">
                  <div className="flex items-center gap-1.5 text-xs text-gray-600 font-medium mb-1">
                    <FontAwesomeIcon icon={faTriangleExclamation} className="text-amber-500 text-xs" />
                    <span>Risk Level</span>
                  </div>
                  <div className="text-sm font-bold text-gray-900">{activeCategory.riskLevel}</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#f8fbff] border border-blue-100/80">
                  <div className="flex items-center gap-1.5 text-xs text-gray-600 font-medium mb-1">
                    <FontAwesomeIcon icon={faClock} className="text-blue-500 text-xs" />
                    <span>Ideal Horizon</span>
                  </div>
                  <div className="text-sm font-bold text-gray-900">{activeCategory.idealHorizon}</div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#f8fbff] border border-blue-100/80">
                  <div className="flex items-center gap-1.5 text-xs text-gray-600 font-medium mb-1">
                    <FontAwesomeIcon icon={faPercent} className="text-emerald-500 text-sm" />
                    <span>Taxation</span>
                  </div>
                  <div className="text-xs font-bold text-gray-900 leading-tight">{activeCategory.taxTreatment}</div>
                </div>
              </div>
            </div>

            {/* Subcategories Breakdown */}
            <div className="mt-4">
              <h4 className="text-base font-bold text-slate-900 mb-5">
                Key Fund Subcategories & Mandates in {activeCategory.name}:
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {activeCategory.subcategories.map((sub, idx) => (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl bg-gradient-to-br from-[#fafcff] to-[#f4f7fb] border border-blue-100/70 hover:border-blue-300 transition-all duration-200"
                  >
                    <div className="text-md font-bold text-[#032e92] mb-1.5">{sub.name}</div>
                    <p className="text-sm text-gray-600 leading-relaxed font-normal">{sub.desc}</p>
                  </div>
                ))}
              </div>

              {/* And more indicator */}
              <div className="mt-4 flex items-center justify-center sm:justify-end">
                <button
                  type="button"
                  onClick={() => openLeadModal(`Mutual Funds: Explore All ${activeCategory.name} Subcategories`)}
                  className="btn-ripple px-6 py-3 rounded-xl text-md font-semibold bg-gradient-to-r from-[#032e92] to-[#021d63] text-white hover:shadow-lg hover:shadow-[#032e92]/30 transition-all duration-300 inline-flex items-center justify-center cursor-pointer"
                >
                  <span className="tracking-tight">and more... </span>
                </button>
              </div>
            </div>

            {/* Bottom Action strip */}
            {/* <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">

              <button
                type="button"
                onClick={() => openLeadModal(`Mutual Funds: Explore ${activeCategory.name}`)}
                className="px-5 py-2.5 rounded-xl bg-[#032e92] text-white text-xs sm:text-sm font-bold hover:bg-[#021d63] transition-colors flex items-center gap-2 cursor-pointer shadow-xs"
              >
                <span>Find Suitable {activeCategory.name}</span>
              </button>
            </div> */}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
