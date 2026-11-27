<template>
  <div :class="compact ? 'space-y-4' : 'space-y-6'">
    <template v-for="(block, i) in blocks" :key="i">
      <h2
        v-if="block.type === 'heading'"
        :class="`pt-1 font-bold text-heading ${compact ? 'text-lg' : 'text-xl sm:text-2xl'}`"
      >
        {{ block.text }}
      </h2>

      <blockquote
        v-else-if="block.type === 'quote'"
        :class="`border-l-4 border-brand-500 py-1 pl-5 text-heading italic ${
          compact ? 'text-sm' : 'text-lg leading-relaxed'
        }`"
      >
        {{ block.text }}
      </blockquote>

      <ul v-else-if="block.type === 'list'" class="space-y-2 pl-5">
        <li v-for="(item, j) in block.items ?? []" :key="j" :class="`list-disc text-body marker:text-brand-500 ${text}`">
          {{ item }}
        </li>
      </ul>

      <figure v-else-if="block.type === 'image'" class="overflow-hidden rounded-xl border border-themed">
        <img
          :src="nlImage(block.seed ?? `bloco-${i}`, 1200, 700)"
          :alt="block.text ?? ''"
          loading="lazy"
          class="aspect-[12/7] w-full object-cover"
        />
        <figcaption v-if="block.text" class="border-t border-themed px-4 py-2 text-xs text-muted">
          {{ block.text }}
        </figcaption>
      </figure>

      <component
        v-else-if="block.type === 'link'"
        :is="isInternal(block.href) ? RouterLink : 'a'"
        v-bind="linkProps(block.href)"
        class="flex items-start gap-3 rounded-xl border border-themed p-4 transition hover:border-brand-300 hover:bg-brand-50/40 dark:hover:bg-brand-500/5"
      >
        <span
          class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15"
        >
          <IconBase name="link" :size="18" />
        </span>
        <span class="min-w-0 flex-1">
          <span class="block truncate text-sm font-semibold text-heading">{{ block.label }}</span>
          <span v-if="block.text" class="mt-0.5 block text-xs text-muted">{{ block.text }}</span>
          <span class="mt-1 block truncate text-[11px] text-brand-500">{{ block.href ?? '#' }}</span>
        </span>
        <IconBase name="arrow-right" :size="16" class-name="mt-1 shrink-0 text-muted" />
      </component>

      <hr v-else-if="block.type === 'divider'" class="border-t border-themed" />

      <div v-else-if="block.type === 'button'">
        <component
          :is="isInternal(block.href) ? RouterLink : 'a'"
          v-bind="linkProps(block.href)"
          class="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          {{ block.label }}
          <IconBase :name="isInternal(block.href) ? 'arrow-right' : 'external-link'" :size="16" />
        </component>
      </div>

      <p v-else :class="`text-body ${text}`">{{ block.text }}</p>
    </template>
  </div>
</template>

<script setup lang="ts">
/**
 * Renderiza o corpo da edição a partir dos blocos. É o MESMO componente usado
 * na página pública e na prévia do editor — o que se vê é o que sai.
 */
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import IconBase from '@/components/ui/IconBase.vue'
import { nlImage } from '@/data/mock'
import type { Block } from '@/data/types'

const props = withDefaults(
  defineProps<{
    blocks: Block[]
    /** Corpo estreito da prévia de e-mail: tipografia um pouco menor. */
    compact?: boolean
  }>(),
  { compact: false }
)

const text = computed(() => (props.compact ? 'text-sm leading-relaxed' : 'text-base leading-relaxed'))

function isInternal(href?: string) {
  return (href ?? '#').startsWith('/')
}

function linkProps(href?: string) {
  const target = href ?? '#'
  return isInternal(target) ? { to: target } : { href: target, target: '_blank', rel: 'noreferrer' }
}
</script>
