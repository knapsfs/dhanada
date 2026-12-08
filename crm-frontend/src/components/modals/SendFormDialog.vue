<template>
  <Dialog
    :open="open"
    title="Send Form Workflow"
    :message="`To: ${recipientName} (${referenceDoctype})`"
    icon="lucide-link"
    theme="blue"
    size="xl"
    @update:open="emit('update:open', $event)"
  >
    <div class="space-y-5 pt-1 max-h-[70vh] overflow-y-auto pr-1">
      <Alert
        v-if="feedback.message"
        :theme="feedback.type === 'success' ? 'green' : 'red'"
        :title="feedback.message"
      />

      <!-- 1. Select Form Workflow -->
      <div class="space-y-2">
        <FormLabel label="1. Select Form Workflow" />
        <RadioGroup
          :model-value="selectedWorkflow"
          padded
          class="space-y-2"
          @update:modelValue="selectWorkflow"
        >
          <Radio
            v-for="wf in workflows"
            :key="wf.id"
            :value="wf.id"
            class="w-full"
          >
            <template #label>
              <div class="flex items-center gap-2 flex-wrap">
                <span :class="[wf.icon, 'size-3.5 text-[#032e92] shrink-0']" aria-hidden="true" />
                <span class="font-bold text-ink-gray-9">{{ wf.title }}</span>
                <Badge :label="wf.badge" :theme="wf.badgeTheme" variant="subtle" size="sm" />
              </div>
            </template>
            <template #description>
              <span>{{ wf.subtitle }}</span>
            </template>
          </Radio>
        </RadioGroup>
      </div>

      <!-- Link Validity Duration -->
      <div class="flex items-center justify-between bg-surface-gray-1 p-3 rounded-5 border border-outline-gray-1 text-xs">
        <span class="font-semibold text-ink-gray-9">Link Validity Duration:</span>
        <div class="w-40">
          <Select
            v-model="expiresInDays"
            :options="validityOptions"
            :disabled="Boolean(generatedResult)"
            variant="outline"
            size="sm"
          />
        </div>
      </div>

      <!-- Email Delivery Options -->
      <div v-if="!generatedResult">
        <div
          v-if="recipientEmail"
          class="bg-surface-blue-1/60 border border-outline-blue-2 rounded-6 p-3.5 space-y-2.5"
        >
          <Checkbox
            v-model="sendEmailDirectly"
            :label="`Send form link directly to customer's email (${recipientEmail})`"
          />
          <TextInput
            v-if="sendEmailDirectly"
            v-model="customEmailMessage"
            variant="outline"
            size="sm"
            placeholder="Add an optional personal message in the email..."
          />
        </div>
        <Alert
          v-else
          theme="amber"
          title="No email on record"
          description="Link will be generated for 1-click copy and WhatsApp sharing."
        />
      </div>

      <!-- Generate Button OR Result Display -->
      <Button
        v-if="!generatedResult"
        variant="solid"
        theme="blue"
        size="md"
        class="w-full"
        :icon-left="sendEmailDirectly && recipientEmail ? 'lucide-send' : 'lucide-link'"
        :label="
          sendEmailDirectly && recipientEmail
            ? 'Generate & Send Form Link to Customer'
            : 'Generate Customer Form Link'
        "
        :loading="generating"
        @click="handleGenerateLink"
      />

      <div v-else class="space-y-4 pt-2">
        <Divider />
        <div class="space-y-1.5">
          <FormLabel label="Secure Customer Link (Expiring Token)" />
          <div class="flex items-center gap-2">
            <TextInput v-model="generatedResult.form_url" readonly variant="outline" size="sm" class="flex-1 font-mono" />
            <Button
              :variant="copied ? 'solid' : 'solid'"
              :theme="copied ? 'green' : 'blue'"
              size="sm"
              :icon-left="copied ? 'lucide-check' : 'lucide-copy'"
              :label="copied ? 'Copied!' : 'Copy'"
              @click="handleCopyLink"
            />
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <Button
            :href="whatsAppShareUrl"
            variant="subtle"
            theme="green"
            size="sm"
            icon-left="lucide-message-circle"
            label="Share via WhatsApp"
            class="w-full"
          />
          <Button
            :href="generatedResult.form_url"
            variant="outline"
            theme="gray"
            size="sm"
            icon-left="lucide-external-link"
            label="Open Form Preview"
            class="w-full"
          />
        </div>

        <div
          v-if="recipientEmail"
          class="bg-surface-gray-1 p-3.5 rounded-6 border border-outline-gray-1 space-y-2.5"
        >
          <div class="flex items-center justify-between text-xs">
            <span class="font-bold text-ink-gray-9 flex items-center gap-1.5">
              <span class="lucide-mail size-3.5 text-[#032e92]" aria-hidden="true" />
              <span>Email: {{ recipientEmail }}</span>
            </span>
            <Badge v-if="generatedResult.email_sent" label="Sent" theme="green" variant="subtle" size="sm" />
          </div>
          <TextInput
            v-model="customEmailMessage"
            variant="outline"
            size="sm"
            placeholder="Optional message to include in email..."
          />
          <Button
            variant="outline"
            theme="blue"
            size="sm"
            class="w-full"
            icon-left="lucide-send"
            :label="generatedResult.email_sent ? 'Resend Link via Email' : 'Send Link via Email'"
            :loading="sendingEmail"
            @click="handleSendEmail"
          />
        </div>
      </div>
    </div>

    <template #actions="{ close }">
      <div class="flex justify-end w-full">
        <Button variant="outline" theme="gray" label="Close" @click="close" />
      </div>
    </template>
  </Dialog>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import {
  Alert,
  Badge,
  Button,
  Checkbox,
  Dialog,
  Divider,
  FormLabel,
  Radio,
  RadioGroup,
  Select,
  TextInput,
  toast,
} from 'frappe-ui'
import { crmService } from '../../services/crmService'

