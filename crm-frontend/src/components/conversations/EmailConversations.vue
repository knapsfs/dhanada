<template>
  <div class="space-y-4">
    <!-- Top Header Bar -->
    <div class="flex items-center justify-between gap-3 pb-2.5 border-b border-outline-gray-1 flex-wrap">
      <div class="flex items-center gap-2">
        <span class="w-2 h-2 rounded-full bg-[#032e92]" />
        <h3 class="text-xs font-bold text-ink-gray-9 uppercase">Email Communications</h3>
        <Badge :label="`${totalCount} ${totalCount === 1 ? 'email' : 'emails'}`" theme="gray" variant="subtle" size="sm" />
      </div>

      <div class="flex items-center gap-2">
        <Button
          variant="outline"
          theme="gray"
          size="sm"
          icon-left="lucide-refresh-cw"
          :label="loading ? 'Checking...' : 'Refresh'"
          :loading="loading"
          tooltip="Check mailbox for new replies and refresh conversation"
          @click="handleRefresh"
        />
        <Button
          v-if="!isComposing"
          variant="solid"
          theme="blue"
          size="sm"
          icon-left="lucide-plus"
          label="Compose Email"
          @click="openComposer"
        />
      </div>
    </div>

    <!-- In-App Email Composer -->
    <div
      v-if="isComposing"
      ref="composerEl"
      class="rounded-6 border border-outline-blue-2 bg-surface-blue-1/30 p-4 sm:p-5 space-y-4"
    >
      <div class="flex items-center justify-between pb-3 border-b border-outline-blue-1">
        <div class="flex items-center gap-2.5">
          <div class="w-8 h-8 rounded-4 bg-surface-blue-2 text-[#032e92] flex items-center justify-center">
            <span :class="[inReplyTo ? 'lucide-reply' : 'lucide-mail', 'size-4']" aria-hidden="true" />
          </div>
          <div>
            <h4 class="text-xs font-bold text-ink-gray-9">
              {{ inReplyTo ? 'Reply to Email Thread' : 'Compose New Email' }}
            </h4>
            <p class="text-xs text-ink-gray-6">
              Dispatches via official company mailbox and automatically links to this {{ doctype }}.
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          theme="gray"
          size="xs"
          icon="lucide-x"
          aria-label="Close Composer"
          @click="closeComposer"
        />
      </div>

      <form class="space-y-3 text-xs" @submit.prevent="handleSendEmail">
        <!-- Recipient Row -->
        <div class="flex items-center gap-2">
          <span class="w-14 text-ink-gray-6 font-semibold text-right shrink-0">To:</span>
          <div class="flex-1 bg-surface-base border border-outline-gray-1 rounded-4 px-3 py-1.5 font-mono text-xs flex items-center justify-between">
            <span v-if="contactEmail" class="text-ink-gray-9">{{ contactEmail }}</span>
            <span v-else class="text-ink-red-6 italic">No email address on record</span>
            <Button
              v-if="!showCc"
              variant="ghost"
              theme="blue"
              size="xs"
              label="+ Cc"
              @click="showCc = true"
            />
          </div>
        </div>

        <!-- Optional Cc -->
        <div v-if="showCc" class="flex items-center gap-2">
          <span class="w-14 text-ink-gray-6 font-semibold text-right shrink-0">Cc:</span>
          <TextInput
            v-model="cc"
            variant="outline"
            size="sm"
            class="flex-1"
            placeholder="Optional comma-separated email addresses..."
          />
        </div>

        <!-- Subject -->
        <div class="flex items-center gap-2">
          <span class="w-14 text-ink-gray-6 font-semibold text-right shrink-0">Subject:</span>
          <TextInput
            v-model="subject"
            variant="outline"
            size="sm"
            class="flex-1"
            placeholder="Subject of the email..."
          />
        </div>

        <!-- Body -->
        <Textarea
          v-model="content"
          :rows="6"
          variant="outline"
          placeholder="Type your email message here... HTML and line breaks will be formatted cleanly."
        />

        <Alert
          v-if="sendFeedback.message"
          :theme="sendFeedback.type === 'success' ? 'green' : 'red'"
          :title="sendFeedback.message"
        />

        <div class="flex items-center justify-between pt-1">
          <Button
            variant="outline"
            theme="gray"
            size="sm"
            label="Cancel"
            :disabled="sendingEmail"
            @click="closeComposer"
          />
          <Button
            variant="solid"
            theme="blue"
            size="sm"
            type="submit"
            icon-left="lucide-send"
            label="Send Email"
            :loading="sendingEmail"
            :disabled="!subject.trim() || !content.trim() || !contactEmail"
          />
        </div>
      </form>
    </div>

    <!-- Error State -->
    <Alert
      v-if="error"
      theme="red"
      title="Error loading email conversations"
      :description="error"
      :primary-action="{ label: 'Retry', onClick: () => fetchConversations(page, false) }"
    />

    <!-- Loading Skeletons -->
    <div v-if="loading" class="space-y-3 py-2">
      <div
        v-for="n in 3"
        :key="n"
        class="p-4 rounded-6 border border-outline-gray-1 bg-surface-base space-y-3"
      >
        <div class="flex items-center justify-between">
          <Skeleton class="h-4 w-44" />
          <Skeleton class="h-3 w-24" />
        </div>
        <Skeleton class="h-3 w-56" />
        <Skeleton class="h-3 w-full" />
      </div>
    </div>

    <!-- Empty State -->
    <div
      v-else-if="!error && conversations.length === 0"
      class="py-12 px-4 text-center rounded-6 border border-dashed border-outline-gray-2 bg-surface-gray-1 flex flex-col items-center gap-2"
    >
      <div class="w-12 h-12 rounded-full bg-surface-blue-1 text-[#032e92] flex items-center justify-center">
        <span class="lucide-mail size-5" aria-hidden="true" />
      </div>
      <h4 class="text-xs font-bold text-ink-gray-9">No email conversations yet</h4>
      <p class="text-xs text-ink-gray-6 max-w-sm mx-auto mb-2">
        Incoming emails from
        <strong v-if="contactEmail" class="text-ink-gray-9">{{ contactEmail }}</strong>
        <span v-else>this contact</span>
        and outgoing emails sent via KNAPS CRM will appear here.
      </p>
      <Button
        v-if="!isComposing"
        variant="solid"
        theme="blue"
        size="sm"
        icon-left="lucide-send"
        label="Send First Email"
        @click="openComposer"
      />
    </div>

    <!-- Source Filter -->
    <div
      v-if="!loading && conversations.length > 0 && availableSources.length > 1"
      class="flex items-center gap-1.5 flex-wrap pt-1"
    >
      <span class="text-xs font-semibold text-ink-gray-6 mr-1">Filter Source:</span>
      <Button
        :variant="sourceFilter === 'all' ? 'solid' : 'subtle'"
        :theme="sourceFilter === 'all' ? 'blue' : 'gray'"
        size="xs"
        :label="`All Sources (${conversations.length})`"
        @click="sourceFilter = 'all'"
      />
      <Button
        v-for="src in availableSources"
        :key="src"
        :variant="sourceFilter === src ? 'solid' : 'subtle'"
        :theme="sourceFilter === src ? 'blue' : 'gray'"
        size="xs"
        :label="`${src} (${conversations.filter((c) => c.origin_label === src).length})`"
        @click="sourceFilter = src"
      />
    </div>

    <!-- Conversation List -->
    <div v-if="!loading && displayedConversations.length > 0" class="space-y-3.5">
      <div
        v-for="email in displayedConversations"
        :key="email.name || `${email.communication_date}-${email.subject}`"
        :class="[
          'rounded-6 border transition-all bg-surface-base shadow-sm',
          isSentEmail(email) ? 'border-outline-blue-2' : 'border-outline-green-2',
        ]"
      >
        <!-- Card Header -->
        <div class="p-4 border-b border-outline-gray-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="flex items-start gap-3 min-w-0">
            <div
              :class="[
                'w-8 h-8 rounded-4 flex items-center justify-center shrink-0',
                isSentEmail(email)
                  ? 'bg-surface-blue-1 text-[#032e92] border border-outline-blue-2'
                  : 'bg-surface-green-1 text-ink-green-6 border border-outline-green-2',
              ]"
            >
              <span :class="[isSentEmail(email) ? 'lucide-send' : 'lucide-inbox', 'size-4']" aria-hidden="true" />
            </div>

            <div class="min-w-0">
              <div class="flex items-center gap-1.5 flex-wrap">
                <Badge
                  :label="isSentEmail(email) ? 'Outgoing' : 'Incoming'"
                  :theme="isSentEmail(email) ? 'blue' : 'green'"
                  variant="subtle"
                  size="sm"
                />
                <Badge
                  v-if="email.origin_label"
                  :label="email.origin_label"
                  theme="violet"
                  variant="subtle"
                  size="sm"
                />
                <Badge
                  v-if="hasEmailAttachments(email)"
                  :label="attachmentLabel(email)"
                  theme="gray"
                  variant="outline"
                  size="sm"
                >
                  <template #prefix>
                    <span class="lucide-paperclip size-3" aria-hidden="true" />
                  </template>
                </Badge>
              </div>
              <h4 class="text-xs sm:text-sm font-bold text-ink-gray-9 mt-1 truncate">
                {{ (email.subject || '').trim() || '(No Subject)' }}
              </h4>
            </div>
          </div>

          <div class="flex items-center gap-1.5 text-xs text-ink-gray-5 shrink-0">
            <span class="lucide-clock size-3" aria-hidden="true" />
            <span>{{ formatContactDate(email.communication_date) }}</span>
          </div>
        </div>

        <!-- From / To + Reply -->
        <div class="px-4 py-2 bg-surface-gray-1 text-xs text-ink-gray-6 border-b border-outline-gray-1 flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-x-4 gap-y-1 min-w-0">
            <div class="truncate max-w-full">
              <span class="font-semibold">From: </span>
              <span class="text-ink-gray-9 font-mono">{{ (email.sender || '').trim() || 'Unknown Sender' }}</span>
            </div>
            <div class="truncate max-w-full">
              <span class="font-semibold">To: </span>
              <span class="text-ink-gray-9 font-mono">{{ (email.recipients || '').trim() || 'Unknown Recipient' }}</span>
            </div>
          </div>

          <Button
            variant="ghost"
            theme="blue"
            size="xs"
            icon-left="lucide-reply"
            label="Reply"
            @click="handleReply(email)"
          />
        </div>

        <!-- Message Body -->
        <div class="p-4">
          <div
            :class="[
              'relative transition-all',
              isLongEmail(email) && !expandedMap[emailKey(email)] ? 'max-h-36 overflow-hidden' : '',
            ]"
          >
            <p
              v-if="viewModeMap[emailKey(email)] === 'plain' || (!email.content && email.text_content)"
              class="text-xs text-ink-gray-9 whitespace-pre-wrap break-words leading-relaxed"
            >
              {{ (email.text_content || '').trim() || plainPreview(email) || '(Empty message body)' }}
            </p>
            <div
              v-else-if="email.content"
              class="text-xs text-ink-gray-9 leading-relaxed overflow-x-auto [&_a]:text-[#032e92] [&_a]:underline [&_table]:border-collapse [&_table]:w-full [&_td]:border [&_td]:border-outline-gray-1 [&_td]:p-1.5 [&_th]:border [&_th]:border-outline-gray-1 [&_th]:p-1.5 [&_th]:bg-surface-gray-1"
              v-html="sanitizeHtml(email.content)"
            />
            <p v-else class="text-xs italic text-ink-gray-5">(No message content provided)</p>

            <div
              v-if="isLongEmail(email) && !expandedMap[emailKey(email)]"
              class="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-white to-transparent pointer-events-none"
            />
          </div>

          <div class="mt-3 pt-3 border-t border-outline-gray-1 flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <Button
                v-if="isLongEmail(email)"
                variant="ghost"
                theme="blue"
                size="xs"
                :icon-right="expandedMap[emailKey(email)] ? 'lucide-chevron-up' : 'lucide-chevron-down'"
                :label="expandedMap[emailKey(email)] ? 'Show Less' : 'Show Full Message'"
                @click="toggleExpand(email)"
              />
              <Button
                v-if="email.content && email.text_content"
                variant="ghost"
                theme="gray"
                size="xs"
                icon-left="lucide-file-text"
                :label="viewModeMap[emailKey(email)] === 'plain' ? 'HTML View' : 'Plain Text'"
                @click="togglePlainMode(email)"
              />
            </div>

            <div v-if="Array.isArray(email.attachments) && email.attachments.length > 0" class="flex items-center gap-1.5 flex-wrap">
              <Button
                v-for="(att, idx) in email.attachments"
                :key="att.name || idx"
                :href="att.file_url || '#'"
                variant="outline"
                theme="gray"
                size="xs"
                icon-left="lucide-paperclip"
                :label="att.file_name || 'Attachment'"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Pagination: Load More -->
    <div v-if="!loading && hasMore" class="pt-2 text-center">
      <Button
        variant="outline"
        theme="gray"
        size="sm"
        :label="`Load More Conversations (${conversations.length} of ${totalCount})`"
        :loading="loadingMore"
        @click="fetchConversations(page + 1, true)"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, nextTick } from 'vue'
