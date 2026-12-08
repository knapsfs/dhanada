<template>
  <Dialog
    :open="open"
    title="Schedule New Appointment"
    message="Book a meeting directly with a lead or client"
    icon="lucide-calendar-days"
    theme="blue"
    size="2xl"
    @update:open="emit('update:open', $event)"
  >
    <form id="new-appointment-form" class="space-y-4 pt-1 max-h-[70vh] overflow-y-auto pr-1" @submit.prevent="handleSubmit">
      <ErrorMessage v-if="error" :message="error" />

      <Alert
        v-if="success"
        theme="green"
        title="Appointment scheduled successfully! Syncing calendar..."
      />

      <!-- Optional Lead Selector -->
      <div
        v-if="leads.length > 0 && !preselectedLead"
        class="p-3 rounded-5 bg-surface-blue-1/70 border border-outline-blue-2 space-y-1.5"
      >
        <div class="flex items-center justify-between">
          <FormLabel label="Link to Existing Lead (Optional)" />
          <Button
            v-if="selectedLeadId"
            variant="ghost"
            theme="blue"
            size="xs"
            label="Clear Selection"
            @click="clearLeadSelection"
          />
        </div>
        <Combobox
          v-model="selectedLeadId"
          :options="leadSelectOptions"
          trigger="button"
          placeholder="Search & choose a lead (optional)..."
          variant="outline"
          size="sm"
          @update:modelValue="handleLeadChange"
        />
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormControl
          v-model="customerName"
          label="Customer Name"
          placeholder="e.g. Rajesh Kumar"
          required
        />
        <FormControl
          v-model="mobileNumber"
          type="tel"
          label="Mobile Number"
          placeholder="10-digit mobile"
          required
        />
      </div>

      <FormControl
        v-model="email"
        type="email"
        label="Email Address"
        placeholder="rajesh@example.com"
      />

      <!-- Meeting Type -->
      <div class="space-y-1.5">
        <FormLabel label="Meeting Type" />
        <TabButtons
          v-model="meetingType"
          :options="meetingTypes"
          fluid
          variant="subtle"
          size="sm"
        />
      </div>

      <!-- Date & Slots -->
      <div class="space-y-3">
        <DatePicker
          v-model="appointmentDate"
          label="Appointment Date"
          :min="minDate"
          variant="outline"
          size="sm"
          :clearable="false"
          placeholder="Select date"
          required
        />

        <div>
          <div class="flex items-center justify-between mb-1.5">
            <FormLabel label="Available Time Slots" required />
            <LoadingText v-if="loadingSlots" text="Loading slots..." />
          </div>

          <div
            v-if="loadingSlots"
            class="py-8 flex flex-col items-center justify-center gap-2 border border-dashed border-outline-gray-2 rounded-5 bg-surface-gray-1"
          >
            <Spinner class="size-5 text-[#032e92]" />
            <p class="text-xs text-ink-gray-5">Checking calendar availability...</p>
          </div>

          <div
            v-else-if="slots.length === 0"
            class="py-6 text-center text-xs text-ink-gray-5 border border-dashed border-outline-gray-2 rounded-5 bg-surface-gray-1"
          >
            No available slots for this date. Please select another date.
          </div>

          <div
            v-else
            class="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto p-1.5 border border-outline-gray-1 rounded-5 bg-surface-gray-1"
          >
            <template v-for="slot in slots" :key="slot.start_time">
              <Tooltip v-if="!slot.available && slot.reason" :text="slot.reason">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  theme="gray"
                  disabled
                  :label="slot.display_label"
                  class="w-full justify-between opacity-60"
                />
              </Tooltip>
              <Button
                v-else
                type="button"
                size="sm"
                :variant="startTime === slot.start_time ? 'solid' : 'outline'"
                :theme="startTime === slot.start_time ? 'blue' : 'gray'"
                :disabled="!slot.available"
                :label="slot.display_label"
                :icon-right="startTime === slot.start_time ? 'lucide-check' : undefined"
                class="w-full justify-between"
                @click="startTime = slot.start_time"
              />
            </template>
          </div>
        </div>
      </div>

      <FormControl
        v-model="meetingNotes"
        type="textarea"
        label="Agenda / Discussion Notes (Optional)"
        placeholder="e.g. Portfolio review, Mutual Funds consultation..."
        :rows="2"
      />
    </form>

    <template #actions="{ close }">
      <div class="flex items-center justify-end gap-2 w-full">
        <Button variant="outline" theme="gray" label="Cancel" :disabled="submitting" @click="close" />
        <Button
          variant="solid"
          theme="blue"
          type="submit"
          form="new-appointment-form"
          label="Confirm Appointment"
          icon-left="lucide-check"
          :loading="submitting"
          :disabled="!startTime || !customerName.trim()"
        />
      </div>
    </template>
  </Dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import {
  Alert,
  Button,
  Combobox,
  DatePicker,
  Dialog,
  ErrorMessage,
  FormControl,
  FormLabel,
  LoadingText,
  Spinner,
  TabButtons,
  Tooltip,
  toast,
} from 'frappe-ui'
import { crmService } from '../../services/crmService'
import { formatLocalDate, getIstTodayStr } from '../../utils/dateUtils'

