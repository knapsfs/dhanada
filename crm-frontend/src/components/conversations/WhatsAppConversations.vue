<template>
  <div class="space-y-4">
    <!-- Header Bar -->
    <div class="flex items-center justify-between gap-3 pb-2.5 border-b border-outline-gray-1 flex-wrap">
      <div class="flex items-center gap-2 flex-wrap">
        <span class="w-2.5 h-2.5 rounded-full bg-surface-green-6" />
        <h3 class="text-xs font-bold text-ink-gray-9 uppercase">WhatsApp Communications</h3>
        <Badge :label="`${totalCount} ${totalCount === 1 ? 'message' : 'messages'}`" theme="gray" variant="subtle" size="sm" />
        <Badge v-if="phoneToUse" :label="`+${phoneToUse}`" theme="green" variant="outline" size="sm">
          <template #prefix>
            <span class="lucide-phone size-3" aria-hidden="true" />
          </template>
        </Badge>
      </div>

      <div class="flex items-center gap-2 flex-wrap">
        <Tooltip
          :text="
            isSessionActive
              ? `Customer service session open until ${sessionExpiresAt || '24 hours'}`
              : 'Outside 24-hour service window. Meta requires approved WhatsApp templates.'
          "
        >
          <Badge
            :label="isSessionActive ? '24h Session Open' : 'Template Window'"
            :theme="isSessionActive ? 'green' : 'amber'"
            variant="subtle"
            size="sm"
          >
            <template #prefix>
              <span :class="[isSessionActive ? 'lucide-clock' : 'lucide-shield-alert', 'size-3']" aria-hidden="true" />
            </template>
          </Badge>
        </Tooltip>

        <Button
          variant="outline"
          theme="gray"
          size="sm"
          icon-left="lucide-refresh-cw"
          label="Refresh"
          :loading="loading"
          @click="fetchConversations(1, false)"
        />
        <Button
          variant="solid"
          theme="green"
          size="sm"
          icon-left="lucide-file-text"
          label="Templates"
          @click="openTemplatePicker()"
        />
      </div>
    </div>

    <!-- Source Filter -->
    <div
      v-if="!loading && messages.length > 0 && availableSources.length > 1"
      class="flex items-center gap-1.5 flex-wrap"
    >
      <span class="text-xs font-semibold text-ink-gray-6 mr-1">Filter Source:</span>
      <Button
        :variant="sourceFilter === 'all' ? 'solid' : 'subtle'"
        :theme="sourceFilter === 'all' ? 'green' : 'gray'"
        size="xs"
        :label="`All Sources (${messages.length})`"
        @click="sourceFilter = 'all'"
      />
      <Button
        v-for="src in availableSources"
        :key="src"
        :variant="sourceFilter === src ? 'solid' : 'subtle'"
        :theme="sourceFilter === src ? 'green' : 'gray'"
        size="xs"
        :label="`${src} (${messages.filter((m) => m.origin_label === src).length})`"
        @click="sourceFilter = src"
      />
    </div>

    <!-- Provider Config Advisory -->
    <Alert
      v-if="!providerConfigured"
      theme="amber"
      title="WhatsApp API Integration Ready"
      description="Meta WhatsApp Cloud API credentials (phone_number_id and whatsapp_access_token) can be registered in Dhanada Settings. Outbound messages sent from KNAPS CRM are tracked and queued."
    />

    <Alert
      v-if="feedback.message"
      :theme="feedback.type === 'success' ? 'green' : feedback.type === 'warning' ? 'amber' : 'red'"
      :title="feedback.message"
      dismissible
      @dismiss="feedback = { type: '', message: '' }"
    />

    <Alert
      v-if="error"
      theme="red"
      title="Error Loading WhatsApp History"
      :description="error"
      :primary-action="{ label: 'Retry', onClick: () => fetchConversations(1, false) }"
    />

    <!-- Chat Container -->
    <div class="rounded-6 border border-outline-gray-1 bg-[#f7f9fc] flex flex-col h-[460px] overflow-hidden shadow-sm">
      <div ref="scrollAreaEl" class="flex-1 p-4 sm:p-5 overflow-y-auto space-y-2.5">
        <div v-if="loading" class="h-full flex flex-col items-center justify-center py-16 gap-2 text-ink-gray-5">
          <Spinner class="size-6 text-ink-green-6" />
          <p class="text-xs font-semibold">Loading WhatsApp conversations...</p>
        </div>

        <div
          v-else-if="messages.length === 0"
          class="h-full flex flex-col items-center justify-center text-center p-6 space-y-3"
        >
          <div class="w-12 h-12 rounded-full bg-surface-green-1 text-ink-green-6 flex items-center justify-center">
            <span class="lucide-message-circle size-6" aria-hidden="true" />
          </div>
          <div>
            <h4 class="text-xs font-bold text-ink-gray-9">No WhatsApp messages yet</h4>
            <p class="text-xs text-ink-gray-6 max-w-sm mx-auto mt-1">
              Start communicating with {{ contactName || 'this contact' }} via integrated WhatsApp.
            </p>
          </div>
          <Button
            variant="solid"
            theme="green"
            size="sm"
            label="Send Welcome Template"
            @click="openTemplatePicker('knaps_welcome')"
          />
        </div>

        <template v-else>
          <div v-if="hasMore" class="text-center py-2">
            <Button
              variant="outline"
              theme="gray"
              size="xs"
              label="Load Older Messages"
              :loading="loadingMore"
              @click="fetchConversations(page + 1, true)"
            />
          </div>

          <div
            v-for="msg in displayedMessages"
            :key="msg.name || msg.message_id || msg.creation"
            :class="['flex w-full', isOutbound(msg) ? 'justify-end' : 'justify-start']"
          >
            <div
              :class="[
                'max-w-[85%] sm:max-w-[75%] rounded-6 px-4 py-3 shadow-sm',
                isOutbound(msg)
                  ? 'bg-[#032e92] text-white'
                  : 'bg-surface-base text-ink-gray-9 border border-outline-gray-1',
              ]"
            >
              <div class="flex items-center gap-1.5 flex-wrap mb-1">
                <Badge
                  v-if="isTemplateMsg(msg)"
                  :label="`Template · ${msg.template_name || 'Official'}`"
                  :theme="isOutbound(msg) ? 'blue' : 'violet'"
                  variant="subtle"
                  size="sm"
                />
                <Badge
                  v-if="msg.origin_label"
                  :label="msg.origin_label"
                  :theme="isOutbound(msg) ? 'blue' : 'gray'"
                  variant="subtle"
                  size="sm"
                />
              </div>

              <p class="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap break-words">
                {{ msg.content || '' }}
              </p>

              <div
                :class="[
                  'flex items-center justify-end gap-1.5 mt-1 text-[10px]',
                  isOutbound(msg) ? 'text-blue-200' : 'text-ink-gray-5',
                ]"
              >
                <span>{{ msg.sent_at_formatted || msg.creation || '' }}</span>
                <template v-if="isOutbound(msg)">
                  <span
                    v-if="msg.status === 'Read'"
                    class="lucide-check-check size-3 text-cyan-300"
                    title="Read"
                  />
                  <span
                    v-else-if="msg.status === 'Delivered'"
                    class="lucide-check-check size-3 text-gray-300"
                    title="Delivered"
                  />
                  <span
                    v-else-if="msg.status === 'Queued'"
                    class="lucide-clock size-3 text-amber-300"
                    title="Queued"
                  />
                  <span
                    v-else-if="msg.status === 'Failed'"
                    class="lucide-alert-triangle size-3 text-red-300"
                    :title="msg.error_message || 'Failed'"
                  />
                  <span v-else class="lucide-check size-3 text-gray-300" title="Sent" />
                </template>
              </div>

              <div
                v-if="msg.status === 'Failed' && msg.error_message"
                class="mt-1.5 pt-1.5 border-t border-red-400/30 text-[10px] text-red-200"
              >
                {{ msg.error_message }}
              </div>
            </div>
          </div>
        </template>
      </div>

      <!-- Message Composer Area -->
      <div class="p-3 bg-surface-base border-t border-outline-gray-1 shrink-0 space-y-2">
        <div
          v-if="!isSessionActive"
          class="px-3 py-1.5 bg-surface-amber-1 rounded-5 border border-outline-amber-2 text-xs text-ink-amber-7 flex items-center justify-between gap-2"
        >
          <span class="flex items-center gap-1.5">
            <span class="lucide-shield-alert size-3.5" aria-hidden="true" />
            <span>24h window closed. Use an approved template for best delivery.</span>
          </span>
          <Button
            variant="ghost"
            theme="gray"
            size="xs"
            label="Choose Template"
            @click="openTemplatePicker()"
          />
        </div>

        <form class="flex items-end gap-2" @submit.prevent="handleSendMessage">
          <div class="flex-1">
            <Textarea
              v-model="messageText"
              :rows="2"
              variant="outline"
              :disabled="sending || !phoneToUse"
              :placeholder="
                phoneToUse
                  ? `Type a message to +${phoneToUse} (Press Enter to send)...`
                  : 'No mobile number available for this contact...'
              "
              @keydown.enter.exact.prevent="handleSendMessage"
            />
          </div>

          <div class="flex items-center gap-1.5 pb-1">
            <Tooltip text="Send WhatsApp Template">
              <Button
                variant="outline"
                theme="gray"
                size="md"
                icon="lucide-file-text"
                aria-label="Send WhatsApp Template"
                @click="openTemplatePicker()"
              />
            </Tooltip>
            <Button
              variant="solid"
              theme="green"
              size="md"
              type="submit"
              icon-left="lucide-send"
              label="Send"
              :loading="sending"
              :disabled="!messageText.trim() || !phoneToUse"
            />
          </div>
        </form>
      </div>
    </div>

    <!-- Approved WhatsApp Templates Dialog -->
    <Dialog
      v-model:open="isTemplateModalOpen"
      title="Approved WhatsApp Templates"
      message="Compliant with Meta WhatsApp Business policies"
      icon="lucide-file-text"
      theme="green"
      size="lg"
    >
      <div class="space-y-4 pt-1">
        <FormControl
          v-model="selectedTemplate"
          type="select"
          label="Select Template"
          :options="templateSelectOptions"
          @update:modelValue="onTemplateChange"
        />

        <template v-if="currentTemplateObj">
          <div
            v-if="Array.isArray(currentTemplateObj.params) && currentTemplateObj.params.length > 0"
            class="space-y-2.5"
          >
            <FormLabel label="Template Parameters" />
            <FormControl
              v-for="param in currentTemplateObj.params"
              :key="param"
              v-model="templateParamValues[param]"
              :label="param"
              :placeholder="`Enter ${param}...`"
            />
          </div>

          <div>
            <span class="block text-xs font-bold text-ink-gray-7 uppercase mb-1.5">Preview</span>
            <div class="bg-surface-green-1 border border-outline-green-2 rounded-5 p-3.5 text-xs text-ink-gray-9 leading-relaxed">
              {{ templatePreview }}
            </div>
          </div>
        </template>
      </div>

      <template #actions="{ close }">
        <div class="flex items-center justify-end gap-2 w-full">
          <Button variant="outline" theme="gray" label="Cancel" :disabled="sending" @click="close" />
          <Button
            variant="solid"
            theme="green"
            icon-left="lucide-send"
            label="Send Template"
            :loading="sending"
            :disabled="!currentTemplateObj || !phoneToUse"
            @click="handleSendTemplate"
          />
        </div>
      </template>
    </Dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, nextTick } from 'vue'
