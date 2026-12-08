<template>
  <div class="crm-card overflow-hidden flex flex-col">
    <!-- Top Filter and Action Bar -->
    <div class="p-4 sm:p-5 border-b border-outline-gray-1 flex flex-col sm:flex-row items-center justify-between gap-4">
      <div class="flex items-center gap-3 flex-wrap w-full sm:w-auto">
        <div class="flex items-center gap-2">
          <span class="text-xs font-bold text-ink-gray-9 uppercase">All Leads</span>
          <Badge :label="`${totalItems} ${totalItems === 1 ? 'lead' : 'leads'}`" theme="blue" variant="subtle" size="sm" />
        </div>

        <div v-if="activeFilterCount > 0" class="flex items-center gap-2">
          <Badge
            :label="`${activeFilterCount} ${activeFilterCount === 1 ? 'filter' : 'filters'} active`"
            theme="amber"
            variant="subtle"
            size="sm"
          >
            <template #prefix>
              <span class="lucide-filter size-3" aria-hidden="true" />
            </template>
          </Badge>
          <Button
            variant="ghost"
            theme="red"
            size="xs"
            icon-left="lucide-rotate-ccw"
            label="Reset All"
            @click="resetAllFilters"
          />
        </div>
      </div>

      <div class="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
        <Button
          variant="outline"
          theme="blue"
          size="sm"
          icon-left="lucide-columns-3"
          label="Open Lead Pipeline (Kanban)"
          @click="router.push('/pipeline')"
        />
        <Button
          variant="solid"
          theme="blue"
          size="sm"
          icon-left="lucide-plus"
          label="Add Lead"
          @click="openNewLeadModal('New')"
        />
      </div>
    </div>

    <!-- Leads List (frappe-ui/list) -->
    <div class="overflow-x-auto">
      <div class="min-w-[1180px]">
        <List :columns="leadColumns" divider="full" class="list-row-px-5">
          <ListHeader class="bg-surface-gray-1 text-xs font-bold text-ink-gray-6 uppercase py-2.5">
            <ListHeaderCell>Lead</ListHeaderCell>
            <ListHeaderCell>Contact</ListHeaderCell>
            <ListHeaderCell>Goal / Product</ListHeaderCell>
            <ListHeaderCell>Source</ListHeaderCell>
            <ListHeaderCell class="justify-center">Touchpoints</ListHeaderCell>
            <ListHeaderCell>Status</ListHeaderCell>
            <ListHeaderCell>Created</ListHeaderCell>
            <ListHeaderCell class="justify-end">Actions</ListHeaderCell>
          </ListHeader>

          <!-- Column-wise Filter Row aligned to List grid -->
          <div
            class="grid items-start gap-2 py-2 px-5 bg-surface-gray-1/60 border-b border-outline-gray-1 text-xs"
            :style="{ gridTemplateColumns: leadColumns.join(' ') }"
          >
            <TextInput
              v-model="filters.lead"
              type="search"
              size="sm"
              variant="outline"
              placeholder="Search name/ID..."
              @update:modelValue="currentPage = 1"
            />
            <TextInput
              v-model="filters.contact"
              type="search"
              size="sm"
              variant="outline"
              placeholder="Mobile / email..."
              @update:modelValue="currentPage = 1"
            />
            <Select
              v-model="filters.product"
              :options="productFilterOptions"
              variant="outline"
              size="sm"
              @update:modelValue="currentPage = 1"
            />
            <Select
              v-model="filters.source"
              :options="sourceFilterOptions"
              variant="outline"
              size="sm"
              @update:modelValue="currentPage = 1"
            />
            <Select
              v-model="filters.touchpoints"
              :options="touchpointOptions"
              variant="outline"
              size="sm"
              @update:modelValue="currentPage = 1"
            />
            <Select
              v-model="filters.status"
              :options="statusFilterOptions"
              variant="outline"
              size="sm"
              @update:modelValue="onStatusFilterSelect"
            />
            <div class="space-y-1">
              <Select
                v-model="filters.createdPreset"
                :options="createdPresetOptions"
                variant="outline"
                size="sm"
                @update:modelValue="currentPage = 1"
              />
              <div v-if="filters.createdPreset === 'custom'" class="grid grid-cols-2 gap-1">
                <DatePicker v-model="filters.createdFrom" size="xs" variant="outline" placeholder="From" />
                <DatePicker v-model="filters.createdTo" size="xs" variant="outline" placeholder="To" />
              </div>
            </div>
            <div class="flex justify-end items-center h-7">
              <Button
                v-if="activeFilterCount > 0"
                variant="subtle"
                theme="red"
                size="xs"
                icon-left="lucide-rotate-ccw"
                label="Reset"
                @click="resetAllFilters"
              />
              <span v-else class="text-ink-gray-4 text-xs select-none">—</span>
            </div>
          </div>

          <div v-if="totalItems === 0" class="py-12 text-center">
            <div class="flex flex-col items-center justify-center gap-2">
              <div class="w-10 h-10 rounded-full bg-surface-gray-2 flex items-center justify-center text-ink-gray-6">
                <span class="lucide-filter size-4" aria-hidden="true" />
              </div>
              <p class="text-sm font-semibold text-ink-gray-9">No leads match the selected filters</p>
              <p class="text-xs text-ink-gray-6">Try adjusting your search criteria or resetting filters</p>
              <Button
                v-if="activeFilterCount > 0"
                variant="solid"
                theme="blue"
                size="sm"
                icon-left="lucide-rotate-ccw"
                label="Reset All Filters"
                class="mt-2"
                @click="resetAllFilters"
              />
            </div>
          </div>

          <ListRows v-else :items="paginatedLeads" row-key="name">
            <template #default="{ item: lead }">
              <ListRow :value="lead.name" class="py-3 text-xs hover:bg-surface-blue-1/40 transition-colors">
                <ListCell class="cursor-pointer" @click="router.push(`/leads/${encodeURIComponent(lead.name)}`)">
                  <div class="flex items-start gap-2.5 min-w-0">
                    <Avatar :label="lead.lead_name || lead.name" size="md" shape="circle" theme="blue" class="mt-0.5 shrink-0" />
                    <div class="min-w-0">
                      <div class="text-[13px] font-bold text-ink-gray-9 hover:text-[#032e92] transition-colors truncate">
                        {{ lead.lead_name }}
                      </div>
                      <div class="flex items-center gap-1.5 mt-0.5 flex-wrap">
                        <span class="text-[11px] text-ink-gray-5 font-medium">{{ lead.name }}</span>
                        <Badge
                          v-if="contactInfo(lead).isOverdue"
                          :label="contactInfo(lead).label"
                          theme="amber"
                          variant="subtle"
                          size="sm"
                        >
                          <template #prefix>
                            <span class="lucide-alert-triangle size-3" aria-hidden="true" />
                          </template>
                        </Badge>
                        <span v-else class="text-[11px] text-ink-gray-5">· {{ contactInfo(lead).label }}</span>
                      </div>
                      <p v-if="lead.latest_remark" class="text-xs text-ink-gray-6 italic mt-1 line-clamp-1">
                        <span class="font-semibold not-italic text-ink-gray-9">Remark: </span>{{ lead.latest_remark }}
                      </p>
                    </div>
                  </div>
                </ListCell>

                <ListCell class="cursor-pointer" @click="router.push(`/leads/${encodeURIComponent(lead.name)}`)">
                  <div class="min-w-0">
                    <div class="font-semibold text-ink-gray-9">{{ lead.mobile_no || '—' }}</div>
                    <div class="text-xs text-ink-gray-6 truncate">{{ lead.email || '' }}</div>
                  </div>
                </ListCell>

                <ListCell class="cursor-pointer" @click="router.push(`/leads/${encodeURIComponent(lead.name)}`)">
                  <Badge :label="lead.product_interest || 'General'" theme="blue" variant="subtle" size="sm" />
                </ListCell>

                <ListCell class="cursor-pointer text-ink-gray-6 font-medium" @click="router.push(`/leads/${encodeURIComponent(lead.name)}`)">
                  <span class="truncate">{{ lead.source || '—' }}</span>
                </ListCell>

                <ListCell class="justify-center cursor-pointer" @click="router.push(`/leads/${encodeURIComponent(lead.name)}`)">
                  <Badge :label="String(lead.interaction_count || 0)" theme="gray" variant="subtle" size="sm">
                    <template #prefix>
                      <span class="lucide-message-square size-3 text-ink-blue-6" aria-hidden="true" />
                    </template>
                  </Badge>
                </ListCell>

                <ListCell class="cursor-pointer" @click="router.push(`/leads/${encodeURIComponent(lead.name)}`)">
                  <Badge
                    :label="lead.status || 'New'"
                    :theme="statusTheme(lead.status)"
                    variant="subtle"
                    size="md"
                  />
                </ListCell>

                <ListCell class="cursor-pointer text-ink-gray-6 text-xs" @click="router.push(`/leads/${encodeURIComponent(lead.name)}`)">
                  {{ formatShortDate(lead.creation) }}
                </ListCell>

                <ListCell class="justify-end">
                  <div class="flex items-center justify-end gap-1">
                    <Tooltip v-if="cleanMobile(lead.mobile_no)" text="Call Lead">
                      <Button
                        :href="`tel:${cleanMobile(lead.mobile_no)}`"
                        variant="subtle"
                        theme="gray"
                        size="xs"
                        icon="lucide-phone"
                        aria-label="Call Lead"
                      />
                    </Tooltip>
                    <Tooltip text="View Details">
                      <Button
                        variant="subtle"
                        theme="blue"
                        size="xs"
                        icon="lucide-eye"
                        aria-label="View Details"
                        @click="router.push(`/leads/${encodeURIComponent(lead.name)}`)"
                      />
                    </Tooltip>
                    <Tooltip text="Delete Lead">
                      <Button
                        variant="subtle"
                        theme="red"
                        size="xs"
                        icon="lucide-trash-2"
                        aria-label="Delete Lead"
                        @click="confirmDeleteLead(lead)"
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

    <!-- Pagination Footer -->
    <div class="p-3 sm:px-6 sm:py-3.5 border-t border-outline-gray-1 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ink-gray-6 bg-surface-gray-1/50">
      <div class="flex items-center gap-3 flex-wrap">
        <span>
          Showing <strong class="text-ink-gray-9">{{ totalItems === 0 ? 0 : startIndex + 1 }}</strong> to
          <strong class="text-ink-gray-9">{{ endIndex }}</strong> of
          <strong class="text-ink-gray-9">{{ totalItems }}</strong> leads
        </span>
        <div class="flex items-center gap-2 ml-2 border-l border-outline-gray-1 pl-3">
          <span class="text-ink-gray-6 text-xs whitespace-nowrap">Rows per page:</span>
          <div class="w-20">
            <Select
              v-model="pageSize"
              :options="[10, 15, 25, 50].map((n) => ({ label: String(n), value: n }))"
              variant="outline"
              size="xs"
              @update:modelValue="currentPage = 1"
            />
          </div>
        </div>
      </div>

      <div v-if="totalPages > 1" class="flex items-center gap-1">
        <Button
          variant="outline"
          theme="gray"
          size="xs"
          icon-left="lucide-chevron-left"
          label="Prev"
          :disabled="currentPage === 1"
          @click="currentPage = Math.max(1, currentPage - 1)"
        />
        <template v-for="(p, idx) in pageNumbers" :key="`${p}-${idx}`">
          <span v-if="p === '...'" class="px-2 py-1 text-ink-gray-5 select-none">...</span>
          <Button
            v-else
            :variant="currentPage === p ? 'solid' : 'outline'"
            :theme="currentPage === p ? 'blue' : 'gray'"
            size="xs"
            :label="String(p)"
            @click="currentPage = p"
          />
        </template>
        <Button
          variant="outline"
          theme="gray"
          size="xs"
          icon-right="lucide-chevron-right"
          label="Next"
          :disabled="currentPage === totalPages || totalItems === 0"
          @click="currentPage = Math.min(totalPages, currentPage + 1)"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Avatar, Badge, Button, DatePicker, Select, TextInput, Tooltip, dialog, toast } from 'frappe-ui'
