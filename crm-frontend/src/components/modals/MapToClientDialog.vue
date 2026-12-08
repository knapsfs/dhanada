<template>
  <Dialog
    :open="open"
    title="Map to Existing Client"
    :message="`Link ${leadData?.lead_name || ''} (${leadData?.product_interest || 'General Opportunity'}) to an existing client profile`"
    icon="lucide-link"
    theme="blue"
    size="2xl"
    @update:open="emit('update:open', $event)"
  >
    <div class="space-y-4 pt-1 max-h-[68vh] overflow-y-auto pr-1">
      <!-- Success Result -->
      <div v-if="successResult" class="py-8 text-center space-y-4">
        <div class="w-14 h-14 mx-auto rounded-full bg-surface-green-2 text-ink-green-6 flex items-center justify-center">
          <span class="lucide-check-circle-2 size-7" aria-hidden="true" />
        </div>
        <div>
          <h4 class="text-base font-bold text-ink-gray-9">Successfully Mapped!</h4>
          <p class="text-xs text-ink-gray-6 mt-1 max-w-md mx-auto">
            Lead <strong class="text-ink-gray-9">{{ leadData?.lead_name }}</strong> is now linked to
            client <strong class="text-ink-gray-9">{{ successResult.client_name }}</strong> ({{
              successResult.client_id
            }}).
          </p>
        </div>
        <div class="flex items-center justify-center gap-2.5 pt-2">
          <Button
            variant="solid"
            theme="blue"
            label="Open Client Profile"
            icon-right="lucide-external-link"
            @click="openClient"
          />
          <Button variant="outline" theme="gray" label="Stay on Lead" @click="emit('update:open', false)" />
        </div>
      </div>

      <!-- Confirmation Screen -->
      <div v-else-if="confirming && selectedClient" class="space-y-4">
        <Alert
          theme="amber"
          title="Confirm Client Mapping"
          :description="`Map ${leadData?.product_interest || 'Opportunity'} to ${selectedClient.client_name} (${selectedClient.name}). Lead interaction history stays preserved while conversations aggregate on the client profile.`"
        />

        <div class="p-4 rounded-6 border border-outline-blue-2 bg-surface-blue-1/40 space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <Avatar :label="selectedClient.client_name" size="sm" theme="blue" />
              <div>
                <h4 class="text-sm font-bold text-ink-gray-9">{{ selectedClient.client_name }}</h4>
                <p class="text-xs text-ink-gray-5 font-mono">{{ selectedClient.name }}</p>
              </div>
            </div>
            <Badge :label="selectedClient.kyc_status || 'Pending'" theme="green" variant="subtle" size="sm" />
          </div>

          <div class="grid grid-cols-2 gap-2 pt-2 border-t border-outline-blue-1 text-xs text-ink-gray-6">
            <div>Mobile: <strong class="text-ink-gray-9">{{ selectedClient.mobile_no || 'N/A' }}</strong></div>
            <div>Email: <strong class="text-ink-gray-9">{{ selectedClient.email || 'N/A' }}</strong></div>
            <div>PAN: <strong class="font-mono text-ink-gray-9">{{ selectedClient.pan || 'N/A' }}</strong></div>
            <div>Risk: <strong class="text-ink-gray-9">{{ selectedClient.risk_profile || 'Not Assessed' }}</strong></div>
          </div>
        </div>

        <ErrorMessage v-if="error" :message="error" />

        <div class="flex items-center justify-end gap-2 pt-2">
          <Button
            variant="outline"
            theme="gray"
            label="Back to Search"
            :disabled="submitting"
            @click="confirming = false; selectedClient = null"
          />
          <Button
            variant="solid"
            theme="blue"
            label="Confirm & Map"
            icon-left="lucide-check"
            :loading="submitting"
            @click="handleConfirmMapping"
          />
        </div>
      </div>

      <!-- Search & Candidate Selection -->
      <div v-else class="space-y-4">
        <TextInput
          v-model="searchQuery"
          type="search"
          size="md"
          variant="outline"
          placeholder="Search by Client Name, Phone, Email, PAN, or Client ID..."
          @update:modelValue="onSearchInput"
        >
          <template #prefix>
            <span class="lucide-search size-4 text-ink-gray-5" aria-hidden="true" />
          </template>
          <template v-if="loading" #suffix>
            <Spinner class="size-4 text-[#032e92]" />
          </template>
        </TextInput>

        <ErrorMessage v-if="error" :message="error" />

        <!-- Suggested Matches -->
        <div v-if="suggestedClients.length > 0 && !searchQuery.trim()" class="space-y-2.5">
          <div class="flex items-center justify-between">
            <h4 class="text-xs font-bold text-ink-gray-9 uppercase">
              Suggested Matches ({{ suggestedClients.length }})
            </h4>
            <span class="text-xs text-ink-gray-5">Based on phone, email, or name</span>
          </div>

          <div class="space-y-2 max-h-60 overflow-y-auto pr-1">
            <div
              v-for="client in suggestedClients"
              :key="client.name"
              :class="candidateCardClass(client)"
              @click="!client.is_current && selectCandidate(client)"
            >
              <div class="space-y-1 min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="font-bold text-xs text-ink-gray-9 truncate">{{ client.client_name }}</span>
                  <Badge :label="client.name" theme="gray" variant="subtle" size="sm" />
                  <Badge v-if="client.match_reason" :label="client.match_reason" theme="blue" variant="subtle" size="sm" />
                  <Badge v-if="client.is_current" label="Currently Linked" theme="green" variant="subtle" size="sm" />
                </div>
                <div class="flex items-center gap-3 flex-wrap text-xs text-ink-gray-6">
                  <span v-if="client.mobile_no">{{ client.mobile_no }}</span>
                  <span v-if="client.email">{{ client.email }}</span>
                  <span v-if="client.pan" class="font-mono">PAN: {{ client.pan }}</span>
                </div>
              </div>
              <Button
                v-if="!client.is_current"
                variant="solid"
                theme="blue"
                size="xs"
                label="Select & Map"
                @click.stop="selectCandidate(client)"
              />
            </div>
          </div>
        </div>

        <!-- Search Results -->
        <div v-if="searchQuery.trim()" class="space-y-2.5">
          <h4 class="text-xs font-bold text-ink-gray-9 uppercase">
            Search Results ({{ searchResults.length }})
          </h4>

          <div v-if="searchResults.length === 0 && !loading" class="py-8 text-center text-xs text-ink-gray-5">
            No matching clients found for "{{ searchQuery }}".
          </div>

          <div v-else class="space-y-2 max-h-64 overflow-y-auto pr-1">
            <div
              v-for="client in searchResults"
              :key="client.name"
              :class="candidateCardClass(client)"
              @click="!client.is_current && selectCandidate(client)"
            >
              <div class="space-y-1 min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="font-bold text-xs text-ink-gray-9 truncate">{{ client.client_name }}</span>
                  <Badge :label="client.name" theme="gray" variant="subtle" size="sm" />
                  <Badge v-if="client.is_current" label="Currently Linked" theme="green" variant="subtle" size="sm" />
                </div>
                <div class="flex items-center gap-3 flex-wrap text-xs text-ink-gray-6">
                  <span v-if="client.mobile_no">{{ client.mobile_no }}</span>
                  <span v-if="client.email">{{ client.email }}</span>
                  <span v-if="client.pan" class="font-mono">PAN: {{ client.pan }}</span>
                </div>
              </div>
              <Button
                v-if="!client.is_current"
                variant="solid"
                theme="blue"
                size="xs"
                label="Select & Map"
                @click.stop="selectCandidate(client)"
              />
            </div>
          </div>
        </div>

        <div
          v-if="!loading && suggestedClients.length === 0 && !searchQuery.trim()"
          class="py-8 text-center text-xs text-ink-gray-5 space-y-1"
        >
          <p class="font-semibold text-ink-gray-8">No automatic matches found</p>
          <p>Use the search bar above to look up existing clients by name, phone, email, or PAN.</p>
        </div>
      </div>
    </div>

    <template #actions="{ close }">
      <div class="flex items-center justify-between w-full text-xs text-ink-gray-5">
        <span>Linking maintains a single client identity across opportunities.</span>
        <Button variant="outline" theme="gray" label="Close" :disabled="submitting" @click="close" />
      </div>
    </template>
  </Dialog>
