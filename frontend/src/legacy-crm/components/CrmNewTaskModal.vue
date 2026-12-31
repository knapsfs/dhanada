<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import CrmSelect from "@site/legacy-crm/components/CrmSelect.vue";
import { motion, AnimatePresence } from "@site/shared/motion.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faXmark, faListCheck, faSpinner } from "@fortawesome/free-solid-svg-icons";
import { crmService } from "@site/services/crmService.js";
const CrmNewTaskModal = defineComponent({
	name: "CrmNewTaskModal",
	inheritAttrs: false,
	props: ["isOpen", "onClose", "onCreated", "relatedLead", "relatedClient"],
	setup(props) {
		const isOpen = computed(() => props.isOpen);
		const onClose = computed(() => props.onClose);
		const onCreated = computed(() => props.onCreated);
		const relatedLead = computed(() =>
			props.relatedLead === undefined ? null : props.relatedLead
		);
		const relatedClient = computed(() =>
			props.relatedClient === undefined ? null : props.relatedClient
		);
		const formData = shallowRef({
			title: "",
			activity_type: "Follow-up Call",
			priority: "Medium",
			due_date: new Date().toISOString().split("T")[0],
			due_time: "11:00:00",
			description: "",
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
				if (!formData.value.title.trim()) {
					setError("Please provide a task title.");
					return;
				}
				setIsSubmitting(true);
				setError("");
				try {
					const payload = {
						...formData.value,
						related_lead: relatedLead.value?.name || null,
						related_client: relatedClient.value?.name || null,
					};
					const task = await crmService.createTask(payload);
					onCreated.value && onCreated.value(task);
					onClose.value();
				} catch (err) {
					setError(err.message || "Failed to create task.");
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
										<FontAwesomeIcon icon={faListCheck} />
									</div>
									<div>
										<h3 class="text-base font-bold text-gray-900 leading-tight">
											Create Task
										</h3>
										<p class="text-xs text-gray-600 font-medium">
											{relatedLead.value
												? `Assigned to Lead: ${relatedLead.value.lead_name}`
												: relatedClient.value
												? `Assigned to Client: ${relatedClient.value.client_name}`
												: "Set a follow-up reminder"}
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
										Task Title <span class="text-red-500">*</span>
									</label>
									<input
										type="text"
										placeholder="e.g. Call to discuss SIP portfolio reallocation"
										value={formData.value.title}
										onInput={(e) =>
											setFormData({
												...formData.value,
												title: e.target.value,
											})
										}
										class="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#032e92]/20 focus:border-[#032e92] transition-all"
										required
										autoFocus
									/>
								</div>

								<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
									<div>
										<label class="block text-xs font-semibold text-gray-900 mb-1.5">
											Activity Type
										</label>
										<CrmSelect
											value={formData.value.activity_type}
											onChange={(val) =>
												setFormData({
													...formData.value,
													activity_type: val,
												})
											}
											options={[
												"Follow-up Call",
												"In-Person Meeting",
												"Video Consultation",
												"KYC Verification",
												"Document Collection",
												"Renewal Discussion",
												"General",
											]}
										/>
									</div>

									<div>
										<label class="block text-xs font-semibold text-gray-900 mb-1.5">
											Priority
										</label>
										<CrmSelect
											value={formData.value.priority}
											onChange={(val) =>
												setFormData({
													...formData.value,
													priority: val,
												})
											}
											options={["Low", "Medium", "High", "Urgent"]}
										/>
									</div>
								</div>

								<div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
									<div>
										<label class="block text-xs font-semibold text-gray-900 mb-1.5">
											Due Date
										</label>
										<input
											type="date"
											value={formData.value.due_date}
											onInput={(e) =>
												setFormData({
													...formData.value,
													due_date: e.target.value,
												})
											}
											class="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-xs text-gray-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#032e92]/20 focus:border-[#032e92] transition-all"
											required
										/>
									</div>

									<div>
										<label class="block text-xs font-semibold text-gray-900 mb-1.5">
											Due Time
										</label>
										<input
											type="time"
											value={formData.value.due_time}
											onInput={(e) =>
												setFormData({
													...formData.value,
													due_time: e.target.value,
												})
											}
											class="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-xs text-gray-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#032e92]/20 focus:border-[#032e92] transition-all"
										/>
									</div>
								</div>

								<div>
									<label class="block text-xs font-semibold text-gray-900 mb-1.5">
										Task Description / Checklist
									</label>
									<textarea
										rows="2"
										placeholder="Specific items to review, documents to request, points to mention..."
										value={formData.value.description}
										onInput={(e) =>
											setFormData({
												...formData.value,
												description: e.target.value,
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
												<span>Saving...</span>
											</>
										) : (
											<span>Create Task</span>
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
export default CrmNewTaskModal;
</script>
