<template>
	<div class="space-y-5">
		<!-- 1. Top Header & Actions -->
		<div
			class="crm-card flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5"
		>
			<div class="flex items-center gap-2.5">
				<div
					class="w-9 h-9 rounded-5 bg-surface-blue-1 text-[#032e92] flex items-center justify-center border border-outline-blue-2 shrink-0"
				>
					<span class="lucide-calendar-days size-4" aria-hidden="true" />
				</div>
				<div>
					<h2 class="text-base sm:text-lg font-bold text-ink-gray-9 leading-tight">
						Appointments
					</h2>
					<p class="text-xs text-ink-gray-5 font-medium">
						Manage scheduled investor consultations, meeting slots, and calendars
					</p>
				</div>
			</div>

			<div class="flex items-center gap-2 flex-wrap">
				<TabButtons
					v-model="activeSubView"
					:options="[
						{ value: 'calendar', label: 'Calendar' },
						{ value: 'list', label: 'Table List' },
					]"
					variant="subtle"
					size="sm"
				/>
				<Tooltip text="Export visible appointments to CSV">
					<Button
						variant="outline"
						theme="gray"
						size="sm"
						icon-left="lucide-download"
						label="Export"
						@click="exportCsv"
					/>
				</Tooltip>
				<Tooltip text="Refresh appointments">
					<Button
						variant="outline"
						theme="gray"
						size="sm"
						icon="lucide-refresh-cw"
						:loading="loading"
						aria-label="Refresh appointments"
						@click="refreshAll"
					/>
				</Tooltip>
				<Button
					variant="solid"
					theme="blue"
					size="sm"
					icon-left="lucide-plus"
					label="Create Appointment"
					@click="openNewAppointmentModal()"
				/>
			</div>
		</div>

		<!-- 2. Statistic KPI Cards -->
		<div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
			<div
				v-for="item in statCards"
				:key="item.label"
				:class="[
					'p-3.5 sm:p-4 rounded-6 bg-surface-base border shadow-sm',
					item.borderClass,
				]"
			>
				<div class="flex items-center justify-between mb-1.5">
					<span class="text-[11px] font-bold text-ink-gray-5 uppercase truncate">{{
						item.label
					}}</span>
					<div
						:class="[
							'w-7 h-7 rounded-4 flex items-center justify-center',
							item.bgClass,
							item.colorClass,
						]"
					>
						<span :class="[item.icon, 'size-3.5']" aria-hidden="true" />
					</div>
				</div>
				<div class="text-2xl font-bold text-ink-gray-9">{{ item.value ?? 0 }}</div>
			</div>
		</div>

		<!-- 3. Calendar View Section -->
		<div
			v-if="activeSubView === 'calendar'"
			class="bg-surface-base rounded-6 border border-outline-gray-1 shadow-sm p-4 sm:p-5 space-y-4"
		>
			<div
				class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-outline-gray-1"
			>
				<div class="flex items-center gap-2.5">
					<div class="flex items-center gap-1">
						<Button
							variant="outline"
							theme="gray"
							size="xs"
							icon="lucide-chevron-left"
							aria-label="Previous"
							@click="handlePrevDate"
						/>
						<Button
							variant="outline"
							theme="gray"
							size="xs"
							icon="lucide-chevron-right"
							aria-label="Next"
							@click="handleNextDate"
						/>
					</div>
					<Button
						variant="outline"
						theme="gray"
						size="xs"
						label="Today"
						@click="handleToday"
					/>
					<h3 class="text-base sm:text-lg font-bold text-ink-gray-9">
						{{ currentDate.toLocaleString("default", { month: "long" }) }}
						<span class="text-[#032e92]">{{ currentDate.getFullYear() }}</span>
					</h3>
				</div>

				<TabButtons
					v-model="calendarViewMode"
					:options="[
						{ value: 'month', label: 'Month' },
						{ value: 'week', label: 'Week' },
						{ value: 'day', label: 'Day' },
					]"
					variant="subtle"
					size="sm"
				/>
			</div>

			<!-- Month View -->
			<div v-if="calendarViewMode === 'month'">
				<div
					class="grid grid-cols-7 gap-px mb-2 text-center text-xs font-bold text-ink-gray-5 uppercase"
				>
					<div
						v-for="day in ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']"
						:key="day"
						class="py-1"
					>
						{{ day }}
					</div>
				</div>

				<div class="grid grid-cols-7 gap-1.5 sm:gap-2">
					<div
						v-for="(cell, idx) in calendarDays"
						:key="idx"
						:class="[
							'min-h-[95px] sm:min-h-[115px] p-1.5 sm:p-2 rounded-5 border flex flex-col justify-between transition-all group',
							cell.isCurrentMonth
								? isTodayStr(cell.date)
									? 'bg-surface-blue-1/60 border-[#032e92]/50 ring-1 ring-[#032e92]/20'
									: 'bg-surface-base border-outline-gray-1 hover:border-outline-gray-2'
								: 'bg-surface-gray-1 border-outline-gray-1 text-ink-gray-4',
						]"
					>
						<div class="flex items-center justify-between mb-1">
							<div class="flex items-center gap-1">
								<span
									:class="[
										'text-xs font-bold px-1.5 py-0.5 rounded-4',
										isTodayStr(cell.date)
											? 'bg-[#032e92] text-white'
											: cell.isCurrentMonth
											? 'text-ink-gray-9'
											: 'text-ink-gray-4',
									]"
								>
									{{ cell.date.getDate() }}
								</span>
								<Button
									variant="ghost"
									theme="blue"
									size="xs"
									icon="lucide-plus"
									class="opacity-0 group-hover:opacity-100 transition-opacity"
									:aria-label="`Schedule appointment for ${formatLocalDate(
										cell.date
									)}`"
									@click.stop="
										openNewAppointmentModal({
											date: formatLocalDate(cell.date),
										})
									"
								/>
							</div>
							<Badge
								v-if="aptsForDate(cell.date).length > 0"
								:label="String(aptsForDate(cell.date).length)"
								theme="blue"
								variant="subtle"
								size="sm"
							/>
						</div>

						<div class="space-y-1 overflow-y-auto max-h-16 flex-1 pr-0.5">
							<div
								v-for="apt in aptsForDate(cell.date).slice(0, 3)"
								:key="apt.name"
								:class="[
									'px-1.5 py-0.5 rounded-3 text-[10px] font-semibold border truncate cursor-pointer flex items-center',
									statusChipClass(apt),
								]"
								:title="`${apt.start_time} - ${apt.customer_name} (${apt.status}${
									isAppointmentDelayed(apt)
										? ` · Delayed ${getAppointmentDelayDays(apt)}d`
										: ''
								})`"
								@click="openDetail(apt)"
							>
								<span
									v-if="isAppointmentDelayed(apt)"
									class="inline-block w-1.5 h-1.5 rounded-full bg-red-600 mr-1 shrink-0"
									aria-hidden="true"
								/>
								<span class="font-bold mr-1 shrink-0">{{
									apt.display_start || apt.start_time
								}}</span>
								<span class="truncate">{{ apt.customer_name }}</span>
							</div>
							<div
								v-if="aptsForDate(cell.date).length > 3"
								class="text-[10px] font-bold text-ink-gray-5 pl-1"
							>
								+{{ aptsForDate(cell.date).length - 3 }} more
							</div>
						</div>
					</div>
				</div>
			</div>

			<!-- Week View -->
			<div
				v-else-if="calendarViewMode === 'week'"
				class="grid grid-cols-1 sm:grid-cols-7 gap-2"
			>
				<div
					v-for="(d, idx) in weekDays"
					:key="idx"
					:class="[
						'min-h-[150px] p-2.5 rounded-5 border flex flex-col justify-between',
						isTodayStr(d)
							? 'bg-surface-blue-1/60 border-[#032e92]/40'
							: 'bg-surface-base border-outline-gray-1',
					]"
				>
					<div
						class="flex items-center justify-between pb-1.5 border-b border-outline-gray-1 mb-2"
					>
						<span class="text-[11px] font-bold text-ink-gray-5 uppercase">
							{{ d.toLocaleDateString("en-US", { weekday: "short" }) }}
						</span>
						<span
							:class="[
								'text-xs font-bold px-1.5 py-0.5 rounded-4',
								isTodayStr(d) ? 'bg-[#032e92] text-white' : 'text-ink-gray-9',
							]"
						>
							{{ d.getDate() }}
						</span>
					</div>
					<div class="space-y-1.5 overflow-y-auto flex-1">
						<p
							v-if="aptsForDate(d).length === 0"
							class="text-[11px] text-ink-gray-4 italic text-center pt-4"
						>
							No meetings
						</p>
						<div
							v-for="apt in aptsForDate(d)"
							:key="apt.name"
							:class="[
								'p-1.5 rounded-4 text-[11px] font-semibold border cursor-pointer',
								statusChipClass(apt),
							]"
							@click="openDetail(apt)"
						>
							<div class="font-bold truncate flex items-center gap-1">
								<span
									v-if="isAppointmentDelayed(apt)"
									class="inline-block w-1.5 h-1.5 rounded-full bg-red-600 shrink-0"
									aria-hidden="true"
								/>
								<span class="truncate">{{
									apt.display_start || apt.start_time
								}}</span>
							</div>
							<div class="truncate">{{ apt.customer_name }}</div>
						</div>
					</div>
				</div>
			</div>

			<!-- Day View -->
			<div v-else class="space-y-2.5">
				<div
					v-if="aptsForDate(currentDate).length === 0"
					class="py-12 text-center text-xs text-ink-gray-5 border border-dashed border-outline-gray-2 rounded-6 bg-surface-gray-1"
				>
					No appointments scheduled for
					{{ currentDate.toLocaleDateString("en-IN", { dateStyle: "full" }) }}.
				</div>
				<div
					v-for="apt in aptsForDate(currentDate)"
					:key="apt.name"
					class="p-3.5 bg-surface-base border border-outline-gray-1 rounded-5 hover:border-outline-blue-3 transition-all flex items-center justify-between gap-4 cursor-pointer"
					@click="openDetail(apt)"
				>
					<div class="flex items-center gap-3 min-w-0">
						<Badge
							:label="apt.display_time || apt.start_time"
							theme="gray"
							variant="outline"
							size="md"
						/>
						<div class="min-w-0">
							<p class="text-xs font-bold text-ink-gray-9 truncate">
								{{ apt.customer_name }}
							</p>
							<p class="text-xs text-ink-gray-5 truncate">
								{{ apt.mobile_number }} • {{ apt.email || "No email" }}
							</p>
						</div>
					</div>
					<div class="flex items-center gap-2 shrink-0">
						<Badge :label="apt.meeting_type" theme="blue" variant="subtle" size="sm" />
						<Badge
							v-if="isAppointmentDelayed(apt)"
							:label="`Delayed (${getAppointmentDelayDays(apt)}d)`"
							theme="red"
							variant="subtle"
							size="sm"
						/>
						<Badge
							:label="apt.status"
							:theme="statusTheme(apt)"
							variant="subtle"
							size="sm"
						/>
					</div>
				</div>
			</div>
		</div>

		<!-- 4. Appointment Listing Table -->
		<div
			class="bg-surface-base rounded-6 border border-outline-gray-1 shadow-sm overflow-hidden"
		>
			<div class="p-4 sm:p-5 border-b border-outline-gray-1 space-y-3">
				<div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
					<div class="flex-1 max-w-md">
						<TextInput
							v-model="searchQuery"
							type="search"
							size="sm"
							variant="outline"
							placeholder="Search by customer, mobile, email, or Lead ID..."
							@update:modelValue="page = 1"
						>
							<template #prefix>
								<span
									class="lucide-search size-3.5 text-ink-gray-5"
									aria-hidden="true"
								/>
							</template>
						</TextInput>
					</div>

					<div class="flex items-center gap-2 flex-wrap">
						<div class="w-36">
							<Combobox
								v-model="presetFilter"
								trigger="button"
								:options="[
									{ label: 'All Dates', value: 'all' },
									{ label: 'Today', value: 'today' },
									{ label: 'Upcoming', value: 'upcoming' },
									{ label: 'Past', value: 'past' },
									{ label: 'Custom Range', value: 'custom' },
								]"
								variant="outline"
								size="sm"
								@update:modelValue="page = 1"
							/>
						</div>
						<div class="w-36">
							<Combobox
								v-model="statusFilter"
								trigger="button"
								:options="
									[
										'All',
										'Confirmed',
										'Pending',
										'Completed',
										'Cancelled',
										'No Show',
									].map((s) => ({
										label: s === 'All' ? 'All Statuses' : s,
										value: s,
									}))
								"
								variant="outline"
								size="sm"
								@update:modelValue="page = 1"
							/>
						</div>
						<div class="w-36">
							<Combobox
								v-model="typeFilter"
								trigger="button"
								:options="
									['All', 'Online', 'Phone Call', 'In Person'].map((t) => ({
										label: t === 'All' ? 'All Types' : t,
										value: t,
									}))
								"
								variant="outline"
								size="sm"
								@update:modelValue="page = 1"
							/>
						</div>
					</div>
				</div>

				<div
					v-if="presetFilter === 'custom'"
					class="flex items-center gap-3 flex-wrap pt-1 text-xs"
				>
					<div class="flex items-center gap-2">
						<span class="font-semibold text-ink-gray-6">From:</span>
						<DatePicker
							v-model="customFrom"
							size="sm"
							variant="outline"
							placeholder="From date"
							@update:modelValue="page = 1"
						/>
					</div>
					<div class="flex items-center gap-2">
						<span class="font-semibold text-ink-gray-6">To:</span>
						<DatePicker
							v-model="customTo"
							size="sm"
							variant="outline"
							placeholder="To date"
							@update:modelValue="page = 1"
						/>
					</div>
				</div>
			</div>

			<div class="overflow-x-auto">
				<div class="min-w-[1080px]">
					<List :columns="appointmentColumns" divider="full" class="list-row-px-4">
						<ListHeader
							class="bg-surface-gray-1 text-[11px] font-bold text-ink-gray-6 uppercase py-2.5"
						>
							<ListHeaderCell>Customer</ListHeaderCell>
							<ListHeaderCell>Contact</ListHeaderCell>
							<ListHeaderCell>Linked Lead</ListHeaderCell>
							<ListHeaderCell>Date &amp; Time</ListHeaderCell>
							<ListHeaderCell>Type</ListHeaderCell>
							<ListHeaderCell>Status</ListHeaderCell>
							<ListHeaderCell>Assigned To</ListHeaderCell>
							<ListHeaderCell class="justify-end">Actions</ListHeaderCell>
						</ListHeader>

						<div v-if="loading" class="py-12 text-center text-xs text-ink-gray-5">
							<Spinner class="size-6 text-[#032e92] mx-auto mb-2" />
							<p>Loading appointments...</p>
						</div>
						<div
							v-else-if="appointments.length === 0"
							class="py-12 text-center text-xs text-ink-gray-5"
						>
							<span
								class="lucide-calendar-days size-7 text-ink-gray-4 mx-auto block mb-2"
								aria-hidden="true"
							/>
							<p class="font-semibold text-ink-gray-8 text-sm">
								No Appointments Found
							</p>
							<p class="text-xs text-ink-gray-5 mt-0.5">
								No appointments match the current filters or date range.
							</p>
						</div>

						<ListRows v-else :items="appointments" row-key="name">
							<template #default="{ item: apt }">
								<ListRow
									:value="apt.name"
									class="py-3 text-xs text-ink-gray-7 hover:bg-surface-blue-1/30 transition-colors"
								>
									<ListCell
										class="cursor-pointer font-bold text-ink-gray-9 whitespace-nowrap"
										@click="openDetail(apt)"
									>
										<span class="truncate">{{ apt.customer_name }}</span>
									</ListCell>
									<ListCell class="cursor-pointer" @click="openDetail(apt)">
										<div class="min-w-0">
											<p
												v-if="apt.mobile_number"
												class="font-medium text-ink-gray-9 truncate"
											>
												{{ maskMobile(apt.mobile_number, 4) }}
											</p>
											<p
												v-if="apt.email"
												class="text-[11px] text-ink-gray-5 truncate"
											>
												{{ maskEmail(apt.email, 4) }}
											</p>
										</div>
									</ListCell>
									<ListCell>
										<Button
											v-if="apt.lead"
											variant="ghost"
											theme="blue"
											size="xs"
											icon-right="lucide-external-link"
											label="View Lead"
											@click="
												router.push(
													`/leads/${encodeURIComponent(apt.lead)}`
												)
											"
										/>
										<span v-else class="text-ink-gray-4">—</span>
									</ListCell>
									<ListCell class="cursor-pointer" @click="openDetail(apt)">
										<div class="min-w-0">
											<p
												:class="[
													'font-bold',
													isAppointmentDelayed(apt)
														? 'text-ink-red-7'
														: 'text-ink-gray-9',
												]"
											>
												{{ apt.appointment_date }}
											</p>
											<p
												class="text-[11px] text-ink-gray-5 font-medium truncate"
											>
												{{
													apt.display_time ||
													`${apt.start_time} - ${apt.end_time}`
												}}
											</p>
										</div>
									</ListCell>
									<ListCell class="cursor-pointer" @click="openDetail(apt)">
										<Badge
											:label="apt.meeting_type"
											theme="blue"
											variant="subtle"
											size="sm"
										/>
									</ListCell>
									<ListCell class="cursor-pointer" @click="openDetail(apt)">
										<div class="flex items-center gap-1.5 flex-wrap">
											<Badge
												:label="apt.status"
												:theme="statusTheme(apt)"
												variant="subtle"
												size="sm"
											/>
											<Badge
												v-if="isAppointmentDelayed(apt)"
												:label="`Delayed ${getAppointmentDelayDays(apt)}d`"
												theme="red"
												variant="subtle"
												size="sm"
											/>
										</div>
									</ListCell>
									<ListCell
										class="cursor-pointer text-ink-gray-6"
										@click="openDetail(apt)"
									>
										<span class="truncate">{{
											apt.assigned_to || "Unassigned"
										}}</span>
									</ListCell>
									<ListCell class="justify-end">
										<div class="flex items-center justify-end gap-1">
											<Tooltip text="View Details">
												<Button
													variant="ghost"
													theme="gray"
													size="xs"
													icon="lucide-eye"
													@click="openDetail(apt)"
												/>
											</Tooltip>
											<Tooltip
												v-if="
													apt.status !== 'Cancelled' &&
													apt.status !== 'Completed'
												"
												text="Reschedule"
											>
												<Button
													variant="ghost"
													theme="gray"
													size="xs"
													icon="lucide-pencil"
													@click="openReschedule(apt)"
												/>
											</Tooltip>
											<Tooltip
												v-if="
													apt.status !== 'Completed' &&
													apt.status !== 'Cancelled'
												"
												text="Mark Completed"
											>
												<Button
													variant="ghost"
													theme="green"
													size="xs"
													icon="lucide-check"
													@click="
														handleUpdateStatus(apt.name, 'Completed')
													"
												/>
											</Tooltip>
											<Tooltip
												v-if="
													apt.status !== 'Cancelled' &&
													apt.status !== 'Completed'
												"
												text="Cancel Appointment"
											>
												<Button
													variant="ghost"
													theme="red"
													size="xs"
													icon="lucide-x-circle"
													@click="openCancel(apt)"
												/>
											</Tooltip>
										</div>
									</ListCell>
								</ListRow>
							</template>
						</ListRows>
					</List>
				</div>
			</div>

			<div
				class="p-4 border-t border-outline-gray-1 flex items-center justify-between gap-3 flex-wrap text-xs text-ink-gray-6"
			>
				<div>
					Showing <strong class="text-ink-gray-9">{{ appointments.length }}</strong> of
					<strong class="text-ink-gray-9">{{ totalCount }}</strong> appointments
				</div>
				<div class="flex items-center gap-2">
					<Button
						variant="outline"
						theme="gray"
						size="xs"
						label="Previous"
						:disabled="page <= 1"
						@click="page = Math.max(1, page - 1)"
					/>
					<span class="px-2 font-bold text-ink-gray-8">Page {{ page }}</span>
					<Button
						variant="outline"
						theme="gray"
						size="xs"
						label="Next"
						:disabled="page * pageSize >= totalCount"
						@click="page += 1"
					/>
				</div>
			</div>
		</div>

		<!-- 5. Appointment Details Dialog -->
		<Dialog
			v-model:open="isDetailOpen"
			title="Appointment Details"
			:message="selectedAppointment?.name || ''"
			icon="lucide-calendar-days"
			theme="blue"
			size="2xl"
		>
			<div v-if="selectedAppointment" class="space-y-4 text-xs pt-1">
				<div
					class="flex items-center justify-between p-3 rounded-5 bg-surface-gray-1 border border-outline-gray-1"
				>
					<span class="font-bold text-ink-gray-6 uppercase">Current Status:</span>
					<Badge
						:label="selectedAppointment.status"
						:theme="statusTheme(selectedAppointment.status)"
						variant="subtle"
						size="md"
					/>
				</div>

				<div
					class="grid grid-cols-2 gap-3 p-4 rounded-5 bg-surface-gray-1 border border-outline-gray-1"
				>
					<div>
						<p class="text-[10px] font-bold text-ink-gray-5 uppercase">
							Customer Name
						</p>
						<p class="text-sm font-bold text-ink-gray-9 mt-0.5">
							{{ selectedAppointment.customer_name }}
						</p>
					</div>
					<div>
						<p class="text-[10px] font-bold text-ink-gray-5 uppercase">Meeting Type</p>
						<p class="text-sm font-bold text-[#032e92] mt-0.5">
							{{ selectedAppointment.meeting_type }}
						</p>
					</div>
					<div>
						<p class="text-[10px] font-bold text-ink-gray-5 uppercase">
							Mobile Number
						</p>
						<p class="font-bold text-ink-gray-9 mt-0.5">
							{{ selectedAppointment.mobile_number || "—" }}
						</p>
					</div>
					<div>
						<p class="text-[10px] font-bold text-ink-gray-5 uppercase">
							Email Address
						</p>
						<p class="font-bold text-ink-gray-9 mt-0.5 truncate">
							{{ selectedAppointment.email || "—" }}
						</p>
					</div>
					<div>
						<p class="text-[10px] font-bold text-ink-gray-5 uppercase">Date</p>
						<p class="font-bold text-ink-gray-9 mt-0.5">
							{{ selectedAppointment.appointment_date }}
						</p>
					</div>
					<div>
						<p class="text-[10px] font-bold text-ink-gray-5 uppercase">Time Slot</p>
						<p class="font-bold text-ink-gray-9 mt-0.5">
							{{
								selectedAppointment.display_time ||
								`${selectedAppointment.start_time} - ${selectedAppointment.end_time}`
							}}
						</p>
					</div>
					<div>
						<p class="text-[10px] font-bold text-ink-gray-5 uppercase">Linked Lead</p>
						<Button
							v-if="selectedAppointment.lead"
							variant="ghost"
							theme="blue"
							size="xs"
							icon-right="lucide-external-link"
							:label="selectedAppointment.lead"
							@click="
								isDetailOpen = false;
								router.push(
									`/leads/${encodeURIComponent(selectedAppointment.lead)}`
								);
							"
						/>
						<p v-else class="text-ink-gray-5 mt-0.5">Not linked</p>
					</div>
					<div>
						<p class="text-[10px] font-bold text-ink-gray-5 uppercase">Created From</p>
						<p class="font-bold text-ink-gray-9 mt-0.5">
							{{ selectedAppointment.created_from || "Website" }}
						</p>
					</div>
				</div>

				<Alert
					v-if="selectedAppointment.meeting_link"
					theme="blue"
					title="Meeting Link"
					:description="selectedAppointment.meeting_link"
					:primary-action="{
						label: 'Open Link',
						onClick: () => openExternal(selectedAppointment.meeting_link),
					}"
				/>

				<div v-if="selectedAppointment.meeting_notes">
					<p class="text-ink-gray-6 font-bold uppercase text-[10px] mb-1">
						Meeting Notes
					</p>
					<div
						class="p-3 bg-surface-gray-1 border border-outline-gray-1 rounded-4 whitespace-pre-wrap"
					>
						{{ selectedAppointment.meeting_notes }}
					</div>
				</div>

				<Alert
					v-if="selectedAppointment.cancellation_reason"
					theme="red"
					title="Cancellation Reason"
					:description="selectedAppointment.cancellation_reason"
				/>
			</div>

			<template #actions>
				<div
					v-if="selectedAppointment"
					class="flex items-center justify-between gap-2 w-full flex-wrap"
				>
					<div class="flex items-center gap-1.5">
						<Button
							v-if="selectedAppointment.status !== 'Completed'"
							variant="solid"
							theme="green"
							size="sm"
							label="Mark Completed"
							@click="handleUpdateStatus(selectedAppointment.name, 'Completed')"
						/>
						<Button
							v-if="selectedAppointment.status !== 'No Show'"
							variant="outline"
							theme="gray"
							size="sm"
							label="No Show"
							@click="handleUpdateStatus(selectedAppointment.name, 'No Show')"
						/>
					</div>
					<div class="flex items-center gap-1.5">
						<Button
							v-if="selectedAppointment.status !== 'Cancelled'"
							variant="subtle"
							theme="blue"
							size="sm"
							label="Reschedule"
							@click="
								isDetailOpen = false;
								openReschedule(selectedAppointment);
							"
						/>
						<Button
							v-if="selectedAppointment.status !== 'Cancelled'"
							variant="subtle"
							theme="red"
							size="sm"
							label="Cancel"
							@click="
								isDetailOpen = false;
								openCancel(selectedAppointment);
							"
						/>
					</div>
				</div>
			</template>
		</Dialog>

		<!-- 6. Reschedule Dialog -->
		<Dialog
			v-model:open="isRescheduleOpen"
			title="Reschedule Appointment"
			:message="
				rescheduleTarget
					? `${rescheduleTarget.customer_name} (${rescheduleTarget.name})`
					: ''
			"
			icon="lucide-calendar-clock"
			theme="amber"
			size="xl"
		>
			<div class="space-y-4 pt-1">
				<DatePicker
					v-model="rescheduleDate"
					label="Select New Date"
					:min="stats.today_date || getIstTodayStr()"
					variant="outline"
					size="sm"
					:clearable="false"
					placeholder="Select date"
					required
				/>

				<div>
					<div class="flex items-center justify-between mb-1.5">
						<FormLabel label="Select New Time Slot" required />
						<LoadingText v-if="loadingRescheduleSlots" text="Checking slots..." />
					</div>
					<Alert
						v-if="rescheduleError"
						theme="amber"
						:title="rescheduleError"
						class="mb-2"
					/>
					<div class="grid grid-cols-2 gap-1.5 max-h-44 overflow-y-auto pr-1">
						<template v-for="slot in rescheduleSlots" :key="slot.start_time">
							<Tooltip
								v-if="!slot.available"
								:text="slot.unavailable_reason || 'Booked'"
							>
								<Button
									type="button"
									size="sm"
									variant="outline"
									theme="gray"
									disabled
									:label="slot.display_label"
									class="w-full justify-between opacity-60 line-through"
								/>
							</Tooltip>
							<Button
								v-else
								type="button"
								size="sm"
								:variant="
									selectedRescheduleSlot === slot.start_time
										? 'solid'
										: 'outline'
								"
								:theme="
									selectedRescheduleSlot === slot.start_time ? 'blue' : 'gray'
								"
								:label="slot.display_label"
								:icon-right="
									selectedRescheduleSlot === slot.start_time
										? 'lucide-check'
										: undefined
								"
								class="w-full justify-between"
								@click="selectedRescheduleSlot = slot.start_time"
							/>
						</template>
					</div>
				</div>

				<FormControl
					v-model="rescheduleReason"
					label="Reschedule Reason (Optional)"
					placeholder="e.g. Client requested evening slot"
				/>
			</div>

			<template #actions="{ close }">
				<div class="flex items-center justify-end gap-2 w-full">
					<Button
						variant="outline"
						theme="gray"
						label="Cancel"
						:disabled="submittingAction"
						@click="close"
					/>
					<Button
						variant="solid"
						theme="blue"
						label="Save New Slot"
						:loading="submittingAction"
						:disabled="!selectedRescheduleSlot"
						@click="confirmReschedule"
					/>
				</div>
			</template>
		</Dialog>

		<!-- 7. Cancel Appointment Dialog -->
		<Dialog
			v-model:open="isCancelOpen"
			title="Cancel Appointment?"
			:message="
				cancelTarget
					? `Cancel appointment ${cancelTarget.name} for ${cancelTarget.customer_name}?`
					: ''
			"
			icon="lucide-x-circle"
			theme="red"
			size="md"
		>
			<div class="pt-1">
				<FormControl
					v-model="cancellationReason"
					type="textarea"
					label="Cancellation Reason (Optional)"
					placeholder="e.g. Investor not reachable, requested postponement"
					:rows="2"
				/>
			</div>
			<template #actions="{ close }">
				<div class="flex items-center justify-end gap-2 w-full">
					<Button
						variant="outline"
						theme="gray"
						label="Keep Appointment"
						:disabled="submittingAction"
						@click="close"
					/>
					<Button
						variant="solid"
						theme="red"
						label="Confirm Cancellation"
						:loading="submittingAction"
						@click="confirmCancel"
					/>
				</div>
			</template>
		</Dialog>
	</div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { useRouter } from "vue-router";
import {
	Alert,
	Badge,
	Button,
	Combobox,
	DatePicker,
	Dialog,
	FormControl,
	FormLabel,
	LoadingText,
	Spinner,
	TabButtons,
	TextInput,
	Tooltip,
	toast,
} from "frappe-ui";
import { List, ListCell, ListHeader, ListHeaderCell, ListRow, ListRows } from "frappe-ui/list";
import { useCrmStore } from "../composables/useCrmStore";
import { crmService } from "../services/crmService";
import { maskEmail, maskMobile } from "../utils/crmContactUtils";
import { formatLocalDate, getIstTodayStr, parseLocalDateStr } from "../utils/dateUtils";

const router = useRouter();
const { state, openNewAppointmentModal } = useCrmStore();

const appointmentColumns = [
	"minmax(150px, 1.2fr)",
	"minmax(175px, 1.3fr)",
	"120px",
	"165px",
	"105px",
	"125px",
	"130px",
	"135px",
];

const activeSubView = ref("calendar");
const calendarViewMode = ref("month");
const currentDate = ref(parseLocalDateStr(getIstTodayStr()));

const stats = ref({
	total: 0,
	today: 0,
	upcoming: 0,
	pending: 0,
	completed: 0,
	cancelled: 0,
	today_date: getIstTodayStr(),
});

const appointments = ref([]);
const totalCount = ref(0);
const page = ref(1);
const pageSize = ref(15);
const loading = ref(true);

const searchQuery = ref("");
const statusFilter = ref("All");
const typeFilter = ref("All");
const presetFilter = ref("all");
const customFrom = ref("");
const customTo = ref("");

const selectedAppointment = ref(null);
const isDetailOpen = ref(false);
const rescheduleTarget = ref(null);
const isRescheduleOpen = ref(false);
const rescheduleDate = ref("");
const rescheduleSlots = ref([]);
const selectedRescheduleSlot = ref("");
const rescheduleReason = ref("");
const loadingRescheduleSlots = ref(false);
const rescheduleError = ref("");

const cancelTarget = ref(null);
const isCancelOpen = ref(false);
const cancellationReason = ref("");
const submittingAction = ref(false);

const statCards = computed(() => [
	{
		label: "Total Appointments",
		value: stats.value.total,
		icon: "lucide-calendar-days",
		colorClass: "text-ink-blue-6",
		bgClass: "bg-surface-blue-1",
		borderClass: "border-outline-blue-2",
	},
	{
		label: "Today's Meetings",
		value: stats.value.today,
		icon: "lucide-clock",
		colorClass: "text-[#032e92]",
		bgClass: "bg-surface-blue-1",
		borderClass: "border-outline-blue-2",
	},
	{
		label: "Upcoming",
		value: stats.value.upcoming,
		icon: "lucide-calendar-check",
		colorClass: "text-ink-violet-6",
		bgClass: "bg-surface-violet-1",
		borderClass: "border-outline-violet-2",
	},
	{
		label: "Completed",
		value: stats.value.completed,
		icon: "lucide-check-circle-2",
		colorClass: "text-ink-green-6",
		bgClass: "bg-surface-green-1",
		borderClass: "border-outline-green-2",
	},
	{
		label: "Cancelled",
		value: stats.value.cancelled,
		icon: "lucide-calendar-x",
		colorClass: "text-ink-red-6",
		bgClass: "bg-surface-red-1",
		borderClass: "border-outline-red-2",
	},
]);

function getAppointmentDelayDays(apt) {
	if (!apt?.appointment_date) return 0;
	if (apt.status === "Completed" || apt.status === "Cancelled" || apt.status === "No Show") {
		return 0;
	}
	const datePart = String(apt.appointment_date).trim().split(" ")[0].split("T")[0];
	if (!datePart) return 0;
	const todayStr = stats.value?.today_date || getIstTodayStr();
	const aptDate = parseLocalDateStr(datePart);
	const todayDate = parseLocalDateStr(todayStr);
	if (isNaN(aptDate.getTime()) || isNaN(todayDate.getTime())) return 0;
	const diffDays = Math.floor((todayDate.getTime() - aptDate.getTime()) / (1000 * 60 * 60 * 24));
	return diffDays > 1 ? diffDays : 0;
}

function isAppointmentDelayed(apt) {
	return getAppointmentDelayDays(apt) > 1;
}

function statusTheme(aptOrStatus) {
	if (typeof aptOrStatus === "object" && aptOrStatus !== null) {
		if (isAppointmentDelayed(aptOrStatus)) return "red";
		return statusTheme(aptOrStatus.status);
	}
	return (
		{
			Confirmed: "blue",
			Pending: "amber",
			Completed: "green",
			Cancelled: "red",
			"No Show": "gray",
		}[aptOrStatus] || "blue"
	);
}

function statusChipClass(aptOrStatus) {
	if (typeof aptOrStatus === "object" && aptOrStatus !== null) {
		if (isAppointmentDelayed(aptOrStatus)) {
			return "bg-surface-red-1 text-ink-red-7 border-outline-red-2";
		}
		return statusChipClass(aptOrStatus.status);
	}
	return (
		{
			Confirmed: "bg-surface-blue-1 text-[#032e92] border-outline-blue-2",
			Pending: "bg-surface-amber-1 text-ink-amber-7 border-outline-amber-2",
			Completed: "bg-surface-green-1 text-ink-green-7 border-outline-green-2",
			Cancelled: "bg-surface-red-1 text-ink-red-7 border-outline-red-2",
			"No Show": "bg-surface-gray-2 text-ink-gray-7 border-outline-gray-2",
		}[aptOrStatus] || "bg-surface-blue-1 text-[#032e92] border-outline-blue-2"
	);
}

async function loadStats() {
	try {
		const data = await crmService.getAppointmentStats();
		if (data) stats.value = data;
	} catch (err) {
		console.warn("Failed to load appointment stats:", err);
	}
}

async function loadAppointments() {
	loading.value = true;
	try {
		const isCal = activeSubView.value === "calendar";
		const res = await crmService.getAppointments({
			page: isCal ? 1 : page.value,
			page_size: isCal ? 100 : pageSize.value,
			search: searchQuery.value.trim(),
			status: statusFilter.value !== "All" ? statusFilter.value : undefined,
			meeting_type: typeFilter.value !== "All" ? typeFilter.value : undefined,
			filter_preset: presetFilter.value,
			from_date: presetFilter.value === "custom" ? customFrom.value : undefined,
			to_date: presetFilter.value === "custom" ? customTo.value : undefined,
		});
		const list =
			res?.appointments || res?.message?.appointments || (Array.isArray(res) ? res : []);
		const total =
			res?.total !== undefined
				? res.total
				: res?.message?.total !== undefined
				? res.message.total
				: list.length;
		appointments.value = list;
		totalCount.value = total;
	} catch (err) {
		console.warn("Failed to load appointments:", err);
		appointments.value = [];
		totalCount.value = 0;
	} finally {
		loading.value = false;
	}
}

function refreshAll() {
	loadStats();
	loadAppointments();
}

watch(
	[
		page,
		pageSize,
		searchQuery,
		statusFilter,
		typeFilter,
		presetFilter,
		customFrom,
		customTo,
		activeSubView,
		() => state.appointmentRefreshKey,
	],
	() => {
		refreshAll();
	},
	{ immediate: true }
);

const calendarDays = computed(() => {
	const year = currentDate.value.getFullYear();
	const month = currentDate.value.getMonth();
	const firstDay = new Date(year, month, 1);
	const lastDay = new Date(year, month + 1, 0);
	const startingDayIndex = firstDay.getDay();
	const totalDays = lastDay.getDate();
	const days = [];

	const prevLast = new Date(year, month, 0).getDate();
	for (let i = startingDayIndex - 1; i >= 0; i--) {
		days.push({ date: new Date(year, month - 1, prevLast - i), isCurrentMonth: false });
	}
	for (let i = 1; i <= totalDays; i++) {
		days.push({ date: new Date(year, month, i), isCurrentMonth: true });
	}
	const remaining = (7 - (days.length % 7)) % 7;
	for (let i = 1; i <= remaining; i++) {
		days.push({ date: new Date(year, month + 1, i), isCurrentMonth: false });
	}
	return days;
});

const weekDays = computed(() => {
	const curr = new Date(currentDate.value);
	const sunday = new Date(curr);
	sunday.setDate(curr.getDate() - curr.getDay());
	const days = [];
	for (let i = 0; i < 7; i++) {
		const d = new Date(sunday);
		d.setDate(sunday.getDate() + i);
		days.push(d);
	}
	return days;
});

const appointmentsByDate = computed(() => {
	const map = {};
	appointments.value.forEach((apt) => {
		if (!apt?.appointment_date) return;
		const d = String(apt.appointment_date).trim().split(" ")[0].split("T")[0];
		if (!d) return;
		if (!map[d]) map[d] = [];
		map[d].push(apt);
	});
	return map;
});

function aptsForDate(d) {
	return appointmentsByDate.value[formatLocalDate(d)] || [];
}

function isTodayStr(d) {
	return (stats.value?.today_date || getIstTodayStr()) === formatLocalDate(d);
}

function handlePrevDate() {
	const p = currentDate.value;
	if (calendarViewMode.value === "month") {
		currentDate.value = new Date(p.getFullYear(), p.getMonth() - 1, 1);
	} else if (calendarViewMode.value === "week") {
		const d = new Date(p);
		d.setDate(d.getDate() - 7);
		currentDate.value = d;
	} else {
		const d = new Date(p);
		d.setDate(d.getDate() - 1);
		currentDate.value = d;
	}
}

function handleNextDate() {
	const p = currentDate.value;
	if (calendarViewMode.value === "month") {
		currentDate.value = new Date(p.getFullYear(), p.getMonth() + 1, 1);
	} else if (calendarViewMode.value === "week") {
		const d = new Date(p);
		d.setDate(d.getDate() + 7);
		currentDate.value = d;
	} else {
		const d = new Date(p);
		d.setDate(d.getDate() + 1);
		currentDate.value = d;
	}
}

function handleToday() {
	currentDate.value = parseLocalDateStr(stats.value?.today_date || getIstTodayStr());
}

function openDetail(apt) {
	selectedAppointment.value = apt;
	isDetailOpen.value = true;
}

function openReschedule(apt) {
	rescheduleTarget.value = apt;
	rescheduleDate.value = apt.appointment_date;
	rescheduleReason.value = "";
	isRescheduleOpen.value = true;
}

function openCancel(apt) {
	cancelTarget.value = apt;
	cancellationReason.value = "";
	isCancelOpen.value = true;
}

watch([isRescheduleOpen, rescheduleDate], async () => {
	if (!isRescheduleOpen.value || !rescheduleDate.value) {
		rescheduleSlots.value = [];
		selectedRescheduleSlot.value = "";
		rescheduleError.value = "";
		return;
	}
	loadingRescheduleSlots.value = true;
	rescheduleError.value = "";
	selectedRescheduleSlot.value = "";
	try {
		const res = await crmService.getAvailableSlots(rescheduleDate.value);
		const result = res?.message || res;
		if (result?.success && Array.isArray(result.slots)) {
			rescheduleSlots.value = result.slots;
			if (result.slots.filter((s) => s.available).length === 0) {
				rescheduleError.value =
					"No available slots on this date. Please pick another date.";
			}
		} else {
			rescheduleSlots.value = [];
			rescheduleError.value = result?.message || "Unable to load slots.";
		}
	} catch {
		rescheduleSlots.value = [];
		rescheduleError.value = "Failed to fetch available slots.";
	} finally {
		loadingRescheduleSlots.value = false;
	}
});

async function handleUpdateStatus(appointmentId, newStatus) {
	try {
		await crmService.updateAppointmentStatus(appointmentId, newStatus);
		toast.success(`Appointment marked as ${newStatus}`);
		refreshAll();
		if (selectedAppointment.value?.name === appointmentId) {
			selectedAppointment.value = { ...selectedAppointment.value, status: newStatus };
		}
	} catch (err) {
		toast.error(err.message || "Failed to update appointment status.");
	}
}

async function confirmReschedule() {
	if (!rescheduleTarget.value || !rescheduleDate.value || !selectedRescheduleSlot.value) return;
	submittingAction.value = true;
	try {
		await crmService.rescheduleAppointment(
			rescheduleTarget.value.name,
			rescheduleDate.value,
			selectedRescheduleSlot.value,
			rescheduleReason.value
		);
		toast.success("Appointment rescheduled");
		isRescheduleOpen.value = false;
		rescheduleTarget.value = null;
		refreshAll();
	} catch (err) {
		toast.error(err.message || "Failed to reschedule appointment.");
	} finally {
		submittingAction.value = false;
	}
}

async function confirmCancel() {
	if (!cancelTarget.value) return;
	submittingAction.value = true;
	try {
		await crmService.cancelAppointment(cancelTarget.value.name, cancellationReason.value);
		toast.success("Appointment cancelled");
		isCancelOpen.value = false;
		cancelTarget.value = null;
		refreshAll();
	} catch (err) {
		toast.error(err.message || "Failed to cancel appointment.");
	} finally {
		submittingAction.value = false;
	}
}

function exportCsv() {
	if (!appointments.value.length) {
		toast.info("No appointments available to export.");
		return;
	}
	const headers = [
		"Appointment ID",
		"Customer Name",
		"Email",
		"Mobile",
		"Lead",
		"Date",
		"Start Time",
		"End Time",
		"Meeting Type",
		"Status",
		"Assigned To",
		"Created From",
	];
	const rows = appointments.value.map((a) => [
		`"${a.name}"`,
		`"${a.customer_name || ""}"`,
		`"${a.email || ""}"`,
		`"${a.mobile_number || ""}"`,
		`"${a.lead || ""}"`,
		`"${a.appointment_date || ""}"`,
		`"${a.start_time || ""}"`,
		`"${a.end_time || ""}"`,
		`"${a.meeting_type || ""}"`,
		`"${a.status || ""}"`,
		`"${a.assigned_to || ""}"`,
		`"${a.created_from || ""}"`,
	]);
	const csvContent =
		"data:text/csv;charset=utf-8," +
		[headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
	const link = document.createElement("a");
	link.setAttribute("href", encodeURI(csvContent));
	link.setAttribute("download", `KNAPS_Appointments_${getIstTodayStr()}.csv`);
	document.body.appendChild(link);
	link.click();
	document.body.removeChild(link);
}

function openExternal(url) {
	window.open(url, "_blank", "noopener,noreferrer");
}
</script>