</template>

<script setup>
import { ref, watch } from 'vue'
import { Alert, Avatar, Badge, Button, Dialog, ErrorMessage, Spinner, TextInput, toast } from 'frappe-ui'
import { crmService } from '../../services/crmService'

const props = defineProps({
  open: { type: Boolean, default: false },
  leadData: { type: Object, default: null },
})

const emit = defineEmits(['update:open', 'mapped', 'openClientProfile'])

const loading = ref(false)
const searchQuery = ref('')
const suggestedClients = ref([])
const searchResults = ref([])
const selectedClient = ref(null)
const confirming = ref(false)
const submitting = ref(false)
const error = ref('')
const successResult = ref(null)

let searchTimer = null

function candidateCardClass(client) {
  return [
    'p-3.5 rounded-6 border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3',
    client.is_current
      ? 'bg-surface-gray-1 border-outline-gray-1 opacity-60 cursor-not-allowed'
      : 'bg-surface-base border-outline-gray-1 hover:border-outline-blue-3 hover:bg-surface-blue-1/30 cursor-pointer',
  ]
}

async function loadSuggestions(q = '') {
  if (!props.leadData?.name) return
  loading.value = true
  error.value = ''
  try {
    const res = await crmService.searchClientsForMapping(props.leadData.name, q)
    suggestedClients.value = res.suggested || []
    searchResults.value = res.results || []
  } catch (err) {
    error.value = err.message || 'Failed to search clients.'
  } finally {
    loading.value = false
  }
}

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen && props.leadData?.name) {
      searchQuery.value = ''
      selectedClient.value = null
      confirming.value = false
      error.value = ''
      successResult.value = null
      loadSuggestions('')
    }
  }
)

function onSearchInput(val) {
  clearTimeout(searchTimer)
  const trimmed = String(val || '').trim()
  if (trimmed.length >= 2 || trimmed.length === 0) {
    searchTimer = setTimeout(() => loadSuggestions(trimmed), 200)
  }
}

function selectCandidate(client) {
  if (client.is_current) {
    error.value = 'This lead is already mapped to this client.'
    return
  }
  error.value = ''
  selectedClient.value = client
  confirming.value = true
}

async function handleConfirmMapping() {
  if (!selectedClient.value || !props.leadData?.name) return
  submitting.value = true
  error.value = ''
  try {
    const res = await crmService.mapLeadToClient(props.leadData.name, selectedClient.value.name)
    successResult.value = {
      client_id: selectedClient.value.name,
      client_name: selectedClient.value.client_name,
      message: res.message || 'Lead mapped successfully!',
    }
    toast.success(`Mapped to ${selectedClient.value.client_name}`)
    emit('mapped', {
      ...props.leadData,
      client: selectedClient.value.name,
      client_name: selectedClient.value.client_name,
    })
  } catch (err) {
    error.value = err.message || 'Failed to map lead to client.'
  } finally {
    submitting.value = false
  }
}

function openClient() {
  const clientId = successResult.value?.client_id
  emit('update:open', false)
  if (clientId) emit('openClientProfile', clientId)
}
</script>
