<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import { motion, AnimatePresence } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faChevronDown } from "@fortawesome/free-solid-svg-icons";
import { getCsrfToken } from "@site/utils/csrf.js";
import { productOptions } from "@site/data/productOptions.js";
import { COUNTRIES, DEFAULT_COUNTRY } from "@site/data/countries.js";
const QuizResults = defineComponent({
	name: "QuizResults",
	inheritAttrs: false,
	props: ["score", "total", "onRetake", "isModal", "onClose"],
	setup(props) {
		const score = computed(() => props.score);
		const total = computed(() => props.total);
		const onRetake = computed(() => props.onRetake);
		const isModal = computed(() => (props.isModal === undefined ? false : props.isModal));
		const onClose = computed(() => props.onClose);
		const selectedProduct = shallowRef("");
		const setSelectedProduct = updater(selectedProduct);
		const productOpen = shallowRef(false);
		const setProductOpen = updater(productOpen);
		const formData = shallowRef({
			name: "",
			email: "",
			phone: "",
			consent: false,
		});
		const setFormData = updater(formData);
		const errors = shallowRef({});
		const setErrors = updater(errors);
		const isSubmitting = shallowRef(false);
		const setIsSubmitting = updater(isSubmitting);
		const apiError = shallowRef(null);
		const setApiError = updater(apiError);
		const isSubmitted = shallowRef(false);
		const setIsSubmitted = updater(isSubmitted);
		const submittedUser = shallowRef(null);
		const setSubmittedUser = updater(submittedUser);
		const dropdownRef = shallowRef(null);
		const selectedCountry = shallowRef(DEFAULT_COUNTRY);
		const setSelectedCountry = updater(selectedCountry);
		const isCountryOpen = shallowRef(false);
		const setIsCountryOpen = updater(isCountryOpen);
		const countrySearch = shallowRef("");
		const setCountrySearch = updater(countrySearch);
		const countryDropdownRef = shallowRef(null);
		onDependencies(
			() => {
				function handleClickOutside(event) {
					if (dropdownRef.value && !dropdownRef.value.contains(event.target)) {
						setProductOpen(false);
					}
					if (
						countryDropdownRef.value &&
						!countryDropdownRef.value.contains(event.target)
					) {
						setIsCountryOpen(false);
					}
				}
				document.addEventListener("mousedown", handleClickOutside);
				return () => document.removeEventListener("mousedown", handleClickOutside);
			},
			() => []
		);
		return () => {
			const filteredCountries = COUNTRIES.filter(
				(c) =>
					c.name.toLowerCase().includes(countrySearch.value.toLowerCase()) ||
					c.code.includes(countrySearch.value)
			);
			const handleCountryChange = (iso) => {
				const country = COUNTRIES.find((c) => c.iso === iso) || DEFAULT_COUNTRY;
				setSelectedCountry(country);
				if (formData.value.phone.length > country.maxDigits) {
					setFormData((prev) => ({
						...prev,
						phone: prev.phone.slice(0, country.maxDigits),
					}));
				}
				if (errors.value.phone) {
					setErrors((prev) => ({
						...prev,
						phone: "",
					}));
				}
			};
			const selectedProductObj = productOptions.find(
				(p) => p.value === selectedProduct.value
			);
			const getScoreDetails = () => {
				const pct = total.value > 0 ? (score.value / total.value) * 100 : 0;
				if (pct >= 80) {
					return {
						title: "Pro",
						colorClass: "text-emerald-300",
						desc: "You demonstrated an exceptional understanding of the concepts covered in this quiz.",
					};
				} else if (pct >= 60) {
					return {
						title: "Intermediate",
						colorClass: "text-sky-300",
						desc: "You have a solid understanding of several core financial concepts.",
					};
				} else if (pct >= 40) {
					return {
						title: "Begineer",
						colorClass: "text-amber-300",
						desc: "You have a developing understanding of important investment concepts.",
					};
				} else {
					return {
						title: "Getting Started",
						colorClass: "text-rose-300",
						desc: "You're building your financial knowledge. Keep exploring the fundamentals.",
					};
				}
			};
			const details = getScoreDetails();
			const validate = () => {
				const newErrors = {};
				if (!selectedProduct.value) {
					newErrors.product = "Please select a product";
				}
				if (!formData.value.name.trim()) {
					newErrors.name = "Please enter your full name.";
				}
				if (!formData.value.email.trim() || !/^\S+@\S+\.\S+$/.test(formData.value.email)) {
					newErrors.email = "Please enter a valid email address.";
				}
				const phoneDigits = formData.value.phone.replace(/\D/g, "");
				if (!phoneDigits) {
					newErrors.phone = "Please enter your mobile number.";
				} else if (selectedCountry.value.iso === "IN") {
					if (phoneDigits.length !== 10) {
						newErrors.phone = `Mobile number must be exactly 10 digits (${phoneDigits.length}/10 entered).`;
					} else if (!/^[6-9]\d{9}$/.test(phoneDigits)) {
						newErrors.phone =
							"Please enter a valid Indian mobile number starting with 6, 7, 8, or 9.";
					}
				} else {
					if (
						phoneDigits.length < selectedCountry.value.minDigits ||
						phoneDigits.length > selectedCountry.value.maxDigits
					) {
						if (selectedCountry.value.minDigits === selectedCountry.value.maxDigits) {
							newErrors.phone = `Phone number must be ${selectedCountry.value.minDigits} digits (${phoneDigits.length} entered).`;
						} else {
							newErrors.phone = `Phone number must be between ${selectedCountry.value.minDigits} and ${selectedCountry.value.maxDigits} digits.`;
						}
					}
				}
				if (!formData.value.consent) {
					newErrors.consent = "You must agree to be contacted to proceed.";
				}
				setErrors(newErrors);
				return Object.keys(newErrors).length === 0;
			};
			const handleSubmit = async (e) => {
				e.preventDefault();
				if (!validate()) return;
				setIsSubmitting(true);
				setApiError(null);
				try {
					const csrfToken = await getCsrfToken();
					const headers = {
						"Content-Type": "application/json",
						Accept: "application/json",
					};
					if (csrfToken) {
						headers["X-Frappe-CSRF-Token"] = csrfToken;
					}
					const payload = {
						full_name: formData.value.name.trim(),
						name: formData.value.name.trim(),
						email: formData.value.email.trim(),
						phone: `${selectedCountry.value.code} ${formData.value.phone.trim()}`,
						product:
							selectedProductObj?.label ||
							selectedProduct.value ||
							"General Investment",
						source: "Myth or Fact Quiz",
						notes: `Quiz Score: ${score.value}/${total.value} (${details.title})`,
						csrf_token: csrfToken || undefined,
					};
					const response = await fetch("/api/method/dhanada.api.create_website_lead", {
						method: "POST",
						headers,
						body: JSON.stringify(payload),
					});
					const data = await response.json().catch(() => ({}));
					if (
						response.ok &&
						(data?.message?.success || data?.success || data?.message?.name)
					) {
						setIsSubmitted(true);
						setSubmittedUser({
							name: formData.value.name.trim(),
							email: formData.value.email.trim(),
						});
					} else {
						let msg =
							"Could not submit your details. Please check your details and try again.";
						if (
							response.status === 429 ||
							data?.exc_type === "RateLimitExceededError"
						) {
							msg =
								"You're sending requests a little too quickly. Please wait a minute and try again.";
						} else if (data?.message?.message) {
							msg = data.message.message;
						} else if (data?.exc_message) {
							msg = data.exc_message;
						}
						setApiError(msg);
					}
				} catch (err) {
					console.error("Quiz lead submission error:", err);
					setApiError(
						"We couldn't connect to the server. Please check your internet connection and try again."
					);
				} finally {
					setIsSubmitting(false);
				}
			};
			return (
				<motion.div
					initial={{
						opacity: 0,
						y: 15,
					}}
					animate={{
						opacity: 1,
						y: 0,
					}}
					transition={{
						duration: 0.4,
					}}
					class={`max-w-4xl mx-auto w-full bg-white rounded-2xl overflow-hidden shadow-xl shadow-blue-900/10 border border-gray-100 flex flex-col md:flex-row ${
						isModal.value ? "my-1" : ""
					}`}
				>
					{/* Left Column: Quiz Results */}
					<div
						class={`md:w-5/12 bg-[#032e92] text-white flex flex-col justify-between ${
							isModal.value ? "p-5 sm:p-6" : "p-7 sm:p-8"
						}`}
					>
						<div>
							<div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-blue-200 text-xs font-bold uppercase mb-3">
								<span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
								Quiz Completed
							</div>

							{/* Result Card */}
							<div class="bg-white/10 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-white/20 my-2 shadow-inner">
								<div class="text-[10px] sm:text-xs font-bold text-blue-200 uppercase tracking-widest mb-1">
									Your Performance
								</div>
								<div
									class={`text-2xl sm:text-3xl font-black mb-2 tracking-tight ${details.colorClass}`}
								>
									{details.title}
								</div>
								<p class="text-xs sm:text-sm text-blue-50/95 leading-relaxed font-normal">
									{details.desc}
								</p>

								<div class="mt-3.5 pt-3 border-t border-white/15 flex items-center justify-between text-xs text-blue-200">
									<span class="font-medium">Total Score</span>
									<span class="font-bold text-white font-mono bg-white/15 px-2.5 py-0.5 rounded-md">
										{score.value} / {total.value}
									</span>
								</div>

								{/* Explored concepts summary */}
								<div class="mt-3.5 pt-3 border-t border-white/15">
									<p class="text-[10px] font-bold text-blue-200 uppercase mb-2">
										Concepts Explored
									</p>
									<div class="grid grid-cols-2 gap-1.5 text-xs text-blue-100/90 font-medium">
										<span class="flex items-center gap-1">✓ Mutual Funds</span>
										<span class="flex items-center gap-1">✓ NPS Growth</span>
										<span class="flex items-center gap-1">
											✓ Risk Profiling
										</span>
										<span class="flex items-center gap-1">
											✓ SIF &amp; AIF
										</span>
									</div>
								</div>
							</div>
						</div>

						<div class="mt-4 pt-3 border-t border-white/15 flex items-center justify-between">
							<button
								type="button"
								onClick={onRetake.value}
								class="text-xs text-blue-200 hover:text-white transition-colors flex items-center gap-1.5 font-semibold cursor-pointer"
							>
								<span>↺ Retake Quiz</span>
							</button>
							{onClose.value && (
								<button
									type="button"
									onClick={onClose.value}
									class="text-xs text-blue-200 hover:text-white transition-colors font-semibold cursor-pointer"
								>
									Done
								</button>
							)}
						</div>
					</div>

					{/* Right Column: Lead Form or Success Screen */}
					<div class={`md:w-7/12 ${isModal.value ? "p-5 sm:p-6" : "p-7 sm:p-9"}`}>
						{isSubmitted.value ? (
							<div class="text-center py-6 sm:py-8">
								<div class="w-16 h-16 bg-emerald-50 border-2 border-emerald-200 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
									<svg
										class="w-8 h-8"
										fill="none"
										stroke="currentColor"
										viewBox="0 0 24 24"
									>
										<path
											stroke-linecap="round"
											stroke-linejoin="round"
											stroke-width="2.5"
											d="M5 13l4 4L19 7"
										></path>
									</svg>
								</div>

								<h3 class="font-black text-[#0a192f] text-xl sm:text-2xl mb-2">
									Thank You, {submittedUser.value?.name || "Investor"}!
								</h3>

								<p class="text-gray-600 leading-relaxed text-xs sm:text-sm mb-6 max-w-md mx-auto">
									Your enquiry has been received. Our Team will connect with you
									shortly to help you explore the right investment products for
									your financial goals.
								</p>

								<div class="flex justify-center items-center gap-3">
									<button
										type="button"
										onClick={onRetake.value}
										class="rounded-xl font-bold text-[#032e92] bg-white border-2 border-gray-200 hover:border-[#032e92] hover:bg-gray-50 transition-colors px-6 py-2.5 text-xs sm:text-sm cursor-pointer"
									>
										Retake Quiz
									</button>
									{onClose.value && (
										<button
											type="button"
											onClick={onClose.value}
											class="rounded-xl font-bold bg-[#032e92] text-white hover:bg-[#022169] transition-colors shadow-md px-6 py-2.5 text-xs sm:text-sm cursor-pointer"
										>
											Done
										</button>
									)}
								</div>
							</div>
						) : (
							<>
								<div class="mb-4">
									<h4 class="text-base sm:text-lg font-bold text-[#0a192f] leading-snug">
										Find the Right Investment Solutions for Your Financial
										Goals.
									</h4>
								</div>

								{apiError.value && (
									<div class="mb-4 p-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-xs font-medium">
										{apiError.value}
									</div>
								)}

								<form
									onSubmit={handleSubmit}
									class={isModal.value ? "space-y-3" : "space-y-4"}
								>
									{/* Product Dropdown Field */}
									<div class="relative" ref={dropdownRef}>
										<label class="block text-xs font-bold text-gray-900 mb-1">
											What’s your goal? *
										</label>
										<div
											onClick={() =>
												!isSubmitting.value &&
												setProductOpen(!productOpen.value)
											}
											role="button"
											tabIndex={0}
											aria-haspopup="listbox"
											aria-expanded={productOpen.value}
											onKeydown={(e) => {
												if (e.key === "Enter" || e.key === " ") {
													e.preventDefault();
													setProductOpen(!productOpen.value);
												} else if (e.key === "Escape") {
													setProductOpen(false);
												}
											}}
											class={`w-full rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
												isModal.value
													? "px-3.5 py-2.5 text-xs sm:text-sm"
													: "px-5 py-3.5 text-sm"
											} ${
												errors.value.product
													? "border-red-400 bg-red-50/30"
													: productOpen.value
													? "border-[#032e92] ring-2 ring-blue-50 bg-white"
													: "border-gray-200 bg-gray-50 hover:border-gray-300"
											}`}
										>
											<span
												class={
													selectedProduct.value
														? "text-gray-900 font-medium"
														: "text-gray-600 font-normal"
												}
											>
												{selectedProductObj
													? selectedProductObj.label
													: "Select your goal"}
											</span>

											<FontAwesomeIcon
												icon={faChevronDown}
												class={`text-gray-600 text-xs transition-transform duration-200 ${
													productOpen.value
														? "rotate-180 text-[#032e92]"
														: ""
												}`}
											/>
										</div>

										{errors.value.product && (
											<p class="text-red-500 text-xs mt-1">
												{errors.value.product}
											</p>
										)}

										{/* Floating Options Menu */}
										<AnimatePresence>
											{productOpen.value && (
												<motion.div
													initial={{
														opacity: 0,
														y: -4,
													}}
													animate={{
														opacity: 1,
														y: 0,
													}}
													exit={{
														opacity: 0,
														y: -4,
													}}
													transition={{
														duration: 0.15,
													}}
													class="absolute left-0 right-0 top-full mt-1 bg-white rounded-xl shadow-xl shadow-blue-950/10 border border-gray-100 p-1.5 z-50 overflow-hidden"
												>
													{productOptions.map((option) => {
														const isSelected =
															selectedProduct.value === option.value;
														return (
															<div
																key={option.value}
																onClick={() => {
																	setSelectedProduct(
																		option.value
																	);
																	setProductOpen(false);
																	if (errors.value.product) {
																		setErrors((prev) => ({
																			...prev,
																			product: "",
																		}));
																	}
																}}
																class={`flex items-center justify-between px-3.5 py-2.5 rounded-lg cursor-pointer text-xs sm:text-sm transition-colors ${
																	isSelected
																		? "bg-[#eef4ff] text-[#032e92] font-semibold"
																		: "text-gray-900 hover:bg-gray-50 hover:text-[#032e92]"
																}`}
															>
																<span>{option.label}</span>
																{isSelected && (
																	<svg
																		class="w-4 h-4 text-[#032e92]"
																		fill="none"
																		stroke="currentColor"
																		viewBox="0 0 24 24"
																	>
																		<path
																			stroke-linecap="round"
																			stroke-linejoin="round"
																			stroke-width="2.5"
																			d="M5 13l4 4L19 7"
																		/>
																	</svg>
																)}
															</div>
														);
													})}
												</motion.div>
											)}
										</AnimatePresence>
									</div>

									<div>
										<label class="block text-xs font-bold text-gray-900 mb-1">
											Full Name *
										</label>
										<input
											type="text"
											value={formData.value.name}
											onInput={(e) => {
												setFormData({
													...formData.value,
													name: e.target.value,
												});
												if (errors.value.name)
													setErrors((prev) => ({
														...prev,
														name: "",
													}));
											}}
											class={`w-full rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#032e92] focus:ring-2 focus:ring-blue-50 outline-none transition-all ${
												isModal.value
													? "px-3.5 py-2.5 text-xs sm:text-sm"
													: "px-5 py-3.5"
											}`}
											placeholder="Enter your full name"
											disabled={isSubmitting.value}
										/>
										{errors.value.name && (
											<p class="text-red-500 text-xs mt-1">
												{errors.value.name}
											</p>
										)}
									</div>

									<div>
										<label class="block text-xs font-bold text-gray-900 mb-1">
											Email Address *
										</label>
										<input
											type="email"
											value={formData.value.email}
											onInput={(e) => {
												setFormData({
													...formData.value,
													email: e.target.value,
												});
												if (errors.value.email)
													setErrors((prev) => ({
														...prev,
														email: "",
													}));
											}}
											class={`w-full rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-[#032e92] focus:ring-2 focus:ring-blue-50 outline-none transition-all ${
												isModal.value
													? "px-3.5 py-2.5 text-xs sm:text-sm"
													: "px-5 py-3.5"
											}`}
											placeholder="Enter your email address"
											disabled={isSubmitting.value}
										/>
										{errors.value.email && (
											<p class="text-red-500 text-xs mt-1">
												{errors.value.email}
											</p>
										)}
									</div>

									<div class="relative" ref={countryDropdownRef}>
										<label class="block text-xs font-bold text-gray-900 mb-1">
											Mobile Number *
										</label>
										<div
											class={`flex rounded-xl border border-gray-200 bg-gray-50 focus-within:bg-white focus-within:border-[#032e92] focus-within:ring-2 focus-within:ring-blue-50 transition-all ${
												errors.value.phone ? "border-red-400" : ""
											}`}
										>
											{/* Country Code Dropdown Trigger */}
											<button
												type="button"
												onClick={() => {
													if (!isSubmitting.value) {
														setIsCountryOpen((prev) => !prev);
														setCountrySearch("");
													}
												}}
												disabled={isSubmitting.value}
												aria-label="Select Country Code"
												class="flex items-center gap-1.5 px-3 border-r border-gray-200 bg-gray-100/70 hover:bg-blue-50/60 rounded-l-xl transition-all cursor-pointer select-none group flex-shrink-0 disabled:cursor-not-allowed focus:outline-none"
											>
												<span class="text-xs font-bold text-gray-900 font-mono tracking-tight">
													{selectedCountry.value.code}
												</span>
												<FontAwesomeIcon
													icon={faChevronDown}
													class={`text-[9px] text-gray-600 group-hover:text-[#032e92] transition-transform duration-200 ${
														isCountryOpen.value
															? "rotate-180 text-[#032e92]"
															: ""
													}`}
												/>
											</button>

											{/* Phone Input */}
											<input
												type="tel"
												inputMode="numeric"
												maxLength={selectedCountry.value.maxDigits}
												placeholder={
													selectedCountry.value.placeholder ||
													"98765 43210"
												}
												value={formData.value.phone}
												onInput={(e) => {
													const maxLen =
														selectedCountry.value.maxDigits || 15;
													const val = e.target.value
														.replace(/\D/g, "")
														.slice(0, maxLen);
													setFormData({
														...formData.value,
														phone: val,
													});
													if (errors.value.phone)
														setErrors((prev) => ({
															...prev,
															phone: "",
														}));
												}}
												disabled={isSubmitting.value}
												class={`w-full bg-transparent outline-none text-gray-900 placeholder:text-gray-400 rounded-r-xl ${
													isModal.value
														? "px-3 py-2.5 text-xs sm:text-sm"
														: "px-4 py-3.5 text-sm"
												}`}
											/>
										</div>
										{errors.value.phone && (
											<p class="text-red-500 text-xs mt-1">
												{errors.value.phone}
											</p>
										)}

										{/* Country Code Dropdown Menu */}
										<AnimatePresence>
											{isCountryOpen.value && (
												<motion.div
													initial={{
														opacity: 0,
														y: -4,
														scale: 0.98,
													}}
													animate={{
														opacity: 1,
														y: 0,
														scale: 1,
													}}
													exit={{
														opacity: 0,
														y: -4,
														scale: 0.98,
													}}
													transition={{
														duration: 0.15,
													}}
													class="absolute left-0 bottom-full mb-1.5 w-full sm:w-72 bg-white rounded-xl shadow-2xl border border-gray-100 z-50 overflow-hidden flex flex-col"
													style={{
														boxShadow:
															"0 15px 35px -5px rgba(3, 46, 146, 0.2)",
													}}
												>
													{/* Search Header */}
													<div class="p-2 border-b border-gray-100 bg-gray-50/80">
														<input
															type="text"
															placeholder="Search country or code..."
															value={countrySearch.value}
															onInput={(e) =>
																setCountrySearch(e.target.value)
															}
															class="w-full px-2.5 py-1 text-xs bg-white border border-gray-200 rounded-lg outline-none focus:border-[#032e92] focus:ring-1 focus:ring-[#032e92]/20 text-gray-900 placeholder:text-gray-400"
															autoFocus
														/>
													</div>

													{/* Country List */}
													<div class="max-h-48 overflow-y-auto divide-y divide-gray-50 py-1">
														{filteredCountries.length === 0 ? (
															<div class="p-3 text-center text-xs text-gray-600 font-medium">
																No countries found
															</div>
														) : (
															filteredCountries.map((c) => {
																const isSelected =
																	selectedCountry.value.iso ===
																	c.iso;
																return (
																	<button
																		key={c.iso}
																		type="button"
																		onClick={() => {
																			handleCountryChange(
																				c.iso
																			);
																			setIsCountryOpen(
																				false
																			);
																			setCountrySearch("");
																		}}
																		class={`w-full flex items-center justify-between px-3 py-2 text-left text-xs transition-colors hover:bg-blue-50/80 cursor-pointer ${
																			isSelected
																				? "bg-blue-50/70 font-semibold text-[#032e92]"
																				: "text-gray-900"
																		}`}
																	>
																		<div class="flex items-center gap-2 truncate pr-2">
																			<span class="text-sm flex-shrink-0 leading-none">
																				{c.flag}
																			</span>
																			<span class="truncate">
																				{c.name}
																			</span>
																		</div>
																		<span
																			class={`font-mono text-xs flex-shrink-0 ${
																				isSelected
																					? "text-[#032e92] font-bold"
																					: "text-gray-600"
																			}`}
																		>
																			{c.code}
																		</span>
																	</button>
																);
															})
														)}
													</div>
												</motion.div>
											)}
										</AnimatePresence>
									</div>

									<div class="pt-1">
										<label class="flex items-start gap-2.5 cursor-pointer group">
											<div class="relative flex items-center justify-center mt-0.5">
												<input
													type="checkbox"
													checked={formData.value.consent}
													onChange={(e) => {
														setFormData({
															...formData.value,
															consent: e.target.checked,
														});
														if (errors.value.consent)
															setErrors((prev) => ({
																...prev,
																consent: "",
															}));
													}}
													class="w-4 h-4 border-2 border-gray-300 rounded appearance-none checked:bg-[#032e92] checked:border-[#032e92] transition-colors cursor-pointer"
													disabled={isSubmitting.value}
												/>
												{formData.value.consent && (
													<svg
														class="w-2.5 h-2.5 text-white absolute pointer-events-none"
														viewBox="0 0 14 14"
														fill="none"
													>
														<path
															d="M2 7.5L5.5 11L12 3"
															stroke="currentColor"
															stroke-width="2.5"
															stroke-linecap="round"
															stroke-linejoin="round"
														/>
													</svg>
												)}
											</div>
											<span class="text-xs sm:text-xs text-gray-600 leading-tight select-none">
												I agree to be contacted regarding my investment
												enquiry.
											</span>
										</label>
										{errors.value.consent && (
											<p class="text-red-500 text-xs mt-1">
												{errors.value.consent}
											</p>
										)}
									</div>

									<button
										type="submit"
										disabled={isSubmitting.value}
										class={`w-full btn-ripple rounded-xl font-semibold text-white transition-all duration-300 cursor-pointer flex items-center justify-center gap-2 ${
											isModal.value
												? "py-3 px-6 text-[14px]"
												: "py-3.5 px-6 text-md"
										} ${
											isSubmitting.value
												? "bg-gray-400 opacity-70 cursor-wait"
												: "bg-gradient-to-r from-[#032e92] to-[#021d63] hover:shadow-lg hover:shadow-[#032e92]/30"
										}`}
									>
										{isSubmitting.value ? (
											<>
												<svg
													class="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
													fill="none"
													viewBox="0 0 24 24"
												>
													<circle
														class="opacity-25"
														cx="12"
														cy="12"
														r="10"
														stroke="currentColor"
														stroke-width="4"
													></circle>
													<path
														class="opacity-75"
														fill="currentColor"
														d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
													></path>
												</svg>
												Submitting Details...
											</>
										) : (
											"Explore Investment Products"
										)}
									</button>
								</form>
							</>
						)}
					</div>
				</motion.div>
			);
		};
	},
});
export default QuizResults;
</script>
