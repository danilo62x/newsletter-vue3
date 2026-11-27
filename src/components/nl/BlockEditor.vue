<template>
  <div class="space-y-4">
    <div v-for="(block, index) in blocks" :key="index" class="rounded-xl border border-themed p-4">
      <div class="mb-3 flex items-center justify-between gap-2">
        <select
          :value="block.type"
          class="focus-ring h-8 rounded-lg border border-themed bg-transparent px-2 text-xs font-medium text-body"
          :aria-label="t('editor.blockType')"
          @change="emit('change', index, emptyBlock(($event.target as HTMLSelectElement).value as BlockType))"
        >
          <option v-for="tp in TYPES" :key="tp.type" :value="tp.type">{{ t(`editor.blocks.${tp.type}`) }}</option>
        </select>
        <div class="flex items-center gap-1">
          <button
            type="button"
            :disabled="index === 0"
            class="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:text-heading disabled:opacity-30"
            :aria-label="t('editor.moveUp')"
            @click="emit('move', index, -1)"
          >
            <IconBase name="arrow-up" :size="15" />
          </button>
          <button
            type="button"
            :disabled="index === blocks.length - 1"
            class="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:text-heading disabled:opacity-30"
            :aria-label="t('editor.moveDown')"
            @click="emit('move', index, 1)"
          >
            <IconBase name="arrow-down" :size="15" />
          </button>
          <button
            type="button"
            class="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:text-error-500"
            :aria-label="t('common.remove')"
            @click="emit('remove', index)"
          >
            <IconBase name="trash" :size="15" />
          </button>
        </div>
      </div>

      <div v-if="block.type === 'list'" class="space-y-2">
        <div v-for="(item, j) in block.items ?? []" :key="j" class="flex gap-2">
          <input
            :value="item"
            :class="control"
            :placeholder="t('editor.listItem')"
            @input="setItem(index, block, j, ($event.target as HTMLInputElement).value)"
          />
          <button
            type="button"
            class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-error-500"
            :aria-label="t('common.remove')"
            @click="emit('change', index, { ...block, items: (block.items ?? []).filter((_, k) => k !== j) })"
          >
            <IconBase name="x" :size="15" />
          </button>
        </div>
        <button
          type="button"
          class="inline-flex h-8 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-body"
          @click="emit('change', index, { ...block, items: [...(block.items ?? []), ''] })"
        >
          <IconBase name="plus" :size="13" />
          {{ t('editor.addListItem') }}
        </button>
      </div>

      <div v-else-if="block.type === 'image'" class="grid gap-3 sm:grid-cols-[140px_1fr]">
        <img
          :src="nlImage(block.seed ?? 'edicao-capa', 280, 180)"
          alt=""
          class="h-24 w-full rounded-lg object-cover sm:h-full"
        />
        <div class="min-w-0 space-y-2">
          <select
            :value="block.seed ?? SEEDS[0]"
            :class="control"
            :aria-label="t('editor.imageSeed')"
            @change="emit('change', index, { ...block, seed: ($event.target as HTMLSelectElement).value })"
          >
            <option v-for="seed in SEEDS" :key="seed" :value="seed">{{ t(`editor.seeds.${seed}`) }}</option>
          </select>
          <input
            :value="block.text ?? ''"
            :class="control"
            :placeholder="t('editor.placeholders.image')"
            @input="emit('change', index, { ...block, text: ($event.target as HTMLInputElement).value })"
          />
        </div>
      </div>

      <div v-else-if="block.type === 'link'" class="space-y-2">
        <input
          :value="block.label ?? ''"
          :class="`${control} font-medium`"
          :placeholder="t('editor.placeholders.linkLabel')"
          @input="emit('change', index, { ...block, label: ($event.target as HTMLInputElement).value })"
        />
        <input
          :value="block.href ?? ''"
          :class="control"
          placeholder="https://"
          @input="emit('change', index, { ...block, href: ($event.target as HTMLInputElement).value })"
        />
        <input
          :value="block.text ?? ''"
          :class="control"
          :placeholder="t('editor.placeholders.linkText')"
          @input="emit('change', index, { ...block, text: ($event.target as HTMLInputElement).value })"
        />
      </div>

      <div v-else-if="block.type === 'button'" class="space-y-2">
        <input
          :value="block.label ?? ''"
          :class="`${control} font-medium`"
          :placeholder="t('editor.placeholders.buttonLabel')"
          @input="emit('change', index, { ...block, label: ($event.target as HTMLInputElement).value })"
        />
        <input
          :value="block.href ?? ''"
          :class="control"
          placeholder="/assinar"
          @input="emit('change', index, { ...block, href: ($event.target as HTMLInputElement).value })"
        />
      </div>

      <p
        v-else-if="block.type === 'divider'"
        class="rounded-lg border border-dashed border-themed px-3 py-4 text-center text-xs text-muted"
      >
        {{ t('editor.dividerHint') }}
      </p>

      <input
        v-else-if="block.type === 'heading'"
        :value="block.text ?? ''"
        :class="`${control} font-semibold`"
        :placeholder="t('editor.placeholders.heading')"
        @input="emit('change', index, { ...block, text: ($event.target as HTMLInputElement).value })"
      />

      <textarea
        v-else
        :value="block.text ?? ''"
        :rows="block.type === 'quote' ? 3 : 4"
        :class="control"
        :placeholder="t(`editor.placeholders.${block.type}`)"
        @input="emit('change', index, { ...block, text: ($event.target as HTMLTextAreaElement).value })"
      />
    </div>

    <div class="flex flex-wrap gap-2 border-t border-themed pt-4">
      <span class="self-center text-xs tracking-wider text-muted uppercase">{{ t('editor.addBlock') }}</span>
      <button
        v-for="tp in TYPES"
        :key="tp.type"
        type="button"
        class="inline-flex h-9 items-center gap-1.5 rounded-lg border border-themed px-3 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        @click="emit('add', emptyBlock(tp.type))"
      >
        <IconBase :name="tp.icon" :size="14" />
        {{ t(`editor.blocks.${tp.type}`) }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
/** Editor do corpo da edição: tipo, conteúdo e ordem de cada bloco. */
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import { emptyBlock } from '@/stores/editor'
import { nlImage } from '@/data/mock'
import type { Block, BlockType } from '@/data/types'

defineProps<{ blocks: Block[] }>()

const emit = defineEmits<{
  change: [index: number, block: Block]
  add: [block: Block]
  remove: [index: number]
  move: [index: number, direction: -1 | 1]
}>()

const { t } = useI18n()

const TYPES: { type: BlockType; icon: string }[] = [
  { type: 'paragraph', icon: 'file-text' },
  { type: 'heading', icon: 'type' },
  { type: 'quote', icon: 'quote' },
  { type: 'list', icon: 'list' },
  { type: 'image', icon: 'image' },
  { type: 'link', icon: 'link' },
  { type: 'divider', icon: 'divider' },
  { type: 'button', icon: 'mouse-pointer' },
]

/** Sementes prontas para o bloco de imagem — cada uma dá sempre a mesma foto. */
const SEEDS = ['edicao-capa', 'edicao-pauta', 'edicao-arquivo', 'edicao-numeros-abertos', 'edicao-bastidor']

const control =
  'focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body placeholder:text-muted'

function setItem(index: number, block: Block, j: number, value: string) {
  const items = [...(block.items ?? [])]
  items[j] = value
  emit('change', index, { ...block, items })
}
</script>
