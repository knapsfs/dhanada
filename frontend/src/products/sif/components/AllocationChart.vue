<script lang="jsx">
import { computed, defineComponent } from "vue";
import { motion } from "@site/shared/motion.js";
import { useInView } from "@site/shared/viewport.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faChartPie, faCircleInfo } from "@fortawesome/free-solid-svg-icons";
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from "chart.js";
import { Doughnut, Bar } from "@site/shared/charts.js";
ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

// ─── Allocation Doughnut ───
export const AllocationChart = defineComponent({
  name: "AllocationChart",
  inheritAttrs: false,
  props: ["fund"],
  setup(props) {
    const fund = computed(() => props.fund);
    const {
      ref,
      inView
    } = useInView({
      triggerOnce: true
    });
    return () => {
      const allocations = fund.value.allocations || [];
      if (!allocations || allocations.length === 0) {
        return <motion.div elementRef={ref} initial={{
          opacity: 0,
          y: 20
        }} animate={inView.value ? {
          opacity: 1,
          y: 0
        } : {}} transition={{
          duration: 0.6
        }} class="bg-white rounded-3xl border border-[#e8edf7] shadow-lg shadow-blue-900/5 p-6 flex flex-col h-full items-center justify-center text-center">
        <FontAwesomeIcon icon={faCircleInfo} class="text-gray-300 text-3xl mb-3" />
        <h3 class="font-bold text-gray-900 mb-1">Asset Allocation Unavailable</h3>
        <p class="text-sm text-gray-600">Asset allocation data is not available for this scheme.</p>
      </motion.div>;
      }

      // Derive doughnut data from allocations array max limits
      const labels = allocations.map(a => a.name);
      const dataValues = allocations.map(a => a.max);
      const bgColors = ['#032e92', '#0a4fd4', '#60a5fa', '#bfdbfe', '#e0e7ff', '#c7d2fe'];
      const data = {
        labels: labels,
        datasets: [{
          data: dataValues,
          backgroundColor: bgColors.slice(0, dataValues.length),
          borderColor: Array(dataValues.length).fill('#fff'),
          borderWidth: 3,
          hoverOffset: 8
        }]
      };
      const options = {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: {
          legend: {
            display: false // We will use our own custom legend bars
          },
          tooltip: {
            backgroundColor: '#fff',
            borderColor: '#e8edf7',
            borderWidth: 1,
            titleColor: '#1e293b',
            bodyColor: '#64748b',
            bodyFont: {
              family: 'Poppins',
              size: 12
            },
            callbacks: {
              label: ctx => ` ${ctx.label}: Max ${ctx.raw}%`
            }
          }
        }
      };
      return <motion.div elementRef={ref} initial={{
        opacity: 0,
        y: 20
      }} animate={inView.value ? {
        opacity: 1,
        y: 0
      } : {}} transition={{
        duration: 0.6
      }} class="bg-white rounded-3xl border border-[#e8edf7] shadow-lg shadow-blue-900/5 p-6">
      <div class="flex items-center gap-2 mb-5">
        <div class="w-8 h-8 rounded-xl bg-[#eef4ff] flex items-center justify-center">
          <FontAwesomeIcon icon={faChartPie} class="text-[#032e92] text-sm" />
        </div>
        <h3 class="font-bold text-gray-900">Asset Allocation Limits</h3>
      </div>

      <div class="h-56 relative">
        {inView.value && <Doughnut data={data} options={options} />}
      </div>

      {/* Allocation bars */}
      <div class="mt-4 space-y-3">
        {allocations.map((item, idx) => <div key={idx} class="flex flex-col gap-1 text-xs">
             <div class="flex justify-between font-medium text-gray-900">
               <span class="truncate mr-2" title={item.name}>{item.name}</span>
               <span class="flex-shrink-0 text-gray-600">Min {item.min}% - Max {item.max}%</span>
             </div>
             <div class="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
               <motion.div initial={{
                width: 0
              }} animate={inView.value ? {
                width: `${item.max}%`
              } : {}} transition={{
                duration: 1,
                delay: 0.3
              }} class="h-full rounded-full" style={{
                backgroundColor: bgColors[idx % bgColors.length]
              }} />
             </div>
          </div>)}
      </div>
    </motion.div>;
    };
  }
});

// ─── Sector Bar Chart ───
export const SectorChart = defineComponent({
  name: "SectorChart",
  inheritAttrs: false,
  props: ["fund"],
  setup(props) {
    const fund = computed(() => props.fund);
    const {
      ref,
      inView
    } = useInView({
      triggerOnce: true
    });
    return () => {
      const sectors = fund.value.sectors || [];
      if (!sectors || sectors.length === 0) {
        return <motion.div elementRef={ref} initial={{
          opacity: 0,
          y: 20
        }} animate={inView.value ? {
          opacity: 1,
          y: 0
        } : {}} transition={{
          duration: 0.6,
          delay: 0.15
        }} class="bg-white rounded-3xl border border-[#e8edf7] shadow-lg shadow-blue-900/5 p-6 flex flex-col h-full items-center justify-center text-center">
        <FontAwesomeIcon icon={faCircleInfo} class="text-gray-300 text-3xl mb-3" />
        <h3 class="font-bold text-gray-900 mb-1">Sector Allocation Unavailable</h3>
        <p class="text-sm text-gray-600">Sector allocation data is not available for this scheme.</p>
      </motion.div>;
      }
      const data = {
        labels: sectors.map(s => s.sector),
        datasets: [{
          label: 'Allocation %',
          data: sectors.map(s => s.weight),
          backgroundColor: ['#032e92', '#0a4fd4', '#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe', '#dbeafe', '#eff6ff'],
          borderRadius: 6,
          borderSkipped: false
        }]
      };
      const options = {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            backgroundColor: '#fff',
            borderColor: '#e8edf7',
            borderWidth: 1,
            bodyFont: {
              family: 'Poppins',
              size: 12
            },
            callbacks: {
              label: ctx => ` ${ctx.raw}%`
            }
          }
        },
        scales: {
          x: {
            grid: {
              color: '#f1f5f9'
            },
            ticks: {
              font: {
                family: 'Poppins',
                size: 10
              },
              color: '#94a3b8',
              callback: v => `${v}%`
            },
            border: {
              display: false
            }
          },
          y: {
            grid: {
              display: false
            },
            ticks: {
              font: {
                family: 'Poppins',
                size: 11
              },
              color: '#64748b'
            },
            border: {
              display: false
            }
          }
        }
      };
      return <motion.div elementRef={ref} initial={{
        opacity: 0,
        y: 20
      }} animate={inView.value ? {
        opacity: 1,
        y: 0
      } : {}} transition={{
        duration: 0.6,
        delay: 0.15
      }} class="bg-white rounded-3xl border border-[#e8edf7] shadow-lg shadow-blue-900/5 p-6">
      <div class="flex items-center gap-2 mb-5">
        <div class="w-8 h-8 rounded-xl bg-purple-50 flex items-center justify-center">
          <FontAwesomeIcon icon={faChartPie} class="text-purple-600 text-sm" />
        </div>
        <h3 class="font-bold text-gray-900">Sector Allocation</h3>
      </div>
      <div class="h-64">
        {inView.value && <Bar data={data} options={options} />}
      </div>
    </motion.div>;
    };
  }
});
export default AllocationChart;
</script>
