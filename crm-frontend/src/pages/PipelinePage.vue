<template>
  <div class="h-full flex flex-col space-y-4">
    <!-- Top Header Bar -->
    <div class="crm-card p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
      <div class="flex items-center gap-3">
        <div class="w-9 h-9 rounded-5 bg-surface-blue-1 text-[#032e92] flex items-center justify-center ring-1 ring-outline-blue-2 shrink-0">
          <span class="lucide-columns-3 size-4" aria-hidden="true" />
        </div>
        <div>
          <h2 class="text-sm font-bold text-ink-gray-9 leading-tight">Lead Pipeline (Kanban)</h2>
          <p class="text-xs text-ink-gray-5 font-medium mt-0.5">Stage-by-stage visual lead management — drag cards or use stage menu</p>
        </div>
      </div>

      <div class="flex items-center gap-2 self-end sm:self-center">
        <Button
          variant="outline"
          theme="gray"
          size="sm"
          icon-left="lucide-list"
          label="Table View"
          @click="router.push('/leads')"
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

    <!-- Kanban Columns Container -->
    <div class="flex-1 overflow-x-auto pb-4">
      <div class="flex gap-4 min-w-[1280px] items-start">
        <div
          v-for="stage in STAGES"
          :key="stage.id"
          :class="[
            'w-80 shrink-0 bg-surface-gray-1 rounded-6 border flex flex-col max-h-[calc(100vh-210px)] transition-colors',
            dragOverStage === stage.id ? 'border-[#032e92] ring-2 ring-[#032e92]/20' : 'border-outline-gray-1',
          ]"
          @dragover.prevent="dragOverStage = stage.id"
          @dragleave="() => { if (dragOverStage === stage.id) dragOverStage = null }"
          @drop.prevent="onDropToStage(stage.id)"
        >
          <!-- Column Header -->
          <div :class="['p-3.5 rounded-t-6 border-b flex items-center justify-between', stage.headerClass]">
            <div class="flex items-center gap-2 min-w-0">
              <span :class="['w-2.5 h-2.5 rounded-full shrink-0', stage.dotClass]" />
              <h3 class="text-xs font-bold truncate">{{ stage.label }}</h3>
              <Badge :label="String(leadsByStage(stage.id).length)" theme="gray" variant="solid" size="sm" />
            </div>

            <Tooltip :text="`Add new lead to ${stage.label}`">
              <Button
                variant="outline"
                theme="gray"
                size="xs"
                icon="lucide-plus"
                :aria-label="`Add lead to ${stage.label}`"
                @click="openNewLeadModal(stage.id)"
              />
            </Tooltip>
          </div>

          <!-- Cards List -->
          <div class="flex-1 overflow-y-auto p-3 space-y-3">
            <div
              v-if="leadsByStage(stage.id).length === 0"
              class="py-8 text-center text-ink-gray-5 text-xs"
            >
              No leads in this stage
            </div>

            <div
              v-for="lead in leadsByStage(stage.id)"
              :key="lead.name"
              draggable="true"
              class="bg-surface-base rounded-5 p-3.5 border border-outline-gray-1 shadow-sm hover:shadow-md hover:border-outline-blue-3 transition-all cursor-pointer group"
              @dragstart="draggedLeadName = lead.name"
              @dragend="draggedLeadName = null; dragOverStage = null"
              @click="router.push(`/leads/${encodeURIComponent(lead.name)}`)"
            >
              <!-- Card Top Row -->
              <div class="flex items-start justify-between gap-2 mb-2.5">
                <div class="flex items-center gap-2.5 min-w-0">
                  <Avatar :label="lead.lead_name || lead.name" size="sm" shape="circle" theme="blue" class="shrink-0" />
                  <div class="min-w-0">
                    <h4 class="text-[13px] font-bold text-ink-gray-9 group-hover:text-[#032e92] transition-colors truncate">
                      {{ lead.lead_name }}
                    </h4>
                    <p class="text-[11px] text-ink-gray-5 font-medium mt-0.5 truncate">{{ lead.name }}</p>
                  </div>
                </div>

                <!-- Stage Move Dropdown -->
                <div class="shrink-0" @click.stop>
                  <Dropdown :options="stageDropdownOptions(lead)" align="end">
                    <Button
                      variant="ghost"
                      theme="gray"
                      size="xs"
                      icon="lucide-more-vertical"
                      aria-label="Move stage"
                    />
                  </Dropdown>
                </div>
              </div>

              <!-- Product Pill -->
              <div class="mb-2">
                <Badge
                  :label="lead.product_interest || 'General Inquiry'"
                  theme="blue"
                  variant="subtle"
                  size="sm"
                />
              </div>

              <!-- Contact Health Badge -->
              <div class="mb-2">
                <Badge
                  :label="getLeadContactInfo(lead).label"
                  :theme="
                    getLeadContactInfo(lead).isOverdue
                      ? 'amber'
                      : getLeadContactInfo(lead).status === 'never_contacted'
                        ? 'gray'
                        : 'blue'
                  "
                  variant="subtle"
                  size="sm"
                >
                  <template v-if="getLeadContactInfo(lead).isOverdue" #prefix>
                    <span class="lucide-alert-triangle size-3" aria-hidden="true" />
                  </template>
                </Badge>
              </div>

              <!-- Latest Remark -->
              <div
                v-if="lead.latest_remark"
                class="mb-2 bg-surface-gray-1 border border-outline-gray-1 rounded-4 p-2 text-xs text-ink-gray-8"
              >
                <span class="font-bold text-ink-gray-6 block text-[10px] uppercase mb-0.5">Latest Remark</span>
                <p class="line-clamp-2 italic font-medium">"{{ lead.latest_remark }}"</p>
              </div>

              <!-- Notes -->
              <p
                v-if="lead.notes"
                class="text-xs text-ink-gray-6 line-clamp-2 mb-2 bg-surface-gray-1 p-2 rounded-4"
              >
                {{ lead.notes }}
              </p>

              <!-- Card Footer -->
              <div class="pt-2 border-t border-outline-gray-1 flex items-center justify-between gap-2 text-xs text-ink-gray-5">
                <span>{{ formatShortDate(lead.creation) }}</span>

                <div class="flex items-center gap-1.5" @click.stop>
                  <Badge
                    v-if="lead.interaction_count > 0"
                    :label="String(lead.interaction_count)"
                    theme="gray"
                    variant="subtle"
                    size="sm"
                  >
                    <template #prefix>
                      <span class="lucide-message-square size-3 text-ink-blue-6" aria-hidden="true" />
                    </template>
                  </Badge>

                  <template v-if="cleanMobile(lead.mobile_no)">
                    <Tooltip text="Call Lead">
                      <Button
                        :href="`tel:${cleanMobile(lead.mobile_no)}`"
                        variant="subtle"
                        theme="gray"
                        size="xs"
                        icon="lucide-phone"
                        aria-label="Call Lead"
                      />
                    </Tooltip>
                    <Tooltip text="Open WhatsApp Conversations">
                      <Button
                        variant="subtle"
                        theme="green"
                        size="xs"
                        label="WA"
                        @click="router.push({ name: 'LeadDetail', params: { leadName: lead.name }, query: { tab: 'whatsapp' } })"
                      />
                    </Tooltip>
                  </template>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { Avatar, Badge, Button, Dropdown, Tooltip } from 'frappe-ui'
