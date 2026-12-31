<script lang="jsx">
import { shallowRef, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import { motion } from "@site/shared/motion.js";
import { useInView } from "@site/shared/viewport.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faArrowRight, faCircleCheck, faBell } from "@fortawesome/free-solid-svg-icons";
const Newsletter = defineComponent({
	name: "Newsletter",
	inheritAttrs: false,
	setup() {
		const email = shallowRef("");
		const setEmail = updater(email);
		const subscribed = shallowRef(false);
		const setSubscribed = updater(subscribed);
		const { ref, inView } = useInView({
			triggerOnce: true,
			threshold: 0.2,
		});
		return () => {
			const handleSubmit = (e) => {
				e.preventDefault();
				if (email.value) {
					setSubscribed(true);
					setEmail("");
					setTimeout(() => setSubscribed(false), 4000);
				}
			};
			return (
				<section id="newsletter" class="py-12 sm:py-16 bg-white relative overflow-hidden">
					<div class="max-w-7xl mx-auto px-6 lg:px-8">
						<motion.div
							elementRef={ref}
							initial={{
								opacity: 0,
								y: 40,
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
								duration: 0.8,
							}}
							class="relative overflow-hidden rounded-3xl"
						>
							{/* Background */}
							<div class="absolute inset-0 bg-gradient-to-br from-[#032e92] via-[#0a4fd4] to-[#021d63]" />
							<div class="absolute top-0 right-0 w-96 h-96 rounded-full bg-[#c10000]/10 blur-3xl" />
							<div class="absolute bottom-0 left-0 w-72 h-72 rounded-full bg-white/5 blur-3xl" />

							{/* Decorative dots */}
							<div class="absolute top-8 left-8 grid grid-cols-4 gap-3 opacity-20">
								{Array.from({
									length: 16,
								}).map((_, i) => (
									<div key={i} class="w-1.5 h-1.5 rounded-full bg-white" />
								))}
							</div>
							<div class="absolute bottom-8 right-8 grid grid-cols-4 gap-3 opacity-20">
								{Array.from({
									length: 16,
								}).map((_, i) => (
									<div key={i} class="w-1.5 h-1.5 rounded-full bg-white" />
								))}
							</div>

							<div class="relative py-16 px-8 lg:px-16 text-center">
								{/* Icon */}
								<div class="inline-flex w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20 items-center justify-center mb-6 mx-auto">
									<FontAwesomeIcon icon={faBell} class="text-white text-2xl" />
								</div>

								<h2 class="text-4xl font-bold text-white mb-4">
									Is SIF Right for Your Portfolio?
								</h2>
								<p class="text-blue-200 font-medium mb-8 max-w-lg mx-auto">
									Understand SIF strategies, eligibility, investment
									requirements, risks and potential benefits before you invest.
								</p>

								{/* Benefits */}
								<div class="flex flex-wrap items-center justify-center gap-6 mb-10">
									{[
										"Understand SIF strategies",
										"Check minimum investment requirements",
										"Compare SIF with MF, PMS & AIF",
										"Invest with greater clarity",
									].map((b) => (
										<div
											key={b}
											class="flex items-center gap-2 text-blue-100 text-sm font-medium"
										>
											<FontAwesomeIcon
												icon={faCircleCheck}
												class="text-green-400 text-xs"
											/>
											{b}
										</div>
									))}
								</div>

								{/* Form */}
								<form
									onSubmit={handleSubmit}
									class="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto"
								>
									<input
										type="email"
										value={email.value}
										onInput={(e) => setEmail(e.target.value)}
										placeholder="Enter your email address"
										class="flex-1 px-6 py-4 rounded-full bg-white/10 backdrop-blur-sm border border-white/30 text-white placeholder-blue-200 font-medium text-sm focus:outline-none focus:border-white focus:bg-white/20 transition-all"
										required
									/>
									<button
										type="submit"
										class="btn-ripple flex items-center justify-center gap-2 px-8 py-4 rounded-full bg-[#c10000] hover:bg-[#9d0000] text-white font-semibold shadow-xl shadow-red-900/30 transition-all duration-200 hover:-translate-y-0.5 whitespace-nowrap"
									>
										Explore SIF
										<FontAwesomeIcon icon={faArrowRight} />
									</button>
								</form>

								{/* Success message */}
								{subscribed.value && (
									<motion.div
										initial={{
											opacity: 0,
											y: 10,
										}}
										animate={{
											opacity: 1,
											y: 0,
										}}
										class="mt-4 flex items-center justify-center gap-2 text-green-400 font-semibold"
									>
										<FontAwesomeIcon icon={faCircleCheck} />
										You're subscribed! Check your inbox for a welcome email.
									</motion.div>
								)}
							</div>
						</motion.div>
					</div>
				</section>
			);
		};
	},
});
export default Newsletter;
</script>
