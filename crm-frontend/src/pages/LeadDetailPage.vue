<template>
  <div class="max-w-7xl mx-auto space-y-6 pb-12">
    <!-- Loading State -->
    <div v-if="loading && !leadData" class="flex h-80 items-center justify-center">
      <div class="flex flex-col items-center gap-3">
        <Spinner class="size-7 text-[#032e92]" />
        <p class="text-sm font-medium text-ink-gray-6">Loading lead details...</p>
      </div>
    </div>

    <template v-else>
      <!-- Top Navigation & Action Toolbar -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div class="flex items-center gap-2.5 flex-wrap">
          <Button
            variant="outline"
            theme="gray"
            size="sm"
            icon-left="lucide-arrow-left"
            label="Back to Leads"
            @click="router.push('/leads')"
          />

          <div class="flex items-center gap-1.5 bg-surface-base px-2.5 py-1 rounded-5 border border-outline-gray-1">
            <span class="font-mono text-xs font-bold text-ink-gray-7">{{ leadData?.name || leadName }}</span>
            <Tooltip text="Copy Lead ID">
              <Button
                variant="ghost"
                theme="gray"
                size="xs"
                :icon="copiedField === 'leadId' ? 'lucide-check' : 'lucide-copy'"
                @click="copyText(leadData?.name || leadName, 'leadId')"
              />
            </Tooltip>
          </div>

          <div class="flex items-center gap-2">
            <span class="text-xs font-semibold text-ink-gray-6 hidden sm:inline">Stage:</span>
            <div class="w-40">
              <Select
                :modelValue="leadData?.status || 'New'"
                :options="stageOptions"
                :disabled="actionLoading === 'status'"
                variant="outline"
                size="sm"
                @update:modelValue="handleStatusChange"
              />
            </div>
          </div>
        </div>

        <!-- Action Toolbar -->
        <div class="flex items-center gap-2 flex-wrap">
          <Button
            v-if="cleanPhone"
            :href="`tel:${cleanPhone}`"
            variant="outline"
            theme="gray"
            size="sm"
            icon-left="lucide-phone"
            label="Call"
          />
          <Button
            v-if="cleanPhone"
            variant="subtle"
            theme="green"
            size="sm"
            icon-left="lucide-message-circle"
            label="WhatsApp"
            @click="openWhatsAppTab"
          />
          <Button
            v-if="leadData?.email"
            variant="outline"
            theme="gray"
            size="sm"
            icon-left="lucide-mail"
            label="Email"
            @click="openEmailTab"
          />
          <Button
            variant="outline"
            :theme="isWelcomeSent ? 'green' : 'gray'"
            size="sm"
            :icon-left="isWelcomeSent ? 'lucide-check-circle-2' : 'lucide-send'"
            :label="isWelcomeSent ? 'Welcome Sent' : 'Welcome Email'"
            :loading="actionLoading === 'welcome'"
            :disabled="isWelcomeSent"
            @click="handleSendWelcome"
          />
          <Button
            variant="outline"
            theme="blue"
            size="sm"
            icon-left="lucide-send"
            label="Send Form"
            @click="sendFormModalOpen = true"
          />
          <Button
            variant="outline"
            theme="blue"
            size="sm"
            icon-left="lucide-calendar-days"
            label="Schedule Meeting"
            @click="openNewAppointmentModal({ lead: leadData })"
          />

          <Button
            v-if="associatedClient"
            variant="subtle"
            theme="green"
            size="sm"
            icon-left="lucide-link"
            icon-right="lucide-external-link"
            :label="`Client: ${leadData?.client_name || associatedClient}`"
            @click="router.push(`/clients/${encodeURIComponent(associatedClient)}`)"
          />
          <Button
            v-else
            variant="outline"
            theme="blue"
            size="sm"
            icon-left="lucide-link"
            label="Map to Existing Client"
            @click="mapModalOpen = true"
          />

          <Button
            v-if="leadData?.status !== 'Converted'"
            variant="solid"
            theme="blue"
            size="sm"
            icon-left="lucide-user-check"
            label="Convert to Client"
            :loading="actionLoading === 'convert'"
            @click="confirmConvertClient"
          />

          <Tooltip text="Delete Lead">
            <Button
              variant="outline"
              theme="red"
              size="sm"
              icon="lucide-trash-2"
              aria-label="Delete Lead"
              @click="confirmDeleteLead"
            />
          </Tooltip>
        </div>
      </div>

      <!-- Feedback Alert -->
      <Alert
        v-if="feedback.message"
        :theme="feedback.type === 'success' ? 'green' : feedback.type === 'info' ? 'blue' : feedback.type === 'warning' ? 'amber' : 'red'"
        :title="feedback.message"
        dismissible
        @dismiss="feedback = { type: '', message: '' }"
      />

      <!-- Hero Lead Banner -->
      <div class="crm-card p-5 sm:p-7">
        <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div class="flex items-start gap-4">
            <Avatar :label="leadData?.lead_name || leadName" size="3xl" shape="circle" theme="blue" class="shrink-0 mt-0.5 hidden sm:inline-flex" />
            <div class="space-y-2">
              <div class="flex items-center gap-2 flex-wrap">
                <Badge
                  :label="leadData?.status || 'New'"
                  :theme="statusTheme(leadData?.status)"
                  variant="subtle"
                  size="md"
                />
                <Badge
                  v-if="leadData?.source"
                  :label="`Source: ${leadData.source}`"
                  theme="gray"
                  variant="subtle"
                  size="md"
                />
                <Badge
                  v-if="leadData?.product_interest"
                  :label="leadData.product_interest"
                  theme="blue"
                  variant="subtle"
                  size="md"
                />
              </div>

              <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-ink-gray-9">
                {{ leadData?.lead_name || 'Lead Details' }}
              </h1>

              <p class="text-xs text-ink-gray-6 font-medium flex items-center gap-3 flex-wrap">
                <span>Created on {{ formattedCreatedDate }}</span>
                <span>•</span>
                <span>City: <strong class="text-ink-gray-9">{{ leadData?.city || 'Not Specified' }}</strong></span>
              </p>
            </div>
          </div>

          <!-- 3 Quick Metrics -->
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3 shrink-0">
            <div class="bg-surface-gray-1 p-3.5 rounded-6 border border-outline-gray-1">
              <span class="text-[10px] uppercase font-bold text-ink-gray-5 block">Contact Health</span>
              <div class="mt-1">
                <span v-if="contactInfo.isOverdue" class="text-xs font-bold text-ink-amber-7 flex items-center gap-1">
                  <span class="lucide-alert-triangle size-3.5" aria-hidden="true" />
                  Overdue ({{ contactInfo.days }}d)
                </span>
                <span v-else-if="contactInfo.status === 'never_contacted'" class="text-xs font-medium text-ink-gray-6">
                  No contact yet
                </span>
                <span v-else class="text-xs font-bold text-ink-green-6">{{ contactInfo.label }}</span>
              </div>
            </div>

            <div class="bg-surface-gray-1 p-3.5 rounded-6 border border-outline-gray-1">
              <span class="text-[10px] uppercase font-bold text-ink-gray-5 block">Risk Profile</span>
              <p class="text-xs font-bold text-ink-gray-9 mt-1 truncate">
                {{ leadData?.risk_profile || 'Pending Profiler' }}
              </p>
            </div>

            <div class="bg-surface-gray-1 p-3.5 rounded-6 border border-outline-gray-1 col-span-2 sm:col-span-1">
              <span class="text-[10px] uppercase font-bold text-ink-gray-5 block">Touchpoints</span>
              <p class="text-xs font-bold text-ink-gray-9 mt-1">
                {{ interactions.length }} {{ interactions.length === 1 ? 'interaction' : 'interactions' }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <!-- LEFT 8 Cols -->
        <div class="lg:col-span-8 space-y-6">
          <!-- Contact Health & Latest Remark -->
          <div class="bg-surface-base rounded-7 border border-outline-gray-1 p-5 sm:p-6 shadow-sm space-y-4">
            <div class="flex items-center justify-between gap-3 flex-wrap">
              <div class="flex items-center gap-2.5">
                <div class="w-8 h-8 rounded-5 bg-surface-blue-1 text-[#032e92] flex items-center justify-center">
                  <span class="lucide-message-square size-4" aria-hidden="true" />
                </div>
                <div>
                  <h3 class="text-sm font-bold text-ink-gray-9">Contact Health & Latest Remark</h3>
                  <p class="text-xs text-ink-gray-5">Track communication and maintain advisor compliance</p>
                </div>
              </div>

              <Badge
                :label="contactInfo.label"
                :theme="contactInfo.isOverdue ? 'amber' : contactInfo.status === 'never_contacted' ? 'gray' : 'green'"
                variant="subtle"
                size="md"
              />
            </div>

            <Alert
              v-if="contactInfo.isOverdue"
              theme="amber"
              title="Follow-up Overdue Warning"
              :description="`This lead has not been contacted in ${contactInfo.days} days. Record a remark below to reset the contact timer.`"
            />

            <div class="bg-surface-gray-1 rounded-6 p-4 border border-outline-gray-1 text-xs">
              <template v-if="leadData?.latest_remark">
                <p class="text-ink-gray-9 font-medium leading-relaxed whitespace-pre-wrap text-sm italic">
                  "{{ leadData.latest_remark }}"
                </p>
                <div class="mt-3 pt-3 border-t border-outline-gray-1 flex items-center justify-between gap-3 text-xs text-ink-gray-6 flex-wrap">
                  <span>Contacted by: <strong class="text-ink-gray-9">{{ leadData.last_contacted_by || 'Team Member' }}</strong></span>
                  <span>{{ formatContactDate(leadData.last_contacted_on) }}</span>
                </div>
              </template>
              <p v-else class="text-ink-gray-5 italic py-2">
                No contact remark recorded yet. Enter a remark below to record contact and reset the compliance timer.
              </p>
            </div>

            <form class="space-y-3" @submit.prevent="handleSaveRemark">
              <FormControl
                v-model="remarkText"
                type="textarea"
                label="Record New Contact Remark"
                placeholder="Enter latest conversation notes, client discussion, or follow-up outcome..."
                :rows="3"
              />
              <div class="flex items-center justify-between gap-3 flex-wrap">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <Button
                    v-for="chip in quickRemarkChips"
                    :key="chip"
                    variant="subtle"
                    theme="gray"
                    size="xs"
                    :label="`+ ${chip}`"
                    @click="appendChip(chip)"
                  />
                </div>
                <Button
                  variant="solid"
                  theme="blue"
                  size="sm"
                  type="submit"
                  icon-left="lucide-save"
                  label="Save Remark"
                  :loading="savingRemark"
                  :disabled="!remarkText.trim()"
                />
              </div>
            </form>
          </div>

          <!-- Activity Hub Tabs -->
          <div ref="activityHubEl" class="bg-surface-base rounded-7 border border-outline-gray-1 shadow-sm overflow-hidden">
            <div class="px-4 sm:px-6 pt-3 border-b border-outline-gray-1 bg-surface-gray-1/40 overflow-x-auto">
              <TabButtons
                v-model="activeTab"
                :options="activityTabOptions"
                variant="subtle"
                size="sm"
              />
            </div>

            <div class="p-5 sm:p-6">
              <!-- TAB: OVERVIEW -->
              <div v-if="activeTab === 'overview'" class="space-y-6">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <!-- Pending Tasks -->
                  <div class="bg-surface-gray-1 rounded-6 p-4 border border-outline-gray-1 space-y-3">
                    <div class="flex items-center justify-between">
                      <span class="text-xs font-bold text-ink-gray-9 flex items-center gap-1.5">
                        <span class="lucide-list-checks size-3.5 text-[#032e92]" aria-hidden="true" />
                        <span>Pending Tasks</span>
                      </span>
                      <Button
                        variant="ghost"
                        theme="blue"
                        size="xs"
                        icon-left="lucide-plus"
                        label="Add Task"
                        @click="openNewTaskModal({ lead: leadData })"
                      />
                    </div>
                    <p v-if="tasks.length === 0" class="text-xs text-ink-gray-5 italic py-4 text-center">
                      No open tasks for this lead.
                    </p>
                    <div v-else class="space-y-2">
                      <div
                        v-for="t in tasks.slice(0, 3)"
                        :key="t.name"
                        class="p-2.5 bg-surface-base rounded-5 border border-outline-gray-1 text-xs space-y-1"
                      >
                        <div class="flex items-center justify-between gap-2">
                          <span class="font-semibold text-ink-gray-9 truncate">{{ t.title }}</span>
                          <Badge :label="t.priority" theme="amber" variant="subtle" size="sm" />
                        </div>
                        <div class="text-[11px] text-ink-gray-5 flex items-center justify-between">
                          <span>Due: {{ t.due_date }}</span>
                          <span>{{ t.status }}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- Recent Touchpoints -->
                  <div class="bg-surface-gray-1 rounded-6 p-4 border border-outline-gray-1 space-y-3">
                    <div class="flex items-center justify-between">
                      <span class="text-xs font-bold text-ink-gray-9 flex items-center gap-1.5">
                        <span class="lucide-message-square size-3.5 text-[#032e92]" aria-hidden="true" />
                        <span>Recent Touchpoints</span>
                      </span>
                      <Button
                        variant="ghost"
                        theme="blue"
                        size="xs"
                        icon-left="lucide-plus"
                        label="Log Touchpoint"
                        @click="openNewInteractionModal({ lead: leadData })"
                      />
                    </div>
                    <p v-if="interactions.length === 0" class="text-xs text-ink-gray-5 italic py-4 text-center">
                      No touchpoints recorded yet.
                    </p>
                    <div v-else class="space-y-2">
                      <div
                        v-for="int in interactions.slice(0, 3)"
                        :key="int.name"
                        class="p-2.5 bg-surface-base rounded-5 border border-outline-gray-1 text-xs space-y-1"
                      >
                        <div class="flex items-center justify-between gap-2">
                          <span class="font-semibold text-ink-gray-9 truncate">{{ int.summary }}</span>
                          <Badge :label="int.interaction_type" theme="blue" variant="subtle" size="sm" />
                        </div>
                        <p class="text-[11px] text-ink-gray-5">{{ formatContactDate(int.interaction_date) }}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Lifecycle Milestones -->
                <div class="space-y-2.5">
                  <h4 class="text-xs font-bold text-ink-gray-6 uppercase">Client Lifecycle Milestones</h4>
                  <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div class="bg-surface-gray-1 p-3.5 rounded-6 border border-outline-gray-1">
                      <span class="text-ink-gray-5 block text-[10px] uppercase font-bold">Welcome Email</span>
                      <span class="font-bold text-ink-gray-9 mt-1 block">
                        {{ leadData?.welcome_email_status || 'Not Sent' }}
                      </span>
                    </div>
                    <div class="bg-surface-gray-1 p-3.5 rounded-6 border border-outline-gray-1">
                      <span class="text-ink-gray-5 block text-[10px] uppercase font-bold">Risk Profiler</span>
                      <span class="font-bold text-ink-gray-9 mt-1 block">
                        {{ leadData?.risk_profiler_status || 'Not Initiated' }}
                      </span>
                    </div>
                    <div class="bg-surface-gray-1 p-3.5 rounded-6 border border-outline-gray-1">
                      <span class="text-ink-gray-5 block text-[10px] uppercase font-bold">KYC & Onboarding</span>
                      <span class="font-bold text-ink-gray-9 mt-1 block">
                        {{ leadData?.onboarding_status || 'Not Initiated' }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- TAB: EMAILS -->
              <EmailConversations
                v-else-if="activeTab === 'emails'"
                doctype="Lead"
                :doc-name="leadData?.name || leadName"
                :contact-email="leadData?.email"
                :initial-conversations="conversations"
                :initial-total="conversationsTotal"
                :initial-has-more="conversationsHasMore"
                :auto-focus-composer="focusEmailComposer"
                @count-change="conversationsTotal = $event"
              />

              <!-- TAB: WHATSAPP -->
              <WhatsAppConversations
                v-else-if="activeTab === 'whatsapp'"
                doctype="Lead"
                :doc-name="leadData?.name || leadName"
                :recipient-phone="leadData?.mobile_no"
                :contact-name="leadData?.lead_name"
                :initial-messages="whatsappMessages"
                :initial-total="whatsappTotal"
                :initial-has-more="whatsappHasMore"
                @count-change="whatsappTotal = $event"
              />

              <!-- TAB: TIMELINE -->
              <div v-else-if="activeTab === 'timeline'" class="space-y-5">
                <div class="flex items-center justify-between pb-3 border-b border-outline-gray-1">
                  <div>
                    <h4 class="text-xs font-bold text-ink-gray-9">Complete Touchpoint History</h4>
                    <p class="text-xs text-ink-gray-5">Chronological history of calls, meetings, emails, and notes</p>
                  </div>
                  <Button
                    variant="solid"
                    theme="blue"
                    size="sm"
                    icon-left="lucide-message-square"
                    label="Log New Touchpoint"
                    @click="openNewInteractionModal({ lead: leadData })"
                  />
                </div>

                <div
                  v-if="interactions.length === 0"
                  class="py-12 text-center bg-surface-gray-1 rounded-6 border border-dashed border-outline-gray-2 space-y-2"
                >
                  <span class="lucide-message-square size-6 text-ink-gray-4 mx-auto block" aria-hidden="true" />
                  <p class="text-xs font-bold text-ink-gray-8">No interactions recorded yet</p>
                </div>

                <div v-else class="relative border-l-2 border-outline-blue-2 ml-3 space-y-5 py-1">
                  <div v-for="int in interactions" :key="int.name" class="relative pl-6">
                    <div class="absolute -left-[7px] top-1.5 w-3 h-3 rounded-full bg-[#032e92] border-2 border-white" />
                    <div class="bg-surface-base p-4 rounded-6 border border-outline-gray-1 shadow-sm space-y-2">
                      <div class="flex items-start justify-between gap-3 flex-wrap">
                        <span class="text-xs font-bold text-ink-gray-9">{{ int.summary }}</span>
                        <span class="text-xs text-ink-gray-5">{{ formatContactDate(int.interaction_date) }}</span>
                      </div>
                      <div class="flex items-center gap-2 text-xs flex-wrap">
                        <Badge :label="int.interaction_type" theme="blue" variant="subtle" size="sm" />
                        <span class="text-ink-gray-5">Logged by {{ int.logged_by || 'Team Member' }}</span>
                      </div>
                      <p v-if="int.details" class="text-xs text-ink-gray-7 bg-surface-gray-1 p-3 rounded-4 whitespace-pre-wrap">
                        {{ int.details }}
                      </p>
                      <Badge v-if="int.outcome" :label="`Outcome: ${int.outcome}`" theme="green" variant="subtle" size="sm" />
                    </div>
                  </div>
                </div>
              </div>

              <!-- TAB: TASKS -->
              <div v-else-if="activeTab === 'tasks'" class="space-y-5">
                <div class="flex items-center justify-between pb-3 border-b border-outline-gray-1">
                  <div>
                    <h4 class="text-xs font-bold text-ink-gray-9">Associated Follow-up Tasks</h4>
                    <p class="text-xs text-ink-gray-5">Scheduled reminders and client action items</p>
                  </div>
                  <Button
                    variant="solid"
                    theme="blue"
                    size="sm"
                    icon-left="lucide-list-checks"
                    label="Add Follow-up Task"
                    @click="openNewTaskModal({ lead: leadData })"
                  />
                </div>

                <div
                  v-if="tasks.length === 0"
                  class="py-12 text-center bg-surface-gray-1 rounded-6 border border-dashed border-outline-gray-2 space-y-2"
                >
                  <span class="lucide-list-checks size-6 text-ink-gray-4 mx-auto block" aria-hidden="true" />
                  <p class="text-xs font-bold text-ink-gray-8">No open tasks for this lead</p>
                </div>

                <div v-else class="space-y-3">
                  <div
                    v-for="t in tasks"
                    :key="t.name"
                    :class="[
                      'p-4 rounded-6 border transition-all flex items-start gap-3',
                      t.status === 'Completed'
                        ? 'bg-surface-gray-1 border-outline-gray-1 opacity-60'
                        : 'bg-surface-base border-outline-gray-1',
                    ]"
                  >
                    <Checkbox
                      :modelValue="t.status === 'Completed'"
                      @update:modelValue="toggleTask(t)"
                    />
                    <div class="flex-1 min-w-0">
                      <h5 :class="['text-xs font-bold', t.status === 'Completed' ? 'line-through text-ink-gray-5' : 'text-ink-gray-9']">
                        {{ t.title }}
                      </h5>
                      <div class="flex items-center gap-2.5 mt-1 text-xs text-ink-gray-6 flex-wrap">
                        <Badge :label="t.priority" theme="amber" variant="subtle" size="sm" />
                        <span>Due: <strong>{{ t.due_date }}</strong></span>
                        <span>Status: <strong>{{ t.status }}</strong></span>
                      </div>
                      <p v-if="t.description" class="text-xs text-ink-gray-6 mt-2 bg-surface-gray-1 p-2.5 rounded-4">
                        {{ t.description }}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- RIGHT 4 Cols -->
        <div class="lg:col-span-4 space-y-6">
          <!-- Contact Profile -->
          <div class="bg-surface-base rounded-7 border border-outline-gray-1 p-5 sm:p-6 shadow-sm space-y-3.5">
            <h4 class="text-xs font-bold text-ink-gray-5 uppercase flex items-center gap-2">
              <span class="lucide-user size-3.5 text-[#032e92]" aria-hidden="true" />
              <span>Contact Profile</span>
            </h4>

            <div class="space-y-3 text-xs">
              <div class="p-3 bg-surface-gray-1 rounded-5 border border-outline-gray-1 flex items-center justify-between gap-2">
                <div>
                  <span class="text-[10px] text-ink-gray-5 font-bold uppercase block">Mobile Number</span>
                  <span class="font-bold text-ink-gray-9 text-sm font-mono">{{ leadData?.mobile_no || '—' }}</span>
                </div>
                <Button
                  v-if="leadData?.mobile_no"
                  variant="ghost"
                  theme="gray"
                  size="xs"
                  :icon="copiedField === 'mobile' ? 'lucide-check' : 'lucide-copy'"
                  @click="copyText(leadData.mobile_no, 'mobile')"
                />
              </div>

              <div class="p-3 bg-surface-gray-1 rounded-5 border border-outline-gray-1 flex items-center justify-between gap-2">
                <div class="min-w-0">
                  <span class="text-[10px] text-ink-gray-5 font-bold uppercase block">Email Address</span>
                  <span class="font-medium text-ink-gray-9 truncate block">{{ leadData?.email || '—' }}</span>
                </div>
                <Button
                  v-if="leadData?.email"
                  variant="ghost"
                  theme="gray"
                  size="xs"
                  :icon="copiedField === 'email' ? 'lucide-check' : 'lucide-copy'"
                  @click="copyText(leadData.email, 'email')"
                />
              </div>

              <div class="p-3 bg-surface-gray-1 rounded-5 border border-outline-gray-1">
                <span class="text-[10px] text-ink-gray-5 font-bold uppercase block">City / Location</span>
                <span class="font-semibold text-ink-gray-9">{{ leadData?.city || 'Not Specified' }}</span>
              </div>

              <div class="p-3 bg-surface-gray-1 rounded-5 border border-outline-gray-1">
                <span class="text-[10px] text-ink-gray-5 font-bold uppercase block">Acquisition Source</span>
                <span class="font-semibold text-ink-gray-9">{{ leadData?.source || 'Direct Form / Portal' }}</span>
              </div>
            </div>
          </div>

          <!-- Investment Goals & Profiler -->
          <div class="bg-surface-base rounded-7 border border-outline-gray-1 p-5 sm:p-6 shadow-sm space-y-3.5">
            <h4 class="text-xs font-bold text-ink-gray-5 uppercase flex items-center gap-2">
              <span class="lucide-coins size-3.5 text-ink-amber-6" aria-hidden="true" />
              <span>Investment Goals & Profiler</span>
            </h4>

            <div class="space-y-3 text-xs">
              <div class="p-3 bg-surface-gray-1 rounded-5 border border-outline-gray-1">
                <span class="text-[10px] text-ink-gray-5 font-bold uppercase block">Investment Range</span>
                <span class="font-bold text-ink-gray-9 text-sm">{{ leadData?.investment_amount_range || 'Not Defined' }}</span>
              </div>

              <div class="p-3 bg-surface-gray-1 rounded-5 border border-outline-gray-1">
                <span class="text-[10px] text-ink-gray-5 font-bold uppercase block">Time Horizon</span>
                <span class="font-semibold text-ink-gray-9">{{ leadData?.investment_horizon || 'Not Defined' }}</span>
              </div>

              <div class="p-3 bg-surface-gray-1 rounded-5 border border-outline-gray-1 space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-[10px] text-ink-gray-5 font-bold uppercase">Risk Profiler Score</span>
                  <span class="font-bold text-[#032e92]">
                    {{ leadData?.risk_score ? `${leadData.risk_score} / 50` : '—' }}
                  </span>
                </div>
                <Progress
                  v-if="leadData?.risk_score"
                  :value="Math.min(100, Math.max(0, Number(leadData.risk_score) * 2))"
                  size="sm"
                />
                <span class="text-xs text-ink-gray-6 block">
                  Category: <strong class="text-ink-gray-9">{{ leadData?.risk_profile || 'Pending Profiler' }}</strong>
                </span>
              </div>
            </div>
          </div>

          <!-- Internal Notes -->
          <div v-if="leadData?.notes" class="bg-surface-amber-1 rounded-7 border border-outline-amber-2 p-5 shadow-sm space-y-2">
            <h4 class="text-xs font-bold text-ink-amber-8 uppercase flex items-center gap-2">
              <span class="lucide-file-text size-3.5" aria-hidden="true" />
              <span>Internal Private Notes</span>
            </h4>
            <p class="text-xs text-ink-gray-9 leading-relaxed whitespace-pre-wrap bg-surface-base p-3 rounded-5 border border-outline-amber-2">
              {{ leadData.notes }}
            </p>
          </div>
        </div>
      </div>
    </template>

    <!-- Dialogs -->
    <SendFormDialog
      v-model:open="sendFormModalOpen"
      :record="leadData || {}"
      reference-doctype="Lead"
      @form-sent="onFormSent"
    />

    <MapToClientDialog
      v-model:open="mapModalOpen"
      :lead-data="leadData"
      @mapped="onMappedToClient"
      @open-client-profile="(clientId) => router.push(`/clients/${encodeURIComponent(clientId)}`)"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Checkbox,
  FormControl,
  Progress,
  Select,
  Spinner,
  TabButtons,
  Tooltip,
  dialog,
  toast,
} from 'frappe-ui'
import { useCrmStore } from '../composables/useCrmStore'
import { crmService } from '../services/crmService'
import { formatContactDate, getContactStatus } from '../utils/crmContactUtils'
import EmailConversations from '../components/conversations/EmailConversations.vue'
import WhatsAppConversations from '../components/conversations/WhatsAppConversations.vue'
import SendFormDialog from '../components/modals/SendFormDialog.vue'
import MapToClientDialog from '../components/modals/MapToClientDialog.vue'

