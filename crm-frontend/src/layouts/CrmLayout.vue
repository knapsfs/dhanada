<template>
  <div class="flex h-screen bg-[#f3f6fc] text-ink-gray-8 overflow-hidden font-sans">
    <!-- Loading Screen -->
    <div
      v-if="state.loading && !state.bootstrapData"
      class="flex h-screen w-full items-center justify-center crm-sidebar-bg text-white"
    >
      <div class="flex flex-col items-center gap-3">
        <Spinner class="size-7 text-blue-300" />
        <p class="text-sm font-semibold text-blue-100">Loading KNAPS CRM...</p>
      </div>
    </div>

    <!-- Auth Redirect Screen -->
    <div
      v-else-if="state.authRequired || !state.bootstrapData"
      class="flex h-screen w-full items-center justify-center crm-sidebar-bg text-white"
    >
      <div class="flex flex-col items-center gap-3">
        <Spinner class="size-7 text-blue-300" />
        <p class="text-sm font-semibold text-blue-100">Redirecting to login...</p>
      </div>
    </div>

    <!-- Main Shell -->
    <template v-else>
      <!-- Mobile Drawer Backdrop -->
      <div
        v-if="mobileMenuOpen"
        class="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs lg:hidden"
        @click="mobileMenuOpen = false"
      />

      <!-- SIDEBAR -->
      <aside
        :class="[
          'crm-sidebar-bg text-white flex flex-col transition-all duration-300 ease-in-out shrink-0 z-50 shadow-xl border-r border-white/10',
          'fixed inset-y-0 left-0 lg:static',
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
          isSidebarOpen ? 'w-64' : 'lg:w-20 w-64',
        ]"
      >
        <!-- Brand Header -->
        <div class="h-16 px-4 flex items-center justify-between border-b border-white/10 shrink-0">
          <router-link to="/" class="flex items-center gap-3 overflow-hidden" @click="mobileMenuOpen = false">
            <img
              :src="logoUrl"
              alt="KNAPS CRM Logo"
              class="w-9 h-9 object-contain rounded-5 shrink-0 bg-white/10 ring-1 ring-white/20 p-1"
            />
            <div v-if="isSidebarOpen || mobileMenuOpen" class="truncate">
              <span class="font-extrabold text-sm tracking-tight text-white block leading-tight">KNAPS CRM</span>
              <span class="text-[11px] font-medium text-blue-200/80 block leading-tight">Wealth Advisory</span>
            </div>
          </router-link>

          <Button
            variant="ghost"
            theme="gray"
            size="sm"
            :icon="isSidebarOpen ? 'lucide-panel-left-close' : 'lucide-panel-left-open'"
            class="hidden lg:inline-flex !text-white/75 hover:!text-white hover:!bg-white/10"
            :aria-label="isSidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'"
            @click="isSidebarOpen = !isSidebarOpen"
          />

          <Button
            variant="ghost"
            theme="gray"
            size="sm"
            icon="lucide-x"
            class="lg:hidden !text-white/75 hover:!text-white hover:!bg-white/10"
            aria-label="Close navigation"
            @click="mobileMenuOpen = false"
          />
        </div>

        <!-- Navigation Items -->
        <nav class="flex-1 py-4 px-3 space-y-1.5 overflow-y-auto">
          <div v-if="isSidebarOpen || mobileMenuOpen" class="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-blue-200/50">
            Workspace
          </div>
          <router-link
            v-for="item in navItems"
            :key="item.id"
            :to="item.to"
            @click="mobileMenuOpen = false"
            :class="[
              'relative w-full flex items-center justify-between px-3 py-2.5 rounded-6 text-xs transition-all cursor-pointer group',
              activeNavId === item.id
                ? 'bg-white/15 text-white shadow-sm ring-1 ring-white/20 font-bold'
                : 'text-blue-100/80 hover:bg-white/10 hover:text-white font-semibold',
            ]"
          >
            <span
              v-if="activeNavId === item.id"
              class="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-white"
              aria-hidden="true"
            />
            <div class="flex items-center gap-3 truncate">
              <span
                :class="[item.icon, 'size-4 shrink-0 transition-transform group-hover:scale-105', activeNavId === item.id ? 'text-white' : 'text-blue-200/80']"
                aria-hidden="true"
              />
              <span v-if="isSidebarOpen || mobileMenuOpen" class="truncate">{{ item.label }}</span>
            </div>
            <Badge
              v-if="(isSidebarOpen || mobileMenuOpen) && item.badge > 0"
              :label="String(item.badge)"
              :theme="activeNavId === item.id ? 'blue' : 'gray'"
              :variant="activeNavId === item.id ? 'solid' : 'subtle'"
              size="sm"
              class="shrink-0"
            />
          </router-link>
        </nav>

        <!-- Bottom Frappe Desk + User Profile + Logout -->
        <div class="p-3 border-t border-white/10 space-y-2.5 bg-black/20 shrink-0">
          <a
            href="/desk"
            class="w-full flex items-center gap-3 px-3 py-2 rounded-6 text-xs font-semibold text-blue-100/90 hover:text-white hover:bg-white/10 transition-colors border border-transparent hover:border-white/10"
          >
            <span class="lucide-external-link size-4 shrink-0 text-blue-300" aria-hidden="true" />
            <span v-if="isSidebarOpen || mobileMenuOpen" class="truncate">Go to Frappe Desk</span>
          </a>

          <div class="flex items-center justify-between px-2.5 py-2 rounded-6 bg-white/10 border border-white/15 gap-2">
            <div class="flex items-center gap-2.5 min-w-0">
              <Avatar
                :label="user?.full_name || 'User'"
                :image="user?.user_image || ''"
                size="md"
                shape="circle"
                theme="blue"
              />
              <div v-if="isSidebarOpen || mobileMenuOpen" class="min-w-0">
                <p class="text-xs font-bold text-white truncate leading-tight">
                  {{ user?.full_name || 'Team Member' }}
                </p>
                <p class="text-[11px] text-blue-200/80 truncate leading-tight">
                  {{ user?.email || user?.name || '' }}
                </p>
              </div>
            </div>

            <Tooltip text="Logout">
              <Button
                variant="ghost"
                theme="gray"
                size="sm"
                icon="lucide-log-out"
                class="!text-white/75 hover:!text-white hover:!bg-white/15 shrink-0"
                aria-label="Logout"
                @click="isLogoutDialogOpen = true"
              />
            </Tooltip>
          </div>
        </div>
      </aside>

      <!-- MAIN CONTENT AREA -->
      <div class="flex-1 flex flex-col min-w-0 overflow-hidden">
        <!-- Top Navbar -->
        <header class="h-16 bg-surface-base/95 backdrop-blur-md border-b border-outline-gray-1 shadow-[0_1px_2px_rgba(15,23,42,0.03)] px-4 sm:px-6 flex items-center justify-between gap-3 z-20 shrink-0">
          <div class="flex items-center gap-3 flex-1 min-w-0 max-w-2xl">
            <Button
              variant="outline"
              theme="gray"
              size="sm"
              icon="lucide-menu"
              class="lg:hidden"
              aria-label="Open menu"
              @click="mobileMenuOpen = true"
            />

            <!-- Current Page Title / Breadcrumb -->
            <div class="flex items-center gap-2 whitespace-nowrap min-w-0">
              <Breadcrumbs v-if="breadcrumbItems" :items="breadcrumbItems" />
              <h1 v-else class="text-base sm:text-lg font-bold text-ink-gray-9 truncate">
                {{ pageTitle }}
              </h1>
            </div>

            <!-- Global Search Bar -->
            <div class="flex-1 max-w-md hidden sm:block ml-2">
              <TextInput
                v-model="state.searchQuery"
                type="search"
                size="sm"
                variant="outline"
                placeholder="Search leads, mobile, email, products..."
              >
                <template #prefix>
                  <span class="lucide-search size-3.5 text-ink-gray-5" aria-hidden="true" />
                </template>
              </TextInput>
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="flex items-center gap-2 shrink-0">
            <Tooltip text="Refresh CRM Data">
              <Button
                variant="outline"
                theme="gray"
                size="sm"
                icon="lucide-refresh-cw"
                :loading="state.refreshing"
                aria-label="Refresh CRM Data"
                @click="loadCrmData(true)"
              />
            </Tooltip>

            <div class="hidden sm:block">
              <Button
                variant="outline"
                theme="gray"
                size="sm"
                icon-left="lucide-list-checks"
                label="New Task"
                @click="openNewTaskModal()"
              />
            </div>

            <div class="hidden md:block">
              <Button
                variant="subtle"
                theme="blue"
                size="sm"
                icon-left="lucide-calendar-days"
                label="New Appointment"
                @click="openNewAppointmentModal()"
              />
            </div>

            <Button
              variant="solid"
              theme="blue"
              size="sm"
              icon-left="lucide-plus"
              label="Create Lead"
              @click="openNewLeadModal('New')"
            />
          </div>
        </header>

        <!-- Page Body -->
        <main class="flex-1 overflow-y-auto p-4 sm:p-6">
          <router-view />
        </main>
      </div>
    </template>

    <!-- Global Modals -->
    <NewLeadDialog
      v-model:open="state.isLeadModalOpen"
      :default-stage="state.leadModalDefaultStage"
      :sources="sources"
      :products="products"
      @created="handleLeadCreated"
    />

    <NewTaskDialog
      v-model:open="state.isTaskModalOpen"
      :related-lead="state.taskModalTargetLead"
      :related-client="state.taskModalTargetClient"
      @created="onTaskCreated"
    />

    <NewInteractionDialog
      v-model:open="state.isInteractionModalOpen"
      :related-lead="state.interactionModalTargetLead"
      :related-client="state.interactionModalTargetClient"
      @logged="onInteractionLogged"
    />

    <NewAppointmentDialog
      v-model:open="state.isAppointmentModalOpen"
      :leads="state.leads"
      :preselected-lead="state.appointmentModalTargetLead"
      :preselected-date="state.appointmentModalDate"
      @created="onAppointmentCreated"
    />

    <!-- Logout Confirmation Dialog -->
    <Dialog
      v-model:open="isLogoutDialogOpen"
      title="Log out of KNAPS CRM?"
      message="You will need to sign in again through Frappe to access your CRM leads, client portfolios, and follow-ups."
      icon="lucide-log-out"
      theme="red"
      size="sm"
    >
      <template #actions="{ close }">
        <div class="flex items-center justify-end gap-2 w-full">
          <Button
            variant="outline"
            theme="gray"
            label="Cancel"
            :disabled="loggingOut"
            @click="close"
          />
          <Button
            variant="solid"
            theme="red"
            label="Yes, Log Out"
            :loading="loggingOut"
            @click="confirmLogout"
          />
        </div>
      </template>
    </Dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { Avatar, Badge, Breadcrumbs, Button, Dialog, Spinner, TextInput, Tooltip } from 'frappe-ui'
