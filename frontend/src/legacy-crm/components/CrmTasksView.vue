<script lang="jsx">
import { computed, shallowRef, defineComponent } from "vue";
import { updater } from "@site/shared/state.js";
import { FontAwesomeIcon } from "@site/shared/Icon.js";
import { faPlus, faCheckCircle, faClock, faSpinner } from "@fortawesome/free-solid-svg-icons";
const PRIORITY_BADGES = {
	Urgent: "bg-red-50 text-red-700 border-red-200",
	High: "bg-amber-50 text-amber-700 border-amber-200",
	Medium: "bg-blue-50 text-blue-700 border-blue-200",
	Low: "bg-gray-100 text-gray-900 border-gray-200",
};
const CrmTasksView = defineComponent({
	name: "CrmTasksView",
	inheritAttrs: false,
	props: ["tasks", "onToggleComplete", "onNewTask", "loading"],
	setup(props) {
		const tasks = computed(() => (props.tasks === undefined ? [] : props.tasks));
		const onToggleComplete = computed(() => props.onToggleComplete);
		const onNewTask = computed(() => props.onNewTask);
		const loading = computed(() => (props.loading === undefined ? false : props.loading));
		const filterStatus = shallowRef("Open");
		const setFilterStatus = updater(filterStatus);
		const updatingTaskId = shallowRef("");
		const setUpdatingTaskId = updater(updatingTaskId);
		return () => {
			const filtered = tasks.value.filter((t) => {
				if (filterStatus.value === "All") return true;
				if (filterStatus.value === "Open")
					return t.status === "Open" || t.status === "In Progress";
				return t.status === filterStatus.value;
			});
			const handleToggle = async (task) => {
				const nextStatus = task.status === "Completed" ? "Open" : "Completed";
				setUpdatingTaskId(task.name);
				try {
					(await onToggleComplete.value) &&
						onToggleComplete.value(task.name, nextStatus);
				} finally {
					setUpdatingTaskId("");
				}
			};
			const todayStr = new Date().toISOString().split("T")[0];
			return (
				<div class="bg-white rounded-2xl border border-gray-200/90 shadow-2xs overflow-hidden flex flex-col">
					{/* Header Bar */}
					<div class="p-4 sm:p-5 border-b border-gray-100 flex items-center justify-between gap-4 flex-wrap">
						<div class="flex items-center gap-2">
							{["Open", "Completed", "All"].map((s) => (
								<button
									key={s}
									onClick={() => setFilterStatus(s)}
									class={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
										filterStatus.value === s
											? "bg-[#032e92] text-white shadow-xs"
											: "bg-gray-100 text-gray-600 hover:bg-gray-200"
									}`}
								>
									{s}
								</button>
							))}
						</div>

						<button
							onClick={() => onNewTask.value && onNewTask.value()}
							class="btn-ripple px-4 py-1.5 rounded-xl text-xs font-bold bg-[#032e92] hover:bg-[#021d63] text-white shadow-sm flex items-center gap-1.5 cursor-pointer ml-auto"
						>
							<FontAwesomeIcon icon={faPlus} class="text-[10px]" />
							<span>Add Task</span>
						</button>
					</div>

					{/* Task List */}
					<div class="p-4 sm:p-6 divide-y divide-gray-100 space-y-3">
						{filtered.length === 0 ? (
							<div class="py-12 text-center text-gray-600 font-medium text-xs">
								{loading.value
									? "Loading tasks..."
									: "No tasks found for this view."}
							</div>
						) : (
							filtered.map((task) => {
								const isCompleted = task.status === "Completed";
								const isOverdue =
									!isCompleted && task.due_date && task.due_date < todayStr;
								return (
									<div
										key={task.name}
										class={`pt-3 first:pt-0 flex items-start justify-between gap-3 p-3 rounded-xl transition-all ${
											isCompleted
												? "bg-gray-50/60 opacity-60"
												: "hover:bg-blue-50/40 bg-white border border-gray-100"
										}`}
									>
										<div class="flex items-start gap-3 flex-1 min-w-0">
											<button
												type="button"
												onClick={() => handleToggle(task)}
												disabled={updatingTaskId.value === task.name}
												class="mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center transition-colors cursor-pointer shrink-0 disabled:opacity-50"
											>
												{updatingTaskId.value === task.name ? (
													<FontAwesomeIcon
														icon={faSpinner}
														class="animate-spin text-xs text-[#032e92]"
													/>
												) : isCompleted ? (
													<FontAwesomeIcon
														icon={faCheckCircle}
														class="text-emerald-600 text-sm"
													/>
												) : (
													<span class="w-4 h-4 rounded-md border border-gray-300 hover:border-[#032e92]" />
												)}
											</button>

											<div class="min-w-0 flex-1">
												<div class="flex items-center gap-2 flex-wrap mb-1">
													<h4
														class={`text-xs font-bold truncate ${
															isCompleted
																? "line-through text-gray-600"
																: "text-gray-900"
														}`}
													>
														{task.title}
													</h4>
													<span
														class={`px-2 py-0.5 rounded text-[10px] font-bold border ${
															PRIORITY_BADGES[task.priority] ||
															"bg-gray-100 text-gray-900"
														}`}
													>
														{task.priority}
													</span>
													{isOverdue && (
														<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-700 animate-pulse">
															Overdue
														</span>
													)}
												</div>

												{task.description && (
													<p class="text-xs text-gray-600 mb-2 leading-relaxed">
														{task.description}
													</p>
												)}

												<div class="flex items-center gap-3 text-xs text-gray-600 flex-wrap">
													<span class="flex items-center gap-1 font-medium text-gray-600">
														<FontAwesomeIcon
															icon={faClock}
															class="text-[10px]"
														/>
														<span>
															Due: {task.due_date}{" "}
															{task.due_time || ""}
														</span>
													</span>
													<span class="bg-gray-100 px-2 py-0.5 rounded text-[10px] text-gray-600 font-semibold">
														{task.activity_type}
													</span>
													{task.related_lead && (
														<span class="text-[#032e92] font-semibold text-[10px] bg-blue-50 px-2 py-0.5 rounded">
															Lead: {task.related_lead}
														</span>
													)}
													{task.related_client && (
														<span class="text-emerald-700 font-semibold text-[10px] bg-emerald-50 px-2 py-0.5 rounded">
															Client: {task.related_client}
														</span>
													)}
												</div>
											</div>
										</div>
									</div>
								);
							})
						)}
					</div>
				</div>
			);
		};
	},
});
export default CrmTasksView;
</script>
