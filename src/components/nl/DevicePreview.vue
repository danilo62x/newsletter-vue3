<template>
  <div>
    <div class="mb-4 flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <button
          type="button"
          :aria-pressed="ui.previewDevice === 'desktop'"
          :class="tabClass('desktop')"
          @click="ui.setPreviewDevice('desktop')"
        >
          <IconBase name="monitor" :size="14" />
          {{ t('editor.preview.desktop') }}
        </button>
        <button
          type="button"
          :aria-pressed="ui.previewDevice === 'mobile'"
          :class="tabClass('mobile')"
          @click="ui.setPreviewDevice('mobile')"
        >
          <IconBase name="smartphone" :size="14" />
          {{ t('editor.preview.mobile') }}
        </button>
      </div>
      <span class="text-xs text-muted">{{ t('editor.preview.width', { width: WIDTH[ui.previewDevice] }) }}</span>
    </div>

    <!-- Largura real: o quadro nunca encolhe — quem rola é este contêiner. -->
    <div class="overflow-x-auto pb-1">
      <div
        class="surface-card mx-auto overflow-hidden rounded-2xl border shadow-theme-md"
        :style="{ width: `${WIDTH[ui.previewDevice]}px`, minWidth: `${WIDTH[ui.previewDevice]}px` }"
      >
        <div class="border-b border-themed px-4 py-3">
          <p class="truncate text-xs text-muted">
            {{ senderName || t('editor.preview.sender') }}
            <span v-if="senderEmail" class="text-gray-400">&lt;{{ senderEmail }}&gt;</span>
          </p>
          <p class="mt-1 truncate text-sm font-semibold text-heading">
            {{ subject || t('editor.preview.noSubject') }}
          </p>
          <p v-if="preheader" class="mt-0.5 truncate text-xs text-muted">{{ preheader }}</p>
        </div>
        <div class="px-5 py-6"><slot /></div>
        <div class="border-t border-themed px-5 py-4 text-center text-[11px] text-muted">
          {{ t('editor.preview.footer') }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * Prévia do e-mail em largura real, com a linha de assunto por cima — o mesmo
 * corpo em blocos que a página pública da edição renderiza.
 */
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import { useUiStore } from '@/stores/ui'

defineProps<{
  subject?: string
  preheader?: string
  senderName?: string
  senderEmail?: string
}>()

/** Larguras reais: 600px é o padrão de e-mail; 375px é um celular comum. */
const WIDTH = { desktop: 600, mobile: 375 } as const

const { t } = useI18n()
const ui = useUiStore()

function tabClass(value: 'desktop' | 'mobile') {
  return `inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition ${
    ui.previewDevice === value
      ? 'bg-brand-500 text-white'
      : 'border border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
  }`
}
</script>
