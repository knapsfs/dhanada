<template>
  <Dialog
    :open="open"
    title="Log Interaction"
    :message="subtitle"
    icon="lucide-message-square"
    theme="blue"
    size="lg"
    @update:open="emit('update:open', $event)"
  >
    <form id="new-interaction-form" class="space-y-4 pt-1" @submit.prevent="handleSubmit">
      <ErrorMessage v-if="error" :message="error" />

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormControl
          v-model="form.interaction_type"
          type="select"
          label="Touchpoint Type"
          :options="interactionTypes"
        />
        <FormControl
          v-model="form.direction"
          type="select"
          label="Direction"
          :options="directionOptions"
        />
      </div>

      <FormControl
        v-model="form.summary"
        label="Summary / Headline"
        placeholder="e.g. Discussed NPS Tier 1 tax planning & SIF allocation"
        required
      />

      <FormControl
        v-model="form.details"
        type="textarea"
        label="Detailed Discussion & Notes"
        placeholder="Key investor concerns, questions asked, portfolio details mentioned..."
        :rows="3"
      />

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormControl
          v-model="form.outcome"
          label="Call / Meeting Outcome"
          placeholder="e.g. Positive, Requested proposal"
        />
        <FormControl
          v-model="form.next_step"
          label="Next Step"
          placeholder="e.g. Send WhatsApp brochure, Follow up Monday"
        />
      </div>
    </form>

    <template #actions="{ close }">
      <div class="flex items-center justify-end gap-2 w-full">
        <Button variant="outline" theme="gray" label="Cancel" :disabled="submitting" @click="close" />
        <Button
          variant="solid"
          theme="blue"
          type="submit"
          form="new-interaction-form"
          label="Save Interaction"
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

const props = defineProps({
  open: { type: Boolean, default: false },
  relatedLead: { type: Object, default: null },
  relatedClient: { type: Object, default: null },
})

const emit = defineEmits(['update:open', 'logged'])

const interactionTypes = [
  'Phone Call',
  'WhatsApp',
  'In-Person Meeting',
  'Video Call',
  'Email',
  'Note',
]

const directionOptions = [
  { value: 'Outbound', label: 'Outbound (Team reached out)' },
  { value: 'Inbound', label: 'Inbound (Client reached out)' },
]

const form = ref({
  interaction_type: 'Phone Call',
  direction: 'Outbound',
  summary: '',
  details: '',
  outcome: '',
  next_step: '',
})
const submitting = ref(false)
const error = ref('')

const subtitle = computed(() => {
  if (props.relatedLead) return `For Lead: ${props.relatedLead.lead_name || props.relatedLead.name}`
  if (props.relatedClient) return `For Client: ${props.relatedClient.client_name || props.relatedClient.name}`
  return 'Record a touchpoint'
})

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      error.value = ''
      form.value = {
        interaction_type: 'Phone Call',
        direction: 'Outbound',
        summary: '',
        details: '',
        outcome: '',
        next_step: '',
      }
    }
  }
)

async function handleSubmit() {
  if (!form.value.summary.trim()) {
    error.value = 'Please provide a brief interaction summary.'
    return
  }

  submitting.value = true
  error.value = ''
  try {
    const interaction = await crmService.logInteraction({
      ...form.value,
      related_lead: props.relatedLead?.name || null,
      related_client: props.relatedClient?.name || null,
    })
    toast.success('Interaction logged successfully')
    emit('logged', interaction)
    emit('update:open', false)
  } catch (err) {
    error.value = err.message || 'Failed to log interaction.'
  } finally {
    submitting.value = false
  }
}
</script>