import { useCrmStore } from '../composables/useCrmStore'
import { formatShortDate, getContactStatus } from '../utils/crmContactUtils'

const router = useRouter()
const { pipelineLeads, updateLeadStatus, openNewLeadModal } = useCrmStore()

const STAGES = [
  {
    id: 'New',
    label: 'New Inquiries',
    dotClass: 'bg-surface-blue-6',
    headerClass: 'bg-surface-blue-1 text-ink-blue-8 border-outline-blue-2',
  },
  {
    id: 'Interested',
    label: 'Interested / Qualified',
    dotClass: 'bg-surface-amber-6',
    headerClass: 'bg-surface-amber-1 text-ink-amber-8 border-outline-amber-2',
  },
  {
    id: 'Nurturing',
    label: 'Nurturing / In Follow-up',
    dotClass: 'bg-surface-purple-6',
    headerClass: 'bg-surface-purple-1 text-ink-purple-8 border-outline-purple-2',
  },
  {
    id: 'Converted',
    label: 'Converted to Client',
    dotClass: 'bg-surface-green-6',
    headerClass: 'bg-surface-green-1 text-ink-green-8 border-outline-green-2',
  },
  {
    id: 'Not Interested',
    label: 'Not Interested / Lost',
    dotClass: 'bg-surface-gray-5',
    headerClass: 'bg-surface-gray-2 text-ink-gray-8 border-outline-gray-2',
  },
]

const draggedLeadName = ref(null)
const dragOverStage = ref(null)

function leadsByStage(stageId) {
  return pipelineLeads.value.filter((l) => l.status === stageId)
}

function getLeadContactInfo(lead) {
  return getContactStatus(lead.last_contacted_on, lead.days_since_contact, lead.is_contact_overdue)
}

function cleanMobile(val) {
  return val ? String(val).replace(/\D/g, '') : ''
}

function stageDropdownOptions(lead) {
  return [
    {
      group: 'Move to stage',
      options: STAGES.map((s) => ({
        label: s.label,
        selected: lead.status === s.id,
        onClick: () => {
          if (lead.status !== s.id) {
            updateLeadStatus(lead.name, s.id)
          }
        },
      })),
    },
  ]
}

async function onDropToStage(stageId) {
  const leadName = draggedLeadName.value
  dragOverStage.value = null
  draggedLeadName.value = null
  if (!leadName) return
  const lead = pipelineLeads.value.find((l) => l.name === leadName)
  if (lead && lead.status !== stageId) {
    await updateLeadStatus(leadName, stageId)
  }
}
</script>