import { List, ListCell, ListHeader, ListHeaderCell, ListRow, ListRows } from 'frappe-ui/list'
import { useCrmStore } from '../composables/useCrmStore'
import { crmService } from '../services/crmService'
import { formatShortDate, getContactStatus } from '../utils/crmContactUtils'

const router = useRouter()
const { state, openNewLeadModal, handleLeadDeleted } = useCrmStore()

const leadColumns = [
  'minmax(200px, 1.8fr)',
  'minmax(160px, 1.4fr)',
  'minmax(150px, 1.2fr)',
  '125px',
  '125px',
  '130px',
  '160px',
  '110px',
]

const BASE_STATUS_OPTIONS = ['New', 'Interested', 'Nurturing', 'Converted', 'Not Interested', 'Junk']

const filters = reactive({
  lead: '',
  contact: '',
  product: 'All',
  source: 'All',
  touchpoints: 'All',
  status: state.statusFilter || 'All',
  createdPreset: 'all',
  createdFrom: '',
  createdTo: '',
})

const currentPage = ref(1)
const pageSize = ref(15)

const touchpointOptions = [
  { label: 'All', value: 'All' },
  { label: 'With Touchpoints', value: 'with' },
  { label: 'Without Touchpoints', value: 'without' },
]

const createdPresetOptions = [
  { label: 'All Time', value: 'all' },
  { label: 'Today', value: 'today' },
  { label: 'Yesterday', value: 'yesterday' },
  { label: 'Last 7 Days', value: 'last_7_days' },
  { label: 'Last 30 Days', value: 'last_30_days' },
  { label: 'This Month', value: 'this_month' },
  { label: 'Custom Range...', value: 'custom' },
]

