<template>
  <Badge :color="PLAN_COLOR[plan]" :icon="plan === 'gratis' ? undefined : 'crown'">
    {{ t(`plans.${plan}.name`) }}
  </Badge>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import type { Plan } from '@/data/types'

type Color = 'brand' | 'success' | 'warning' | 'error' | 'gray'

defineProps<{ plan: Plan }>()

const { t } = useI18n()

const PLAN_COLOR: Record<Plan, Color> = {
  gratis: 'gray',
  mensal: 'brand',
  anual: 'warning',
}
</script>