import { useCrmStore } from '../composables/useCrmStore'
import logoUrl from '../assets/knaps-favicon.svg'
import NewLeadDialog from '../components/modals/NewLeadDialog.vue'
import NewTaskDialog from '../components/modals/NewTaskDialog.vue'
import NewInteractionDialog from '../components/modals/NewInteractionDialog.vue'
import NewAppointmentDialog from '../components/modals/NewAppointmentDialog.vue'

const route = useRoute()
const {
  state,
  user,
  sources,
  products,
  openTasksCount,
  upcomingRenewalsCount,
  appointmentBadgeCount,
  loadCrmData,
  handleLeadCreated,
  openNewLeadModal,
  openNewTaskModal,
  openNewAppointmentModal,
  performLogout,
} = useCrmStore()

const isSidebarOpen = ref(true)
const mobileMenuOpen = ref(false)
const isLogoutDialogOpen = ref(false)
const loggingOut = ref(false)

onMounted(() => {
  loadCrmData()
})

const activeNavId = computed(() => route.meta?.navId || 'dashboard')
const pageTitle = computed(() => route.meta?.title || 'KNAPS CRM')

const breadcrumbItems = computed(() => {
  if (route.name === 'LeadDetail') {
    return [{ label: 'All Leads', route: '/leads' }, { label: 'Lead Profile' }]
  }
  if (route.name === 'ClientDetail') {
    return [{ label: 'Clients', route: '/clients' }, { label: 'Client Details' }]
  }
  return null
})

