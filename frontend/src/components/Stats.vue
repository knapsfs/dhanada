<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import { motion, animate, useMotionValue, useTransform } from "@site/shared/motion.js";
import { useInView } from "@site/shared/viewport.js";
import { DEFAULT_WEBSITE_STATS, fetchWebsiteStats } from "@site/api/websiteStats.js";
function parseCounterStat(rawValue) {
	const str = String(rawValue ?? "").trim();
	const match = str.match(/^([^0-9]*?)([0-9][0-9,]*(?:\.[0-9]+)?)(.*)$/);
	if (!match) {
		return {
			isNumeric: false,
			text: str,
		};
	}
	const numeric = Number(match[2].replace(/,/g, ""));
	if (!Number.isFinite(numeric)) {
		return {
			isNumeric: false,
			text: str,
		};
	}
	const decimals = (match[2].split(".")[1] || "").length;
	return {
		isNumeric: true,
		prefix: match[1] || "",
		value: numeric,
		suffix: match[3] || "",
		decimals,
	};
}
const AnimatedCounter = defineComponent({
	name: "AnimatedCounter",
	inheritAttrs: false,
	props: ["value", "duration", "prefix", "suffix", "decimals"],
	setup(props) {
		const value = computed(() => props.value);
		const duration = computed(() => (props.duration === undefined ? 1 : props.duration));
		const prefix = computed(() => (props.prefix === undefined ? "" : props.prefix));
		const suffix = computed(() => (props.suffix === undefined ? "" : props.suffix));
		const decimals = computed(() => (props.decimals === undefined ? 0 : props.decimals));
		const count = useMotionValue(0);
		const rounded = useTransform(count, (latest) =>
			decimals.value > 0 ? Number(latest.toFixed(decimals.value)) : Math.round(latest)
		);
		const display = shallowRef(`${prefix.value}0${suffix.value}`);
		const setDisplay = updater(display);
		onDependencies(
			() => {
				const controls = animate(count, value.value, {
					duration: duration.value,
				});
				const unsubscribe = rounded.on("change", (latest) => {
					const formatted = latest.toLocaleString("en-IN", {
						minimumFractionDigits: decimals.value,
						maximumFractionDigits: decimals.value,
					});
					setDisplay(`${prefix.value}${formatted}${suffix.value}`);
				});
				return () => {
					controls.stop();
					unsubscribe();
				};
			},
			() => [
				value.value,
				duration.value,
				prefix.value,
				suffix.value,
				decimals.value,
				count,
				rounded,
			]
		);
		return () => {
			return <>{display.value}</>;
		};
	},
});
const Stats = defineComponent({
	name: "Stats",
	inheritAttrs: false,
	props: ["className"],
	setup(props) {
		const className = computed(() =>
			props.className === undefined ? "py-12 sm:py-16" : props.className
		);
		const { ref, inView } = useInView({
			threshold: 0.3,
			triggerOnce: true,
		});
		const stats = shallowRef(DEFAULT_WEBSITE_STATS.company_stats);
		const setStats = updater(stats);
		onDependencies(
			() => {
				let active = true;
				fetchWebsiteStats().then((data) => {
					if (
						active &&
						Array.isArray(data?.company_stats) &&
						data.company_stats.length > 0
					) {
						setStats(data.company_stats);
					}
				});
				return () => {
					active = false;
				};
			},
			() => []
		);
		return () => {
			return (
				<section class={`bg-white relative overflow-hidden ${className.value}`} ref={ref}>
					<div class="max-w-7xl mx-auto px-6 lg:px-8">
						<div class="bg-gradient-to-br from-[#032e92] to-[#021d63] rounded-3xl p-10 md:p-16 relative overflow-hidden ">
							{/* Abstract background shapes */}
							<div class="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl mix-blend-overlay"></div>
							<div class="absolute bottom-[-10%] left-[-5%] w-80 h-80 bg-[#c10000]/20 rounded-full blur-3xl mix-blend-overlay"></div>

							<div class="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-4 divide-y md:divide-y-0 md:divide-x divide-white/10 relative z-10">
								{stats.value.map((stat, idx) => {
									const parsed = parseCounterStat(stat.value);
									return (
										<motion.div
											key={`${stat.label}-${idx}`}
											initial={{
												opacity: 0,
												y: 20,
											}}
											animate={
												inView.value
													? {
															opacity: 1,
															y: 0,
													  }
													: {}
											}
											transition={{
												duration: 0.5,
												delay: idx * 0.1,
											}}
											class="flex flex-col items-center justify-center text-center"
										>
											<div class="text-3xl md:text-5xl font-semibold text-white mb-2 tracking-tight">
												{!parsed.isNumeric ? (
													parsed.text
												) : inView.value ? (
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
											<p class="text-blue-100 font-medium text-sm md:text-base uppercase">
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
		};
	},
});
export default Stats;
</script>