const props = defineProps({
  open: { type: Boolean, default: false },
  record: { type: Object, default: () => ({}) },
  referenceDoctype: { type: String, default: 'Lead' },
})

const emit = defineEmits(['update:open', 'formSent'])

const workflows = [
  {
    id: 'risk_profiler',
    title: 'Risk Profiler Only',
    subtitle: '5-question assessment to determine investor risk profile and score.',
    icon: 'lucide-shield-check',
    badge: 'Questionnaire Only',
    badgeTheme: 'amber',
  },
  {
    id: 'client_onboarding',
    title: 'Client Onboarding Only',
    subtitle: 'Personal KYC, nominee with minor/guardian logic, and bank details.',
    icon: 'lucide-id-card',
    badge: 'Onboarding Only',
    badgeTheme: 'blue',
  },
  {
    id: 'combined_onboarding',
    title: 'Combined Risk Profiler + Onboarding',
    subtitle: 'Single integrated journey weaving risk questions directly into personal & financial steps.',
    icon: 'lucide-layers',
    badge: 'Recommended',
    badgeTheme: 'green',
  },
]

const validityOptions = [
  { label: '3 Days', value: 3 },
  { label: '7 Days (Standard)', value: 7 },
  { label: '14 Days', value: 14 },
  { label: '30 Days', value: 30 },
]

const selectedWorkflow = ref('combined_onboarding')
const expiresInDays = ref(7)
const sendEmailDirectly = ref(false)
const customEmailMessage = ref('')
const generating = ref(false)
const sendingEmail = ref(false)
const generatedResult = ref(null)
const copied = ref(false)
const feedback = ref({ type: '', message: '' })

const recipientName = computed(
  () =>
    props.record?.lead_name ||
    props.record?.client_name ||
    `${props.record?.first_name || ''} ${props.record?.last_name || ''}`.trim() ||
    'Customer'
)
const recipientEmail = computed(() => (props.record?.email || '').trim().toLowerCase())
const recipientPhone = computed(() => props.record?.mobile_no || '')

const whatsAppShareUrl = computed(() => {
  if (!generatedResult.value?.form_url) return '#'
  const wfLabel =
    selectedWorkflow.value === 'risk_profiler'
      ? 'Risk Profiler'
      : selectedWorkflow.value === 'client_onboarding'
        ? 'Client Onboarding'
        : 'Client Onboarding & Risk Profiler'
  const text = encodeURIComponent(
    `Hello ${recipientName.value},\n\nPlease complete your ${wfLabel} form with KNAPS using this secure link:\n${generatedResult.value.form_url}\n\nRegards,\nTeam KNAPS`
  )
  const phone = recipientPhone.value.replace(/\D/g, '')
  return `https://api.whatsapp.com/send?phone=${phone.startsWith('91') ? phone : `91${phone}`}&text=${text}`
})

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      selectedWorkflow.value = 'combined_onboarding'
      expiresInDays.value = 7
      sendEmailDirectly.value = Boolean(recipientEmail.value)
      customEmailMessage.value = ''
      generatedResult.value = null
      copied.value = false
      feedback.value = { type: '', message: '' }
    }
  }
)

function selectWorkflow(id) {
  selectedWorkflow.value = id
  generatedResult.value = null
}

async function handleGenerateLink() {
  generating.value = true
  feedback.value = { type: '', message: '' }
  try {
    const res = await crmService.generateFormLink(
      props.referenceDoctype,
      props.record.name,
      selectedWorkflow.value,
      Number(expiresInDays.value),
      sendEmailDirectly.value && Boolean(recipientEmail.value),
      customEmailMessage.value
    )
    generatedResult.value = res
    const msg = res.email_sent
      ? `Form link generated and sent to ${res.email_recipient || recipientEmail.value}!`
      : 'Secure token and form link generated successfully!'
    feedback.value = { type: 'success', message: msg }
    toast.success(msg)
    emit('formSent', res)
  } catch (err) {
    feedback.value = { type: 'error', message: err.message || 'Failed to generate form link.' }
  } finally {
    generating.value = false
  }
}

function handleCopyLink() {
  if (!generatedResult.value?.form_url) return
  navigator.clipboard?.writeText(generatedResult.value.form_url)
  copied.value = true
  toast.success('Form URL copied to clipboard')
  setTimeout(() => {
    copied.value = false
  }, 2500)
}

async function handleSendEmail() {
  if (!generatedResult.value?.token) return
  sendingEmail.value = true
  feedback.value = { type: '', message: '' }
  try {
    await crmService.sendFormEmail(generatedResult.value.token, customEmailMessage.value)
    const msg = `Form link successfully dispatched to ${recipientEmail.value}!`
    feedback.value = { type: 'success', message: msg }
    toast.success(msg)
  } catch (err) {
    feedback.value = { type: 'error', message: err.message || 'Failed to dispatch email.' }
  } finally {
    sendingEmail.value = false
  }
}
</script>