const props = defineProps({
  leadName: { type: String, required: true },
})

const route = useRoute()
const router = useRouter()
const {
  state,
  handleLeadUpdated,
  handleLeadDeleted,
  openNewTaskModal,
  openNewInteractionModal,
  openNewAppointmentModal,
} = useCrmStore()

const stageOptions = ['New', 'Interested', 'Nurturing', 'Converted', 'Not Interested', 'Junk']
const quickRemarkChips = ['Connected on Call', 'WhatsApp Shared', 'Meeting Scheduled', 'Requested Proposal']

const leadData = ref(null)
const interactions = ref([])
const tasks = ref([])
const conversations = ref([])
const conversationsTotal = ref(0)
const conversationsHasMore = ref(false)
const whatsappMessages = ref([])
const whatsappTotal = ref(0)
const whatsappHasMore = ref(false)

const activeTab = ref(route.query.tab ? String(route.query.tab) : 'overview')
const focusEmailComposer = ref(false)
const loading = ref(true)
const actionLoading = ref('')
const feedback = ref({ type: '', message: '' })
const remarkText = ref('')
const savingRemark = ref(false)
const copiedField = ref('')
const sendFormModalOpen = ref(false)
const mapModalOpen = ref(false)
const activityHubEl = ref(null)

const isWelcomeSent = computed(() => leadData.value?.welcome_email_status === 'Sent')
const cleanPhone = computed(() => (leadData.value?.mobile_no ? leadData.value.mobile_no.replace(/\D/g, '') : ''))
const associatedClient = computed(() => leadData.value?.client || leadData.value?.converted_client || null)

