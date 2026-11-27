import { defineStore } from 'pinia'
import { ref } from 'vue'
import { AUTOMATIONS, CAMPAIGNS, PUBLICATION, SEGMENTS, SUBSCRIBERS, nlImage } from '@/data/mock'
import { recipientsOf, slugify } from '@/data/query'
import type {
  Automation,
  Block,
  Campaign,
  CampaignStatus,
  Plan,
  Segment,
  SubSource,
  SubStatus,
  Subscriber,
} from '@/data/types'

const nextId = (rows: { id: number }[]) => (rows.length ? Math.max(...rows.map((r) => r.id)) + 1 : 1)

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export interface Publication {
  name: string
  domain: string
  senderName: string
  senderEmail: string
  replyTo: string
  address: string
}

/** Resultado da caixa de assinatura pública e do formulário de novo assinante. */
export type SubscribeResult = 'ok' | 'invalido' | 'duplicado'

export interface NewSubscriberInput {
  name: string
  email: string
  plan?: Plan
  tags?: string[]
  source?: SubSource
}

/** Uma linha do CSV já mapeada para os campos do assinante. */
export interface ImportRow {
  name: string
  email: string
  tags: string[]
}

export interface ImportSummary {
  imported: number
  duplicated: number
  invalid: number
}

export interface NewCampaignInput {
  title: string
  subject: string
  preheader: string
  subjectB: string | null
  blocks: Block[]
  segmentId: number | null
  series: string | null
  tags: string[]
  status: CampaignStatus
  scheduledAt: string | null
}

const seedCampaigns = () =>
  CAMPAIGNS.map((c) => ({ ...c, blocks: c.blocks.map((b) => ({ ...b })), tags: [...c.tags] }))
const seedSubscribers = () => SUBSCRIBERS.map((s) => ({ ...s, tags: [...s.tags] }))
const seedSegments = () => SEGMENTS.map((s) => ({ ...s, conditions: s.conditions.map((c) => ({ ...c })) }))
const seedAutomations = () => AUTOMATIONS.map((a) => ({ ...a, steps: a.steps.map((s) => ({ ...s })) }))

/** Slug único dentro da lista de campanhas. */
function uniqueSlug(list: Campaign[], base: string, ignoreId?: number): string {
  const root = slugify(base) || 'edicao'
  let slug = root
  let i = 2
  while (list.some((c) => c.slug === slug && c.id !== ignoreId)) {
    slug = `${root}-${i++}`
  }
  return slug
}

