import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { Block, BlockType, Campaign, CampaignStatus } from '@/data/types'

export type ScheduleMode = 'agora' | 'agendar' | 'recorrente'
export type Recurrence = 'semanal' | 'quinzenal' | 'mensal'

export interface EditorDraft {
  id: number | null
  title: string
  slug: string
  subject: string
  preheader: string
  /** Variante B do assunto. Vazia quando o teste A/B está desligado. */
  subjectB: string
  abEnabled: boolean
  blocks: Block[]
  segmentId: number | null
  series: string | null
  tags: string[]
  status: CampaignStatus
  scheduleMode: ScheduleMode
  /** Data e hora locais no formato do input `datetime-local`. */
  scheduledAt: string
  recurrence: Recurrence
}

/** `datetime-local` a partir de um ISO (ou de agora, quando não houver). */
export function toLocalInput(iso?: string | null): string {
  const d = iso ? new Date(iso) : new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** ISO a partir do valor de um `datetime-local`. */
export function fromLocalInput(value: string): string {
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString()
}

const EMPTY = (): EditorDraft => ({
  id: null,
  title: '',
  slug: '',
  subject: '',
  preheader: '',
  subjectB: '',
  abEnabled: false,
  blocks: [{ type: 'paragraph', text: '' }],
  segmentId: null,
  series: null,
  tags: [],
  status: 'rascunho',
  scheduleMode: 'agendar',
  scheduledAt: toLocalInput(),
  recurrence: 'semanal',
})

/** Bloco vazio do tipo pedido, já com os campos que aquele tipo usa. */
export function emptyBlock(type: BlockType): Block {
  if (type === 'list') return { type, items: [''] }
  if (type === 'image') return { type, seed: 'edicao-nova', text: '' }
  if (type === 'link') return { type, label: '', href: 'https://', text: '' }
  if (type === 'button') return { type, label: '', href: '/assinar' }
  if (type === 'divider') return { type }
  return { type, text: '' }
}

export const useEditorStore = defineStore(
  'nl-editor',
  () => {
    const draft = ref<EditorDraft>(EMPTY())
    const dirty = ref(false)

    function loadFrom(campaign: Campaign) {
      draft.value = {
        id: campaign.id,
        title: campaign.title,
        slug: campaign.slug,
        subject: campaign.subject,
        preheader: campaign.preheader,
        subjectB: campaign.subjectB ?? '',
        abEnabled: campaign.subjectB !== null,
        blocks: campaign.blocks.map((b) => ({ ...b })),
        segmentId: campaign.segmentId,
        series: campaign.series,
        tags: [...campaign.tags],
        status: campaign.status,
        scheduleMode: campaign.status === 'agendada' ? 'agendar' : 'agora',
        scheduledAt: toLocalInput(campaign.scheduledAt),
        recurrence: 'semanal',
      }
      dirty.value = false
    }
    function startNew() {
      draft.value = {
        ...EMPTY(),
        blocks: [{ type: 'paragraph', text: '' }],
        scheduledAt: toLocalInput(),
      }
      dirty.value = false
    }
    function patch(value: Partial<EditorDraft>) {
      draft.value = { ...draft.value, ...value }
      dirty.value = true
    }
    function setBlock(index: number, block: Block) {
      draft.value = {
        ...draft.value,
        blocks: draft.value.blocks.map((b, i) => (i === index ? block : b)),
      }
      dirty.value = true
    }
    function addBlock(block: Block, at?: number) {
      const blocks = [...draft.value.blocks]
      blocks.splice(at ?? blocks.length, 0, block)
      draft.value = { ...draft.value, blocks }
      dirty.value = true
    }
    function removeBlock(index: number) {
      const blocks = draft.value.blocks.filter((_, i) => i !== index)
      draft.value = {
        ...draft.value,
        blocks: blocks.length ? blocks : [{ type: 'paragraph', text: '' }],
      }
      dirty.value = true
    }
    function moveBlock(index: number, direction: -1 | 1) {
      const blocks = [...draft.value.blocks]
      const target = index + direction
      if (target < 0 || target >= blocks.length) return
      ;[blocks[index], blocks[target]] = [blocks[target], blocks[index]]
      draft.value = { ...draft.value, blocks }
      dirty.value = true
    }
    function toggleAb(enabled: boolean) {
      draft.value = {
        ...draft.value,
        abEnabled: enabled,
        subjectB: enabled ? draft.value.subjectB : '',
      }
      dirty.value = true
    }
    function markClean() {
      dirty.value = false
    }
    function reset() {
      draft.value = EMPTY()
      dirty.value = false
    }

    return {
      draft,
      dirty,
      loadFrom,
      startNew,
      patch,
      setBlock,
      addBlock,
      removeBlock,
      moveBlock,
      toggleAb,
      markClean,
      reset,
    }
  },
  {
    persist: {
      key: 'nl-editor',
      pick: ['draft', 'dirty'],
    },
  }
)
