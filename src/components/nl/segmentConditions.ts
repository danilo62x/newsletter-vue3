import type { ConditionField, ConditionOperator, SegmentCondition } from '@/data/types'

/** Operadores que fazem sentido para cada campo. */
export const OPERATORS: Record<ConditionField, ConditionOperator[]> = {
  plano: ['igual', 'diferente'],
  status: ['igual', 'diferente'],
  origem: ['igual', 'diferente'],
  tags: ['contem', 'nao-contem'],
  abriu: ['ultimos-dias', 'nao-contem'],
  inscricao: ['ultimos-dias', 'antes-de', 'depois-de'],
}

export const FIELDS: ConditionField[] = ['plano', 'tags', 'abriu', 'inscricao', 'origem', 'status']

export const PLAN_VALUES = ['gratis', 'mensal', 'anual']
export const STATUS_VALUES = ['ativo', 'cancelado', 'rejeitado']
export const SOURCE_VALUES = ['site', 'importado', 'indicacao', 'evento']

/** Condição sugerida ao adicionar uma linha nova (ou ao trocar o campo). */
export function defaultCondition(field: ConditionField = 'plano'): SegmentCondition {
  const operator = OPERATORS[field][0]
  const value =
    field === 'plano'
      ? 'mensal'
      : field === 'status'
        ? 'ativo'
        : field === 'origem'
          ? 'site'
          : field === 'tags'
            ? 'produto'
            : field === 'abriu'
              ? '30'
              : '30'
  return { field, operator, value }
}