export const useNewsletterStore = defineStore(
  'nl-data',
  () => {
    const campaigns = ref<Campaign[]>(seedCampaigns())
    const subscribers = ref<Subscriber[]>(seedSubscribers())
    const segments = ref<Segment[]>(seedSegments())
    const automations = ref<Automation[]>(seedAutomations())
    const publication = ref<Publication>({ ...PUBLICATION })

    // ---- Campanhas ----
    function addCampaign(data: NewCampaignInput): Campaign {
      const campaign: Campaign = {
        ...data,
        id: nextId(campaigns.value),
        slug: uniqueSlug(campaigns.value, data.title),
        sentAt: null,
        sent: 0,
        opened: 0,
        clicked: 0,
        unsubscribed: 0,
        bounced: 0,
      }
      campaigns.value = [...campaigns.value, campaign]
      return campaign
    }

    function updateCampaign(id: number, patch: Partial<Campaign>) {
      campaigns.value = campaigns.value.map((c) => {
        if (c.id !== id) return c
        const next = { ...c, ...patch }
        if (patch.title && patch.title !== c.title) {
          next.slug = uniqueSlug(campaigns.value, patch.title, id)
        }
        return next
      })
    }

    function removeCampaign(id: number) {
      campaigns.value = campaigns.value.filter((c) => c.id !== id)
    }

    function duplicateCampaign(id: number): Campaign | undefined {
      const source = campaigns.value.find((c) => c.id === id)
      if (!source) return undefined
      const copy: Campaign = {
        ...source,
        id: nextId(campaigns.value),
        slug: uniqueSlug(campaigns.value, `${source.title} copia`),
        title: `${source.title} (cópia)`,
        status: 'rascunho',
        scheduledAt: null,
        sentAt: null,
        sent: 0,
        opened: 0,
        clicked: 0,
        unsubscribed: 0,
        bounced: 0,
        blocks: source.blocks.map((b) => ({ ...b })),
        tags: [...source.tags],
      }
      campaigns.value = [...campaigns.value, copy]
      return copy
    }

    /** Agenda a campanha para a data informada. */
    function scheduleCampaign(id: number, at: string) {
      campaigns.value = campaigns.value.map((c) =>
        c.id === id ? { ...c, status: 'agendada' as CampaignStatus, scheduledAt: at } : c
      )
    }

    /** Volta a campanha agendada para rascunho. */
    function unscheduleCampaign(id: number) {
      campaigns.value = campaigns.value.map((c) =>
        c.id === id ? { ...c, status: 'rascunho' as CampaignStatus, scheduledAt: null } : c
      )
    }

    /** Envia agora: grava os números absolutos; as taxas continuam derivadas. */
    function sendCampaign(id: number): number {
      const campaign = campaigns.value.find((c) => c.id === id)
      if (!campaign) return 0
      const total = recipientsOf(campaign, segments.value, subscribers.value).length
      campaigns.value = campaigns.value.map((c) =>
        c.id === id
          ? {
              ...c,
              status: 'enviada' as CampaignStatus,
              sentAt: new Date().toISOString(),
              scheduledAt: null,
              sent: total,
              // Acabou de sair: ninguém abriu ainda. As taxas continuam
              // sendo calculadas a partir destes números.
              opened: 0,
              clicked: 0,
              unsubscribed: 0,
              bounced: 0,
            }
          : c
      )
      return total
    }

    // ---- Assinantes ----
    function addSubscriber(data: NewSubscriberInput): SubscribeResult {
      const email = data.email.trim().toLowerCase()
      if (!EMAIL_RE.test(email)) return 'invalido'
      if (subscribers.value.some((s) => s.email.toLowerCase() === email)) return 'duplicado'
      const raw = (data.name || email.split('@')[0]).trim()
      const name = raw
        .split(/[\s._-]+/)
        .filter(Boolean)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ')
      const subscriber: Subscriber = {
        id: nextId(subscribers.value),
        name: name || email,
        email,
        avatar: nlImage(`assinante-${email}`, 120, 120),
        status: 'ativo',
        plan: data.plan ?? 'gratis',
        tags: data.tags ?? [],
        source: data.source ?? 'site',
        joinedAt: new Date().toISOString(),
        canceledAt: null,
        opens: 0,
        clicks: 0,
        lastOpenAt: null,
      }
      subscribers.value = [...subscribers.value, subscriber]
      return 'ok'
    }

    function subscribe(email: string, name?: string, plan: Plan = 'gratis'): SubscribeResult {
      return addSubscriber({ name: name ?? email.split('@')[0], email, plan, source: 'site' })
    }

    function importSubscribers(rows: ImportRow[]): ImportSummary {
      const summary: ImportSummary = { imported: 0, duplicated: 0, invalid: 0 }
      for (const row of rows) {
        const result = addSubscriber({
          name: row.name,
          email: row.email,
          tags: row.tags,
          source: 'importado',
        })
        if (result === 'ok') summary.imported++
        else if (result === 'duplicado') summary.duplicated++
        else summary.invalid++
      }
      return summary
    }

    function updateSubscriber(id: number, patch: Partial<Subscriber>) {
      subscribers.value = subscribers.value.map((s) => (s.id === id ? { ...s, ...patch } : s))
    }

    function setSubscriberStatus(id: number, status: SubStatus) {
      subscribers.value = subscribers.value.map((s) =>
        s.id === id
          ? {
              ...s,
              status,
              canceledAt: status === 'cancelado' ? new Date().toISOString() : null,
            }
          : s
      )
    }

    function removeSubscriber(id: number) {
      subscribers.value = subscribers.value.filter((s) => s.id !== id)
    }

    /** Aplica uma tag em vários assinantes de uma vez. */
    function tagSubscribers(ids: number[], tag: string): number {
      const clean = tag.trim()
      if (!clean) return 0
      let changed = 0
      subscribers.value = subscribers.value.map((s) => {
        if (!ids.includes(s.id) || s.tags.includes(clean)) return s
        changed++
        return { ...s, tags: [...s.tags, clean] }
      })
      return changed
    }

    // ---- Segmentos ----
    function addSegment(data: Omit<Segment, 'id'>): Segment {
      const segment: Segment = { ...data, id: nextId(segments.value) }
      segments.value = [...segments.value, segment]
      return segment
    }

    function updateSegment(id: number, patch: Partial<Segment>) {
      segments.value = segments.value.map((s) => (s.id === id ? { ...s, ...patch } : s))
    }

    function removeSegment(id: number) {
      segments.value = segments.value.filter((s) => s.id !== id)
      campaigns.value = campaigns.value.map((c) => (c.segmentId === id ? { ...c, segmentId: null } : c))
    }

    // ---- Automações ----
    function toggleAutomation(id: number) {
      automations.value = automations.value.map((a) => (a.id === id ? { ...a, active: !a.active } : a))
    }

    function updateAutomation(id: number, patch: Partial<Automation>) {
      automations.value = automations.value.map((a) => (a.id === id ? { ...a, ...patch } : a))
    }

    function removeAutomation(id: number) {
      automations.value = automations.value.filter((a) => a.id !== id)
    }

    function updatePublication(patch: Partial<Publication>) {
      publication.value = { ...publication.value, ...patch }
    }

    function reset() {
      campaigns.value = seedCampaigns()
      subscribers.value = seedSubscribers()
      segments.value = seedSegments()
      automations.value = seedAutomations()
      publication.value = { ...PUBLICATION }
    }

    return {
      campaigns,
      subscribers,
      segments,
      automations,
      publication,
      addCampaign,
      updateCampaign,
      removeCampaign,
      duplicateCampaign,
      scheduleCampaign,
      unscheduleCampaign,
      sendCampaign,
      subscribe,
      addSubscriber,
      importSubscribers,
      updateSubscriber,
      setSubscriberStatus,
      removeSubscriber,
      tagSubscribers,
      addSegment,
      updateSegment,
      removeSegment,
      toggleAutomation,
      updateAutomation,
      removeAutomation,
      updatePublication,
      reset,
    }
  },
  {
    persist: {
      key: 'nl-data',
      pick: ['campaigns', 'subscribers', 'segments', 'automations', 'publication'],
    },
  }
)
