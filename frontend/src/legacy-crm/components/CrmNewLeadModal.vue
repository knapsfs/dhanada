<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import CrmSelect from "@site/legacy-crm/components/CrmSelect.vue";
import { motion, AnimatePresence } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faXmark, faUserPlus, faSpinner } from "@fortawesome/free-solid-svg-icons";
import { crmService } from "@site/services/crmService.js";
const CrmNewLeadModal = defineComponent({
	name: "CrmNewLeadModal",
	inheritAttrs: false,
	props: ["isOpen", "onClose", "onCreated", "sources", "products"],
	setup(props) {
		const isOpen = computed(() => props.isOpen);
		const onClose = computed(() => props.onClose);
		const onCreated = computed(() => props.onCreated);
		const sources = computed(() => (props.sources === undefined ? [] : props.sources));
		const products = computed(() => (props.products === undefined ? [] : props.products));
		const formData = shallowRef({
			lead_name: "",
			mobile_no: "",
			email: "",
			product_interest: "Long-term wealth creation",
			source: "Manual",
			notes: "",
		});
		const setFormData = updater(formData);
		const isSubmitting = shallowRef(false);
		const setIsSubmitting = updater(isSubmitting);
		const error = shallowRef("");
		const setError = updater(error);
		return () => {
			if (!isOpen.value) return null;
			const handleSubmit = async (e) => {
				e.preventDefault();
				if (!formData.value.lead_name.trim()) {
					setError("Please enter the lead full name.");
					return;
				}
				const cleanPhone = formData.value.mobile_no.replace(/\D/g, "");
				if (!cleanPhone || cleanPhone.length < 10) {
					setError("Please enter a valid 10-digit mobile number.");
					return;
				}
				setIsSubmitting(true);
				setError("");
				try {
					const newLead = await crmService.createLead(formData.value);
					onCreated.value && onCreated.value(newLead);
					onClose.value();
				} catch (err) {
					setError(err.message || "Failed to create lead. Please check inputs.");
				} finally {
					setIsSubmitting(false);
				}
			};
			return (
				<AnimatePresence>
					<div class="fixed inset-0 z-50 flex items-center justify-center p-4">
						{/* Backdrop */}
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
							onClick={onClose.value}
							class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
						/>

						{/* Modal Window */}
						<motion.div
							initial={{
								opacity: 0,
								scale: 0.95,
								y: 15,
							}}
							animate={{
								opacity: 1,
								scale: 1,
								y: 0,
							}}
							exit={{
								opacity: 0,
								scale: 0.95,
								y: 15,
							}}
							transition={{
								duration: 0.2,
							}}
							class="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden z-10"
						>
							{/* Header */}
							<div class="flex items-center justify-between px-6 py-5 border-b border-gray-100 bg-[#f8fafc]">
								<div class="flex items-center gap-3">
									<div class="w-10 h-10 rounded-xl bg-blue-50 text-[#032e92] border border-blue-100 flex items-center justify-center text-sm font-bold shadow-2xs">
										<FontAwesomeIcon icon={faUserPlus} />
									</div>
									<div>
										<h3 class="text-base font-bold text-gray-900 leading-tight">
											Create New Lead
										</h3>
										<p class="text-xs text-gray-600 font-medium">
											Add prospect directly to the KNAPS pipeline
										</p>
									</div>
								</div>
								<button
									onClick={onClose.value}
									class="w-8 h-8 rounded-full flex items-center justify-center text-gray-600 hover:text-gray-900 hover:bg-gray-200/60 transition-colors cursor-pointer"
								>
									<FontAwesomeIcon icon={faXmark} class="text-sm" />
								</button>
							</div>

							{/* Form Body */}
							<form onSubmit={handleSubmit} class="p-6 space-y-4">
								{error.value && (
									<div class="p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-xs font-semibold">
										{error.value}
									</div>
								)}

								<div>
									<label class="block text-xs font-semibold text-gray-900 mb-1.5">
										Full Name <span class="text-red-500">*</span>
									</label>
									<input
										type="text"
										placeholder="e.g. Ramesh Sharma"
										value={formData.value.lead_name}
										onInput={(e) =>
											setFormData({
												...formData.value,
												lead_name: e.target.value,
											})
										}
										class="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#032e92]/20 focus:border-[#032e92] transition-all"
										autoFocus
										required
									/>
								</div>

								<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
									<div>
										<label class="block text-xs font-semibold text-gray-900 mb-1.5">
											Mobile Number <span class="text-red-500">*</span>
										</label>
										<input
											type="tel"
											placeholder="e.g. 9876543210"
											value={formData.value.mobile_no}
											onInput={(e) =>
												setFormData({
													...formData.value,
													mobile_no: e.target.value,
												})
											}
											class="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#032e92]/20 focus:border-[#032e92] transition-all"
											required
										/>
									</div>

									<div>
										<label class="block text-xs font-semibold text-gray-900 mb-1.5">
											Email Address
										</label>
										<input
											type="email"
											placeholder="name@example.com"
											value={formData.value.email}
											onInput={(e) =>
												setFormData({
													...formData.value,
													email: e.target.value,
												})
											}
											class="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#032e92]/20 focus:border-[#032e92] transition-all"
										/>
									</div>
								</div>

								<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
									<div>
										<label class="block text-xs font-semibold text-gray-900 mb-1.5">
											Goal / Product of Interest
										</label>
										<CrmSelect
											value={formData.value.product_interest}
											onChange={(val) =>
												setFormData({
													...formData.value,
													product_interest: val,
												})
											}
											options={products.value}
											placeholder="Select product..."
										/>
									</div>

									<div>
										<label class="block text-xs font-semibold text-gray-900 mb-1.5">
											Acquisition Source
										</label>
										<CrmSelect
											value={formData.value.source}
											onChange={(val) =>
												setFormData({
													...formData.value,
													source: val,
												})
											}
											options={sources.value}
											placeholder="Select source..."
										/>
									</div>
								</div>

								<div>
									<label class="block text-xs font-semibold text-gray-900 mb-1.5">
										Initial Notes / Goal Requirements
									</label>
									<textarea
										rows="2"
										placeholder="Client goals, preferred time to call, portfolio size..."
										value={formData.value.notes}
										onInput={(e) =>
											setFormData({
												...formData.value,
												notes: e.target.value,
											})
										}
										class="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#032e92]/20 focus:border-[#032e92] transition-all resize-none"
									/>
								</div>

								{/* Footer Buttons */}
								<div class="pt-3 flex items-center justify-end gap-3 border-t border-gray-100">
									<button
										type="button"
										onClick={onClose.value}
										class="px-4 py-2.5 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
									>
										Cancel
									</button>
									<button
										type="submit"
										disabled={isSubmitting.value}
										class="btn-ripple px-6 py-2.5 rounded-xl text-xs font-semibold bg-[#032e92] hover:bg-[#021d63] text-white shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer disabled:opacity-70"
									>
										{isSubmitting.value ? (
											<>
												<FontAwesomeIcon
													icon={faSpinner}
													class="animate-spin text-xs"
												/>
												<span>Creating...</span>
											</>
										) : (
											<span>Create Lead</span>
										)}
									</button>
								</div>
							</form>
						</motion.div>
					</div>
				</AnimatePresence>
			);
		};
	},
});
export default CrmNewLeadModal;
</script>
