<script lang="jsx">
import { shallowRef, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import Link from "@site/shared/Link.js";
import { useRoute } from "vue-router";
import lottie from "lottie-web/build/player/lottie_light";
import giftBoxAnimationData from "@site/assets/Gift Box White.json";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faBars, faChevronDown, faXmark } from "@fortawesome/free-solid-svg-icons";
import { motion, AnimatePresence } from "@site/shared/motion.js";
import logo from "@site/assets/knaps-logo.webp";
import { useLeadModal } from "@site/context/LeadModalContext.js";
const navLinks = [
	{
		label: "Home",
		href: "/",
	},
	{
		label: "About",
		href: "/about",
	},
	{
		label: "SIF",
		href: "/sif",
	},
	{
		label: "Mutual Funds",
		href: "/mutual-funds",
	},
	{
		label: "Products",
		href: "/products",
		dropdown: [
			{
				label: "National Pension System (NPS)",
				href: "/products/nps",
			},
			{
				label: "Post Office Small Savings Scheme",
				href: "/products/post-office-small-savings-schemes",
			},
			{
				label: "Life Insurance",
				href: "/products/life-insurance",
			},
			{
				label: "Health Insurance",
				href: "/products/health-insurance",
			},
			{
				label: "General Insurance",
				href: "/products/general-insurance",
			},
			{
				label: "Fixed Income Products",
				href: "/products/fixed-income-products",
			},
		],
	},
	{
		label: "Calculators",
		href: "/calculators/sip",
		dropdown: [
			{
				label: "SIP Calculator",
				href: "/calculators/sip",
			},
			{
				label: "Step Up SIP",
				href: "/calculators/step-up-sip",
			},
			{
				label: "SWP Calculator",
				href: "/calculators/swp",
			},
			{
				label: "Lumpsum Calculator",
				href: "/calculators/lumpsum",
			},
			{
				label: "SIP + Lump Sum",
				href: "/calculators/sip-lumpsum",
			},
			{
				label: "Retirement Calculator",
				href: "/calculators/retirement",
			},
			{
				label: "Goal Based Calculator",
				href: "/calculators/future-value",
			},
		],
	},
	{
		label: "Blogs",
		href: "/blogs",
	},
	{
		label: "Contact Us",
		href: "/contact",
	},
];
const Navbar = defineComponent({
	name: "Navbar",
	inheritAttrs: false,
	setup() {
		const scrolled = shallowRef(false);
		const setScrolled = updater(scrolled);
		const mobileOpen = shallowRef(false);
		const setMobileOpen = updater(mobileOpen);
		const activeDropdown = shallowRef(null);
		const setActiveDropdown = updater(activeDropdown);
		const openMobileDropdown = shallowRef(null);
		const setOpenMobileDropdown = updater(openMobileDropdown);
		const mobileLoginOpen = shallowRef(false);
		const setMobileLoginOpen = updater(mobileLoginOpen);
		const location = useRoute();
		const { openLeadModal } = useLeadModal();
		const mobileGiftRef = shallowRef(null);
		const mobileGiftAnim = shallowRef(null);
		onDependencies(
			() => {
				if (!mobileGiftRef.value) return;
				mobileGiftAnim.value = lottie.loadAnimation({
					container: mobileGiftRef.value,
					renderer: "svg",
					loop: false,
					autoplay: false,
					animationData: giftBoxAnimationData,
				});
				mobileGiftAnim.value.goToAndStop(0, true);
				const playWobble = () => {
					if (mobileGiftAnim.value) {
						mobileGiftAnim.value.playSegments([0, 35], true);
					}
				};
				const interval = setInterval(playWobble, 3400);
				const handleReset = () => {
					if (mobileGiftAnim.value) {
						mobileGiftAnim.value.goToAndStop(0, true);
					}
				};
				window.addEventListener("mystery-box-closed", handleReset);
				return () => {
					clearInterval(interval);
					window.removeEventListener("mystery-box-closed", handleReset);
					mobileGiftAnim.value?.destroy();
				};
			},
			() => []
		);
		const handleOpenGiftFromNavbar = () => {
			setMobileOpen(false);
			if (mobileGiftAnim.value) {
				mobileGiftAnim.value.playSegments([35, 55], true);
			}
			window.dispatchEvent(new CustomEvent("open-mystery-box"));
		};
		onDependencies(
			() => {
				const handleScroll = () => setScrolled(window.scrollY > 20);
				window.addEventListener("scroll", handleScroll);
				return () => window.removeEventListener("scroll", handleScroll);
			},
			() => []
		);
		onDependencies(
			() => {
				if (!mobileOpen.value) {
					setOpenMobileDropdown(null);
					setMobileLoginOpen(false);
				}
			},
			() => [mobileOpen.value]
		);
		onDependencies(
			() => {
				setMobileOpen(false);
				setOpenMobileDropdown(null);
				setMobileLoginOpen(false);
			},
			() => [location.path]
		);
		return () => {
			const toggleMobileDropdown = (label) => {
				setOpenMobileDropdown((prev) => (prev === label ? null : label));
			};
			return (
				<header
					class={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
						scrolled.value
							? "bg-white shadow-lg shadow-blue-900/5"
							: "bg-white shadow-lg shadow-blue-900/5"
					}`}
				>
					<nav class="max-w-7xl mx-auto px-6 lg:px-8 py-3.5 sm:py-4">
						<div class="flex items-center justify-between">
							{/* Logo */}
							<Link to="/" class="flex items-center gap-3 group">
								<div class="relative">
									<img
										src={logo}
										alt="KNAPS Logo"
										class="h-9 sm:h-11 w-auto object-contain transition-transform duration-300 scale-110 group-hover:scale-105"
									/>
								</div>
							</Link>

							{/* Desktop Nav Links */}
							<ul class="hidden xl:flex items-center">
								{navLinks.map((link) => (
									<li
										key={link.label}
										class="relative"
										onMouseenter={() =>
											link.dropdown && setActiveDropdown(link.label)
										}
										onMouseleave={() =>
											link.dropdown && setActiveDropdown(null)
										}
									>
										{link.href.startsWith("http") ? (
											<a
												href={link.href}
												class="relative flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-[14px] 2xl:text-md font-medium text-gray-900 hover:text-[#032e92] hover:bg-[#eef5ff]/60 transition-all duration-300 group"
											>
												{link.label}
												{link.dropdown && (
													<FontAwesomeIcon
														icon={faChevronDown}
														class={`text-[10px] transition-transform duration-300 ${
															activeDropdown.value === link.label
																? "rotate-180 text-[#032e92]"
																: ""
														}`}
													/>
												)}
											</a>
										) : (
											<Link
												to={link.href}
												class={`relative flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-[14px] 2xl:text-md font-medium transition-all duration-300 group ${
													activeDropdown.value === link.label ||
													location.path === link.href
														? "text-[#032e92] bg-[#eef5ff]"
														: "text-gray-900 hover:text-[#032e92] hover:bg-[#eef5ff]/60"
												}`}
											>
												{link.label}
												{link.dropdown && (
													<FontAwesomeIcon
														icon={faChevronDown}
														class={`text-[10px] transition-transform duration-300 ${
															activeDropdown.value === link.label
																? "rotate-180 text-[#032e92]"
																: ""
														}`}
													/>
												)}
												{/* Animated underline */}
												<span
													class={`absolute bottom-1 left-3.5 right-3.5 h-0.5 bg-[#c10000] transform origin-left scale-x-0 transition-transform duration-300 ease-out ${
														activeDropdown.value === link.label ||
														location.path === link.href
															? "scale-x-100"
															: "group-hover:scale-x-100"
													}`}
												></span>
											</Link>
										)}

										{/* Desktop Dropdown */}
										{link.dropdown && (
											<AnimatePresence>
												{activeDropdown.value === link.label && (
													<motion.div
														initial={{
															opacity: 0,
															y: 15,
															scale: 0.95,
														}}
														animate={{
															opacity: 1,
															y: 0,
															scale: 1,
														}}
														exit={{
															opacity: 0,
															y: 10,
															scale: 0.95,
														}}
														transition={{
															duration: 0.2,
															ease: "easeOut",
														}}
														class="absolute top-full left-0 mt-2 w-60 bg-white rounded-2xl shadow-xl shadow-blue-900/10 border border-gray-100 py-3 overflow-hidden origin-top-left"
													>
														{link.dropdown.map((item) =>
															item.href.startsWith("http") ? (
																<a
																	key={item.label}
																	href={item.href}
																	class="block px-5 py-2.5 text-[14px] text-gray-600 hover:bg-[#eef5ff] hover:text-[#032e92] transition-colors font-medium hover:pl-6 duration-300"
																>
																	{item.label}
																</a>
															) : (
																<Link
																	key={item.label}
																	to={item.href}
																	class="block px-5 py-2.5 text-[14px] text-gray-600 hover:bg-[#eef5ff] hover:text-[#032e92] transition-colors font-medium hover:pl-6 duration-300"
																>
																	{item.label}
																</Link>
															)
														)}
													</motion.div>
												)}
											</AnimatePresence>
										)}
									</li>
								))}
							</ul>

							{/* Right CTAs */}
							<div class="hidden xl:flex items-center gap-2.5 2xl:gap-3">
								{/* Invest Now Button */}
								<button
									type="button"
									onClick={() => openLeadModal("Navbar Invest Now")}
									class="btn-ripple px-5 py-2.5 2xl:px-6 2xl:py-3 rounded-xl text-[14px] 2xl:text-md font-semibold bg-gradient-to-r from-[#032e92] to-[#021d63] text-white hover:shadow-lg hover:shadow-[#032e92]/30 transition-all duration-300 flex items-center gap-2 cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
								>
									Invest Now
								</button>

								{/* Login Button */}
								<div
									class="relative"
									onMouseenter={() => setActiveDropdown("LoginBtn")}
									onMouseleave={() => setActiveDropdown(null)}
								>
									<button
										type="button"
										class="btn-ripple px-5 py-2.5 2xl:px-6 2xl:py-3 rounded-xl text-[14px] 2xl:text-md font-semibold bg-gradient-to-r from-[#032e92] to-[#021d63] text-white hover:shadow-lg hover:shadow-[#032e92]/30 transition-all duration-300 flex items-center gap-2 cursor-pointer"
									>
										Login
										<FontAwesomeIcon
											icon={faChevronDown}
											class={`text-[10px] transition-transform duration-300 ${
												activeDropdown.value === "LoginBtn"
													? "rotate-180"
													: ""
											}`}
										/>
									</button>
									<AnimatePresence>
										{activeDropdown.value === "LoginBtn" && (
											<motion.div
												initial={{
													opacity: 0,
													y: 15,
													scale: 0.95,
												}}
												animate={{
													opacity: 1,
													y: 0,
													scale: 1,
												}}
												exit={{
													opacity: 0,
													y: 10,
													scale: 0.95,
												}}
												transition={{
													duration: 0.2,
													ease: "easeOut",
												}}
												class="absolute top-full right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl shadow-blue-900/10 border border-gray-100 py-2.5 overflow-hidden origin-top-right z-50"
											>
												<a
													href="https://login.knaps.in/client-login"
													target="_blank"
													rel="noopener noreferrer"
													onClick={() => setActiveDropdown(null)}
													class="block px-5 py-2.5 text-[14px] text-gray-600 hover:bg-[#eef5ff] hover:text-[#032e92] transition-colors font-medium"
												>
													Investor Login
												</a>
												<a
													href="/login?redirect-to=%2Fdesk"
													class="block px-5 py-2.5 text-[14px] text-gray-600 hover:bg-[#eef5ff] hover:text-[#032e92] transition-colors font-medium"
												>
													Employee Login
												</a>
											</motion.div>
										)}
									</AnimatePresence>
								</div>
							</div>

							{/* Mobile Right Controls: Gift Box & Toggle */}
							<div class="xl:hidden flex items-center gap-3 sm:gap-4 relative z-50">
								{/* Gift Box Mobile Trigger (shifted left with bottom breathing room) */}
								<button
									type="button"
									onClick={handleOpenGiftFromNavbar}
									aria-label="Open financial toolkit mystery box"
									class="w-11 h-11 flex items-center justify-center relative transition-transform hover:scale-110 active:scale-90 cursor-pointer select-none shrink-0 mr-1.5"
								>
									<div
										ref={mobileGiftRef}
										class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[57%] w-[114px] h-[68px] flex items-center justify-center filter drop-shadow-[0_3px_8px_rgba(0,0,0,0.15)] pointer-events-none"
									/>
								</button>

								{/* Mobile Toggle */}
								<button
									type="button"
									onClick={() => setMobileOpen(!mobileOpen.value)}
									class="w-11 h-11 flex items-center justify-center rounded-xl bg-[#eef5ff] text-[#032e92] relative transition-transform hover:scale-105 active:scale-95 cursor-pointer pointer-events-auto select-none shrink-0"
									aria-label="Toggle navigation menu"
								>
									<FontAwesomeIcon
										icon={mobileOpen.value ? faXmark : faBars}
										class="text-lg pointer-events-none"
									/>
								</button>
							</div>
						</div>

						{/* Mobile Menu */}
						<AnimatePresence>
							{mobileOpen.value && (
								<motion.div
									initial={{
										opacity: 0,
										height: 0,
									}}
									animate={{
										opacity: 1,
										height: "auto",
									}}
									exit={{
										opacity: 0,
										height: 0,
									}}
									transition={{
										duration: 0.3,
										ease: "easeInOut",
									}}
									class="xl:hidden bg-white rounded-3xl mt-4 shadow-2xl border border-gray-100 overflow-hidden absolute left-4 right-4"
								>
									<div class="p-4 sm:p-5 space-y-1 max-h-[75vh] overflow-y-auto">
										{navLinks.map((link) => (
											<div key={link.label}>
												{link.dropdown ? (
													<div>
														{/* Collapsible Dropdown Header Button */}
														<button
															type="button"
															onClick={() =>
																toggleMobileDropdown(link.label)
															}
															class={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-md font-semibold transition-all cursor-pointer ${
																openMobileDropdown.value ===
																link.label
																	? "bg-[#eef5ff] text-[#032e92]"
																	: "text-gray-900 hover:bg-gray-50"
															}`}
														>
															<span>{link.label}</span>
															<FontAwesomeIcon
																icon={faChevronDown}
																class={`text-xs transition-transform duration-300 ${
																	openMobileDropdown.value ===
																	link.label
																		? "rotate-180 text-[#032e92]"
																		: "text-gray-600"
																}`}
															/>
														</button>

														{/* Collapsible Dropdown Items */}
														<AnimatePresence>
															{openMobileDropdown.value ===
																link.label && (
																<motion.div
																	initial={{
																		opacity: 0,
																		height: 0,
																	}}
																	animate={{
																		opacity: 1,
																		height: "auto",
																	}}
																	exit={{
																		opacity: 0,
																		height: 0,
																	}}
																	transition={{
																		duration: 0.25,
																		ease: "easeInOut",
																	}}
																	class="overflow-hidden bg-[#f8fbff] rounded-2xl my-1 p-2 border border-blue-50/80 space-y-0.5"
																>
																	{link.dropdown.map((item) =>
																		item.href.startsWith(
																			"http"
																		) ? (
																			<a
																				key={item.label}
																				href={item.href}
																				onClick={() =>
																					setMobileOpen(
																						false
																					)
																				}
																				class="block px-3.5 py-2 text-[14px] font-medium text-gray-600 hover:bg-white hover:text-[#032e92] hover:shadow-xs rounded-xl transition-all"
																			>
																				{item.label}
																			</a>
																		) : (
																			<Link
																				key={item.label}
																				to={item.href}
																				onClick={() =>
																					setMobileOpen(
																						false
																					)
																				}
																				class={`block px-3.5 py-2 text-[14px] font-medium rounded-xl transition-all ${
																					location.path ===
																					item.href
																						? "bg-white text-[#032e92] font-semibold shadow-xs"
																						: "text-gray-600 hover:bg-white hover:text-[#032e92]"
																				}`}
																			>
																				{item.label}
																			</Link>
																		)
																	)}
																</motion.div>
															)}
														</AnimatePresence>
													</div>
												) : link.href.startsWith("http") ? (
													<a
														href={link.href}
														onClick={() => setMobileOpen(false)}
														class="block px-4 py-3 rounded-2xl text-md font-semibold text-gray-900 hover:bg-[#eef5ff] hover:text-[#032e92] transition-colors"
													>
														{link.label}
													</a>
												) : (
													<Link
														to={link.href}
														onClick={() => setMobileOpen(false)}
														class={`block px-4 py-3 rounded-2xl text-md font-semibold transition-colors ${
															location.path === link.href
																? "text-[#032e92] bg-[#eef5ff]"
																: "text-gray-900 hover:bg-[#eef5ff] hover:text-[#032e92]"
														}`}
													>
														{link.label}
													</Link>
												)}
											</div>
										))}

										{/* Mobile Action Buttons */}
										<div class="pt-3 mt-2 border-t border-gray-100 space-y-2">
											<button
												type="button"
												onClick={() => {
													setMobileOpen(false);
													openLeadModal("Navbar Mobile: Invest Now");
												}}
												class="w-full py-3.5 px-5 rounded-2xl text-md font-bold bg-gradient-to-r from-[#032e92] to-[#021d63] text-white shadow-lg shadow-[#032e92]/20 flex items-center justify-center transition-all cursor-pointer hover:shadow-xl active:scale-[0.99]"
											>
												Invest Now
											</button>

											<button
												type="button"
												onClick={() =>
													setMobileLoginOpen(!mobileLoginOpen.value)
												}
												class="w-full py-3.5 px-5 rounded-2xl text-md font-bold bg-gradient-to-r from-[#032e92] to-[#021d63] text-white shadow-lg shadow-[#032e92]/20 flex items-center justify-center gap-2.5 transition-all cursor-pointer hover:shadow-xl active:scale-[0.99]"
											>
												<span>Login</span>
												<FontAwesomeIcon
													icon={faChevronDown}
													class={`text-xs transition-transform duration-300 ${
														mobileLoginOpen.value ? "rotate-180" : ""
													}`}
												/>
											</button>

											<AnimatePresence>
												{mobileLoginOpen.value && (
													<motion.div
														initial={{
															opacity: 0,
															height: 0,
														}}
														animate={{
															opacity: 1,
															height: "auto",
														}}
														exit={{
															opacity: 0,
															height: 0,
														}}
														transition={{
															duration: 0.2,
														}}
														class="overflow-hidden bg-[#f8fbff] rounded-2xl mt-2 p-2 border border-blue-100/80 space-y-1"
													>
														<a
															href="https://login.knaps.in/client-login"
															target="_blank"
															rel="noopener noreferrer"
															onClick={() => {
																setMobileOpen(false);
																setMobileLoginOpen(false);
															}}
															class="block px-4 py-2.5 rounded-xl text-[14px] font-semibold text-gray-900 hover:bg-white hover:text-[#032e92] hover:shadow-xs transition-all"
														>
															Investor Login
														</a>
														<a
															href="/login?redirect-to=%2Fdesk"
															onClick={() => {
																setMobileOpen(false);
																setMobileLoginOpen(false);
															}}
															class="block px-4 py-2.5 rounded-xl text-[14px] font-semibold text-gray-900 hover:bg-white hover:text-[#032e92] hover:shadow-xs transition-all"
														>
															Employee Login
														</a>
													</motion.div>
												)}
											</AnimatePresence>
										</div>
									</div>
								</motion.div>
							)}
						</AnimatePresence>
					</nav>
				</header>
			);
		};
	},
});
export default Navbar;
</script>
