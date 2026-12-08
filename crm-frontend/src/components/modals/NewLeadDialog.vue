<template>
  <Dialog
    :open="open"
    title="Create New Lead"
    message="Add prospect directly to the KNAPS pipeline"
    icon="lucide-user-plus"
    theme="blue"
    size="lg"
    @update:open="emit('update:open', $event)"
  >
    <form id="new-lead-form" class="space-y-4 pt-1" @submit.prevent="handleSubmit">
      <ErrorMessage v-if="error" :message="error" />

      <FormControl
        v-model="form.lead_name"
        label="Full Name"
        placeholder="e.g. Ramesh Sharma"
        required
      />

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormControl
          v-model="form.mobile_no"
          type="tel"
          label="Mobile Number"
          placeholder="e.g. 9876543210"
          required
        />
        <FormControl
          v-model="form.email"
          type="email"
          label="Email Address"
          placeholder="name@example.com"
        />
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormControl
          v-model="form.product_interest"
          type="select"
          label="Goal / Product of Interest"
          :options="productOptions"
          placeholder="Select product..."
        />
        <FormControl
          v-model="form.source"
          type="select"
          label="Acquisition Source"
          :options="sourceOptions"
          placeholder="Select source..."
        />
      </div>

      <FormControl
        v-model="form.notes"
        type="textarea"
        label="Initial Notes / Goal Requirements"
        placeholder="Client goals, preferred time to call, portfolio size..."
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
          form="new-lead-form"
          label="Create Lead"
          icon-left="lucide-plus"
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
  defaultStage: { type: String, default: 'New' },
  sources: { type: Array, default: () => [] },
  products: { type: Array, default: () => [] },
})

const emit = defineEmits(['update:open', 'created'])

const form = ref({
  lead_name: '',
  mobile_no: '',
  email: '',
  product_interest: 'Long-term wealth creation',
  source: 'Manual',
  notes: '',
})
const submitting = ref(false)
const error = ref('')

const productOptions = computed(() =>
  props.products.length > 0
    ? props.products
    : [
        'Long-term wealth creation',
        'Short-term goal (3-5 years)',
        'Regular income',
        'Marriage/ education/ buying house',
        'Retirement planning',
        'Mutual Funds (Lumpsum / SIP)',
        'Specialized Investment Fund (SIF)',
        'NPS (National Pension System)',
        'General Financial Services',
        'Other',
      ]
)

const sourceOptions = computed(() =>
  props.sources.length > 0
    ? props.sources
    : ['Manual', 'Website Form', 'Website Chatbot', 'WhatsApp', 'Referral']
)

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      error.value = ''
      form.value = {
        lead_name: '',
        mobile_no: '',
        email: '',
        product_interest: productOptions.value[0] || 'Long-term wealth creation',
        source: sourceOptions.value.includes('Manual') ? 'Manual' : sourceOptions.value[0] || 'Manual',
        notes: '',
      }
    }
  }
)

async function handleSubmit() {
  if (!form.value.lead_name.trim()) {
    error.value = 'Please enter the lead full name.'
    return
  }
  const cleanPhone = String(form.value.mobile_no || '').replace(/\D/g, '')
  if (!cleanPhone || cleanPhone.length < 10) {
    error.value = 'Please enter a valid 10-digit mobile number.'
    return
  }

  submitting.value = true
  error.value = ''
  try {
    const newLead = await crmService.createLead(form.value)
    if (props.defaultStage && props.defaultStage !== 'New' && newLead?.name) {
      await crmService.updateLeadStatus(newLead.name, props.defaultStage).catch(() => null)
      newLead.status = props.defaultStage
    }
    toast.success(`Lead "${newLead.lead_name || form.value.lead_name}" created`)
    emit('created', newLead)
    emit('update:open', false)
  } catch (err) {
    error.value = err.message || 'Failed to create lead. Please check inputs.'
  } finally {
    submitting.value = false
  }
}
</script>
