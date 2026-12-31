<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater, onDependencies } from "@site/shared/state.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faChevronDown, faCheck } from "@fortawesome/free-solid-svg-icons";
import { motion, AnimatePresence } from "@site/shared/motion.js";
const CrmSelect = defineComponent({
	name: "CrmSelect",
	inheritAttrs: false,
	props: ["value", "onChange", "options", "placeholder", "className", "size", "disabled"],
	setup(props) {
		const value = computed(() => props.value);
		const onChange = computed(() => props.onChange);
		const options = computed(() => (props.options === undefined ? [] : props.options));
		const placeholder = computed(() =>
			props.placeholder === undefined ? "Select option..." : props.placeholder
		);
		const className = computed(() => (props.className === undefined ? "" : props.className));
		const size = computed(() => (props.size === undefined ? "md" : props.size));
		const disabled = computed(() => (props.disabled === undefined ? false : props.disabled));
		const isOpen = shallowRef(false);
		const setIsOpen = updater(isOpen);
		const containerRef = shallowRef(null);
		const normalizedOptions = computed(() =>
			options.value.map((opt) => {
				if (typeof opt === "object" && opt !== null) {
					return {
						value: opt.value,
						label: opt.label !== undefined ? opt.label : opt.value,
					};
				}
				return {
					value: opt,
					label: String(opt),
				};
			})
		);
		const selectedOption = computed(() =>
			normalizedOptions.value.find((opt) => String(opt.value) === String(value.value))
		);
		onDependencies(
			() => {
				function handleClickOutside(event) {
					if (containerRef.value && !containerRef.value.contains(event.target)) {
						setIsOpen(false);
					}
				}
				if (isOpen.value) {
					document.addEventListener("mousedown", handleClickOutside);
				}
				return () => {
					document.removeEventListener("mousedown", handleClickOutside);
				};
			},
			() => [isOpen.value]
		);
		return () => {
			const handleSelect = (val) => {
				if (onChange.value) {
					onChange.value(val);
				}
				setIsOpen(false);
			};
			const isSmall = size.value === "sm";
			return (
				<div ref={containerRef} class={`relative ${className.value}`}>
					{/* Trigger Button */}
					<button
						type="button"
						disabled={disabled.value}
						onClick={() => !disabled.value && setIsOpen(!isOpen.value)}
						class={`w-full bg-[#f8fafc] border border-gray-200/90 rounded-xl text-left transition-all flex items-center justify-between gap-2 cursor-pointer focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#032e92]/20 focus:border-[#032e92] ${
							isOpen.value
								? "bg-white border-[#032e92] ring-2 ring-[#032e92]/20 shadow-xs"
								: "hover:border-gray-300"
						} ${
							isSmall
								? "px-3 py-1.5 text-xs font-semibold text-gray-900"
								: "px-3.5 py-2.5 text-xs text-gray-900"
						} ${disabled.value ? "opacity-50 cursor-not-allowed" : ""}`}
					>
						<span
							class={`truncate font-medium ${
								selectedOption.value ? "text-gray-900" : "text-gray-600"
							}`}
						>
							{selectedOption.value ? selectedOption.value.label : placeholder.value}
						</span>
						<FontAwesomeIcon
							icon={faChevronDown}
							class={`text-[10px] text-gray-600 transition-transform duration-200 shrink-0 ${
								isOpen.value ? "rotate-180 text-[#032e92]" : ""
							}`}
						/>
					</button>

					{/* Floating Menu */}
					<AnimatePresence>
						{isOpen.value && (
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
								class="absolute left-0 right-0 mt-1.5 bg-white rounded-2xl shadow-xl shadow-slate-300/40 border border-gray-100 p-1.5 z-50 max-h-60 overflow-y-auto"
								style={{
									minWidth: "100%",
								}}
							>
								{normalizedOptions.value.length === 0 ? (
									<div class="px-3 py-2 text-xs text-gray-600 text-center">
										No options available
									</div>
								) : (
									normalizedOptions.value.map((opt) => {
										const isSelected =
											String(opt.value) === String(value.value);
										return (
											<button
												key={String(opt.value)}
												type="button"
												onClick={() => handleSelect(opt.value)}
												class={`w-full px-3 py-2 rounded-xl text-xs font-medium text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
													isSelected
														? "bg-[#032e92]/10 text-[#032e92] font-bold"
														: "text-gray-900 hover:bg-blue-50/80 hover:text-[#032e92]"
												}`}
											>
												<span class="truncate">{opt.label}</span>
												{isSelected && (
													<FontAwesomeIcon
														icon={faCheck}
														class="text-[#032e92] text-xs shrink-0"
													/>
												)}
											</button>
										);
									})
								)}
							</motion.div>
						)}
					</AnimatePresence>
				</div>
			);
		};
	},
});
export default CrmSelect;
</script>
