<script lang="jsx">
import { shallowRef, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import lottie from "lottie-web/build/player/lottie_light";
import giftBoxAnimationData from "@site/assets/Gift Box White.json";
import { motion, AnimatePresence } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faXmark, faGift } from "@fortawesome/free-solid-svg-icons";

// Interactive Modal Components

// Interactive Modal Components
import RiskProfiler from "@site/forms/risk-profiler/RiskProfiler.vue";
import FinanceMythQuiz from "@site/components/MythOrFactQuiz/FinanceMythQuiz.vue";
import SifSuitabilityQuiz from "@site/products/sif/components/SifSuitabilityQuiz.vue";
import SIPCorpusGame from "@site/calculators/components/SipCorpusGame/SIPCorpusGame.vue";
const MysteryBoxWidget = defineComponent({
	name: "MysteryBoxWidget",
	inheritAttrs: false,
	setup() {
		const isOpened = shallowRef(false);
		const setIsOpened = updater(isOpened);
		const activeModal = shallowRef(null);
		const setActiveModal = updater(activeModal);
		const lottieContainerRef = shallowRef(null);
		const animRef = shallowRef(null);
		onDependencies(
			() => {
				if (!lottieContainerRef.value) return;
				animRef.value = lottie.loadAnimation({
					container: lottieContainerRef.value,
					renderer: "svg",
					loop: false,
					autoplay: false,
					animationData: giftBoxAnimationData,
				});

				// Start at frame 0 (resting idle)
				animRef.value.goToAndStop(0, true);
				return () => {
					animRef.value?.destroy();
				};
			},
			() => []
		);
		onDependencies(
			() => {
				if (isOpened.value) return;
				const playWobble = () => {
					if (animRef.value && !isOpened.value) {
						animRef.value.playSegments([0, 35], true);
					}
				};
				playWobble();
				const interval = setInterval(playWobble, 3200);
				return () => clearInterval(interval);
			},
			() => [isOpened.value]
		);
		onDependencies(
			() => {
				const handleOpenEvent = () => {
					handleOpen();
				};
				window.addEventListener("open-mystery-box", handleOpenEvent);
				return () => window.removeEventListener("open-mystery-box", handleOpenEvent);
			},
			() => []
		);
		const handleOpen = () => {
			setIsOpened(true);
			if (animRef.value) {
				animRef.value.playSegments([35, 55], true);
			}
		};
		const handleClose = () => {
			setIsOpened(false);
			if (animRef.value) {
				animRef.value.playSegments([119, 142], true);
			}
			window.dispatchEvent(new CustomEvent("mystery-box-closed"));
		};
		const handleHover = () => {
			if (!isOpened.value && animRef.value) {
				animRef.value.playSegments([0, 35], true);
			}
		};
		const handleSelectOption = (key) => {
			setIsOpened(false);
			window.dispatchEvent(new CustomEvent("mystery-box-closed"));
			setTimeout(() => {
				setActiveModal(key);
			}, 350);
		};
		const handleCloseActiveModal = () => {
			setActiveModal(null);
		};
		onDependencies(
			() => {
				const handleKeyDown = (e) => {
					if (e.key === "Escape") {
						if (activeModal.value) {
							setActiveModal(null);
						} else if (isOpened.value) {
							handleClose();
						}
					}
				};
				window.addEventListener("keydown", handleKeyDown);
				return () => window.removeEventListener("keydown", handleKeyDown);
			},
			() => [activeModal.value, isOpened.value]
		);
		return () => {
			const options = [
				{
					id: "risk",
					title: "Risk Profile",
					subtitle: "Know your risk appetite before investing.",
					tagline: "Check Now",
					bgGradient: "from-[#032e92] via-[#0a4fd4] to-[#0284c7]",
					borderGlow: "border-blue-300 shadow-[0_0_55px_rgba(37,99,235,0.65)]",
					badgeBg: "bg-blue-950/80 text-blue-200 border-blue-400/40",
					floatDelay: 0,
					animDelay: 0.15,
				},
				{
					id: "myth",
					title: "Myth or Fact?",
					subtitle: "See if you really know your investments.",
					tagline: "Test Your Knowledge",
					bgGradient: "from-[#d97706] via-[#ea580c] to-[#c10000]",
					borderGlow: "border-amber-300 shadow-[0_0_55px_rgba(234,88,12,0.65)]",
					badgeBg: "bg-amber-950/80 text-amber-200 border-amber-400/40",
					floatDelay: 0.4,
					animDelay: 0.25,
				},
				{
					id: "sif",
					title: "SIF Fit",
					subtitle: "Find out if SIFs are right for you.",
					tagline: "5 Quick Questions",
					bgGradient: "from-[#059669] via-[#0d9488] to-[#032e92]",
					borderGlow: "border-emerald-300 shadow-[0_0_55px_rgba(16,185,129,0.65)]",
					badgeBg: "bg-emerald-950/80 text-emerald-200 border-emerald-400/40",
					floatDelay: 0.8,
					animDelay: 0.35,
				},
				{
					id: "sip-corpus",
					title: "SIP Corpus",
					subtitle: "Estimate your wealth with monthly SIPs.",
					tagline: "Future Corpus Game",
					bgGradient: "from-[#4f46e5] via-[#7c3aed] to-[#032e92]",
					borderGlow: "border-violet-300 shadow-[0_0_55px_rgba(124,58,237,0.65)]",
					badgeBg: "bg-violet-950/80 text-violet-200 border-violet-400/40",
					floatDelay: 1.1,
					animDelay: 0.45,
				},
			];
			return (
				<>
					{/* 1. Fullscreen Dimmed Pop-up Backdrop Overlay covering ENTIRE Screen */}
					<AnimatePresence>
						{isOpened.value && (
							<motion.div
								initial={{
									opacity: 0,
								}}
								animate={{
									opacity: 1,
								}}
								exit={{
									opacity: 0,
								}}
								transition={{
									duration: 0.3,
									ease: "easeInOut",
								}}
								class="fixed inset-0 z-[9999] bg-black/45 backdrop-blur-sm cursor-pointer select-none overflow-hidden"
								onClick={handleClose}
							>
								{/* Ambient Radial Lighting */}
								<div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[950px] h-[950px] rounded-full bg-blue-600/20 blur-[170px] pointer-events-none" />
								<div class="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[650px] rounded-full bg-amber-500/15 blur-[150px] pointer-events-none" />

								{/* Top Header Card */}
								<motion.div
									initial={{
										opacity: 0,
										y: -20,
									}}
									animate={{
										opacity: 1,
										y: 0,
									}}
									exit={{
										opacity: 0,
										y: -20,
									}}
									transition={{
										duration: 0.3,
										delay: 0.15,
									}}
									class="absolute top-4 sm:top-6 md:top-8 left-1/2 -translate-x-1/2 text-center pointer-events-none z-40 px-4"
								>
									<div class="inline-flex items-center justify-center w-75 sm:w-75 lg:w-100 mx-auto gap-2.5 px-3 sm:px-6 py-1.5 sm:py-2 rounded-full bg-white/10 border border-white/20 text-white text-xs sm:text-sm md:text-base font-bold backdrop-blur-md shadow-2xl mb-1">
										<FontAwesomeIcon
											icon={faGift}
											class="text-amber-300 text-sm sm:text-base"
										/>
										<span>Your Interactive Financial Toolkit</span>
									</div>
								</motion.div>

								{/* Close Button Top Right */}
								<motion.button
									type="button"
									onClick={handleClose}
									aria-label="Close interactive hub"
									initial={{
										opacity: 0,
										scale: 0.8,
									}}
									animate={{
										opacity: 1,
										scale: 1,
									}}
									exit={{
										opacity: 0,
										scale: 0.8,
									}}
									transition={{
										duration: 0.2,
										delay: 0.1,
									}}
									class="absolute top-4 right-4 sm:top-6 sm:right-6 z-50 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/15 hover:bg-white/30 border border-white/25 flex items-center justify-center text-white/90 hover:text-white backdrop-blur-md transition-all duration-200 pointer-events-auto cursor-pointer shadow-lg hover:rotate-90"
								>
									<FontAwesomeIcon icon={faXmark} class="text-lg sm:text-xl" />
								</motion.button>
							</motion.div>
						)}
					</AnimatePresence>

					{/* 2. 3D Gift Box Layer (Fixed Bottom-Left, Prominently Sized) */}
					<div class="hidden xl:flex fixed bottom-10 left-6 sm:bottom-12 sm:left-8 z-[10000] pointer-events-none flex-col items-center select-none">
						<motion.div
							animate={{
								opacity: isOpened.value ? 0 : 1,
								scale: isOpened.value ? 0.85 : 1,
							}}
							transition={{
								duration: isOpened.value ? 0.6 : 0.3,
								delay: isOpened.value ? 0.75 : 0,
								ease: "easeInOut",
							}}
							onClick={!isOpened.value ? handleOpen : undefined}
							role="button"
							tabIndex={0}
							aria-label={isOpened.value ? "Mystery box opened" : "Open mystery box"}
							onMouseenter={handleHover}
							class={`gift-box-trigger ${
								!isOpened.value
									? "pointer-events-auto cursor-pointer hover:scale-110"
									: "pointer-events-none"
							} w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center relative transition-transform duration-300`}
						>
							{/* Ambient idle magical pulse glow */}
							{!isOpened.value && (
								<motion.div
									animate={{
										scale: [1, 1.25, 1],
										opacity: [0.3, 0.7, 0.3],
									}}
									transition={{
										duration: 2.8,
										repeat: Infinity,
										ease: "easeInOut",
									}}
									class="absolute inset-0 -m-3 rounded-full bg-gradient-to-tr from-blue-600/35 via-cyan-400/25 to-amber-400/25 blur-xl pointer-events-none"
								/>
							)}

							{/* Warm Magical Light Glow pulsing from inside box when lid opens */}
							<motion.div
								animate={{
									opacity: isOpened.value ? [0, 1, 0] : 0,
									scale: isOpened.value ? [0.3, 1.4, 0.8] : 0.2,
								}}
								transition={{
									duration: 1.1,
									delay: isOpened.value ? 0.05 : 0,
									ease: "easeOut",
								}}
								class="absolute -top-4 left-1/2 -translate-x-1/2 w-28 h-28 rounded-full bg-gradient-to-t from-amber-400 via-yellow-300 to-cyan-300 blur-xl pointer-events-none z-10"
							/>

							{/* Animated Gift Box (Lottie Vector Animation sized prominently) */}
							<div
								ref={lottieContainerRef}
								class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[245px] h-[144px] sm:w-[285px] sm:h-[168px] flex items-center justify-center pointer-events-none z-20 filter drop-shadow-[0_10px_20px_rgba(0,0,0,0.15)]"
							/>
						</motion.div>
					</div>

					{/* 3. The 4 Floating Spheres Centered Overlay */}
					<AnimatePresence>
						{isOpened.value && (
							<div
								class="fixed inset-0 z-[10000] pointer-events-none flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
								style={{
									overscrollBehavior: "contain",
								}}
							>
								<motion.div
									initial={{
										opacity: 0,
									}}
									animate={{
										opacity: 1,
									}}
									exit={{
										opacity: 0,
									}}
									transition={{
										duration: 0.3,
									}}
									class="w-full max-w-7xl mx-auto grid grid-cols-2 lg:flex lg:flex-row items-center justify-items-center justify-center gap-4 sm:gap-6 lg:gap-8 xl:gap-10 my-auto py-20 lg:py-0 pointer-events-none"
								>
									{options.map((opt, index) => (
										<motion.div
											key={opt.id}
											initial={{
												opacity: 0,
												scale: 0.3,
												y: 40,
											}}
											animate={{
												opacity: 1,
												scale: 1,
												y: 0,
											}}
											exit={{
												opacity: 0,
												scale: 0.25,
												y: 30,
											}}
											transition={{
												duration: 0.55,
												delay: opt.animDelay,
												ease: [0.16, 1, 0.3, 1],
											}}
											class="pointer-events-auto cursor-pointer"
											onClick={() => handleSelectOption(opt.id)}
										>
											{/* Continuous Ambient Floating & Hover Pulse */}
											<motion.div
												animate={{
													y: [0, -10, 0],
												}}
												transition={{
													duration: 3.2 + opt.floatDelay,
													repeat: Infinity,
													ease: "easeInOut",
												}}
												whileHover={{
													scale: 1.08,
													y: -14,
												}}
												whileTap={{
													scale: 0.95,
												}}
												class={`relative flex flex-col items-center justify-center w-36 h-36 sm:w-44 sm:h-44 md:w-52 md:h-52 lg:w-52 lg:h-52 xl:w-64 xl:h-64 rounded-full bg-gradient-to-br ${opt.bgGradient} p-4 sm:p-5 lg:p-5 text-center text-white border-[3px] sm:border-4 ${opt.borderGlow} shadow-2xl backdrop-blur-2xl group select-none`}
											>
												{/* Title */}
												<h3 class="text-sm sm:text-base lg:text-lg xl:text-xl font-bold leading-tight tracking-tight px-1 drop-shadow-lg">
													{opt.title}
												</h3>

												{/* Subtitle */}
												<p class="text-[10px] sm:text-xs xl:text-sm font-semibold text-white/90 mt-0.5 sm:mt-1 px-2 drop-shadow max-w-[195px] line-clamp-2">
													{opt.subtitle}
												</p>

												{/* Tagline Badge - Hidden on mobile screens */}
												<div
													class={`mt-2 px-3 py-0.5 sm:py-1 rounded-full text-[9px] sm:text-xs xl:text-sm font-semibold ${opt.badgeBg} border shadow-md whitespace-nowrap hidden sm:flex items-center gap-1.5`}
												>
													<span>{opt.tagline}</span>
													{/* <FontAwesomeIcon icon={faArrowRight} className="text-[9px] group-hover:translate-x-0.5 transition-transform" /> */}
												</div>

												{/* Hover Shimmer Pulse Effect */}
												<div class="absolute inset-0 rounded-full bg-white/20 opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-300 pointer-events-none" />
											</motion.div>
										</motion.div>
									))}
								</motion.div>
							</div>
						)}
					</AnimatePresence>

					{/* 4. Dedicated Interactive Popups for the Selected Module */}
					<AnimatePresence>
						{activeModal.value && (
							<div
								class="fixed inset-0 z-[10002] flex items-center justify-center p-3 sm:p-6 bg-black/40 backdrop-blur-sm overflow-y-auto"
								onClick={handleCloseActiveModal}
							>
								<motion.div
									initial={{
										opacity: 0,
										scale: 0.95,
										y: 20,
									}}
									animate={{
										opacity: 1,
										scale: 1,
										y: 0,
									}}
									exit={{
										opacity: 0,
										scale: 0.95,
										y: 20,
									}}
									transition={{
										type: "spring",
										damping: 25,
										stiffness: 300,
									}}
									onClick={(e) => e.stopPropagation()}
									class={`w-full ${
										activeModal.value === "sip-corpus"
											? "max-w-6xl"
											: "max-w-4xl"
									} max-h-[92vh] bg-white rounded-3xl shadow-2xl border border-gray-100 flex flex-col overflow-hidden my-auto`}
								>
									{/* Modal Header */}
									<div class="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-[#f8faff] flex-shrink-0">
										<div class="flex items-center gap-2.5">
											<span class="w-2.5 h-2.5 rounded-full bg-[#032e92]" />
											<span class="text-sm font-bold text-gray-900">
												{activeModal.value === "risk" &&
													"Investor Risk Profiler"}
												{activeModal.value === "myth" && "Myth or Fact?"}
												{activeModal.value === "sif" &&
													"Is SIF Right For You?"}
												{activeModal.value === "sip-corpus" &&
													"SIP Estimated Future Corpus Game"}
											</span>
										</div>
										<button
											type="button"
											onClick={handleCloseActiveModal}
											class="w-8 h-8 rounded-full bg-white hover:bg-gray-200 border border-gray-200 flex items-center justify-center text-gray-600 hover:text-gray-900 transition-colors cursor-pointer"
										>
											<FontAwesomeIcon icon={faXmark} class="text-sm" />
										</button>
									</div>

									{/* Modal Body with Scroll */}
									<div class="p-4 sm:p-6 overflow-y-auto flex-1">
										{activeModal.value === "risk" && (
											<RiskProfiler
												isModal={true}
												onClose={handleCloseActiveModal}
											/>
										)}
										{activeModal.value === "myth" && (
											<FinanceMythQuiz
												isModal={true}
												onClose={handleCloseActiveModal}
											/>
										)}
										{activeModal.value === "sif" && (
											<SifSuitabilityQuiz
												isModal={true}
												onClose={handleCloseActiveModal}
											/>
										)}
										{activeModal.value === "sip-corpus" && <SIPCorpusGame />}
									</div>
								</motion.div>
							</div>
						)}
					</AnimatePresence>
				</>
			);
		};
	},
});
export default MysteryBoxWidget;
</script>