const props = defineProps({
  open: { type: Boolean, default: false },
  leads: { type: Array, default: () => [] },
  preselectedLead: { type: Object, default: null },
  preselectedDate: { type: String, default: null },
})

const emit = defineEmits(['update:open', 'created'])

const meetingTypes = [
  { value: 'Online', label: 'Online (Meet/Zoom)', iconLeft: 'lucide-video' },
  { value: 'Phone Call', label: 'Phone Call', iconLeft: 'lucide-phone' },
  { value: 'In Person', label: 'In Person', iconLeft: 'lucide-building-2' },
]

const selectedLeadId = ref(null)
const customerName = ref('')
const email = ref('')
const mobileNumber = ref('')
const meetingType = ref('Online')
const appointmentDate = ref(getIstTodayStr())
const startTime = ref('')
const meetingNotes = ref('')

const slots = ref([])
const loadingSlots = ref(false)
const submitting = ref(false)
const error = ref('')
const success = ref(false)

const minDate = computed(() => getIstTodayStr())

const leadSelectOptions = computed(() =>
  props.leads.map((l) => ({
    label: `${l.lead_name || l.name}${l.mobile_no ? ` (${l.mobile_no})` : ''}${l.status ? ` • ${l.status}` : ''}`,
    value: l.name,
  }))
)

function clearLeadSelection() {
  selectedLeadId.value = null
  customerName.value = ''
  email.value = ''
  mobileNumber.value = ''
}

function handleLeadChange(leadId) {
  if (!leadId) {
    clearLeadSelection()
    return
  }
  const found = props.leads.find((l) => l.name === leadId)
  if (found) {
    customerName.value = found.lead_name || ''
    email.value = found.email || ''
    mobileNumber.value = found.mobile_no || ''
  }
}

async function fetchSlotsForDate() {
  if (!props.open || !appointmentDate.value) return
  loadingSlots.value = true
  startTime.value = ''
  error.value = ''
  try {
    const res = await crmService.getAvailableSlots(appointmentDate.value)
    const result = res?.message || res
    slots.value = Array.isArray(result?.slots) ? result.slots : []
  } catch (err) {
    console.warn('Failed to fetch slots:', err)
    slots.value = []
  } finally {
    loadingSlots.value = false
  }
}

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      error.value = ''
      success.value = false
      if (props.preselectedLead) {
        selectedLeadId.value = props.preselectedLead.name || ''
        customerName.value = props.preselectedLead.lead_name || ''
        email.value = props.preselectedLead.email || ''
        mobileNumber.value = props.preselectedLead.mobile_no || ''
      } else {
        clearLeadSelection()
      }
      meetingNotes.value = ''
      startTime.value = ''
      meetingType.value = 'Online'
      appointmentDate.value = props.preselectedDate
        ? formatLocalDate(props.preselectedDate)
        : getIstTodayStr()
      fetchSlotsForDate()
    }
  }
)

watch(appointmentDate, () => {
  if (props.open) {
    fetchSlotsForDate()
  }
})

async function handleSubmit() {
  error.value = ''
  if (!customerName.value.trim()) {
    error.value = 'Please provide the customer name.'
    return
  }
  const cleanPhone = mobileNumber.value.replace(/\D/g, '')
  if (!cleanPhone || cleanPhone.length < 10) {
    error.value = 'Please provide a valid 10-digit mobile number.'
    return
  }
  if (!appointmentDate.value) {
    error.value = 'Please choose an appointment date.'
    return
  }
  if (!startTime.value) {
    error.value = 'Please select an available time slot.'
    return
  }

  submitting.value = true
  try {
    const res = await crmService.createAppointment({
      customer_name: customerName.value.trim(),
      email: email.value.trim(),
      mobile_number: cleanPhone,
      appointment_date: appointmentDate.value,
      start_time: startTime.value,
      meeting_type: meetingType.value,
      lead: selectedLeadId.value || undefined,
      meeting_notes: meetingNotes.value.trim(),
    })
    success.value = true
    toast.success('Appointment scheduled successfully')
    emit('created', res?.appointment || res)
    emit('update:open', false)
  } catch (err) {
    error.value = err.message || 'Failed to schedule appointment. The slot may already be reserved.'
  } finally {
    submitting.value = false
  }
}
</script>