const contactInfo = computed(() =>
  getContactStatus(
    leadData.value?.last_contacted_on,
    leadData.value?.days_since_contact,
    leadData.value?.is_contact_overdue
  )
)

const formattedCreatedDate = computed(() => {
  if (!leadData.value?.creation) return '—'
  return new Date(leadData.value.creation).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
})

const activityTabOptions = computed(() => [
  { value: 'overview', label: 'Overview & Activity' },
  { value: 'emails', label: `Email Conversations (${conversationsTotal.value})` },
  { value: 'whatsapp', label: `WhatsApp (${whatsappTotal.value})` },
  { value: 'timeline', label: `Interactions (${interactions.value.length})` },
  { value: 'tasks', label: `Tasks (${tasks.value.length})` },
])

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

async function loadDetails(preserveFeedback = false) {
  if (!props.leadName) return
  loading.value = true
  if (!preserveFeedback) feedback.value = { type: '', message: '' }
  try {
    const res = await crmService.getLeadDetails(props.leadName)
    leadData.value = res.lead
    interactions.value = res.interactions || []
    tasks.value = res.tasks || []
    conversations.value = res.conversations || []
    conversationsTotal.value = res.conversations_total || conversations.value.length
    conversationsHasMore.value = Boolean(res.conversations_has_more)
    whatsappMessages.value = res.whatsapp_messages || []
    whatsappTotal.value = res.whatsapp_total || whatsappMessages.value.length
    whatsappHasMore.value = Boolean(res.whatsapp_has_more)
  } catch (err) {
    feedback.value = { type: 'error', message: err.message || 'Failed to load lead details.' }
  } finally {
    loading.value = false
  }
}