import { Alert, Badge, Button, Dialog, FormControl, FormLabel, Spinner, Textarea, Tooltip, toast } from 'frappe-ui'
import { crmService } from '../../services/crmService'

const props = defineProps({
  doctype: { type: String, required: true },
  docName: { type: String, required: true },
  recipientPhone: { type: String, default: '' },
  contactName: { type: String, default: '' },
  initialMessages: { type: Array, default: null },
  initialTotal: { type: Number, default: 0 },
  initialHasMore: { type: Boolean, default: false },
})

const emit = defineEmits(['countChange'])

const messages = ref(props.initialMessages || [])
const totalCount = ref(props.initialTotal)
const hasMore = ref(props.initialHasMore)
const page = ref(1)
const loading = ref(props.initialMessages === null)
const loadingMore = ref(false)
const error = ref('')
const sourceFilter = ref('all')

const isSessionActive = ref(false)
const sessionExpiresAt = ref(null)
const templates = ref([])
const providerConfigured = ref(true)
const phoneToUse = ref(props.recipientPhone)

const messageText = ref('')
const selectedTemplate = ref('')
const templateParamValues = reactive({})
const isTemplateModalOpen = ref(false)
const sending = ref(false)
const feedback = ref({ type: '', message: '' })
const scrollAreaEl = ref(null)
const pageLength = 50