const navItems = computed(() => [
  { id: 'dashboard', label: 'Dashboard', icon: 'lucide-pie-chart', to: '/', badge: 0 },
  { id: 'leads', label: 'All Leads', icon: 'lucide-users', to: '/leads', badge: state.leads.length },
  {
    id: 'appointments',
    label: 'Appointments',
    icon: 'lucide-calendar-days',
    to: '/appointments',
    badge: appointmentBadgeCount.value,
  },
  { id: 'clients', label: 'Clients', icon: 'lucide-user-check', to: '/clients', badge: state.clients.length },
  {
    id: 'tasks',
    label: 'Tasks & Follow-ups',
    icon: 'lucide-list-checks',
    to: '/tasks',
    badge: openTasksCount.value,
  },
  {
    id: 'renewals',
    label: 'Renewals',
    icon: 'lucide-refresh-cw',
    to: '/renewals',
    badge: upcomingRenewalsCount.value,
  },
])

function onTaskCreated() {
  state.leadDetailRefreshKey += 1
  state.clientDetailRefreshKey += 1
  loadCrmData(true)
}

function onInteractionLogged() {
  state.leadDetailRefreshKey += 1
  state.clientDetailRefreshKey += 1
  loadCrmData(true)
}

function onAppointmentCreated() {
  state.appointmentRefreshKey += 1
  loadCrmData(true)
}

async function confirmLogout() {
  loggingOut.value = true
  try {
    await performLogout()
  } finally {
    loggingOut.value = false
    isLogoutDialogOpen.value = false
  }
}
</script>