watch(
  () => [props.leadName, state.leadDetailRefreshKey],
  () => {
    loadDetails(false)
  },
  { immediate: true }
)

watch(
  () => route.query.tab,
  (t) => {
    if (t) activeTab.value = String(t)
  }
)

async function handleStatusChange(newStatus) {
  if (!leadData.value || leadData.value.status === newStatus) return
  actionLoading.value = 'status'
  try {
    const updated = await crmService.updateLeadStatus(leadData.value.name, newStatus)
    leadData.value = updated
    handleLeadUpdated(updated)
    toast.success(`Lead status updated to ${newStatus}`)
    await loadDetails(true)
  } catch (err) {
    feedback.value = { type: 'error', message: err.message || 'Failed to update status.' }
  } finally {
    actionLoading.value = ''
  }
}

async function handleSendWelcome() {
  if (isWelcomeSent.value) return
  actionLoading.value = 'welcome'
  try {
    await crmService.sendWelcomeEmail(leadData.value.name)
    toast.success('Welcome email queued successfully')
    feedback.value = { type: 'success', message: 'Welcome email queued successfully!' }
    await loadDetails(true)
    handleLeadUpdated({ ...leadData.value, welcome_email_status: 'Sent' })
  } catch (err) {
    const msg = err.message || ''
    if (err.status === 409 || msg.toLowerCase().includes('already been sent') || msg.toLowerCase().includes('duplicate')) {
      feedback.value = { type: 'info', message: 'Welcome email has already been sent to this lead.' }
    } else {
      feedback.value = { type: 'error', message: msg || 'Failed to send welcome email.' }
    }
    await loadDetails(true)
  } finally {
    actionLoading.value = ''
  }
}

