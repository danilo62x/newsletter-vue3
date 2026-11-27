<template>
  <Badge :color="SUB_COLOR[status]" dot>{{ t(`subStatuses.${status}`) }}</Badge>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import type { SubStatus } from '@/data/types'

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray'

defineProps<{ status: SubStatus }>()

const { t } = useI18n()

const SUB_COLOR: Record<SubStatus, Color> = {
  ativo: 'success',
  cancelado: 'gray',
  rejeitado: 'error',
}
</script>
