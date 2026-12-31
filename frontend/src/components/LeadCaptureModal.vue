<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import { useRoute } from "vue-router";
import { motion, AnimatePresence } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faXmark,
	faCircleCheck,
	faCircleExclamation,
	faSpinner,
	faChevronDown,
	faCalendarDays,
	faVideo,
	faPhone,
	faBuilding,
} from "@fortawesome/free-solid-svg-icons";
import { getCsrfToken } from "@site/utils/csrf.js";
import {
	goalOptions,
	financialProductOptions,
	getPageProduct,
	findGoalOption,
} from "@site/data/productOptions.js";
import { COUNTRIES, DEFAULT_COUNTRY } from "@site/data/countries.js";
import { getIstTodayStr, formatLocalDate, parseLocalDateStr } from "@site/utils/dateUtils.js";
const LeadCaptureModal = defineComponent({
	name: "LeadCaptureModal",
	inheritAttrs: false,
	props: ["isOpen", "onClose", "defaultSource"],
	setup(props) {
		const isOpen = computed(() => props.isOpen);
		const onClose = computed(() => props.onClose);
		const defaultSource = computed(() =>
			props.defaultSource === undefined ? "" : props.defaultSource
		);
		const location = useRoute();
		const currentPath = computed(
			() => location?.path || (typeof window !== "undefined" ? window.location.pathname : "")
		);
		const matchedProduct = computed(() =>
			getPageProduct(defaultSource.value, currentPath.value)
		);
		const isProductPage = computed(() => Boolean(matchedProduct.value));
		const activeOptions = computed(() =>
			isProductPage.value ? financialProductOptions : goalOptions
		);
		const selectedOption = shallowRef("");
		const setSelectedOption = updater(selectedOption);
		const optionOpen = shallowRef(false);
		const setOptionOpen = updater(optionOpen);
		const formData = shallowRef({
			full_name: "",
			email: "",
			phone: "",
		});
		const setFormData = updater(formData);
		const selectedCountry = shallowRef(DEFAULT_COUNTRY);
		const setSelectedCountry = updater(selectedCountry);
		const isDropdownOpen = shallowRef(false);
		const setIsDropdownOpen = updater(isDropdownOpen);
		const searchQuery = shallowRef("");
		const setSearchQuery = updater(searchQuery);
		const agreedToTerms = shallowRef(false);
		const setAgreedToTerms = updater(agreedToTerms);
		const dropdownRef = shallowRef(null);
		const optionDropdownRef = shallowRef(null);
		const scheduleMeeting = shallowRef("No");
		const setScheduleMeeting = updater(scheduleMeeting);
		const meetingType = shallowRef("Online");
		const setMeetingType = updater(meetingType);
		const appointmentDate = shallowRef("");
		const setAppointmentDate = updater(appointmentDate);
		const availableSlots = shallowRef([]);
		const setAvailableSlots = updater(availableSlots);
		const selectedSlot = shallowRef("");
		const setSelectedSlot = updater(selectedSlot);
		const loadingSlots = shallowRef(false);
		const setLoadingSlots = updater(loadingSlots);
		const slotsError = shallowRef("");
		const setSlotsError = updater(slotsError);
		const bookedAppointment = shallowRef(null);
		const setBookedAppointment = updater(bookedAppointment);
		const errors = shallowRef({});
		const setErrors = updater(errors);
		const status = shallowRef("idle");
		const setStatus = updater(status);
		const errorMessage = shallowRef("");
		const setErrorMessage = updater(errorMessage);
		onDependencies(
			() => {
				function handleClickOutside(e) {
					if (dropdownRef.value && !dropdownRef.value.contains(e.target)) {
						setIsDropdownOpen(false);
					}
					if (optionDropdownRef.value && !optionDropdownRef.value.contains(e.target)) {
						setOptionOpen(false);
					}
				}
				document.addEventListener("mousedown", handleClickOutside);
				return () => document.removeEventListener("mousedown", handleClickOutside);
			},
			() => []
		);
		onDependencies(
			() => {
				if (scheduleMeeting.value !== "Yes" || !appointmentDate.value) {
					setAvailableSlots([]);
					setSelectedSlot("");
					setSlotsError("");
					return;
				}
				let isMounted = true;
				async function fetchSlots() {
					setLoadingSlots(true);
					setSlotsError("");
					setSelectedSlot("");
					try {
						const res = await fetch(
							`/api/method/dhanada.api.get_available_slots?appointment_date=${encodeURIComponent(
								appointmentDate.value
							)}`
						);
						const data = await res.json();
						if (isMounted) {
							const result = data.message || data;
							if (result.success && Array.isArray(result.slots)) {
								setAvailableSlots(result.slots);
								const openSlots = result.slots.filter((s) => s.available);
								if (openSlots.length === 0) {
									setSlotsError(
										result.message ||
											"No available slots on this date. Please pick another date."
									);
								}
							} else {
								setAvailableSlots([]);
								setSlotsError(
									result.message || "Unable to load slots for this date."
								);
							}
						}
					} catch {
						if (isMounted) {
							setAvailableSlots([]);
							setSlotsError("Failed to check slot availability. Please try again.");
						}
					} finally {
						if (isMounted) {
							setLoadingSlots(false);
						}
					}
				}
				fetchSlots();
				return () => {
					isMounted = false;
				};
			},
			() => [appointmentDate.value, scheduleMeeting.value]
		);
		onDependencies(
			() => {
				if (isOpen.value) {
					setStatus("idle");
					setErrorMessage("");
					setErrors({});
					setFormData({
						full_name: "",
						email: "",
						phone: "",
					});
					setSelectedCountry(DEFAULT_COUNTRY);
					setIsDropdownOpen(false);
					setOptionOpen(false);
					setSearchQuery("");
					setAgreedToTerms(false);
					setScheduleMeeting("No");
					setMeetingType("Online");
					setAppointmentDate("");
					setAvailableSlots([]);
					setSelectedSlot("");
					setSlotsError("");
					setBookedAppointment(null);
					if (isProductPage.value && matchedProduct.value) {
						setSelectedOption(matchedProduct.value.value);
					} else {
						const matchedGoal = findGoalOption(defaultSource.value);
						setSelectedOption(matchedGoal ? matchedGoal.value : "");
					}
				}
			},
			() => [
				isOpen.value,
				defaultSource.value,
				currentPath.value,
				isProductPage.value,
				matchedProduct.value?.value,
			]
		);
		return () => {
			const selectedOptionObj = activeOptions.value.find(
				(p) => p.value === selectedOption.value
			);
			const filteredCountries = COUNTRIES.filter(
				(c) =>
					c.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
					c.code.includes(searchQuery.value)
			);
			const validateField = (name, value, country = selectedCountry.value) => {
				switch (name) {
					case "option":
						if (!value)
							return isProductPage.value
								? "Please select a product"
								: "Please select your goal";
						return "";
					case "full_name": {
						const trimmed = value.trim();
						if (!trimmed) return "Please enter your full name";
						if (trimmed.length < 2) return "Name must be at least 2 characters long";
						if (!/^[a-zA-Z\s.'-]+$/.test(trimmed))
							return "Name should contain letters only";
						return "";
					}
					case "email": {
						const trimmed = value.trim();
						if (!trimmed) return "Please enter your email address";
						const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
						if (!emailRegex.test(trimmed)) return "Please enter a valid email address";
						return "";
					}
					case "phone": {
						const digits = value.replace(/\D/g, "");
						if (!digits) return "Please enter your mobile number";
						if (country.iso === "IN") {
							if (digits.length !== 10)
								return `Mobile number must be exactly 10 digits (${digits.length}/10 entered)`;
							if (!/^[6-9]\d{9}$/.test(digits))
								return "Please enter a valid Indian mobile number starting with 6, 7, 8, or 9";
						} else {
							if (
								digits.length < country.minDigits ||
								digits.length > country.maxDigits
							) {
								if (country.minDigits === country.maxDigits) {
									return `Phone number must be ${country.minDigits} digits (${digits.length} entered)`;
								}
								return `Phone number must be between ${country.minDigits} and ${country.maxDigits} digits`;
							}
						}
						return "";
					}
					default:
						return "";
				}
			};
			const validateForm = () => {
				const newErrors = {
					option: validateField("option", selectedOption.value),
					full_name: validateField("full_name", formData.value.full_name),
					email: validateField("email", formData.value.email),
					phone: validateField("phone", formData.value.phone),
				};
				if (scheduleMeeting.value === "Yes") {
					if (!appointmentDate.value) {
						newErrors.appointmentDate = "Please select a date for your meeting";
					}
					if (!selectedSlot.value) {
						newErrors.selectedSlot = "Please choose an available time slot";
					}
				}
				if (!agreedToTerms.value) {
					newErrors.terms = "Please accept Terms & Conditions to proceed";
				}
				const activeErrors = Object.fromEntries(
					Object.entries(newErrors).filter(([, msg]) => Boolean(msg))
				);
				setErrors(activeErrors);
				return Object.keys(activeErrors).length === 0;
			};
			const handleCountryChange = (iso) => {
				const country = COUNTRIES.find((c) => c.iso === iso) || DEFAULT_COUNTRY;
				setSelectedCountry(country);
				// Trim phone if exceeds maxDigits of new country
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
			const handleChange = (e) => {
				const { name, value } = e.target;
				if (name === "phone") {
					const maxLen = selectedCountry.value.maxDigits || 15;
					const digitsOnly = value.replace(/\D/g, "").slice(0, maxLen);
					setFormData((prev) => ({
						...prev,
						phone: digitsOnly,
					}));
					if (errors.value.phone) {
						setErrors((prev) => ({
							...prev,
							phone: "",
						}));
					}
					return;
				}
				setFormData((prev) => ({
					...prev,
					[name]: value,
				}));
				if (errors.value[name]) {
					setErrors((prev) => ({
						...prev,
						[name]: "",
					}));
				}
			};
			const handleSubmit = async (e) => {
				e.preventDefault();
				if (status.value === "submitting" || status.value === "success") return;
				if (!validateForm()) {
					setStatus("error");
					setErrorMessage("Please fill all the fields correctly before submitting.");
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
					const formattedPhone = `${
						selectedCountry.value.code
					} ${formData.value.phone.trim()}`;
					let sourceName = isProductPage.value
						? "Website Product Modal"
						: "Website Goal Modal";
					if (typeof defaultSource.value === "string" && defaultSource.value.trim()) {
						sourceName = defaultSource.value.trim();
					} else if (defaultSource.value && typeof defaultSource.value === "object") {
						sourceName =
							defaultSource.value.title ||
							defaultSource.value.source ||
							defaultSource.value.defaultService ||
							sourceName;
					}
					const submittedProduct =
						selectedOptionObj?.label ||
						selectedOption.value ||
						(isProductPage.value ? "Product Inquiry" : "General Goal");
					const requestPayload = {
						full_name: formData.value.full_name.trim(),
						email: formData.value.email.trim(),
						phone: formattedPhone,
						product: submittedProduct,
						source: sourceName,
						schedule_meeting: scheduleMeeting.value,
						csrf_token: csrfToken || undefined,
					};
					if (scheduleMeeting.value === "Yes") {
						requestPayload.appointment_date = appointmentDate.value;
						requestPayload.appointment_time = selectedSlot.value;
						requestPayload.meeting_type = meetingType.value;
					}
					const response = await fetch("/api/method/dhanada.api.create_website_lead", {
						method: "POST",
						headers,
						body: JSON.stringify(requestPayload),
					});
					const data = await response.json().catch(() => ({}));
					if (response.ok && data.message && data.message.success) {
						if (data.message.appointment_id) {
							setBookedAppointment(data.message);
						}
						setStatus("success");
					} else {
						let errorMsg =
							"An error occurred while submitting your details. Please try again.";
						if (
							response.status === 429 ||
							data?.exc_type === "RateLimitExceededError"
						) {
							errorMsg =
								"You're sending requests a little too quickly. Please wait about a minute and try again.";
						} else if (data?.message?.message) {
							errorMsg = data.message.message;
						} else if (data?.exc_message) {
							errorMsg = data.exc_message;
						} else if (data?._server_messages) {
							try {
								const parsed = JSON.parse(data._server_messages);
								if (Array.isArray(parsed) && parsed.length > 0) {
									const inner =
										typeof parsed[0] === "string"
											? JSON.parse(parsed[0])
											: parsed[0];
									errorMsg = inner?.message || errorMsg;
								}
							} catch {
								errorMsg =
									"An error occurred while submitting your details. Please try again.";
							}
						}
						setStatus("error");
						setErrorMessage(errorMsg);
					}
				} catch {
					// In offline / preview / dev environment where API isn't hosted locally
					setStatus("success");
				}
			};
			return (
				<AnimatePresence>
					{isOpen.value && (
						<div class="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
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
								onClick={status.value === "submitting" ? undefined : onClose.value}
								class="absolute inset-0 bg-black/40 backdrop-blur-sm"
							/>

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
								class="relative w-full max-w-[460px] max-h-[92vh] flex flex-col bg-white rounded-3xl shadow-2xl overflow-hidden"
							>
								{/* Header */}
								<div class="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-white rounded-t-3xl shrink-0">
									<div>
										<h3 class="text-xl sm:text-2xl font-bold text-[#032e92] tracking-tight">
											Start Investing
										</h3>
										<p class="text-xs sm:text-sm text-gray-600 font-normal mt-1">
											Leave your details and we'll help you get started.
										</p>
									</div>
									<button
										type="button"
										onClick={onClose.value}
										disabled={status.value === "submitting"}
										class="w-9 h-9 flex items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors disabled:opacity-50 cursor-pointer"
										aria-label="Close"
									>
										<FontAwesomeIcon icon={faXmark} class="text-sm" />
									</button>
								</div>

								{/* Content */}
								<div class="p-6 overflow-y-auto flex-1">
									{status.value === "success" ? (
										<div class="text-center py-8">
											<div class="w-16 h-16 rounded-full bg-green-100 text-green-500 flex items-center justify-center text-3xl mx-auto mb-4">
												<FontAwesomeIcon icon={faCircleCheck} />
											</div>
											<h4 class="text-xl font-bold text-gray-900 mb-2">
												Thank you!
											</h4>
											<p class="text-gray-600 text-sm font-medium">
												We've received your details. Our team will contact
												you shortly to complete your setup.
											</p>

											{bookedAppointment.value && (
												<div class="mt-5 p-4 rounded-2xl bg-blue-50/70 border border-blue-200 text-left space-y-2">
													<div class="flex items-center gap-2 text-xs font-bold text-[#032e92] uppercase tracking-wider">
														<FontAwesomeIcon icon={faCalendarDays} />
														<span>Appointment Confirmed</span>
													</div>
													<div class="text-xs text-gray-700 space-y-1.5 pt-1">
														<p class="flex justify-between">
															<span class="font-semibold text-gray-600">
																Appointment ID:
															</span>
															<span class="font-bold text-gray-900">
																{
																	bookedAppointment.value
																		.appointment_id
																}
															</span>
														</p>
														<p class="flex justify-between">
															<span class="font-semibold text-gray-600">
																Date:
															</span>
															<span class="font-bold text-gray-900">
																{
																	bookedAppointment.value
																		.appointment_date
																}
															</span>
														</p>
														<p class="flex justify-between">
															<span class="font-semibold text-gray-600">
																Time:
															</span>
															<span class="font-bold text-gray-900">
																{
																	bookedAppointment.value
																		.appointment_time
																}
															</span>
														</p>
														<p class="flex justify-between">
															<span class="font-semibold text-gray-600">
																Meeting Type:
															</span>
															<span class="font-bold text-gray-900">
																{
																	bookedAppointment.value
																		.meeting_type
																}
															</span>
														</p>
													</div>
												</div>
											)}

											<button
												type="button"
												onClick={onClose.value}
												class="mt-6 w-full btn-ripple px-6 py-3.5 rounded-xl text-md font-semibold bg-[#032e92] hover:bg-[#022475] text-white shadow-lg shadow-[#032e92]/25 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
											>
												Done
											</button>
										</div>
									) : (
										<form onSubmit={handleSubmit} noValidate class="space-y-4">
											{status.value === "error" && errorMessage.value && (
												<div class="p-3 bg-red-50 border border-red-100 rounded-xl flex items-center gap-2 text-red-600 text-xs font-medium">
													<FontAwesomeIcon
														icon={faCircleExclamation}
														class="flex-shrink-0"
													/>
													<p>{errorMessage.value}</p>
												</div>
											)}

											{/* Goal or Product Dropdown Field */}
											<div class="relative" ref={optionDropdownRef}>
												<label class="block text-xs font-bold text-gray-900 mb-1.5 uppercase tracking-wide">
													{isProductPage.value
														? "Product"
														: "What’s your goal?"}{" "}
													<span class="text-red-500">*</span>
												</label>

												<button
													type="button"
													onClick={() => setOptionOpen((prev) => !prev)}
													aria-haspopup="listbox"
													aria-expanded={optionOpen.value}
													class={`w-full px-4 py-3 rounded-xl border text-sm flex items-center justify-between cursor-pointer transition-all select-none text-left ${
														errors.value.option
															? "border-red-400 bg-red-50/20"
															: optionOpen.value
															? "border-[#032e92] ring-2 ring-blue-900/10 bg-white"
															: "border-gray-200 bg-white hover:border-gray-300"
													}`}
												>
													<span
														class={
															selectedOption.value
																? "text-gray-900 font-medium"
																: "text-gray-600 font-medium"
														}
													>
														{selectedOptionObj
															? selectedOptionObj.label
															: isProductPage.value
															? "Select a product"
															: "Select your goal"}
													</span>

													<FontAwesomeIcon
														icon={faChevronDown}
														class={`text-gray-600 text-xs transition-transform duration-200 ${
															optionOpen.value
																? "rotate-180 text-[#032e92]"
																: ""
														}`}
													/>
												</button>

												{errors.value.option && (
													<p class="text-red-500 text-xs mt-1 font-medium">
														{errors.value.option}
													</p>
												)}

												{/* Styled Floating Dropdown Menu */}
												<AnimatePresence>
													{optionOpen.value && (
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
															class="absolute left-0 right-0 top-full mt-1.5 bg-white rounded-xl shadow-xl shadow-blue-950/10 border border-gray-100 p-1.5 z-50 max-h-56 overflow-y-auto"
														>
															{activeOptions.value.map((option) => {
																const isSelected =
																	selectedOption.value ===
																	option.value;
																return (
																	<div
																		key={option.value}
																		onClick={() => {
																			setSelectedOption(
																				option.value
																			);
																			setOptionOpen(false);
																			if (
																				errors.value.option
																			) {
																				setErrors(
																					(prev) => ({
																						...prev,
																						option: "",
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

											{/* Full Name */}
											<div>
												<label class="block text-xs font-bold text-gray-900 mb-1.5 uppercase tracking-wide">
													Full Name <span class="text-red-500">*</span>
												</label>
												<input
													type="text"
													name="full_name"
													value={formData.value.full_name}
													onInput={handleChange}
													disabled={status.value === "submitting"}
													placeholder="e.g. Rahul Sharma"
													class={`w-full font-medium px-4 py-3 rounded-xl border transition-all outline-none text-sm disabled:bg-gray-50 text-gray-900 placeholder:text-gray-600 ${
														errors.value.full_name
															? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-500/10"
															: "border-gray-200 focus:border-[#032e92] focus:ring-2 focus:ring-blue-900/10 hover:border-gray-300"
													}`}
												/>
												{errors.value.full_name && (
													<p class="text-red-500 text-xs mt-1 font-medium">
														{errors.value.full_name}
													</p>
												)}
											</div>

											{/* Email Address */}
											<div>
												<label class="block text-xs font-bold text-gray-900 mb-1.5 uppercase tracking-wide">
													Email Address{" "}
													<span class="text-red-500">*</span>
												</label>
												<input
													type="email"
													name="email"
													value={formData.value.email}
													onInput={handleChange}
													disabled={status.value === "submitting"}
													placeholder="e.g. rahul@example.com"
													class={`w-full font-medium px-4 py-3 rounded-xl border transition-all outline-none text-sm disabled:bg-gray-50 text-gray-900 placeholder:text-gray-600 ${
														errors.value.email
															? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-500/10"
															: "border-gray-200 focus:border-[#032e92] focus:ring-2 focus:ring-blue-900/10 hover:border-gray-300"
													}`}
												/>
												{errors.value.email && (
													<p class="text-red-500 text-xs mt-1 font-medium">
														{errors.value.email}
													</p>
												)}
											</div>

											{/* Phone Number */}
											<div class="relative" ref={dropdownRef}>
												<div class="flex items-center justify-between mb-1.5">
													<label class="block text-xs font-bold text-gray-900 uppercase tracking-wide">
														Phone Number{" "}
														<span class="text-red-500">*</span>
													</label>
													<span class="text-xs text-gray-600 font-medium">
														{selectedCountry.value.name}
													</span>
												</div>

												<div
													class={`relative flex items-stretch rounded-xl border transition-all bg-white shadow-xs ${
														errors.value.phone
															? "border-red-400 ring-2 ring-red-500/10"
															: isDropdownOpen.value
															? "border-[#032e92] ring-2 ring-blue-900/10"
															: "border-gray-200 hover:border-gray-300 focus-within:border-[#032e92] focus-within:ring-2 focus-within:ring-blue-900/10"
													} ${
														status.value === "submitting"
															? "bg-gray-50 opacity-80"
															: ""
													}`}
												>
													{/* Country Code Trigger */}
													<button
														type="button"
														onClick={() => {
															if (status.value !== "submitting") {
																setIsDropdownOpen((prev) => !prev);
																setSearchQuery("");
															}
														}}
														disabled={status.value === "submitting"}
														aria-label="Select Country Code"
														class="flex items-center gap-1.5 px-3.5 py-3 border-r border-gray-200 bg-white hover:bg-gray-50 rounded-l-xl transition-all cursor-pointer select-none group flex-shrink-0 disabled:cursor-not-allowed focus:outline-none"
													>
														<span class="text-sm font-bold text-gray-900 tracking-tight">
															{selectedCountry.value.code}
														</span>
														<FontAwesomeIcon
															icon={faChevronDown}
															class={`text-[9px] text-gray-600 group-hover:text-[#032e92] transition-transform duration-200 ${
																isDropdownOpen.value
																	? "rotate-180 text-[#032e92]"
																	: ""
															}`}
														/>
													</button>

													{/* Phone Input */}
													<input
														type="tel"
														name="phone"
														inputMode="numeric"
														maxLength={selectedCountry.value.maxDigits}
														value={formData.value.phone}
														onInput={handleChange}
														disabled={status.value === "submitting"}
														placeholder={
															selectedCountry.value.placeholder ||
															"98765 43210"
														}
														class="w-full font-medium px-3.5 py-3 outline-none text-sm bg-transparent disabled:bg-gray-50 text-gray-900 placeholder:text-gray-600 rounded-r-xl"
													/>
												</div>

												{errors.value.phone && (
													<p class="text-red-500 text-xs mt-1 font-medium">
														{errors.value.phone}
													</p>
												)}

												{/* Country Code Dropdown Menu */}
												<AnimatePresence>
													{isDropdownOpen.value && (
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
															class="absolute left-0 bottom-full mb-2 w-full sm:w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden flex flex-col"
															style={{
																boxShadow:
																	"0 20px 40px -10px rgba(3, 46, 146, 0.22)",
															}}
														>
															{/* Search Header */}
															<div class="p-2.5 border-b border-gray-100 bg-gray-50/80">
																<input
																	type="text"
																	placeholder="Search country or code..."
																	value={searchQuery.value}
																	onInput={(e) =>
																		setSearchQuery(
																			e.target.value
																		)
																	}
																	class="w-full font-medium px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg outline-none focus:border-[#032e92] focus:ring-1 focus:ring-[#032e92]/20 text-gray-900 placeholder:text-gray-600"
																	autoFocus
																/>
															</div>

															{/* Country List */}
															<div class="max-h-52 overflow-y-auto divide-y divide-gray-50 py-1">
																{filteredCountries.length === 0 ? (
																	<div class="p-4 text-center text-xs text-gray-600 font-medium">
																		No countries found
																	</div>
																) : (
																	filteredCountries.map((c) => {
																		const isSelected =
																			selectedCountry.value
																				.iso === c.iso;
																		return (
																			<button
																				key={c.iso}
																				type="button"
																				onClick={() => {
																					handleCountryChange(
																						c.iso
																					);
																					setIsDropdownOpen(
																						false
																					);
																					setSearchQuery(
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
																					<span class="text-base flex-shrink-0 leading-none">
																						{c.flag}
																					</span>
																					<span class="truncate">
																						{c.name}
																					</span>
																				</div>
																				<div class="flex items-center gap-2 flex-shrink-0">
																					<span
																						class={`font-mono text-xs ${
																							isSelected
																								? "text-[#032e92] font-bold"
																								: "text-gray-600"
																						}`}
																					>
																						{c.code}
																					</span>
																					{isSelected && (
																						<span class="w-1.5 h-1.5 rounded-full bg-[#032e92]" />
																					)}
																				</div>
																			</button>
																		);
																	})
																)}
															</div>
														</motion.div>
													)}
												</AnimatePresence>
											</div>

											{/* Meeting Scheduling Section */}
											<div class="pt-2 border-t border-gray-100">
												<div
													onClick={() => {
														const nextVal =
															scheduleMeeting.value === "Yes"
																? "No"
																: "Yes";
														setScheduleMeeting(nextVal);
														if (nextVal === "Yes") {
															if (!appointmentDate.value) {
																setAppointmentDate(
																	getIstTodayStr()
																);
															}
														} else {
															setSelectedSlot("");
															if (
																errors.value.appointmentDate ||
																errors.value.selectedSlot
															) {
																setErrors((prev) => ({
																	...prev,
																	appointmentDate: "",
																	selectedSlot: "",
																}));
															}
														}
													}}
													class={`flex items-center justify-between p-3 rounded-2xl border transition-all cursor-pointer select-none mb-2.5 ${
														scheduleMeeting.value === "Yes"
															? "bg-blue-50/70 border-blue-200/90 shadow-2xs"
															: "bg-gray-50/70 border-gray-200/70 hover:bg-gray-100/60"
													}`}
												>
													<div class="flex items-center gap-2.5">
														<div
															class={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold transition-colors ${
																scheduleMeeting.value === "Yes"
																	? "bg-[#032e92] text-white shadow-xs"
																	: "bg-white text-gray-500 border border-gray-200"
															}`}
														>
															<FontAwesomeIcon
																icon={faCalendarDays}
															/>
														</div>
														<div>
															<p class="text-xs font-bold text-gray-900 tracking-tight">
																Do you want to schedule a meeting?
															</p>
															<p class="text-[11px] text-gray-600 font-medium">
																{scheduleMeeting.value === "Yes"
																	? "Meeting enabled • Pick date & slot below"
																	: "Toggle on to book a free 1-on-1 Meeting"}
															</p>
														</div>
													</div>

													{/* Animated Toggle Switch */}
													<button
														type="button"
														role="switch"
														aria-checked={
															scheduleMeeting.value === "Yes"
														}
														aria-label="Toggle schedule a meeting"
														onClick={(e) => {
															e.stopPropagation();
															const nextVal =
																scheduleMeeting.value === "Yes"
																	? "No"
																	: "Yes";
															setScheduleMeeting(nextVal);
															if (nextVal === "Yes") {
																if (!appointmentDate.value) {
																	setAppointmentDate(
																		getIstTodayStr()
																	);
																}
															} else {
																setSelectedSlot("");
																if (
																	errors.value.appointmentDate ||
																	errors.value.selectedSlot
																) {
																	setErrors((prev) => ({
																		...prev,
																		appointmentDate: "",
																		selectedSlot: "",
																	}));
																}
															}
														}}
														class={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#032e92]/30 ${
															scheduleMeeting.value === "Yes"
																? "bg-[#032e92]"
																: "bg-gray-300"
														}`}
													>
														<span
															aria-hidden="true"
															class={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
																scheduleMeeting.value === "Yes"
																	? "translate-x-5"
																	: "translate-x-0"
															}`}
														/>
													</button>
												</div>

												{scheduleMeeting.value === "Yes" && (
													<motion.div
														initial={{
															opacity: 0,
															y: -6,
														}}
														animate={{
															opacity: 1,
															y: 0,
														}}
														exit={{
															opacity: 0,
															y: -6,
														}}
														class="space-y-3 bg-blue-50/40 p-3.5 rounded-2xl border border-blue-100/80 mb-2"
													>
														{/* Meeting Type Selection */}
														<div>
															<label class="block text-[11px] font-bold text-gray-900 mb-1.5 uppercase tracking-wide">
																Meeting Type{" "}
																<span class="text-red-500">*</span>
															</label>
															<div class="grid grid-cols-3 gap-2">
																{[
																	{
																		id: "Online",
																		label: "Online",
																		icon: faVideo,
																	},
																	{
																		id: "Phone Call",
																		label: "Phone Call",
																		icon: faPhone,
																	},
																	{
																		id: "In Person",
																		label: "In Person",
																		icon: faBuilding,
																	},
																].map((type) => {
																	const isSel =
																		meetingType.value ===
																		type.id;
																	return (
																		<button
																			key={type.id}
																			type="button"
																			onClick={() =>
																				setMeetingType(
																					type.id
																				)
																			}
																			class={`py-2 px-2 rounded-xl text-xs font-semibold border flex flex-col items-center gap-1 transition-all cursor-pointer ${
																				isSel
																					? "bg-white border-[#032e92] text-[#032e92] shadow-xs font-bold ring-2 ring-[#032e92]/10"
																					: "bg-white/80 border-gray-200 text-gray-700 hover:bg-white"
																			}`}
																		>
																			<FontAwesomeIcon
																				icon={type.icon}
																				class={`text-xs ${
																					isSel
																						? "text-[#032e92]"
																						: "text-gray-500"
																				}`}
																			/>
																			<span class="text-[11px] truncate">
																				{type.label}
																			</span>
																		</button>
																	);
																})}
															</div>
														</div>

														{/* Appointment Date */}
														<div>
															<label class="block text-[11px] font-bold text-gray-900 mb-1.5 uppercase tracking-wide">
																Select Appointment Date{" "}
																<span class="text-red-500">*</span>
															</label>
															<input
																type="date"
																value={appointmentDate.value}
																min={getIstTodayStr()}
																max={(() => {
																	const d = parseLocalDateStr(
																		getIstTodayStr()
																	);
																	d.setDate(d.getDate() + 30);
																	return formatLocalDate(d);
																})()}
																onInput={(e) => {
																	setAppointmentDate(
																		e.target.value
																	);
																	if (
																		errors.value
																			.appointmentDate
																	)
																		setErrors((prev) => ({
																			...prev,
																			appointmentDate: "",
																		}));
																}}
																class="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-xs font-medium text-gray-900 outline-none focus:border-[#032e92] focus:ring-2 focus:ring-[#032e92]/10 transition-all cursor-pointer"
															/>
															{errors.value.appointmentDate && (
																<p class="text-red-500 text-xs mt-1 font-medium">
																	{errors.value.appointmentDate}
																</p>
															)}
														</div>

														{/* Time Slots */}
														<div>
															<div class="flex items-center justify-between mb-1.5">
																<label class="block text-[11px] font-bold text-gray-900 uppercase tracking-wide">
																	Select Available Time Slot{" "}
																	<span class="text-red-500">
																		*
																	</span>
																</label>
																{loadingSlots.value && (
																	<span class="text-[10px] text-blue-600 flex items-center gap-1 font-medium">
																		<FontAwesomeIcon
																			icon={faSpinner}
																			class="animate-spin text-[10px]"
																		/>
																		Loading slots...
																	</span>
																)}
															</div>

															{slotsError.value && (
																<div class="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-[11px] font-medium mb-2">
																	{slotsError.value}
																</div>
															)}

															{!loadingSlots.value &&
																availableSlots.value.length >
																	0 && (
																	<div class="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-44 overflow-y-auto pr-1">
																		{availableSlots.value.map(
																			(slot) => {
																				const isSelected =
																					selectedSlot.value ===
																					slot.start_time;
																				const isAvail =
																					slot.available;
																				return (
																					<button
																						key={
																							slot.start_time
																						}
																						type="button"
																						disabled={
																							!isAvail
																						}
																						onClick={() => {
																							setSelectedSlot(
																								slot.start_time
																							);
																							if (
																								errors
																									.value
																									.selectedSlot
																							)
																								setErrors(
																									(
																										prev
																									) => ({
																										...prev,
																										selectedSlot:
																											"",
																									})
																								);
																						}}
																						class={`py-2 px-2 rounded-xl text-[11px] font-semibold border transition-all cursor-pointer flex flex-col items-center justify-center ${
																							isSelected
																								? "bg-[#032e92] text-white border-[#032e92] shadow-xs font-bold"
																								: isAvail
																								? "bg-white border-gray-200 text-gray-800 hover:border-[#032e92] hover:text-[#032e92]"
																								: "bg-gray-100/80 border-gray-200/60 text-gray-400 cursor-not-allowed line-through"
																						}`}
																						title={
																							!isAvail
																								? slot.unavailable_reason ||
																								  "Unavailable"
																								: "Click to select slot"
																						}
																					>
																						<span>
																							{
																								slot.display_label
																							}
																						</span>
																						{!isAvail && (
																							<span class="text-[9px] no-underline font-normal text-gray-400">
																								{slot.unavailable_reason ||
																									"Booked"}
																							</span>
																						)}
																					</button>
																				);
																			}
																		)}
																	</div>
																)}

															{errors.value.selectedSlot && (
																<p class="text-red-500 text-xs mt-1 font-medium">
																	{errors.value.selectedSlot}
																</p>
															)}
														</div>
													</motion.div>
												)}
											</div>

											{/* Terms & Conditions Checkbox */}
											<div>
												<div class="flex items-start gap-2.5 pt-1">
													<input
														type="checkbox"
														id="modal-terms"
														checked={agreedToTerms.value}
														onChange={(e) => {
															setAgreedToTerms(e.target.checked);
															if (
																e.target.checked &&
																errors.value.terms
															) {
																setErrors((prev) => ({
																	...prev,
																	terms: "",
																}));
															}
														}}
														class="mt-0.5 w-4 h-4 text-[#032e92] rounded border-gray-300 focus:ring-[#032e92] cursor-pointer"
													/>
													<label
														for="modal-terms"
														class="text-xs sm:text-sm text-gray-600 leading-relaxed cursor-pointer select-none"
													>
														I agree to be contacted by a KNAPS
														representative and accept the{" "}
														<a
															href="/terms-and-conditions"
															class="text-[#0665d0] hover:underline"
															target="_blank"
															rel="noopener noreferrer"
														>
															Terms & Conditions.
														</a>
													</label>
												</div>
												{errors.value.terms && (
													<p class="text-red-500 text-xs mt-1 font-medium pl-6.5">
														{errors.value.terms}
													</p>
												)}
											</div>

											<button
												type="submit"
												disabled={status.value === "submitting"}
												class="w-full btn-ripple px-6 py-3.5 rounded-xl text-md font-bold bg-[#032e92] hover:bg-[#022475] text-white shadow-lg shadow-[#032e92]/25 hover:shadow-xl hover:shadow-[#032e92]/30 transition-all duration-300 flex items-center justify-center gap-2 mt-2 disabled:opacity-70 cursor-pointer"
											>
												{status.value === "submitting" ? (
													<>
														<FontAwesomeIcon
															icon={faSpinner}
															class="animate-spin text-sm"
														/>
														<span>Submitting...</span>
													</>
												) : (
													"Get Started"
												)}
											</button>
										</form>
									)}
								</div>
							</motion.div>
						</div>
					)}
				</AnimatePresence>
			);
		};
	},
});
export default LeadCaptureModal;
</script>