import DOMPurify from 'dompurify'
import { Alert, Badge, Button, Skeleton, TextInput, Textarea, toast } from 'frappe-ui'
import { crmService } from '../../services/crmService'
import { formatContactDate } from '../../utils/crmContactUtils'

const props = defineProps({
  doctype: { type: String, required: true },
  docName: { type: String, required: true },
  contactEmail: { type: String, default: '' },
  initialConversations: { type: Array, default: null },
  initialTotal: { type: Number, default: 0 },
  initialHasMore: { type: Boolean, default: false },
  autoFocusComposer: { type: Boolean, default: false },
})

const emit = defineEmits(['countChange'])

const conversations = ref(props.initialConversations || [])
const totalCount = ref(props.initialTotal)
const hasMore = ref(props.initialHasMore)
const page = ref(1)
const loading = ref(props.initialConversations === null)
const loadingMore = ref(false)
const error = ref('')

const isComposing = ref(props.autoFocusComposer)
const subject = ref('')
const content = ref('')
const cc = ref('')
const showCc = ref(false)
const inReplyTo = ref(null)
const sendingEmail = ref(false)
const sendFeedback = ref({ type: '', message: '' })
const sourceFilter = ref('all')

const expandedMap = reactive({})
const viewModeMap = reactive({})
const composerEl = ref(null)
const pageLength = 20