const productFilterOptions = computed(() => {
  const set = new Set()
  state.leads.forEach((l) => {
    if (l.product_interest?.trim()) set.add(l.product_interest.trim())
  })
  return [
    { label: 'All Goals / Products', value: 'All' },
    ...Array.from(set).sort().map((p) => ({ label: p, value: p })),
  ]
})

const sourceFilterOptions = computed(() => {
  const set = new Set()
  state.leads.forEach((l) => {
    if (l.source?.trim()) set.add(l.source.trim())
  })
  return [
    { label: 'All Sources', value: 'All' },
    ...Array.from(set).sort().map((s) => ({ label: s, value: s })),
  ]
})

const statusFilterOptions = computed(() => {
  const set = new Set(BASE_STATUS_OPTIONS)
  state.leads.forEach((l) => {
    if (l.status?.trim()) set.add(l.status.trim())
  })
  return [
    { label: 'All Statuses', value: 'All' },
    ...Array.from(set).map((st) => ({ label: st, value: st })),
  ]
})

const activeFilterCount = computed(() => {
  let count = 0
  if (filters.lead.trim()) count++
  if (filters.contact.trim()) count++
  if (filters.product !== 'All') count++
  if (filters.source !== 'All') count++
  if (filters.touchpoints !== 'All') count++
  if (filters.status !== 'All') count++
  if (filters.createdPreset !== 'all') count++
  return count
})

