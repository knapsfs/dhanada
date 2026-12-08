<template>
  <Dialog
    :open="open"
    title="Create Task"
    :message="subtitle"
    icon="lucide-list-checks"
    theme="blue"
    size="lg"
    @update:open="emit('update:open', $event)"
  >
    <form id="new-task-form" class="space-y-4 pt-1" @submit.prevent="handleSubmit">
      <ErrorMessage v-if="error" :message="error" />

      <FormControl
        v-model="form.title"
        label="Task Title"
        placeholder="e.g. Call to discuss SIP portfolio reallocation"
        required
      />

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormControl
          v-model="form.activity_type"
          type="select"
          label="Activity Type"
          :options="activityTypes"
        />
        <FormControl
          v-model="form.priority"
          type="select"
          label="Priority"
          :options="['Low', 'Medium', 'High', 'Urgent']"
        />
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormControl v-model="form.due_date" type="date" label="Due Date" required />
        <FormControl v-model="form.due_time" type="time" label="Due Time" />
      </div>

      <FormControl
        v-model="form.description"
        type="textarea"
        label="Task Description / Checklist"
        placeholder="Specific items to review, documents to request, points to mention..."
        :rows="3"
      />
    </form>

    <template #actions="{ close }">
      <div class="flex items-center justify-end gap-2 w-full">
        <Button variant="outline" theme="gray" label="Cancel" :disabled="submitting" @click="close" />
        <Button
          variant="solid"
          theme="blue"
          type="submit"
          form="new-task-form"
          label="Create Task"
          icon-left="lucide-check"
          :loading="submitting"
        />
      </div>
    </template>
  </Dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { Button, Dialog, ErrorMessage, FormControl, toast } from 'frappe-ui'
import { crmService } from '../../services/crmService'
import { getIstTodayStr } from '../../utils/dateUtils'

const props = defineProps({
  open: { type: Boolean, default: false },
  relatedLead: { type: Object, default: null },
  relatedClient: { type: Object, default: null },
})

const emit = defineEmits(['update:open', 'created'])

const activityTypes = [
  'Follow-up Call',
  'In-Person Meeting',
  'Video Consultation',
  'KYC Verification',
  'Document Collection',
  'Renewal Discussion',
  'General',
]

const form = ref({
  title: '',
  activity_type: 'Follow-up Call',
  priority: 'Medium',
  due_date: getIstTodayStr(),
  due_time: '11:00:00',
  description: '',
})
const submitting = ref(false)
const error = ref('')

const subtitle = computed(() => {
  if (props.relatedLead) return `Assigned to Lead: ${props.relatedLead.lead_name || props.relatedLead.name}`
  if (props.relatedClient) return `Assigned to Client: ${props.relatedClient.client_name || props.relatedClient.name}`
  return 'Set a follow-up reminder'
})

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      error.value = ''
      form.value = {
        title: '',
        activity_type: 'Follow-up Call',
        priority: 'Medium',
        due_date: getIstTodayStr(),
        due_time: '11:00:00',
        description: '',
      }
    }
  }
)

async function handleSubmit() {
  if (!form.value.title.trim()) {
    error.value = 'Please provide a task title.'
    return
  }

  submitting.value = true
  error.value = ''
  try {
    const task = await crmService.createTask({
      ...form.value,
      related_lead: props.relatedLead?.name || null,
      related_client: props.relatedClient?.name || null,
    })
    toast.success('Task created successfully')
    emit('created', task)
    emit('update:open', false)
  } catch (err) {
    error.value = err.message || 'Failed to create task.'
  } finally {
    submitting.value = false
  }
}
</script>
