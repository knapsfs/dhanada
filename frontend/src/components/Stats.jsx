import { useEffect, useState } from 'react';
import { motion, animate, useMotionValue, useTransform } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { DEFAULT_WEBSITE_STATS, fetchWebsiteStats } from '../api/websiteStats';

function parseCounterStat(rawValue) {
  const str = String(rawValue ?? '').trim();
  const match = str.match(/^([^0-9]*?)([0-9][0-9,]*(?:\.[0-9]+)?)(.*)$/);
  if (!match) {
    return { isNumeric: false, text: str };
  }
  const numeric = Number(match[2].replace(/,/g, ''));
  if (!Number.isFinite(numeric)) {
    return { isNumeric: false, text: str };
  }
  const decimals = (match[2].split('.')[1] || '').length;
  return {
    isNumeric: true,
    prefix: match[1] || '',
    value: numeric,
    suffix: match[3] || '',
    decimals,
  };
}

function AnimatedCounter({ value, duration = 1, prefix = '', suffix = '', decimals = 0 }) {
  const count = useMotionValue(0);
  const rounded = useTransform(count, (latest) =>
    decimals > 0 ? Number(latest.toFixed(decimals)) : Math.round(latest)
  );
  const [display, setDisplay] = useState(`${prefix}0${suffix}`);

  useEffect(() => {
    const controls = animate(count, value, { duration });

    const unsubscribe = rounded.on("change", (latest) => {
      const formatted = latest.toLocaleString('en-IN', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      });
      setDisplay(`${prefix}${formatted}${suffix}`);
    });

    return () => {
      controls.stop();
      unsubscribe();
    };
  }, [value, duration, prefix, suffix, decimals, count, rounded]);

  return <>{display}</>;
}

export default function Stats({ className = "py-12 sm:py-16" }) {
  const { ref, inView } = useInView({
    threshold: 0.3,
    triggerOnce: true,
  });
  const [stats, setStats] = useState(DEFAULT_WEBSITE_STATS.company_stats);

  useEffect(() => {
    let active = true;
    fetchWebsiteStats().then((data) => {
      if (active && Array.isArray(data?.company_stats) && data.company_stats.length > 0) {
        setStats(data.company_stats);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className={`bg-white relative overflow-hidden ${className}`} ref={ref}>
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="bg-gradient-to-br from-[#032e92] to-[#021d63] rounded-3xl p-10 md:p-16 relative overflow-hidden ">

          {/* Abstract background shapes */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl mix-blend-overlay"></div>
          <div className="absolute bottom-[-10%] left-[-5%] w-80 h-80 bg-[#c10000]/20 rounded-full blur-3xl mix-blend-overlay"></div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-4 divide-y md:divide-y-0 md:divide-x divide-white/10 relative z-10">
            {stats.map((stat, idx) => {
              const parsed = parseCounterStat(stat.value);
              return (
                <motion.div
                  key={`${stat.label}-${idx}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={inView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                  className="flex flex-col items-center justify-center text-center"
                >
                  <div className="text-3xl md:text-5xl font-semibold text-white mb-2 tracking-tight">
                    {!parsed.isNumeric ? (
                      parsed.text
                    ) : inView ? (
                      <AnimatedCounter
                        value={parsed.value}
                        prefix={parsed.prefix}
                        suffix={parsed.suffix}
                        decimals={parsed.decimals}
                      />
                    ) : (
                      `${parsed.prefix}0${parsed.suffix}`
                    )}
                  </div>
                  <p className="text-blue-100 font-medium text-sm md:text-base uppercase">
                    {stat.label}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
