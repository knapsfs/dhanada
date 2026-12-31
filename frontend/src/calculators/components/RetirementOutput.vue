<script lang="jsx">
import { computed, defineComponent, shallowRef } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import { motion } from "@site/shared/motion.js";
import { useInView } from "@site/shared/viewport.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faUmbrellaBeach, faPiggyBank } from "@fortawesome/free-solid-svg-icons";
const CountUpNumber = defineComponent({
	name: "CountUpNumber",
	inheritAttrs: false,
	props: ["target", "prefix", "suffix", "inView", "decimals"],
	setup(props) {
		const target = computed(() => props.target);
		const prefix = computed(() => (props.prefix === undefined ? "" : props.prefix));
		const suffix = computed(() => (props.suffix === undefined ? "" : props.suffix));
		const inView = computed(() => props.inView);
		const decimals = computed(() => (props.decimals === undefined ? 0 : props.decimals));
		const count = shallowRef(0);
		const setCount = updater(count);
		onDependencies(
			() => {
				if (!inView.value) return;
				const duration = 100;
				const steps = 60;
				const increment = target.value / steps;
				let current = 0;
				let step = 0;
				const timer = setInterval(() => {
					step++;
					current = Math.min(increment * step, target.value);
					setCount(current);
					if (step >= steps) clearInterval(timer);
				}, duration / steps);
				return () => clearInterval(timer);
			},
			() => [inView.value, target.value]
		);
		return () => {
			const formatted =
				decimals.value > 0
					? count.value.toFixed(decimals.value)
					: Math.round(count.value).toLocaleString("en-IN");
			return (
				<span>
					{prefix.value}
					{formatted}
					{suffix.value}
				</span>
			);
		};
	},
});
const RetirementOutput = defineComponent({
	name: "RetirementOutput",
	inheritAttrs: false,
	props: ["results"],
	setup(props) {
		const results = computed(() => props.results);
		const { ref, inView } = useInView({
			triggerOnce: false,
			threshold: 0.2,
		});
		return () => {
			return (
				<section ref={ref} class="bg-[#f7f9fc] pb-6">
					<div class="max-w-7xl mx-auto px-6 lg:px-8">
						<motion.div
							initial={{
								opacity: 0,
								y: 24,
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
							}}
							class="bg-gradient-to-br from-[#e8f5e9] to-[#c8e6c9] rounded-3xl border border-green-200 shadow-xl shadow-green-900/5 p-8 lg:p-10 relative overflow-hidden"
						>
							<div class="absolute top-0 right-0 w-64 h-64 rounded-full bg-white/20 blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />

							<div class="relative grid md:grid-cols-2 gap-8 lg:gap-12">
								{/* Retirement Corpus */}
								<div class="flex flex-col gap-2">
									<div class="flex items-center gap-3 mb-2">
										<div class="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
											<FontAwesomeIcon
												icon={faUmbrellaBeach}
												class="text-green-700 text-lg"
											/>
										</div>
										<h3 class="text-sm font-bold text-green-800 uppercase">
											Retirement Corpus
										</h3>
									</div>
									<p class="text-4xl lg:text-5xl font-extrabold text-green-900 drop-shadow-sm">
										<CountUpNumber
											target={results.value.requiredCorpus || 0}
											prefix="₹"
											inView={inView.value}
										/>
									</p>
									<p class="text-xs font-semibold text-green-700 opacity-80 mt-1">
										Amount required for retirement at age{" "}
										{results.value.retirementAge || 60} (adjusted for
										inflation)
									</p>
								</div>

								{/* Monthly Investment */}
								<div class="flex flex-col gap-2 relative">
									<div class="hidden md:block absolute left-0 top-1/2 -translate-y-1/2 -ml-6 lg:-ml-8 w-px h-24 bg-green-900/10" />

									<div class="flex items-center gap-3 mb-2">
										<div class="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
											<FontAwesomeIcon
												icon={faPiggyBank}
												class="text-green-700 text-lg"
											/>
										</div>
										<h3 class="text-sm font-bold text-green-800 uppercase">
											Monthly Investment
										</h3>
									</div>
									<p class="text-4xl lg:text-5xl font-extrabold text-green-900 drop-shadow-sm">
										<CountUpNumber
											target={results.value.monthlySavingsNeeded || 0}
											prefix="₹"
											inView={inView.value}
										/>
									</p>
									<p class="text-xs font-semibold text-green-700 opacity-80 mt-1">
										Amount to be invested monthly from today to reach your
										retirement corpus
									</p>
								</div>
							</div>
						</motion.div>
					</div>
				</section>
			);
		};
	},
});
export default RetirementOutput;
</script>
