<template>
  <div class="crm-card overflow-hidden flex flex-col">
    <!-- Header Bar -->
    <div class="p-4 sm:p-5 border-b border-outline-gray-1 flex items-center justify-between gap-4 flex-wrap">
      <div class="flex items-center gap-3 flex-wrap">
        <TabButtons
          v-model="filterStatus"
          :options="[
            { value: 'Open', label: 'Open' },
            { value: 'Completed', label: 'Completed' },
            { value: 'All', label: 'All' },
          ]"
          variant="subtle"
          size="sm"
        />
        <Badge :label="`${filteredTasks.length} tasks`" theme="gray" variant="subtle" size="md" />
      </div>

      <Button
        variant="solid"
        theme="blue"
        size="sm"
        icon-left="lucide-plus"
        label="Add Task"
        @click="openNewTaskModal()"
      />
    </div>

    <!-- Task List -->
    <div class="p-4 sm:p-6 space-y-3">
      <div v-if="filteredTasks.length === 0" class="py-12 text-center text-ink-gray-5 text-xs flex flex-col items-center gap-2">
        <Spinner v-if="state.loading" class="size-5 text-[#032e92]" />
        <template v-else>
          <span class="lucide-list-checks size-6 text-ink-gray-4" aria-hidden="true" />
          <p class="font-medium">No tasks found for this view.</p>
        </template>
      </div>

      <div
        v-for="task in filteredTasks"
        :key="task.name"
        :class="[
          'flex items-start gap-3 p-3.5 rounded-5 border transition-all',
          task.status === 'Completed'
            ? 'bg-surface-gray-1 border-outline-gray-1 opacity-65'
            : 'bg-surface-base border-outline-gray-1 hover:border-outline-blue-2 hover:bg-surface-blue-1/20',
        ]"
      >
        <div class="pt-0.5">
          <Spinner v-if="updatingTaskId === task.name" class="size-4 text-[#032e92]" />
          <Checkbox
            v-else
            :modelValue="task.status === 'Completed'"
            @update:modelValue="handleToggle(task)"
          />
        </div>

        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-2 flex-wrap mb-1">
            <h3
              :class="[
                'text-[13px] font-bold truncate',
                task.status === 'Completed' ? 'line-through text-ink-gray-5' : 'text-ink-gray-9',
              ]"
            >
              {{ task.title }}
            </h3>
            <Badge
              :label="task.priority || 'Medium'"
              :theme="priorityTheme(task.priority)"
              variant="subtle"
              size="md"
            />
            <Badge
              v-if="isOverdue(task)"
              label="Overdue"
              theme="red"
              variant="solid"
              size="md"
            />
          </div>

          <p v-if="task.description" class="text-xs text-ink-gray-6 mb-2 leading-relaxed">
            {{ task.description }}
          </p>

          <div class="flex items-center gap-2.5 text-xs text-ink-gray-6 flex-wrap">
            <span class="flex items-center gap-1 font-medium">
              <span class="lucide-clock size-3" aria-hidden="true" />
              <span>Due: {{ task.due_date || '—' }} {{ task.due_time || '' }}</span>
            </span>
            <Badge :label="task.activity_type || 'General'" theme="gray" variant="subtle" size="sm" />
            <Button
              v-if="task.related_lead"
              variant="subtle"
              theme="blue"
              size="xs"
              :label="`Lead: ${task.related_lead}`"
              @click="router.push(`/leads/${encodeURIComponent(task.related_lead)}`)"
            />
            <Button
              v-if="task.related_client"
              variant="subtle"
              theme="green"
              size="xs"
              :label="`Client: ${task.related_client}`"
              @click="router.push(`/clients/${encodeURIComponent(task.related_client)}`)"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Badge, Button, Checkbox, Spinner, TabButtons } from 'frappe-ui'
import { useCrmStore } from '../composables/useCrmStore'
import { getIstTodayStr } from '../utils/dateUtils'

const router = useRouter()
const { state, toggleTaskStatus, openNewTaskModal } = useCrmStore()

const filterStatus = ref('Open')
const updatingTaskId = ref('')
const todayStr = getIstTodayStr()

const filteredTasks = computed(() => {
  const q = state.searchQuery.trim().toLowerCase()
  return state.tasks.filter((t) => {
    if (filterStatus.value === 'Open' && !(t.status === 'Open' || t.status === 'In Progress')) return false
    if (filterStatus.value === 'Completed' && t.status !== 'Completed') return false
    if (q) {
      return (
        (t.title && t.title.toLowerCase().includes(q)) ||
        (t.description && t.description.toLowerCase().includes(q)) ||
        (t.related_lead && t.related_lead.toLowerCase().includes(q)) ||
        (t.related_client && t.related_client.toLowerCase().includes(q))
      )
    }
    return true
  })
})

function isOverdue(task) {
  return task.status !== 'Completed' && task.due_date && task.due_date < todayStr
}

function priorityTheme(priority) {
  return (
    {
      Urgent: 'red',
      High: 'amber',
      Medium: 'blue',
      Low: 'gray',
    }[priority] || 'gray'
  )
}

async function handleToggle(task) {
  const nextStatus = task.status === 'Completed' ? 'Open' : 'Completed'
  updatingTaskId.value = task.name
  try {
    await toggleTaskStatus(task.name, nextStatus)
  } finally {
    updatingTaskId.value = ''
  }
}
</script>
