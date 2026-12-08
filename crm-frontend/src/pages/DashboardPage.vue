<template>
  <div class="space-y-6">
    <!-- KPI Cards Grid (7 Metrics from Frappe Backend) -->
    <div class="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-3.5 sm:gap-4">
      <div
        v-for="kpi in kpis"
        :key="kpi.label"
        :class="[
          'crm-card p-4 border-t-[3px] hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer group flex flex-col justify-between',
          kpi.borderClass,
        ]"
        @click="router.push(kpi.to)"
      >
        <div class="flex items-start justify-between gap-2 mb-3">
          <span class="text-[11px] font-bold text-ink-gray-6 uppercase tracking-wider leading-snug">
            {{ kpi.label }}
          </span>
          <div
            :class="[
              'w-8 h-8 rounded-5 flex items-center justify-center shrink-0 transition-transform group-hover:scale-110 ring-1 ring-inset',
              kpi.iconBgClass,
              kpi.iconColorClass,
            ]"
          >
            <span :class="[kpi.icon, 'size-4']" aria-hidden="true" />
          </div>
        </div>
        <div class="flex items-end justify-between gap-2">
          <div class="text-2xl sm:text-[26px] font-extrabold text-ink-gray-9 group-hover:text-[#032e92] transition-colors tabular-nums leading-none">
            {{ kpi.value }}
          </div>
          <span class="text-[11px] font-semibold text-ink-gray-4 group-hover:text-[#032e92] transition-colors inline-flex items-center gap-0.5">
            <span>View</span>
            <span class="lucide-arrow-right size-3" aria-hidden="true" />
          </span>
        </div>
      </div>
    </div>

    <!-- Quick Action Shortcuts -->
    <div class="crm-card p-3.5 sm:p-4 flex items-center justify-between gap-3 flex-wrap">
      <div class="flex items-center gap-2.5 flex-wrap">
        <span class="text-xs font-bold text-ink-gray-7 uppercase tracking-wider inline-flex items-center gap-1.5 mr-1">
          <span class="lucide-zap size-3.5 text-[#032e92]" aria-hidden="true" />
          <span>Quick Actions</span>
        </span>
        <Button
          variant="solid"
          theme="blue"
          size="sm"
          icon-left="lucide-plus"
          label="Create Lead"
          @click="openNewLeadModal('New')"
        />
        <Button
          variant="outline"
          theme="gray"
          size="sm"
          icon-left="lucide-list-checks"
          label="Create Task"
          @click="openNewTaskModal()"
        />
        <Button
          variant="subtle"
          theme="blue"
          size="sm"
          icon-left="lucide-calendar-days"
          label="Schedule Meeting"
          @click="openNewAppointmentModal()"
        />
      </div>

      <Button
        variant="outline"
        theme="blue"
        size="sm"
        icon-left="lucide-columns-3"
        icon-right="lucide-arrow-right"
        label="Open Lead Pipeline (Kanban)"
        @click="router.push('/pipeline')"
      />
    </div>

    <!-- Main 2-Column Content -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <!-- Left Column (7/12): Recent Inquiries & Leads -->
      <div class="lg:col-span-7 crm-card overflow-hidden">
        <div class="p-4 sm:p-5 border-b border-outline-gray-1 flex items-center justify-between gap-3">
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-5 bg-surface-blue-1 text-[#032e92] flex items-center justify-center shrink-0">
              <span class="lucide-users size-4" aria-hidden="true" />
            </div>
            <div>
              <h2 class="text-sm font-bold text-ink-gray-9 leading-tight">Recent Inquiries &amp; Leads</h2>
              <p class="text-xs text-ink-gray-5 font-medium mt-0.5">Newest prospects entering the CRM</p>
            </div>
          </div>
          <Button
            variant="subtle"
            theme="blue"
            size="sm"
            icon-right="lucide-arrow-right"
            label="View All"
            @click="router.push('/leads')"
          />
        </div>

        <div class="divide-y divide-outline-gray-1">
          <div
            v-if="recentLeads.length === 0"
            class="flex flex-col items-center justify-center gap-2 py-12 text-center px-4"
          >
            <div class="rounded-full bg-surface-gray-2 p-3 text-ink-gray-5">
              <span class="lucide-users size-5" aria-hidden="true" />
            </div>
            <p class="text-xs font-semibold text-ink-gray-6">No recent leads available.</p>
          </div>

          <div
            v-for="lead in recentLeads"
            :key="lead.name"
            class="p-4 hover:bg-surface-blue-1/50 transition-colors cursor-pointer flex items-center justify-between gap-3 group"
            @click="router.push(`/leads/${encodeURIComponent(lead.name)}`)"
          >
            <div class="flex items-center gap-3 min-w-0 flex-1">
              <Avatar
                :label="lead.lead_name || lead.name"
                size="lg"
                shape="circle"
                theme="blue"
                class="shrink-0"
              />
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-2 mb-1 flex-wrap">
                  <h3 class="text-[13px] font-bold text-ink-gray-9 group-hover:text-[#032e92] transition-colors truncate">
                    {{ lead.lead_name }}
                  </h3>
                  <Badge
                    :label="lead.status || 'New'"
                    :theme="getLeadStatusTheme(lead.status)"
                    variant="subtle"
                    size="md"
                  >
                    <template #prefix>
                      <span :class="['w-1.5 h-1.5 rounded-full', getStatusDotClass(lead.status)]" aria-hidden="true" />
                    </template>
                  </Badge>
                </div>
                <div class="flex items-center gap-2 text-xs text-ink-gray-6 flex-wrap">
                  <Badge
                    :label="lead.product_interest || lead.source || 'General'"
                    theme="gray"
                    variant="outline"
                    size="sm"
                  />
                  <span class="font-medium shrink-0 inline-flex items-center gap-1 text-ink-gray-6">
                    <span class="lucide-phone size-3 text-ink-gray-4" aria-hidden="true" />
                    <span>{{ lead.mobile_no || 'No Phone' }}</span>
                  </span>
                </div>
              </div>
            </div>

            <div class="flex items-center gap-2 shrink-0" @click.stop>
              <Button
                v-if="cleanMobile(lead.mobile_no)"
                variant="subtle"
                theme="green"
                size="xs"
                icon-left="lucide-message-circle"
                label="WhatsApp"
                tooltip="Open Lead WhatsApp Conversations"
                @click="router.push({ name: 'LeadDetail', params: { leadName: lead.name }, query: { tab: 'whatsapp' } })"
              />
              <Button
                variant="outline"
                theme="blue"
                size="xs"
                icon-right="lucide-chevron-right"
                label="Details"
                @click="router.push(`/leads/${encodeURIComponent(lead.name)}`)"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Right Column (5/12): Upcoming Follow-up Tasks & Approaching Renewals -->
      <div class="lg:col-span-5 space-y-6">
        <!-- Upcoming Follow-up Tasks -->
        <div class="crm-card overflow-hidden">
          <div class="p-4 border-b border-outline-gray-1 flex items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <div class="w-7 h-7 rounded-4 bg-surface-blue-1 text-[#032e92] flex items-center justify-center shrink-0">
                <span class="lucide-list-checks size-3.5" aria-hidden="true" />
              </div>
              <h2 class="text-xs font-bold text-ink-gray-9">Upcoming Follow-up Tasks</h2>
              <Badge :label="String(openTasks.length)" theme="blue" variant="subtle" size="sm" />
            </div>
            <Button
              variant="ghost"
              theme="blue"
              size="xs"
              icon-right="lucide-arrow-right"
              label="View"
              @click="router.push('/tasks')"
            />
          </div>

          <div class="p-3.5 divide-y divide-outline-gray-1">
            <div
              v-if="openTasks.length === 0"
              class="py-8 text-center flex flex-col items-center gap-2"
            >
              <div class="w-10 h-10 rounded-full bg-surface-green-1 text-ink-green-6 flex items-center justify-center">
                <span class="lucide-check-circle-2 size-5" aria-hidden="true" />
              </div>
              <p class="text-xs font-semibold text-ink-gray-6">No pending follow-ups. Great job!</p>
            </div>

            <div
              v-for="task in openTasks"
              :key="task.name"
              class="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-2.5 cursor-pointer hover:bg-surface-blue-1/40 rounded-5 px-2 -mx-2 transition-colors"
              @click="router.push('/tasks')"
            >
              <div class="min-w-0">
                <p class="text-xs font-bold text-ink-gray-9 truncate">{{ task.title }}</p>
                <span class="text-[11px] text-ink-gray-5 font-medium inline-flex items-center gap-1 mt-0.5">
                  <span class="lucide-clock size-3 text-ink-gray-4" aria-hidden="true" />
                  <span>Due: {{ task.due_date || '—' }} • {{ task.activity_type || 'General' }}</span>
                </span>
              </div>
              <Badge
                :label="task.priority || 'Medium'"
                :theme="getPriorityTheme(task.priority)"
                variant="subtle"
                size="md"
              />
            </div>
          </div>
        </div>

        <!-- Approaching Renewals -->
        <div class="crm-card overflow-hidden">
          <div class="p-4 border-b border-outline-gray-1 flex items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <div class="w-7 h-7 rounded-4 bg-surface-amber-1 text-ink-amber-7 flex items-center justify-center shrink-0">
                <span class="lucide-refresh-cw size-3.5" aria-hidden="true" />
              </div>
              <h2 class="text-xs font-bold text-ink-gray-9">Approaching Renewals</h2>
              <Badge :label="String(upcomingRenewals.length)" theme="amber" variant="subtle" size="sm" />
            </div>
            <Button
              variant="ghost"
              theme="blue"
              size="xs"
              icon-right="lucide-arrow-right"
              label="View"
              @click="router.push('/renewals')"
            />
          </div>

          <div class="p-3.5 divide-y divide-outline-gray-1">
            <div
              v-if="upcomingRenewals.length === 0"
              class="py-8 text-center flex flex-col items-center gap-2"
            >
              <div class="w-10 h-10 rounded-full bg-surface-gray-2 text-ink-gray-5 flex items-center justify-center">
                <span class="lucide-calendar-check size-5" aria-hidden="true" />
              </div>
              <p class="text-xs font-semibold text-ink-gray-6">No upcoming renewals for this period.</p>
            </div>

            <div
              v-for="renewal in upcomingRenewals"
              :key="renewal.name"
              class="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-2.5 cursor-pointer hover:bg-surface-blue-1/40 rounded-5 px-2 -mx-2 transition-colors"
              @click="router.push('/renewals')"
            >
              <div class="min-w-0">
                <p class="text-xs font-bold text-ink-gray-9 truncate">
                  {{ renewal.client_name || renewal.client }}
                </p>
                <span class="text-[11px] text-ink-gray-5 font-medium">
                  {{ renewal.product_name || 'Mandate Renewal' }}
                </span>
              </div>
              <Badge
                :label="renewal.renewal_date || '—'"
                theme="blue"
                variant="subtle"
                size="md"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { Avatar, Badge, Button } from 'frappe-ui'
import { useCrmStore } from '../composables/useCrmStore'

const router = useRouter()
const { state, metrics, openNewLeadModal, openNewTaskModal, openNewAppointmentModal } = useCrmStore()

const kpis = computed(() => [
  {
    label: 'Total Leads',
    value: metrics.value.total_leads ?? 0,
    icon: 'lucide-users',
    iconColorClass: 'text-ink-blue-6 ring-outline-blue-2',
    iconBgClass: 'bg-surface-blue-1',
    borderClass: 'border-t-ink-blue-6',
    to: '/leads',
  },
  {
    label: 'New Leads',
    value: metrics.value.new_leads ?? 0,
    icon: 'lucide-user-plus',
    iconColorClass: 'text-[#032e92] ring-outline-blue-2',
    iconBgClass: 'bg-surface-blue-1',
    borderClass: 'border-t-[#032e92]',
    to: '/leads',
  },
  {
    label: 'Interested',
    value: metrics.value.interested_leads ?? 0,
    icon: 'lucide-pie-chart',
    iconColorClass: 'text-ink-amber-7 ring-outline-amber-2',
    iconBgClass: 'bg-surface-amber-1',
    borderClass: 'border-t-ink-amber-6',
    to: '/leads',
  },
  {
    label: 'Converted Clients',
    value: metrics.value.converted_leads ?? 0,
    icon: 'lucide-user-check',
    iconColorClass: 'text-ink-green-6 ring-outline-green-2',
    iconBgClass: 'bg-surface-green-1',
    borderClass: 'border-t-ink-green-6',
    to: '/clients',
  },
  {
    label: 'Total Clients',
    value: metrics.value.total_clients ?? 0,
    icon: 'lucide-shield-check',
    iconColorClass: 'text-ink-teal-6 ring-outline-teal-2',
    iconBgClass: 'bg-surface-teal-1',
    borderClass: 'border-t-ink-teal-6',
    to: '/clients',
  },
  {
    label: 'Open Tasks',
    value: metrics.value.open_tasks ?? 0,
    icon: 'lucide-list-checks',
    iconColorClass: 'text-ink-violet-6 ring-outline-violet-2',
    iconBgClass: 'bg-surface-violet-1',
    borderClass: 'border-t-ink-violet-6',
    to: '/tasks',
  },
  {
    label: 'Upcoming Renewals',
    value: metrics.value.upcoming_renewals ?? 0,
    icon: 'lucide-refresh-cw',
    iconColorClass: 'text-ink-red-6 ring-outline-red-2',
    iconBgClass: 'bg-surface-red-1',
    borderClass: 'border-t-ink-red-6',
    to: '/renewals',
  },
])

const recentLeads = computed(() => {
  const q = state.searchQuery.trim().toLowerCase()
  const list = q
    ? state.leads.filter(
        (l) =>
          (l.lead_name && l.lead_name.toLowerCase().includes(q)) ||
          (l.mobile_no && l.mobile_no.toLowerCase().includes(q)) ||
          (l.email && l.email.toLowerCase().includes(q)) ||
          (l.product_interest && l.product_interest.toLowerCase().includes(q))
      )
    : state.leads
  return list.slice(0, 5)
})

const openTasks = computed(() =>
  state.tasks.filter((t) => t.status === 'Open' || t.status === 'In Progress').slice(0, 4)
)

const upcomingRenewals = computed(() =>
  state.renewals.filter((r) => r.status === 'Upcoming').slice(0, 4)
)

function cleanMobile(val) {
  return val ? String(val).replace(/\D/g, '') : ''
}

function getLeadStatusTheme(status) {
  return (
    {
      New: 'blue',
      Interested: 'amber',
      Nurturing: 'violet',
      Converted: 'green',
      'Not Interested': 'gray',
      Junk: 'red',
    }[status] || 'blue'
  )
}

function getStatusDotClass(status) {
  return (
    {
      New: 'bg-surface-blue-7',
      Interested: 'bg-surface-amber-7',
      Nurturing: 'bg-surface-violet-7',
      Converted: 'bg-surface-green-7',
      'Not Interested': 'bg-surface-gray-7',
      Junk: 'bg-surface-red-7',
    }[status] || 'bg-surface-blue-7'
  )
}

function getPriorityTheme(priority) {
  return (
    {
      Urgent: 'red',
      High: 'amber',
      Medium: 'blue',
      Low: 'gray',
    }[priority] || 'amber'
  )
}
</script>