const availableSources = computed(() =>
  Array.from(new Set(messages.value.map((m) => m.origin_label).filter(Boolean)))
)

const displayedMessages = computed(() =>
  sourceFilter.value === 'all'
    ? messages.value
    : messages.value.filter((m) => m.origin_label === sourceFilter.value)
)

const templateSelectOptions = computed(() =>
  templates.value.map((tpl) => ({
    label: `${tpl.label || tpl.name} (${tpl.category || 'Template'})`,
    value: tpl.name,
  }))
)

const currentTemplateObj = computed(() =>
  templates.value.find((t) => t.name === selectedTemplate.value)
)

const templatePreview = computed(() => {
  if (!currentTemplateObj.value) return ''
  let text = currentTemplateObj.value.body_template || ''
  ;(currentTemplateObj.value.params || []).forEach((p, idx) => {
    const val = templateParamValues[p] || `{${p}}`
    text = text.replace(`{${idx}}`, val)
  })
  return text
})

function isOutbound(msg) {
  return (msg.direction || '').toLowerCase() === 'outbound'
}

function isTemplateMsg(msg) {
  return (msg.message_type || '').toLowerCase() === 'template'
}

function scrollToBottom() {
  nextTick(() => {
    if (scrollAreaEl.value) {
      scrollAreaEl.value.scrollTop = scrollAreaEl.value.scrollHeight
    }
  })
}

