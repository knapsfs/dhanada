<script lang="jsx">
import { computed, defineComponent } from "vue";
import { motion } from "@site/shared/motion.js";
import { useInView } from "@site/shared/viewport.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faUserTie,
	faBriefcase,
	faArrowTrendUp,
	faEnvelope,
	faGraduationCap,
	faCircleInfo,
} from "@fortawesome/free-solid-svg-icons";
import { faLinkedin } from "@fortawesome/free-brands-svg-icons";
const FundManager = defineComponent({
	name: "FundManager",
	inheritAttrs: false,
	props: ["fund"],
	setup(props) {
		const fund = computed(() => props.fund);
		const { ref, inView } = useInView({
			triggerOnce: true,
		});
		return () => {
			const managers = fund.value.managers || [];
			if (!managers || managers.length === 0) {
				return (
					<section id="fund-managers" class="scroll-mt-32">
						<motion.div
							elementRef={ref}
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
								duration: 0.6,
							}}
							class="bg-white rounded-3xl border border-[#e8edf7] shadow-lg shadow-blue-900/5 p-8 text-center"
						>
							<FontAwesomeIcon
								icon={faCircleInfo}
								class="text-gray-300 text-3xl mb-3"
							/>
							<h3 class="font-bold text-gray-900 mb-1">
								Fund Manager Details Unavailable
							</h3>
							<p class="text-sm text-gray-600">
								Manager details are not available for this scheme.
							</p>
						</motion.div>
					</section>
				);
			}
			return (
				<section id="fund-managers" class="scroll-mt-32 space-y-6">
					{managers.map((manager, idx) => (
						<motion.div
							key={idx}
							elementRef={idx === 0 ? ref : null}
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
								duration: 0.6,
								delay: idx * 0.1,
							}}
							class="bg-white rounded-3xl border border-[#e8edf7] shadow-lg shadow-blue-900/5 p-6 lg:p-8"
						>
							<div class="flex items-center gap-2 mb-6">
								<div class="w-8 h-8 rounded-xl bg-[#eef4ff] flex items-center justify-center">
									<FontAwesomeIcon
										icon={faUserTie}
										class="text-[#032e92] text-sm"
									/>
								</div>
								<h2 class="text-xl font-bold text-gray-900">
									Fund Manager {managers.length > 1 ? `#${idx + 1}` : ""}
								</h2>
							</div>

							<div class="grid lg:grid-cols-3 gap-6">
								{/* Manager Profile */}
								<div class="lg:col-span-1">
									<div class="bg-gradient-to-br from-[#eef4ff] to-[#dbeafe] rounded-2xl p-6 text-center border border-blue-100">
										{/* Avatar */}
										<div class="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#032e92] to-[#0a4fd4] flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4 shadow-lg">
											{manager.initials}
										</div>
										<h3 class="font-bold text-gray-900 text-base mb-1">
											{manager.name}
										</h3>
										<p class="text-xs font-semibold text-[#032e92] mb-3">
											{manager.designation}
										</p>

										{/* Stats */}
										<div class="bg-white rounded-xl p-3 mb-4 border border-blue-100">
											<p class="text-2xl font-bold text-[#032e92]">
												{manager.experience}
											</p>
											<p class="text-xs text-gray-600 font-medium">
												Industry Experience
											</p>
										</div>

										{/* Social Links */}
										<div class="flex justify-center gap-2">
											<a
												href={manager.linkedin}
												class="w-9 h-9 rounded-xl bg-white border border-blue-100 flex items-center justify-center text-[#032e92] hover:bg-[#032e92] hover:text-white hover:border-[#032e92] transition-all"
											>
												<FontAwesomeIcon
													icon={faLinkedin}
													class="text-sm"
												/>
											</a>
											{manager.email && (
												<a
													href={`mailto:${manager.email}`}
													class="w-9 h-9 rounded-xl bg-white border border-blue-100 flex items-center justify-center text-[#032e92] hover:bg-[#032e92] hover:text-white hover:border-[#032e92] transition-all"
												>
													<FontAwesomeIcon
														icon={faEnvelope}
														class="text-sm"
													/>
												</a>
											)}
										</div>
									</div>
								</div>

								{/* Manager Details */}
								<div class="lg:col-span-2 space-y-4">
									{/* Education */}
									<div class="flex items-start gap-3 bg-[#f7f9fc] rounded-2xl p-4">
										<div class="w-8 h-8 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center flex-shrink-0">
											<FontAwesomeIcon
												icon={faGraduationCap}
												class="text-amber-600 text-sm"
											/>
										</div>
										<div>
											<p class="text-xs font-bold text-gray-600 uppercase tracking-wide mb-0.5">
												Education
											</p>
											<p class="text-sm font-semibold text-gray-900">
												{manager.education}
											</p>
										</div>
									</div>

									{/* Specialization */}
									<div class="flex items-start gap-3 bg-[#f7f9fc] rounded-2xl p-4">
										<div class="w-8 h-8 rounded-xl bg-green-50 border border-green-100 flex items-center justify-center flex-shrink-0">
											<FontAwesomeIcon
												icon={faBriefcase}
												class="text-green-600 text-sm"
											/>
										</div>
										<div>
											<p class="text-xs font-bold text-gray-600 uppercase tracking-wide mb-0.5">
												Specialization
											</p>
											<p class="text-sm font-semibold text-gray-900">
												{manager.specialization}
											</p>
										</div>
									</div>

									{/* Bio */}
									<div class="bg-gradient-to-br from-[#eef4ff] to-[#f7f9fc] rounded-2xl p-5 border border-blue-100">
										<p class="text-sm font-medium text-gray-600 leading-relaxed">
											{manager.bio}
										</p>
									</div>

									{/* Other Funds */}
									{manager.fundsManaged?.length > 0 && (
										<div>
											<p class="text-sm font-bold text-gray-900 mb-3">
												Other Funds Managed
											</p>
											<div class="grid sm:grid-cols-2 gap-3">
												{manager.fundsManaged.map((f, i) => (
													<motion.div
														key={i}
														whileHover={{
															scale: 1.02,
														}}
														class="flex items-center justify-between bg-white border border-[#e8edf7] rounded-2xl px-4 py-3 hover:shadow-md hover:border-[#032e92]/30 transition-all cursor-pointer"
													>
														<div>
															<p class="text-xs font-bold text-gray-900 line-clamp-1">
																{f.name}
															</p>
															<p class="text-[10px] text-gray-600 font-medium">
																{f.risk} Risk
															</p>
														</div>
														<div class="flex items-center gap-1.5">
															<span class="text-sm font-bold text-green-600">
																{f.returns}
															</span>
															<FontAwesomeIcon
																icon={faArrowTrendUp}
																class="text-green-500 text-xs"
															/>
														</div>
													</motion.div>
												))}
											</div>
										</div>
									)}
								</div>
							</div>
						</motion.div>
					))}
				</section>
			);
		};
	},
});
export default FundManager;
</script>