function confirmConvertClient() {
  dialog.confirm({
    title: 'Convert Lead to Client?',
    message: `Convert ${leadData.value?.lead_name || 'this lead'} into a formal KNAPS Client?`,
    confirmLabel: 'Convert to Client',
    theme: 'blue',
    onConfirm: async () => {
      actionLoading.value = 'convert'
      try {
        const res = await crmService.convertToClient(leadData.value.name)
        const msg = `Lead successfully converted to Client ${res.client_id || ''}!`
        feedback.value = { type: 'success', message: msg }
        toast.success(msg)
        await loadDetails(true)
        handleLeadUpdated({ ...leadData.value, status: 'Converted' })
      } finally {
        actionLoading.value = ''
      }
    },
  })
}

function confirmDeleteLead() {
  dialog.danger({
    title: 'Delete Lead?',
    message: `Are you sure you want to delete ${leadData.value?.lead_name} (${leadData.value?.name})? All touchpoint logs will be permanently deleted.`,
    confirmLabel: 'Delete Lead',
    onConfirm: async () => {
      await crmService.deleteLead(leadData.value.name)
      handleLeadDeleted(leadData.value.name)
      toast.success('Lead deleted')
      router.push('/leads')
    },
  })
}

async function handleSaveRemark() {
  if (!remarkText.value.trim()) return
  savingRemark.value = true
  try {
    const res = await crmService.saveContactRemark('Lead', leadData.value.name, remarkText.value.trim())
    remarkText.value = ''
    const updated = {
      ...leadData.value,
      latest_remark: res.latest_remark,
      last_contacted_by: res.last_contacted_by,
      last_contacted_on: res.last_contacted_on,
      days_since_contact: res.days_since_contact,
      is_contact_overdue: res.is_contact_overdue,
    }
    leadData.value = updated
    handleLeadUpdated(updated)
    toast.success('Remark saved and contact timer reset')
    await loadDetails(true)
  } catch (err) {
    feedback.value = { type: 'error', message: err.message || 'Failed to save remark.' }
  } finally {
    savingRemark.value = false
  }
}