const availableSources = computed(() =>
  Array.from(new Set(conversations.value.map((c) => c.origin_label).filter(Boolean)))
)

const displayedConversations = computed(() =>
  sourceFilter.value === 'all'
    ? conversations.value
    : conversations.value.filter((c) => c.origin_label === sourceFilter.value)
)

function emailKey(email) {
  return email.name || `${email.communication_date}-${email.subject}`
}

function isSentEmail(email) {
  return (email.sent_or_received || '').toLowerCase() === 'sent'
}

function plainPreview(email) {
  const rawHtml = (email.content || '').trim()
  const rawText = (email.text_content || '').trim()
  return rawText || rawHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

function isLongEmail(email) {
  const preview = plainPreview(email)
  return preview.length > 280 || (email.content && email.content.length > 400)
}

function hasEmailAttachments(email) {
  return Boolean(email.has_attachment || (Array.isArray(email.attachments) && email.attachments.length > 0))
}

function attachmentLabel(email) {
  const len = Array.isArray(email.attachments) ? email.attachments.length : 0
  return len > 0 ? `${len} attachment${len > 1 ? 's' : ''}` : 'Attachment'
}

function sanitizeHtml(dirtyHtml) {
  if (!dirtyHtml || typeof dirtyHtml !== 'string') return ''
  return DOMPurify.sanitize(dirtyHtml, {
    USE_PROFILES: { html: true },
    ADD_ATTR: ['target', 'rel'],
  })
}

function toggleExpand(email) {
  const key = emailKey(email)
  expandedMap[key] = !expandedMap[key]
}

function togglePlainMode(email) {
  const key = emailKey(email)
  viewModeMap[key] = viewModeMap[key] === 'plain' ? 'auto' : 'plain'
}

async function fetchConversations(targetPage = 1, append = false, sync = false) {
  if (append) {
    loadingMore.value = true
  } else {
    loading.value = true
  }
  error.value = ''
  try {
    const res = await crmService.getConversations(props.doctype, props.docName, targetPage, pageLength, sync)
    const incoming = Array.isArray(res.conversations) ? res.conversations : []
    const total = typeof res.total_count === 'number' ? res.total_count : incoming.length
    const more = Boolean(res.has_more)

    conversations.value = append ? [...conversations.value, ...incoming] : incoming
    totalCount.value = total
    hasMore.value = more
    page.value = targetPage
    emit('countChange', total)
  } catch (err) {
    error.value = err.message || 'Failed to load email conversations.'
  } finally {
    loading.value = false
    loadingMore.value = false
  }
}

watch(
  () => [props.docName, props.doctype],
  () => {
    if (!props.docName) return
    if (props.initialConversations && props.initialConversations.length > 0 && page.value === 1) {
      conversations.value = props.initialConversations
      totalCount.value = props.initialTotal
      hasMore.value = props.initialHasMore
      loading.value = false
    } else {
      fetchConversations(1, false)
    }
  },
  { immediate: true }
)

watch(
  () => props.autoFocusComposer,
  (val) => {
    if (val) {
      isComposing.value = true
    }
  }
)

function openComposer() {
  isComposing.value = true
  inReplyTo.value = null
  sendFeedback.value = { type: '', message: '' }
}

function closeComposer() {
  isComposing.value = false
  inReplyTo.value = null
  sendFeedback.value = { type: '', message: '' }
}

function handleReply(email) {
  isComposing.value = true
  const prevSubj = email.subject || ''
  subject.value = prevSubj.toLowerCase().startsWith('re:') ? prevSubj : `Re: ${prevSubj}`
  inReplyTo.value = email.name
  sendFeedback.value = { type: '', message: '' }
  nextTick(() => {
    composerEl.value?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  })
}

async function handleSendEmail() {
  if (!subject.value.trim() || !content.value.trim()) {
    sendFeedback.value = { type: 'error', message: 'Subject and message body are required.' }
    return
  }
  if (!props.contactEmail) {
    sendFeedback.value = {
      type: 'error',
      message: `This ${props.doctype} does not have a registered email address.`,
    }
    return
  }

  sendingEmail.value = true
  sendFeedback.value = { type: '', message: '' }
  try {
    await crmService.sendEmail({
      doctype: props.doctype,
      name: props.docName,
      subject: subject.value.trim(),
      content: content.value.trim(),
      cc: cc.value.trim() || undefined,
      in_reply_to: inReplyTo.value || undefined,
    })
    toast.success('Email sent and recorded successfully')
    subject.value = ''
    content.value = ''
    cc.value = ''
    inReplyTo.value = null
    isComposing.value = false
    await fetchConversations(1, false)
  } catch (err) {
    sendFeedback.value = {
      type: 'error',
      message: err.message || 'Failed to send email. Check SMTP configuration.',
    }
  } finally {
    sendingEmail.value = false
  }
}

function handleRefresh() {
  fetchConversations(1, false, true)
}
</script>
