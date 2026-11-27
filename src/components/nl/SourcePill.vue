<template>
  <span class="inline-flex items-center gap-1.5 text-xs text-muted">
    <IconBase :name="SOURCE_ICON[source]" :size="13" class-name="text-gray-400" />
    {{ t(`sources.${source}`) }}
  </span>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import type { SubSource } from '@/data/types'

defineProps<{ source: SubSource }>()

const { t } = useI18n()

const SOURCE_ICON: Record<SubSource, string> = {
  site: 'globe',
  importado: 'upload',
  indicacao: 'share',
  evento: 'calendar',
}
</script>
