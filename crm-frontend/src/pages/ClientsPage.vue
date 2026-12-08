<template>
  <div class="crm-card overflow-hidden flex flex-col">
    <!-- Top Search Bar -->
    <div class="p-4 sm:p-5 border-b border-outline-gray-1 flex items-center justify-between gap-4 flex-wrap">
      <div class="flex-1 min-w-[240px] max-w-md">
        <TextInput
          v-model="searchTerm"
          type="search"
          size="md"
          variant="outline"
          placeholder="Search by client name, mobile, PAN, or email..."
        >
          <template #prefix>
            <span class="lucide-search size-3.5 text-ink-gray-5" aria-hidden="true" />
          </template>
        </TextInput>
      </div>

      <div class="text-xs font-semibold text-ink-gray-6">
        Showing <strong class="text-ink-gray-9">{{ filteredClients.length }}</strong> Clients
      </div>
    </div>

    <!-- Clients List (frappe-ui/list) -->
    <div class="overflow-x-auto">
      <div class="min-w-[980px]">
        <List :columns="clientColumns" divider="full" class="list-row-px-5">
          <ListHeader class="bg-surface-gray-1 text-xs font-bold text-ink-gray-6 uppercase py-2.5">
            <ListHeaderCell>Client</ListHeaderCell>
            <ListHeaderCell>Contact</ListHeaderCell>
            <ListHeaderCell>PAN &amp; KYC</ListHeaderCell>
            <ListHeaderCell>Family Role</ListHeaderCell>
            <ListHeaderCell>Category</ListHeaderCell>
            <ListHeaderCell>Status</ListHeaderCell>
            <ListHeaderCell class="justify-end">Actions</ListHeaderCell>
          </ListHeader>

          <div v-if="filteredClients.length === 0" class="py-12 text-center text-xs text-ink-gray-5 font-medium">
            {{ state.loading ? 'Loading clients...' : 'No clients found in records.' }}
          </div>

          <ListRows v-else :items="filteredClients" row-key="name">
            <template #default="{ item: client }">
              <ListRow :value="client.name" class="py-3 text-xs hover:bg-surface-blue-1/40 transition-colors">
                <ListCell class="cursor-pointer" @click="router.push(`/clients/${encodeURIComponent(client.name)}`)">
                  <div class="flex items-start gap-2.5 min-w-0">
                    <Avatar :label="client.client_name || client.name" size="md" shape="circle" theme="blue" class="mt-0.5 shrink-0" />
                    <div class="min-w-0">
                      <div class="text-[13px] font-bold text-ink-gray-9 hover:text-[#032e92] transition-colors truncate">
                        {{ client.client_name }}
                      </div>
                      <div class="flex items-center gap-1.5 mt-0.5 flex-wrap">
                        <span class="text-[11px] text-ink-gray-5 font-medium">{{ client.name }}</span>
                        <Badge
                          v-if="contactInfo(client).isOverdue"
                          :label="contactInfo(client).label"
                          theme="amber"
                          variant="subtle"
                          size="sm"
                        >
                          <template #prefix>
                            <span class="lucide-alert-triangle size-3" aria-hidden="true" />
                          </template>
                        </Badge>
                        <span v-else class="text-[11px] text-ink-gray-5">· {{ contactInfo(client).label }}</span>
                      </div>
                      <p v-if="client.latest_remark" class="text-xs text-ink-gray-6 italic mt-1 line-clamp-1 max-w-xs">
                        <span class="font-semibold not-italic text-ink-gray-9">Remark: </span>{{ client.latest_remark }}
                      </p>
                    </div>
                  </div>
                </ListCell>

                <ListCell class="cursor-pointer" @click="router.push(`/clients/${encodeURIComponent(client.name)}`)">
                  <div class="min-w-0">
                    <div class="font-semibold text-ink-gray-9">{{ client.mobile_no || '—' }}</div>
                    <div class="text-xs text-ink-gray-6 truncate">{{ client.email || '' }}</div>
                  </div>
                </ListCell>

                <ListCell class="cursor-pointer" @click="router.push(`/clients/${encodeURIComponent(client.name)}`)">
                  <div>
                    <div class="font-mono text-xs font-bold text-ink-gray-9 mb-1">
                      {{ client.pan || 'PAN Pending' }}
                    </div>
                    <Badge
                      :label="`KYC: ${client.kyc_status || 'Pending'}`"
                      :theme="client.kyc_status === 'Verified' ? 'green' : 'amber'"
                      variant="subtle"
                      size="sm"
                    />
                  </div>
                </ListCell>

                <ListCell class="cursor-pointer" @click="router.push(`/clients/${encodeURIComponent(client.name)}`)">
                  <span v-if="client.family" class="inline-flex items-center gap-1.5 font-semibold text-ink-gray-9">
                    <span class="lucide-users size-3.5 text-[#032e92]" aria-hidden="true" />
                    <span>{{ client.family_role || 'Member' }}</span>
                  </span>
                  <span v-else class="text-ink-gray-6">Individual</span>
                </ListCell>

                <ListCell class="cursor-pointer" @click="router.push(`/clients/${encodeURIComponent(client.name)}`)">
                  <Badge :label="client.investor_category || 'Retail'" theme="gray" variant="subtle" size="sm" />
                </ListCell>

                <ListCell class="cursor-pointer" @click="router.push(`/clients/${encodeURIComponent(client.name)}`)">
                  <Badge
                    :label="client.client_status || 'Active'"
                    :theme="client.client_status === 'Active' ? 'green' : 'gray'"
                    variant="subtle"
                    size="md"
                  />
                </ListCell>

                <ListCell class="justify-end">
                  <div class="flex items-center justify-end gap-1">
                    <Tooltip text="Send Form Workflow">
                      <Button
                        variant="subtle"
                        theme="green"
                        size="xs"
                        icon="lucide-send"
                        aria-label="Send Form Workflow"
                        @click="selectedClientForForm = client; isFormModalOpen = true"
                      />
                    </Tooltip>
                    <Tooltip text="Record / View Contact Remark">
                      <Button
                        variant="subtle"
                        theme="blue"
                        size="xs"
                        icon="lucide-message-square"
                        aria-label="Contact Remark"
                        @click="openRemarkDialog(client)"
                      />
                    </Tooltip>
                    <Tooltip v-if="cleanMobile(client.mobile_no)" text="Call Client">
                      <Button
                        :href="`tel:${cleanMobile(client.mobile_no)}`"
                        variant="subtle"
                        theme="gray"
                        size="xs"
                        icon="lucide-phone"
                        aria-label="Call Client"
                      />
                    </Tooltip>
                    <Tooltip v-if="cleanMobile(client.mobile_no)" text="WhatsApp Conversations">
                      <Button
                        variant="subtle"
                        theme="green"
                        size="xs"
                        icon="lucide-message-circle"
                        aria-label="WhatsApp Conversations"
                        @click="selectedClientForWhatsApp = client; isWhatsAppModalOpen = true"
                      />
                    </Tooltip>
                    <Tooltip text="Email Conversations & Compose">
                      <Button
                        variant="subtle"
                        theme="blue"
                        size="xs"
                        icon="lucide-mail"
                        aria-label="Email Conversations"
                        @click="selectedClientForEmails = client; isEmailModalOpen = true"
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

    <!-- Remark Dialog -->
    <Dialog
      v-model:open="isRemarkModalOpen"
      :title="selectedClientForRemark?.client_name || 'Contact Remark'"
      :message="selectedClientForRemark?.name || ''"
      icon="lucide-message-square"
      theme="blue"
      size="lg"
    >
      <div v-if="selectedClientForRemark" class="space-y-4 pt-1">
        <Badge
          :label="contactInfo(selectedClientForRemark).label"
          :theme="
            contactInfo(selectedClientForRemark).isOverdue
              ? 'amber'
              : contactInfo(selectedClientForRemark).status === 'never_contacted'
                ? 'gray'
                : 'blue'
          "
          variant="subtle"
          size="md"
        />

        <div class="bg-surface-gray-1 rounded-5 p-3.5 border border-outline-gray-1 text-xs">
          <span class="text-[10px] font-bold text-ink-gray-6 uppercase block mb-1">Current Latest Remark</span>
          <template v-if="selectedClientForRemark.latest_remark">
            <p class="text-ink-gray-9 font-medium leading-relaxed whitespace-pre-wrap">
              "{{ selectedClientForRemark.latest_remark }}"
            </p>
            <div class="mt-3 pt-2 border-t border-outline-gray-1 flex items-center justify-between gap-3 text-xs text-ink-gray-6 flex-wrap">
              <span>Contacted by: <strong class="text-ink-gray-9">{{ selectedClientForRemark.last_contacted_by || 'Unknown' }}</strong></span>
              <span>{{ formatContactDate(selectedClientForRemark.last_contacted_on) }}</span>
            </div>
          </template>
          <p v-else class="text-ink-gray-5 italic">No contact remark recorded yet.</p>
        </div>

        <Alert
          v-if="remarkFeedback.message"
          :theme="remarkFeedback.type === 'success' ? 'green' : 'red'"
          :title="remarkFeedback.message"
        />

        <form id="client-remark-form" class="space-y-3" @submit.prevent="saveClientRemark">
          <FormControl
            v-model="remarkText"
            type="textarea"
            label="Record New Contact Remark"
            placeholder="Enter client portfolio review notes, follow-up call, or discussion outcome..."
            :rows="3"
          />
        </form>
      </div>

      <template #actions="{ close }">
        <div class="flex items-center justify-end gap-2 w-full">
          <Button variant="outline" theme="gray" label="Close" @click="close" />
          <Button
            variant="solid"
            theme="blue"
            type="submit"
            form="client-remark-form"
            icon-left="lucide-save"
            label="Save Remark"
            :loading="savingRemark"
            :disabled="!remarkText.trim()"
          />
        </div>
      </template>
    </Dialog>

    <!-- Send Form Dialog -->
    <SendFormDialog
      v-model:open="isFormModalOpen"
      :record="selectedClientForForm || {}"
      reference-doctype="Client"
    />

    <!-- Email Conversations Dialog -->
    <Dialog
      v-model:open="isEmailModalOpen"
      :title="`Email Conversations · ${selectedClientForEmails?.client_name || ''}`"
      :message="selectedClientForEmails?.email || selectedClientForEmails?.name || ''"
      icon="lucide-mail"
      theme="blue"
      size="4xl"
    >
      <div v-if="selectedClientForEmails" class="max-h-[70vh] overflow-y-auto pr-1 pt-1">
        <EmailConversations
          doctype="Client"
          :doc-name="selectedClientForEmails.name"
          :contact-email="selectedClientForEmails.email"
          :auto-focus-composer="true"
        />
      </div>
      <template #actions="{ close }">
        <div class="flex justify-end w-full">
          <Button variant="outline" theme="gray" label="Close" @click="close" />
        </div>
      </template>
    </Dialog>

    <!-- WhatsApp Conversations Dialog -->
    <Dialog
      v-model:open="isWhatsAppModalOpen"
      :title="`WhatsApp Conversations · ${selectedClientForWhatsApp?.client_name || ''}`"
      :message="selectedClientForWhatsApp?.mobile_no ? `+${selectedClientForWhatsApp.mobile_no}` : selectedClientForWhatsApp?.name || ''"
      icon="lucide-message-circle"
      theme="green"
      size="4xl"
    >
      <div v-if="selectedClientForWhatsApp" class="max-h-[70vh] overflow-y-auto pr-1 pt-1">
        <WhatsAppConversations
          doctype="Client"
          :doc-name="selectedClientForWhatsApp.name"
          :recipient-phone="selectedClientForWhatsApp.mobile_no"
          :contact-name="selectedClientForWhatsApp.client_name"
        />
      </div>
      <template #actions="{ close }">
        <div class="flex justify-end w-full">
          <Button variant="outline" theme="gray" label="Close" @click="close" />
        </div>
      </template>
    </Dialog>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Alert, Avatar, Badge, Button, Dialog, FormControl, TextInput, Tooltip, toast } from 'frappe-ui'