function appendChip(chip) {
  remarkText.value = remarkText.value ? `${remarkText.value} - ${chip}` : chip
}

async function toggleTask(t) {
  const nextStatus = t.status === 'Completed' ? 'Open' : 'Completed'
  try {
    await crmService.updateTaskStatus(t.name, nextStatus)
    await loadDetails(true)
  } catch (err) {
    toast.error(err.message || 'Failed to update task')
  }
}

function copyText(text, fieldName) {
  if (!text) return
  navigator.clipboard?.writeText(text)
  copiedField.value = fieldName
  toast.success('Copied to clipboard')
  setTimeout(() => {
    copiedField.value = ''
  }, 2000)
}

function openEmailTab() {
  activeTab.value = 'emails'
  focusEmailComposer.value = true
  nextTick(() => activityHubEl.value?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
}

function openWhatsAppTab() {
  activeTab.value = 'whatsapp'
  nextTick(() => activityHubEl.value?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
}

async function onFormSent() {
  await loadDetails(true)
  if (leadData.value) handleLeadUpdated({ ...leadData.value })
}

async function onMappedToClient(updated) {
  leadData.value = updated
  handleLeadUpdated(updated)
  feedback.value = {
    type: 'success',
    message: `Lead successfully mapped to Client ${updated.client_name || updated.client}!`,
  }
  await loadDetails(true)
}
</script>