function matchesDateFilter(creationStr, preset, customFrom, customTo) {
  if (!preset || preset === 'all') return true
  if (!creationStr) return false
  const leadDate = new Date(creationStr)
  if (isNaN(leadDate.getTime())) return true

  const now = new Date()
  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0)
  const endOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999)
  const todayEnd = endOfDay(now)

  if (preset === 'today') return leadDate >= startOfDay(now) && leadDate <= todayEnd
  if (preset === 'yesterday') {
    const y = new Date(now)
    y.setDate(y.getDate() - 1)
    return leadDate >= startOfDay(y) && leadDate <= endOfDay(y)
  }
  if (preset === 'last_7_days') {
    const d7 = new Date(now)
    d7.setDate(d7.getDate() - 7)
    return leadDate >= startOfDay(d7) && leadDate <= todayEnd
  }
  if (preset === 'last_30_days') {
    const d30 = new Date(now)
    d30.setDate(d30.getDate() - 30)
    return leadDate >= startOfDay(d30) && leadDate <= todayEnd
  }
  if (preset === 'this_month') {
    return leadDate >= new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0) && leadDate <= todayEnd
  }
  if (preset === 'custom') {
    if (customFrom) {
      const fromD = startOfDay(new Date(customFrom))
      if (!isNaN(fromD.getTime()) && leadDate < fromD) return false
    }
    if (customTo) {
      const toD = endOfDay(new Date(customTo))
      if (!isNaN(toD.getTime()) && leadDate > toD) return false
    }
    return true
  }
  return true
}

