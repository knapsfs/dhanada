<script lang="jsx">
import { shallowRef, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import { motion, AnimatePresence } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import {
	faMapMarkerAlt,
	faPhoneAlt,
	faEnvelope,
	faClock,
	faCircleCheck,
	faChevronDown,
	faSpinner,
} from "@fortawesome/free-solid-svg-icons";
import { getCsrfToken } from "@site/utils/csrf.js";
import { productOptions } from "@site/data/productOptions.js";
const Contact = defineComponent({
	name: "Contact",
	inheritAttrs: false,
	setup() {
		const selectedProduct = shallowRef("");
		const setSelectedProduct = updater(selectedProduct);
		const productOpen = shallowRef(false);
		const setProductOpen = updater(productOpen);
		const formData = shallowRef({
			name: "",
			email: "",
			phone: "",
			message: "",
		});
		const setFormData = updater(formData);
		const errors = shallowRef({});
		const setErrors = updater(errors);
		const status = shallowRef("idle");
		const setStatus = updater(status);
		const errorMessage = shallowRef("");
		const setErrorMessage = updater(errorMessage);
		const dropdownRef = shallowRef(null);
		onDependencies(
			() => {
				function handleClickOutside(event) {
					if (dropdownRef.value && !dropdownRef.value.contains(event.target)) {
						setProductOpen(false);
					}
				}
				document.addEventListener("mousedown", handleClickOutside);
				return () => document.removeEventListener("mousedown", handleClickOutside);
			},
			() => []
		);
		return () => {
			const selectedProductObj = productOptions.find(
				(p) => p.value === selectedProduct.value
			);
			const validate = () => {
				const newErrors = {};
				if (!selectedProduct.value) {
					newErrors.product = "Please select a product";
				}
				if (!formData.value.name.trim()) {
					newErrors.name = "Please enter your full name";
				}
				if (
					!formData.value.email.trim() ||
					!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.value.email.trim())
				) {
					newErrors.email = "Please enter a valid email address";
				}
				const cleanPhone = formData.value.phone.replace(/\D/g, "");
				if (!cleanPhone || cleanPhone.length !== 10) {
					newErrors.phone = "Please enter a valid 10-digit mobile number";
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
							full_name: formData.value.name.trim(),
							email: formData.value.email.trim(),
							phone: formData.value.phone.trim(),
							product:
								selectedProductObj?.label ||
								selectedProduct.value ||
								"Contact Page",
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
				<section id="contact" class="py-12 sm:py-16 bg-gray-50 relative">
					<div class="max-w-7xl mx-auto px-6 lg:px-8">
						<div class="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
							<motion.div
								initial={{
									opacity: 0,
									y: 20,
								}}
								whileInView={{
									opacity: 1,
									y: 0,
								}}
								viewport={{
									once: true,
								}}
								class="inline-block px-4 py-2 rounded-full bg-[#eef5ff] text-[#032e92] font-semibold text-sm mb-4 uppercase"
							>
								Get In Touch
							</motion.div>
							<motion.h2
								initial={{
									opacity: 0,
									y: 20,
								}}
								whileInView={{
									opacity: 1,
									y: 0,
								}}
								viewport={{
									once: true,
								}}
								transition={{
									delay: 0.1,
								}}
								class="text-3xl md:text-4xl lg:text-5xl font-bold text-[#1a1a1a]"
							>
								Connect With Our <span class="text-[#032e92]">Experts</span>
							</motion.h2>
						</div>

						<div class="grid lg:grid-cols-5 gap-12 items-start">
							{/* Left - Contact Form (Takes 3 columns) */}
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
									duration: 0.6,
								}}
								class="lg:col-span-3 bg-white p-8 md:p-10 rounded-3xl shadow-xl shadow-blue-900/5 border border-gray-100 relative overflow-hidden"
							>
								<div class="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-[#eef5ff] to-transparent rounded-bl-full -z-10"></div>

								<h3 class="text-2xl font-bold text-gray-900 mb-6">
									Schedule Consultation
								</h3>

								{status.value === "success" ? (
									<div class="text-center py-8">
										<div class="w-16 h-16 rounded-full bg-green-100 text-green-500 flex items-center justify-center text-3xl mx-auto mb-4">
											<FontAwesomeIcon icon={faCircleCheck} />
										</div>
										<h4 class="text-xl font-bold text-gray-900 mb-2">
											Thank you!
										</h4>
										<p class="text-gray-600 text-sm">
											We've received your request. Our team will get back to
											you shortly.
										</p>
									</div>
								) : (
									<form onSubmit={handleSubmit} class="space-y-6">
										{status.value === "error" && errorMessage.value && (
											<div class="p-3 bg-red-50 border border-red-100 rounded-xl text-red-600 text-xs font-medium">
												{errorMessage.value}
											</div>
										)}

										{/* Standardized Product Field */}
										<div class="relative" ref={dropdownRef}>
											<label class="block text-sm font-semibold text-gray-900 mb-2">
												Product <span class="text-red-500">*</span>
											</label>
											<div
												onClick={() => setProductOpen(!productOpen.value)}
												role="button"
												tabIndex={0}
												aria-haspopup="listbox"
												aria-expanded={productOpen.value}
												class={`w-full px-5 py-4 rounded-xl bg-gray-50 border flex items-center justify-between cursor-pointer transition-all ${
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
															? "text-gray-900 font-medium"
															: "text-gray-600 font-normal"
													}
												>
													{selectedProductObj
														? selectedProductObj.label
														: "Select a product"}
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
																		setProductOpen(false);
																		if (errors.value.product) {
																			setErrors((prev) => ({
																				...prev,
																				product: "",
																			}));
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

										<div class="grid md:grid-cols-2 gap-6">
											<div>
												<label class="block text-sm font-semibold text-gray-900 mb-2">
													Full Name <span class="text-red-500">*</span>
												</label>
												<input
													type="text"
													placeholder="John Doe"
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
													class={`w-full px-5 py-4 rounded-xl bg-gray-50 border focus:border-[#032e92] focus:bg-white focus:ring-2 focus:ring-[#032e92]/20 transition-all outline-none ${
														errors.value.name
															? "border-red-400"
															: "border-gray-200"
													}`}
												/>
												{errors.value.name && (
													<p class="text-red-500 text-xs mt-1">
														{errors.value.name}
													</p>
												)}
											</div>
											<div>
												<label class="block text-sm font-semibold text-gray-900 mb-2">
													Email Address{" "}
													<span class="text-red-500">*</span>
												</label>
												<input
													type="email"
													placeholder="john@example.com"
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
													class={`w-full px-5 py-4 rounded-xl bg-gray-50 border focus:border-[#032e92] focus:bg-white focus:ring-2 focus:ring-[#032e92]/20 transition-all outline-none ${
														errors.value.email
															? "border-red-400"
															: "border-gray-200"
													}`}
												/>
												{errors.value.email && (
													<p class="text-red-500 text-xs mt-1">
														{errors.value.email}
													</p>
												)}
											</div>
										</div>

										<div>
											<label class="block text-sm font-semibold text-gray-900 mb-2">
												Phone Number <span class="text-red-500">*</span>
											</label>
											<div class="flex items-center">
												<span class="text-sm font-semibold text-gray-600 mr-2 select-none">
													+91
												</span>
												<input
													type="tel"
													maxLength={10}
													placeholder="98765 43210"
													value={formData.value.phone}
													onInput={(e) => {
														const val = e.target.value
															.replace(/\D/g, "")
															.slice(0, 10);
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
													class={`w-full px-5 py-4 rounded-xl bg-gray-50 border focus:border-[#032e92] focus:bg-white focus:ring-2 focus:ring-[#032e92]/20 transition-all outline-none ${
														errors.value.phone
															? "border-red-400"
															: "border-gray-200"
													}`}
												/>
											</div>
											{errors.value.phone && (
												<p class="text-red-500 text-xs mt-1">
													{errors.value.phone}
												</p>
											)}
										</div>

										<div>
											<label class="block text-sm font-semibold text-gray-900 mb-2">
												Message
											</label>
											<textarea
												rows="4"
												placeholder="How can we help you?"
												value={formData.value.message}
												onInput={(e) =>
													setFormData({
														...formData.value,
														message: e.target.value,
													})
												}
												class="w-full px-5 py-4 rounded-xl bg-gray-50 border border-gray-200 focus:border-[#032e92] focus:bg-white focus:ring-2 focus:ring-[#032e92]/20 transition-all outline-none resize-none"
											></textarea>
										</div>

										<button
											type="submit"
											disabled={status.value === "submitting"}
											class="w-full btn-ripple px-6 py-3.5 rounded-xl text-md font-semibold bg-gradient-to-r from-[#032e92] to-[#021d63] text-white hover:shadow-lg hover:shadow-[#032e92]/30 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
										>
											{status.value === "submitting" ? (
												<>
													<FontAwesomeIcon
														icon={faSpinner}
														class="animate-spin"
													/>
													<span>Requesting Consultation...</span>
												</>
											) : (
												"Request Consultation"
											)}
										</button>
									</form>
								)}
							</motion.div>

							{/* Right - Office Info (Takes 2 columns) */}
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
									duration: 0.6,
									delay: 0.2,
								}}
								class="lg:col-span-2 space-y-8"
							>
								<div class="bg-[#032e92] rounded-3xl p-8 shadow-xl text-white relative overflow-hidden">
									<div class="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-white/10 to-transparent rounded-bl-full z-0"></div>

									<h3 class="text-2xl font-bold mb-8 relative z-10">
										Our Office
									</h3>

									<div class="space-y-6 relative z-10">
										<div class="flex gap-4">
											<div class="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0">
												<FontAwesomeIcon
													icon={faMapMarkerAlt}
													class="text-white"
												/>
											</div>
											<div>
												<h5 class="text-sm font-semibold text-blue-200 mb-1">
													Headquarters
												</h5>
												<p class="text-white leading-relaxed">
													14th Floor, Financial District Tower,
													<br />
													BKC, Mumbai, Maharashtra 400051
												</p>
											</div>
										</div>

										<div class="flex gap-4">
											<div class="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0">
												<FontAwesomeIcon
													icon={faPhoneAlt}
													class="text-white"
												/>
											</div>
											<div>
												<h5 class="text-sm font-semibold text-blue-200 mb-1">
													Phone
												</h5>
												<p class="text-white">+91 (22) 1234 5678</p>
												<p class="text-white">+91 98765 43210</p>
											</div>
										</div>

										<div class="flex gap-4">
											<div class="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0">
												<FontAwesomeIcon
													icon={faEnvelope}
													class="text-white"
												/>
											</div>
											<div>
												<h5 class="text-sm font-semibold text-blue-200 mb-1">
													Email
												</h5>
												<p class="text-white">contact@Knaps.com</p>
												<p class="text-white">support@Knaps.com</p>
											</div>
										</div>

										<div class="flex gap-4">
											<div class="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0">
												<FontAwesomeIcon
													icon={faClock}
													class="text-white"
												/>
											</div>
											<div>
												<h5 class="text-sm font-semibold text-blue-200 mb-1">
													Working Hours
												</h5>
												<p class="text-white">
													Mon - Fri: 9:00 AM - 6:00 PM
												</p>
												<p class="text-white">Sat: 10:00 AM - 2:00 PM</p>
											</div>
										</div>
									</div>
								</div>

								{/* Map Placeholder */}
								<div class="bg-gray-200 rounded-3xl h-64 overflow-hidden border border-gray-300 relative group">
									<div class="absolute inset-0 bg-black/5 flex items-center justify-center">
										<p class="text-gray-600 font-medium">
											Interactive Map Integration
										</p>
									</div>
									<iframe
										src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15082.979148443319!2d72.8559074!3d19.0743606!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be7c8e317c37617%3A0xc31920cd704953c8!2sBandra%20Kurla%20Complex%2C%20Bandra%20East%2C%20Mumbai%2C%20Maharashtra!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
										width="100%"
										height="100%"
										style={{
											border: 0,
											filter: "grayscale(100%) contrast(1.2)",
										}}
										allowFullScreen=""
										loading="lazy"
										referrerPolicy="no-referrer-when-downgrade"
										class="w-full h-full opacity-60 group-hover:opacity-100 transition-opacity duration-300"
									></iframe>
								</div>
							</motion.div>
						</div>
					</div>
				</section>
			);
		};
	},
});
export default Contact;
</script>