async function fetchConversations(targetPage = 1, append = false) {
  if (append) {
    loadingMore.value = true
  } else {
    loading.value = true
  }
  error.value = ''
  try {
    const res = await crmService.getWhatsAppConversations(
      props.doctype,
      props.docName,
      targetPage,
      pageLength
    )
    const incoming = Array.isArray(res.messages) ? res.messages : []
    const total = typeof res.total_count === 'number' ? res.total_count : incoming.length
    const more = Boolean(res.has_more)

    messages.value = append ? [...incoming, ...messages.value] : incoming
    if (!append) scrollToBottom()

    totalCount.value = total
    hasMore.value = more
    page.value = targetPage
    isSessionActive.value = Boolean(res.is_session_active)
    sessionExpiresAt.value = res.session_expires_at
    if (Array.isArray(res.templates) && res.templates.length > 0) {
      templates.value = res.templates
    }
    if (typeof res.provider_configured === 'boolean') {
      providerConfigured.value = res.provider_configured
    }
    if (res.recipient_phone) {
      phoneToUse.value = res.recipient_phone
    }
    emit('countChange', total)
  } catch (err) {
    error.value = err.message || 'Failed to load WhatsApp conversations.'
  } finally {
    loading.value = false
    loadingMore.value = false
  }
}

watch(
  () => [props.docName, props.doctype],
  () => {
    if (props.docName) {
      phoneToUse.value = props.recipientPhone
      fetchConversations(1, false)
    }
  },
  { immediate: true }
)

function initTemplateParams(tpl) {
  Object.keys(templateParamValues).forEach((k) => delete templateParamValues[k])
  if (!tpl) return
  ;(tpl.params || []).forEach((p) => {
    const low = p.toLowerCase()
    templateParamValues[p] =
      low.includes('customer') || low.includes('client') || low.includes('name')
        ? props.contactName || ''
        : ''
  })
}

function openTemplatePicker(tplName = '') {
  const tpl = templates.value.find((t) => t.name === tplName) || templates.value[0]
  if (tpl) {
    selectedTemplate.value = tpl.name
    initTemplateParams(tpl)
  }
  isTemplateModalOpen.value = true
}

function onTemplateChange(tplName) {
  const tpl = templates.value.find((t) => t.name === tplName)
  initTemplateParams(tpl)
}

async function handleSendMessage() {
  if (!messageText.value.trim()) return
  if (!phoneToUse.value) {
    feedback.value = {
      type: 'error',
      message: `This ${props.doctype} does not have a registered mobile number.`,
    }
    return
  }

  sending.value = true
  feedback.value = { type: '', message: '' }
  try {
    const res = await crmService.sendWhatsAppMessage({
      doctype: props.doctype,
      name: props.docName,
      message: messageText.value.trim(),
    })
    messageText.value = ''
    if (res.warning) {
      feedback.value = { type: 'warning', message: res.warning }
      toast.warning(res.warning)
    } else {
      feedback.value = { type: 'success', message: 'WhatsApp message dispatched successfully!' }
      toast.success('WhatsApp message sent')
    }
    await fetchConversations(1, false)
  } catch (err) {
    feedback.value = { type: 'error', message: err.message || 'Failed to send WhatsApp message.' }
  } finally {
    sending.value = false
  }
}

async function handleSendTemplate() {
  if (!currentTemplateObj.value || !phoneToUse.value) return
  sending.value = true
  feedback.value = { type: '', message: '' }
  try {
    const paramsList = (currentTemplateObj.value.params || []).map(
      (paramName) => templateParamValues[paramName] || ''
    )
    const res = await crmService.sendWhatsAppMessage({
      doctype: props.doctype,
      name: props.docName,
      template_name: currentTemplateObj.value.name,
      template_params: paramsList,
    })
    isTemplateModalOpen.value = false
    if (res.warning) {
      feedback.value = { type: 'warning', message: res.warning }
      toast.warning(res.warning)
    } else {
      const msg = `Template "${currentTemplateObj.value.label || currentTemplateObj.value.name}" dispatched!`
      feedback.value = { type: 'success', message: msg }
      toast.success(msg)
    }
    await fetchConversations(1, false)
  } catch (err) {
    feedback.value = { type: 'error', message: err.message || 'Failed to send WhatsApp template.' }
  } finally {
    sending.value = false
  }
}
</script>