const filteredLeads = computed(() => {
  return state.leads.filter((lead) => {
    if (filters.lead.trim()) {
      const q = filters.lead.trim().toLowerCase()
      const nameMatch = lead.lead_name && lead.lead_name.toLowerCase().includes(q)
      const idMatch = lead.name && lead.name.toLowerCase().includes(q)
      if (!nameMatch && !idMatch) return false
    }

    if (filters.contact.trim()) {
      const q = filters.contact.trim().toLowerCase()
      const m = lead.mobile_no && lead.mobile_no.toLowerCase().includes(q)
      const e = lead.email && lead.email.toLowerCase().includes(q)
      if (!m && !e) return false
    }

    if (filters.product !== 'All') {
      if (!lead.product_interest) {
        if (filters.product !== 'General') return false
      } else if (lead.product_interest.toLowerCase() !== filters.product.toLowerCase()) {
        return false
      }
    }

    if (filters.source !== 'All') {
      if (!lead.source || lead.source.toLowerCase() !== filters.source.toLowerCase()) return false
    }

    if (filters.touchpoints === 'with' && Number(lead.interaction_count || 0) <= 0) return false
    if (filters.touchpoints === 'without' && Number(lead.interaction_count || 0) > 0) return false

    if (filters.status !== 'All' && lead.status !== filters.status) return false

    if (
      filters.createdPreset !== 'all' &&
      !matchesDateFilter(lead.creation, filters.createdPreset, filters.createdFrom, filters.createdTo)
    ) {
      return false
    }

    if (state.searchQuery.trim()) {
      const q = state.searchQuery.trim().toLowerCase()
      const matchesGlobal =
        (lead.lead_name && lead.lead_name.toLowerCase().includes(q)) ||
        (lead.mobile_no && lead.mobile_no.toLowerCase().includes(q)) ||
        (lead.email && lead.email.toLowerCase().includes(q)) ||
        (lead.product_interest && lead.product_interest.toLowerCase().includes(q)) ||
        (lead.name && lead.name.toLowerCase().includes(q))
      if (!matchesGlobal) return false
    }

    return true
  })
})

const totalItems = computed(() => filteredLeads.value.length)
const totalPages = computed(() => Math.max(1, Math.ceil(totalItems.value / Number(pageSize.value))))
const startIndex = computed(() => (currentPage.value - 1) * Number(pageSize.value))
const endIndex = computed(() => Math.min(startIndex.value + Number(pageSize.value), totalItems.value))
const paginatedLeads = computed(() => filteredLeads.value.slice(startIndex.value, endIndex.value))

const pageNumbers = computed(() => {
  const tp = totalPages.value
  const cp = currentPage.value
  if (tp <= 5) return Array.from({ length: tp }, (_, i) => i + 1)
  if (cp <= 3) return [1, 2, 3, 4, '...', tp]
  if (cp >= tp - 2) return [1, '...', tp - 3, tp - 2, tp - 1, tp]
  return [1, '...', cp - 1, cp, cp + 1, '...', tp]
})

function onStatusFilterSelect(val) {
  state.statusFilter = val
  currentPage.value = 1
}

function resetAllFilters() {
  filters.lead = ''
  filters.contact = ''
  filters.product = 'All'
  filters.source = 'All'
  filters.touchpoints = 'All'
  filters.status = 'All'
  filters.createdPreset = 'all'
  filters.createdFrom = ''
  filters.createdTo = ''
  state.statusFilter = 'All'
  state.searchQuery = ''
  currentPage.value = 1
}

function contactInfo(lead) {
  return getContactStatus(lead.last_contacted_on, lead.days_since_contact, lead.is_contact_overdue)
}

function cleanMobile(val) {
  return val ? String(val).replace(/\D/g, '') : ''
}

function statusTheme(status) {
  return (
    {
      New: 'blue',
      Interested: 'amber',
      Nurturing: 'violet',
      Converted: 'green',
      'Not Interested': 'gray',
      Junk: 'red',
    }[status] || 'gray'
  )
}

function confirmDeleteLead(lead) {
  dialog.danger({
    title: 'Delete Lead?',
    message: `Are you sure you want to delete ${lead.lead_name} (${lead.name})? This will permanently remove the lead and all its touchpoint history.`,
    confirmLabel: 'Delete Lead',
    onConfirm: async () => {
      await crmService.deleteLead(lead.name)
      handleLeadDeleted(lead.name)
      toast.success(`Lead ${lead.lead_name} deleted`)
    },
  })
}
</script>
