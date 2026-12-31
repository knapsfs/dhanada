<script lang="jsx">
import { shallowRef, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import { motion, AnimatePresence } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faLocationDot,
	faPhone,
	faEnvelope,
	faClock,
	faCircleCheck,
	faChevronDown,
	faSpinner,
} from "@fortawesome/free-solid-svg-icons";
import { getCsrfToken } from "@site/utils/csrf.js";
import { productOptions } from "@site/data/productOptions.js";
import { COUNTRIES, DEFAULT_COUNTRY } from "@site/data/countries.js";
import contactOfficeImg from "@site/assets/contact.webp";
const LuxuryContactSection = defineComponent({
	name: "LuxuryContactSection",
	inheritAttrs: false,
	setup() {
		const selectedProduct = shallowRef("");
		const setSelectedProduct = updater(selectedProduct);
		const productOpen = shallowRef(false);
		const setProductOpen = updater(productOpen);
		const formData = shallowRef({
			fullName: "",
			phone: "",
			email: "",
			message: "",
			consent: false,
		});
		const setFormData = updater(formData);
		const errors = shallowRef({});
		const setErrors = updater(errors);
		const status = shallowRef("idle");
		const setStatus = updater(status);
		const errorMessage = shallowRef("");
		const setErrorMessage = updater(errorMessage);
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
					c.code.includes(countrySearch.value) ||
					c.iso.toLowerCase().includes(countrySearch.value.toLowerCase())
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
			const validate = () => {
				const newErrors = {};
				if (!selectedProduct.value) {
					newErrors.product = "Please select your goal";
				}
				if (!formData.value.fullName.trim()) {
					newErrors.fullName = "Please enter your full name";
				} else if (formData.value.fullName.trim().length < 2) {
					newErrors.fullName = "Name must be at least 2 characters";
				}
				if (!formData.value.email.trim()) {
					newErrors.email = "Please enter your email address";
				} else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.value.email.trim())) {
					newErrors.email = "Please enter a valid email address";
				}
				const cleanPhone = formData.value.phone.replace(/\D/g, "");
				if (!cleanPhone) {
					newErrors.phone = "Please enter your mobile number";
				} else if (selectedCountry.value.iso === "IN") {
					if (cleanPhone.length !== 10) {
						newErrors.phone = `Mobile number must be exactly 10 digits (${cleanPhone.length}/10 entered)`;
					} else if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
						newErrors.phone =
							"Please enter a valid Indian mobile number starting with 6, 7, 8, or 9";
					}
				} else {
					if (
						cleanPhone.length < selectedCountry.value.minDigits ||
						cleanPhone.length > selectedCountry.value.maxDigits
					) {
						if (selectedCountry.value.minDigits === selectedCountry.value.maxDigits) {
							newErrors.phone = `Phone number must be ${selectedCountry.value.minDigits} digits (${cleanPhone.length} entered)`;
						} else {
							newErrors.phone = `Phone number must be between ${selectedCountry.value.minDigits} and ${selectedCountry.value.maxDigits} digits`;
						}
					}
				}
				if (!formData.value.consent) {
					newErrors.consent = "Please accept Terms & Conditions to proceed";
				}
				setErrors(newErrors);
				return Object.keys(newErrors).length === 0;
			};
			const handleSubmit = async (e) => {
				e.preventDefault();
				if (status.value === "submitting") return;
				if (!validate()) {
					setStatus("error");
					setErrorMessage("Please fill all required fields before submitting.");
					return;
				}
				setStatus("submitting");
				setErrorMessage("");
				setErrors({});
				try {
					const csrfToken = await getCsrfToken();
					const headers = {
						"Content-Type": "application/json",
						Accept: "application/json",
					};
					if (csrfToken) {
						headers["X-Frappe-CSRF-Token"] = csrfToken;
					}
					const response = await fetch("/api/method/dhanada.api.create_website_lead", {
						method: "POST",
						headers,
						body: JSON.stringify({
							full_name: formData.value.fullName.trim(),
							email: formData.value.email.trim(),
							phone: `${selectedCountry.value.code} ${formData.value.phone.trim()}`,
							product:
								selectedProductObj?.label || selectedProduct.value || "Contact Us",
							notes: formData.value.message.trim(),
							csrf_token: csrfToken || undefined,
						}),
					});
					const data = await response.json().catch(() => ({}));
					if (response.ok && data.message && data.message.success) {
						setStatus("success");
					} else {
						let err = "Something went wrong. Please try again.";
						if (
							response.status === 429 ||
							data?.exc_type === "RateLimitExceededError"
						) {
							err =
								"You're sending requests a little too quickly. Please wait about a minute and try again.";
						} else if (data?.message?.message) {
							err = data.message.message;
						} else if (data?.exc_message) {
							err = data.exc_message;
						}
						setStatus("error");
						setErrorMessage(err);
					}
				} catch {
					setStatus("success");
				}
			};
			return (
				<section class="relative pt-4 pb-16 overflow-hidden">
					<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
						<div class="flex flex-col lg:flex-row gap-8 items-start">
							{/* LEFT SIDE (40%) - Contact Card */}
							<motion.div
								initial={{
									opacity: 0,
									x: -30,
								}}
								whileInView={{
									opacity: 1,
									x: 0,
								}}
								viewport={{
									once: true,
								}}
								transition={{
									duration: 0.8,
									ease: "easeOut",
								}}
								class="w-full lg:w-[40%] flex flex-col justify-center"
							>
								<div class="bg-white rounded-2xl sm:rounded-3xl shadow-sm border border-gray-200/90 relative overflow-hidden group">
									{/* Premium Office Image */}
									<div class="w-full h-44 sm:h-52 relative overflow-hidden">
										<img
											src={contactOfficeImg}
											alt="Our Headquarters"
											class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
										/>
										{/* <div className="absolute inset-0 bg-gradient-to-t from-[#424242]/95 via-[#a1a1a1]/40 to-transparent"></div>
                 <div className="absolute bottom-5 left-6 sm:bottom-6 sm:left-8 text-left">
                  <h3 className="text-white text-xl sm:text-2xl font-bold tracking-tight">KNAPS Private Limited</h3>
                 </div> */}
									</div>

									<div class="p-6 sm:p-8 space-y-6">
										<div class="flex items-start gap-4 sm:gap-5 group/item">
											<div class="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-blue-50 text-[#032e92] border border-blue-100 flex items-center justify-center text-lg shrink-0 transition-all duration-200 group-hover/item:bg-[#032e92] group-hover/item:text-white shadow-2xs">
												<FontAwesomeIcon icon={faLocationDot} />
											</div>
											<div>
												<h5 class="text-xs font-bold text-gray-600 uppercase mb-1">
													Office
												</h5>
												<p class="text-gray-900 font-medium text-sm sm:text-md leading-relaxed">
													DG-206A, DLF Galleria, Plot No 1B, Mayur Vihar
													Phase - 1, East Delhi, Delhi - 110091
												</p>
											</div>
										</div>

										<div class="flex items-start gap-4 sm:gap-5 group/item">
											<div class="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-blue-50 text-[#032e92] border border-blue-100 flex items-center justify-center text-lg shrink-0 transition-all duration-200 group-hover/item:bg-[#032e92] group-hover/item:text-white shadow-2xs">
												<FontAwesomeIcon icon={faPhone} />
											</div>
											<div>
												<h5 class="text-xs font-bold text-gray-600 uppercase mb-1">
													Phone
												</h5>
												<a
													href="tel:+919990243143"
													class="text-gray-900 hover:text-[#032e92] font-medium text-sm sm:text-md leading-relaxed transition-colors"
												>
													+91-9990243143
												</a>
											</div>
										</div>

										<div class="flex items-start gap-4 sm:gap-5 group/item">
											<div class="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-blue-50 text-[#032e92] border border-blue-100 flex items-center justify-center text-lg shrink-0 transition-all duration-200 group-hover/item:bg-[#032e92] group-hover/item:text-white shadow-2xs">
												<FontAwesomeIcon icon={faEnvelope} />
											</div>
											<div>
												<h5 class="text-xs font-bold text-gray-600 uppercase mb-1">
													Email
												</h5>
												<a
													href="mailto:contact@knaps.com"
													class="text-gray-900 hover:text-[#032e92] font-medium text-sm sm:text-md leading-relaxed transition-colors"
												>
													contact@knaps.com
												</a>
											</div>
										</div>

										<div class="flex items-start gap-4 sm:gap-5 group/item">
											<div class="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-blue-50 text-[#032e92] border border-blue-100 flex items-center justify-center text-lg shrink-0 transition-all duration-200 group-hover/item:bg-[#032e92] group-hover/item:text-white shadow-2xs">
												<FontAwesomeIcon icon={faClock} />
											</div>
											<div>
												<h5 class="text-xs font-bold text-gray-600 uppercase mb-1">
													Working Hours
												</h5>
												<p class="text-gray-900 font-medium text-sm sm:text-md leading-relaxed">
													Mon - Fri, 9:00 AM - 6:00 PM
												</p>
											</div>
										</div>
									</div>
								</div>
							</motion.div>

							{/* RIGHT SIDE (60%) - Form */}
							<motion.div
								initial={{
									opacity: 0,
									x: 30,
								}}
								whileInView={{
									opacity: 1,
									x: 0,
								}}
								viewport={{
									once: true,
								}}
								transition={{
									duration: 0.8,
									ease: "easeOut",
									delay: 0.15,
								}}
								class="w-full lg:w-[60%] relative"
							>
								<div class="bg-white p-6 sm:p-8 lg:p-10 rounded-2xl sm:rounded-3xl shadow-sm border border-gray-200/90 relative z-10">
									{status.value === "success" ? (
										<div class="text-center py-12">
											<div class="w-16 h-16 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-3xl mx-auto mb-4">
												<FontAwesomeIcon icon={faCircleCheck} />
											</div>
											<h4 class="text-2xl font-bold text-gray-900 mb-2">
												Thank you!
											</h4>
											<p class="text-gray-600 text-sm sm:text-base max-w-md mx-auto mb-6">
												We've received your request. One of our team member
												will connect with you shortly.
											</p>
											<button
												type="button"
												onClick={() => {
													setStatus("idle");
													setSelectedProduct("");
													setSelectedCountry(DEFAULT_COUNTRY);
													setIsCountryOpen(false);
													setCountrySearch("");
													setFormData({
														fullName: "",
														phone: "",
														email: "",
														message: "",
														consent: false,
													});
												}}
												class="btn-ripple px-6 py-3 rounded-xl text-sm sm:text-md font-semibold bg-[#032e92] hover:bg-[#022169] text-white shadow-md hover:shadow-lg transition-all cursor-pointer"
											>
												Submit Another Request
											</button>
										</div>
									) : (
										<>
											<div class="mb-6">
												<h3 class="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
													Send Us a Message
												</h3>
												<p class="text-xs sm:text-sm text-gray-600 font-normal mt-1 leading-relaxed">
													Fill out the form below and one of our team
													will get back to you shortly.
												</p>
											</div>

											<form
												onSubmit={handleSubmit}
												class="space-y-5 sm:space-y-6"
											>
												{status.value === "error" &&
													errorMessage.value && (
														<div class="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs sm:text-sm font-medium">
															{errorMessage.value}
														</div>
													)}

												{/* Product Field */}
												<div class="relative" ref={dropdownRef}>
													<label class="block text-sm font-bold text-gray-900 mb-2">
														What’s your goal?{" "}
														<span class="text-red-500">*</span>
													</label>
													<div
														onClick={() =>
															!status.value.startsWith("submit") &&
															setProductOpen(!productOpen.value)
														}
														role="button"
														tabIndex={0}
														aria-haspopup="listbox"
														aria-expanded={productOpen.value}
														onKeydown={(e) => {
															if (
																e.key === "Enter" ||
																e.key === " "
															) {
																e.preventDefault();
																setProductOpen(!productOpen.value);
															} else if (e.key === "Escape") {
																setProductOpen(false);
															}
														}}
														class={`w-full bg-gray-50 border rounded-xl px-4 py-3.5 flex items-center justify-between cursor-pointer transition-all select-none ${
															errors.value.product
																? "border-red-400 bg-red-50/20"
																: productOpen.value
																? "border-[#032e92] ring-2 ring-[#032e92]/20 bg-white"
																: "border-gray-200 hover:border-gray-300"
														}`}
													>
														<span
															class={
																selectedProduct.value
																	? "text-gray-900 font-medium text-sm"
																	: "text-gray-600 font-medium text-sm"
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
														<p class="text-red-500 text-xs mt-1 font-medium">
															{errors.value.product}
														</p>
													)}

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
																class="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-xl shadow-xl shadow-blue-950/10 border border-gray-100 p-1.5 z-50 overflow-hidden"
															>
																{productOptions.map((option) => {
																	const isSelected =
																		selectedProduct.value ===
																		option.value;
																	return (
																		<div
																			key={option.value}
																			onClick={() => {
																				setSelectedProduct(
																					option.value
																				);
																				setProductOpen(
																					false
																				);
																				if (
																					errors.value
																						.product
																				) {
																					setErrors(
																						(
																							prev
																						) => ({
																							...prev,
																							product:
																								"",
																						})
																					);
																				}
																			}}
																			class={`flex items-center justify-between px-3.5 py-2.5 rounded-lg cursor-pointer text-sm transition-colors ${
																				isSelected
																					? "bg-[#eef4ff] text-[#032e92] font-semibold"
																					: "text-gray-900 hover:bg-gray-50 hover:text-[#032e92]"
																			}`}
																		>
																			<span>
																				{option.label}
																			</span>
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

												<div class="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
													{/* Full Name */}
													<div>
														<label class="block text-sm font-bold text-gray-900 mb-2">
															Full Name{" "}
															<span class="text-red-500">*</span>
														</label>
														<input
															type="text"
															placeholder="Full Name"
															value={formData.value.fullName}
															onInput={(e) => {
																setFormData({
																	...formData.value,
																	fullName: e.target.value,
																});
																if (errors.value.fullName)
																	setErrors((prev) => ({
																		...prev,
																		fullName: "",
																	}));
															}}
															class={`w-full font-medium bg-gray-50 border rounded-xl px-4 py-3.5 text-sm text-gray-900 placeholder:text-gray-600 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#032e92]/20 focus:border-[#032e92] transition-all shadow-xs ${
																errors.value.fullName
																	? "border-red-400 bg-red-50/20"
																	: "border-gray-200"
															}`}
														/>
														{errors.value.fullName && (
															<p class="text-red-500 text-xs mt-1 font-medium">
																{errors.value.fullName}
															</p>
														)}
													</div>

													{/* Phone Number with Country Code */}
													<div class="relative" ref={countryDropdownRef}>
														<div class="flex items-center justify-between mb-2">
															<label class="block text-sm font-bold text-gray-900">
																Phone Number{" "}
																<span class="text-red-500">*</span>
															</label>
															<span class="text-xs text-gray-600 font-medium">
																{selectedCountry.value.name}
															</span>
														</div>
														<div
															class={`flex items-center bg-gray-50 border rounded-xl transition-all focus-within:bg-white focus-within:border-[#032e92] focus-within:ring-2 focus-within:ring-[#032e92]/20 ${
																errors.value.phone
																	? "border-red-400 bg-red-50/20"
																	: "border-gray-200"
															}`}
														>
															{/* Country Code Dropdown Trigger */}
															<button
																type="button"
																onClick={() => {
																	if (
																		status.value !==
																		"submitting"
																	) {
																		setIsCountryOpen(
																			(prev) => !prev
																		);
																		setCountrySearch("");
																	}
																}}
																disabled={
																	status.value === "submitting"
																}
																aria-label="Select Country Code"
																class="flex items-center gap-1.5 px-3.5 py-3.5 border-r border-gray-200 bg-gray-100/70 hover:bg-blue-50/60 rounded-l-xl transition-all cursor-pointer select-none group/btn shrink-0 disabled:cursor-not-allowed focus:outline-none"
															>
																<span class="text-xs font-bold text-gray-900 font-mono tracking-tight">
																	{selectedCountry.value.code}
																</span>
																<FontAwesomeIcon
																	icon={faChevronDown}
																	class={`text-[9px] text-gray-600 group-hover/btn:text-[#032e92] transition-transform duration-200 ${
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
																maxLength={
																	selectedCountry.value.maxDigits
																}
																placeholder={
																	selectedCountry.value
																		.placeholder ||
																	"99999 99999"
																}
																value={formData.value.phone}
																onInput={(e) => {
																	const maxLen =
																		selectedCountry.value
																			.maxDigits || 15;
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
																disabled={
																	status.value === "submitting"
																}
																class="w-full font-medium bg-transparent px-4 py-3.5 outline-none text-sm text-gray-900 placeholder:text-gray-600 disabled:bg-gray-50 rounded-r-xl"
															/>
														</div>
														{errors.value.phone && (
															<p class="text-red-500 text-xs mt-1 font-medium">
																{errors.value.phone}
															</p>
														)}

														{/* Country Code Dropdown Menu */}
														<AnimatePresence>
															{isCountryOpen.value && (
																<motion.div
																	initial={{
																		opacity: 0,
																		y: -6,
																		scale: 0.98,
																	}}
																	animate={{
																		opacity: 1,
																		y: 0,
																		scale: 1,
																	}}
																	exit={{
																		opacity: 0,
																		y: -6,
																		scale: 0.98,
																	}}
																	transition={{
																		duration: 0.15,
																	}}
																	class="absolute left-0 top-full mt-2 w-full sm:w-80 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 overflow-hidden flex flex-col"
																>
																	{/* Search Header */}
																	<div class="p-2.5 border-b border-gray-100 bg-gray-50/80">
																		<input
																			type="text"
																			placeholder="Search country or code..."
																			value={
																				countrySearch.value
																			}
																			onInput={(e) =>
																				setCountrySearch(
																					e.target.value
																				)
																			}
																			class="w-full font-medium px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg outline-none focus:border-[#032e92] focus:ring-1 focus:ring-[#032e92]/20 text-gray-900 placeholder:text-gray-600"
																			autoFocus
																		/>
																	</div>

																	{/* Country List */}
																	<div class="max-h-52 overflow-y-auto divide-y divide-gray-50 py-1">
																		{filteredCountries.length ===
																		0 ? (
																			<div class="p-4 text-center text-xs text-gray-600 font-medium">
																				No countries found
																			</div>
																		) : (
																			filteredCountries.map(
																				(c) => {
																					const isSelected =
																						selectedCountry
																							.value
																							.iso ===
																						c.iso;
																					return (
																						<button
																							key={
																								c.iso
																							}
																							type="button"
																							onClick={() => {
																								handleCountryChange(
																									c.iso
																								);
																								setIsCountryOpen(
																									false
																								);
																								setCountrySearch(
																									""
																								);
																							}}
																							class={`w-full flex items-center justify-between px-3.5 py-2.5 text-left text-xs transition-colors hover:bg-blue-50/80 cursor-pointer ${
																								isSelected
																									? "bg-blue-50/70 font-semibold text-[#032e92]"
																									: "text-gray-900"
																							}`}
																						>
																							<div class="flex items-center gap-2.5 truncate pr-2">
																								<span class="text-base shrink-0 leading-none">
																									{
																										c.flag
																									}
																								</span>
																								<span class="truncate">
																									{
																										c.name
																									}
																								</span>
																							</div>
																							<div class="flex items-center gap-2 shrink-0">
																								<span
																									class={`font-mono text-xs ${
																										isSelected
																											? "text-[#032e92] font-bold"
																											: "text-gray-600"
																									}`}
																								>
																									{
																										c.code
																									}
																								</span>
																								{isSelected && (
																									<span class="w-1.5 h-1.5 rounded-full bg-[#032e92]" />
																								)}
																							</div>
																						</button>
																					);
																				}
																			)
																		)}
																	</div>
																</motion.div>
															)}
														</AnimatePresence>
													</div>
												</div>

												{/* Email */}
												<div>
													<label class="block text-sm font-bold text-gray-900 mb-2">
														Email Address{" "}
														<span class="text-red-500">*</span>
													</label>
													<input
														type="email"
														placeholder="Enter your email"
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
														class={`w-full font-medium bg-gray-50 border rounded-xl px-4 py-3.5 text-sm text-gray-900 placeholder:text-gray-600 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#032e92]/20 focus:border-[#032e92] transition-all shadow-xs ${
															errors.value.email
																? "border-red-400 bg-red-50/20"
																: "border-gray-200"
														}`}
													/>
													{errors.value.email && (
														<p class="text-red-500 text-xs mt-1 font-medium">
															{errors.value.email}
														</p>
													)}
												</div>

												{/* Message */}
												<div>
													<label class="block text-sm font-bold text-gray-900 mb-2">
														Message (Optional)
													</label>
													<textarea
														rows="3"
														placeholder="Briefly describe your financial objectives..."
														value={formData.value.message}
														onInput={(e) =>
															setFormData({
																...formData.value,
																message: e.target.value,
															})
														}
														class="w-full font-medium bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-xl px-4 py-3.5 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#032e92]/20 focus:border-[#032e92] transition-all placeholder:text-gray-600 resize-none shadow-xs"
													></textarea>
												</div>

												{/* Terms & Conditions Checkbox */}
												<div>
													<div class="flex items-start gap-2.5 pt-1">
														<input
															type="checkbox"
															id="contact-terms"
															checked={formData.value.consent}
															onChange={(e) => {
																setFormData({
																	...formData.value,
																	consent: e.target.checked,
																});
																if (
																	e.target.checked &&
																	errors.value.consent
																)
																	setErrors((prev) => ({
																		...prev,
																		consent: "",
																	}));
															}}
															class="mt-0.5  w-4 h-4 text-[#032e92] rounded border-gray-300 focus:ring-[#032e92] cursor-pointer"
														/>
														<label
															for="contact-terms"
															class="text-sm sm:text-sm text-gray-600 leading-relaxed cursor-pointer select-none"
														>
															I agree to be contacted by a KNAPS
															representative and accept the{" "}
															<a
																href="/terms-and-conditions"
																class="text-[#032e92] font-semibold hover:underline"
																target="_blank"
																rel="noopener noreferrer"
															>
																Terms & Conditions.
															</a>
														</label>
													</div>
													{errors.value.consent && (
														<p class="text-red-500 text-xs mt-1 font-medium pl-6">
															{errors.value.consent}
														</p>
													)}
												</div>

												{/* Submit Button */}
												<div>
													<button
														type="submit"
														disabled={status.value === "submitting"}
														class="btn-ripple w-full py-3.5 sm:py-4 px-8 rounded-xl text-sm sm:text-md font-semibold bg-[#032e92] hover:bg-[#022169] text-white shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer disabled:opacity-75 flex items-center justify-center gap-2.5"
													>
														{status.value === "submitting" ? (
															<>
																<FontAwesomeIcon
																	icon={faSpinner}
																	class="animate-spin text-sm"
																/>
																<span>
																	Scheduling Consultation...
																</span>
															</>
														) : (
															<span>Talk to Us</span>
														)}
													</button>
												</div>
											</form>
										</>
									)}
								</div>
							</motion.div>
						</div>
					</div>
				</section>
			);
		};
	},
});
export default LuxuryContactSection;
</script>