import { List, ListCell, ListHeader, ListHeaderCell, ListRow, ListRows } from 'frappe-ui/list'
import { useCrmStore } from '../composables/useCrmStore'
import { crmService } from '../services/crmService'
import { formatContactDate, getContactStatus } from '../utils/crmContactUtils'
import SendFormDialog from '../components/modals/SendFormDialog.vue'
import EmailConversations from '../components/conversations/EmailConversations.vue'
import WhatsAppConversations from '../components/conversations/WhatsAppConversations.vue'

const router = useRouter()
const { state, handleClientUpdated } = useCrmStore()

const clientColumns = [
  'minmax(220px, 2fr)',
  'minmax(175px, 1.4fr)',
  'minmax(145px, 1.2fr)',
  '120px',
  '105px',
  '95px',
  '175px',
]

const searchTerm = ref('')
const selectedClientForRemark = ref(null)
const isRemarkModalOpen = ref(false)
const remarkText = ref('')
const savingRemark = ref(false)
const remarkFeedback = ref({ type: '', message: '' })

const selectedClientForForm = ref(null)
const isFormModalOpen = ref(false)
const selectedClientForEmails = ref(null)
const isEmailModalOpen = ref(false)
const selectedClientForWhatsApp = ref(null)
const isWhatsAppModalOpen = ref(false)

