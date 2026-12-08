<template>
  <div class="crm-card overflow-hidden flex flex-col">
    <!-- Top Filter Bar -->
    <div class="p-4 sm:p-5 border-b border-outline-gray-1 flex items-center justify-between gap-4 flex-wrap">
      <TabButtons
        v-model="filterStatus"
        :options="[
          { value: 'All', label: 'All' },
          { value: 'Upcoming', label: 'Upcoming' },
          { value: 'In Progress', label: 'In Progress' },
          { value: 'Renewed', label: 'Renewed' },
          { value: 'Lapsed', label: 'Lapsed' },
        ]"
        variant="subtle"
        size="sm"
      />

      <Badge :label="`${filteredRenewals.length} Renewals`" theme="blue" variant="subtle" size="md" />
    </div>

    <!-- Renewals List (frappe-ui/list) -->
    <div class="overflow-x-auto">
      <div class="min-w-[820px]">
        <List :columns="renewalColumns" divider="full" class="list-row-px-5">
          <ListHeader class="bg-surface-gray-1 text-xs font-bold text-ink-gray-6 uppercase py-2.5">
            <ListHeaderCell>Client</ListHeaderCell>
            <ListHeaderCell>Product / Mandate</ListHeaderCell>
            <ListHeaderCell>Renewal Date</ListHeaderCell>
            <ListHeaderCell>Timeline</ListHeaderCell>
            <ListHeaderCell>Relationship Mgr</ListHeaderCell>
            <ListHeaderCell>Status</ListHeaderCell>
          </ListHeader>

          <div v-if="filteredRenewals.length === 0" class="py-12 text-center text-xs text-ink-gray-5 font-medium">
            <Spinner v-if="state.loading" class="size-5 text-[#032e92] mx-auto mb-2" />
            <span v-else>No renewal records found.</span>
          </div>

          <ListRows v-else :items="filteredRenewals" row-key="name">
            <template #default="{ item }">
              <ListRow
                :value="item.name"
                :route="item.client ? `/clients/${encodeURIComponent(item.client)}` : undefined"
                class="py-3 text-xs"
              >
                <ListCell>
                  <div class="flex items-center gap-2.5 min-w-0">
                    <Avatar :label="item.client_name || item.client" size="md" shape="circle" theme="blue" class="shrink-0" />
                    <div class="min-w-0">
                      <div class="text-[13px] font-bold text-ink-gray-9 truncate">{{ item.client_name || item.client }}</div>
                      <div class="text-[11px] text-ink-gray-5 font-medium truncate">{{ item.name }}</div>
                    </div>
                  </div>
                </ListCell>

                <ListCell class="font-semibold text-ink-gray-9">
                  {{ item.product_name || '—' }}
                </ListCell>

                <ListCell class="font-semibold text-ink-gray-9">
                  {{ formatRenewalDate(item.renewal_date) }}
                </ListCell>

                <ListCell>
                  <Badge
                    v-if="daysDiff(item.renewal_date) !== null"
                    :label="timelineLabel(daysDiff(item.renewal_date))"
                    :theme="timelineTheme(daysDiff(item.renewal_date))"
                    variant="subtle"
                    size="sm"
                  />
                  <span v-else class="text-ink-gray-4">—</span>
                </ListCell>

                <ListCell class="text-ink-gray-6 font-medium">
                  <span class="inline-flex items-center gap-1.5">
                    <span class="lucide-user size-3.5" aria-hidden="true" />
                    <span class="truncate">{{ item.relationship_manager || 'Administrator' }}</span>
                  </span>
                </ListCell>

                <ListCell>
                  <Badge
                    :label="item.status"
                    :theme="statusTheme(item.status)"
                    variant="subtle"
                    size="sm"
                  />
                </ListCell>
              </ListRow>
            </template>
          </ListRows>
        </List>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { Avatar, Badge, Spinner, TabButtons } from 'frappe-ui'
import { List, ListCell, ListHeader, ListHeaderCell, ListRow, ListRows } from 'frappe-ui/list'
import { useCrmStore } from '../composables/useCrmStore'

const { state } = useCrmStore()

const renewalColumns = [
  'minmax(190px, 1.5fr)',
  'minmax(160px, 1.4fr)',
  '135px',
  '130px',
  'minmax(145px, 1.2fr)',
  '115px',
]

const filterStatus = ref('All')

const filteredRenewals = computed(() => {
  const q = state.searchQuery.trim().toLowerCase()
  return state.renewals.filter((r) => {
    if (filterStatus.value !== 'All' && r.status !== filterStatus.value) return false
    if (q) {
      return (
        (r.client_name && r.client_name.toLowerCase().includes(q)) ||
        (r.client && r.client.toLowerCase().includes(q)) ||
        (r.product_name && r.product_name.toLowerCase().includes(q)) ||
        (r.name && r.name.toLowerCase().includes(q))
      )
    }
    return true
  })
})

function formatRenewalDate(val) {
  if (!val) return '—'
  return new Date(val).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function daysDiff(dateStr) {
  if (!dateStr) return null
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  const target = new Date(dateStr)
  target.setHours(0, 0, 0, 0)
  return Math.ceil((target - now) / (1000 * 60 * 60 * 24))
}

function timelineLabel(days) {
  if (days < 0) return `${Math.abs(days)} days ago`
  if (days === 0) return 'Due Today'
  return `In ${days} days`
}

function timelineTheme(days) {
  if (days < 0) return 'red'
  if (days === 0) return 'amber'
  return 'blue'
}

function statusTheme(status) {
  return (
    {
      Upcoming: 'amber',
      'In Progress': 'blue',
      Renewed: 'green',
      Lapsed: 'red',
      Cancelled: 'gray',
    }[status] || 'gray'
  )
}
</script>
