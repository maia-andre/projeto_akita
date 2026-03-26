// src/components/StatusBadge.tsx
import type { StatusDocumento } from '../types'

const LABELS: Record<string, string> = {
  RASCUNHO: 'Rascunho',
  ENVIADO_ANALISE: 'Em análise',
  APROVADO: 'Aprovado',
  REPROVADO: 'Reprovado',
  CORRECAO: 'Correção',
}

interface Props {
  status: StatusDocumento | string
}

export function StatusBadge({ status }: Props) {
  return (
    <span className={`badge badge-${status}`}>
      {LABELS[status] ?? status}
    </span>
  )
}