const filteredClients = computed(() => {
  const q = (searchTerm.value || state.searchQuery).trim().toLowerCase()
  if (!q) return state.clients
  return state.clients.filter(
    (c) =>
      (c.client_name && c.client_name.toLowerCase().includes(q)) ||
      (c.email && c.email.toLowerCase().includes(q)) ||
      (c.mobile_no && c.mobile_no.includes(q)) ||
      (c.pan && c.pan.toLowerCase().includes(q)) ||
      (c.name && c.name.toLowerCase().includes(q))
  )
})

function contactInfo(client) {
  return getContactStatus(client.last_contacted_on, client.days_since_contact, client.is_contact_overdue)
}

function cleanMobile(val) {
  return val ? String(val).replace(/\D/g, '') : ''
}

function openRemarkDialog(client) {
  selectedClientForRemark.value = client
  remarkText.value = ''
  remarkFeedback.value = { type: '', message: '' }
  isRemarkModalOpen.value = true
}

async function saveClientRemark() {
  if (!remarkText.value.trim() || !selectedClientForRemark.value) return
  savingRemark.value = true
  remarkFeedback.value = { type: '', message: '' }
  try {
    const res = await crmService.saveContactRemark('Client', selectedClientForRemark.value.name, remarkText.value.trim())
    const updatedClient = {
      ...selectedClientForRemark.value,
      latest_remark: res.latest_remark,
      last_contacted_by: res.last_contacted_by,
      last_contacted_on: res.last_contacted_on,
      days_since_contact: res.days_since_contact,
      is_contact_overdue: res.is_contact_overdue,
    }
    selectedClientForRemark.value = updatedClient
    remarkText.value = ''
    remarkFeedback.value = { type: 'success', message: 'Latest remark and contact timestamp saved successfully!' }
    toast.success('Contact remark saved')
    handleClientUpdated(updatedClient)
  } catch (err) {
    remarkFeedback.value = { type: 'error', message: err.message || 'Failed to save remark' }
  } finally {
    savingRemark.value = false
  }
}
</script>
