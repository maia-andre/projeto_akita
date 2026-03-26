// src/components/WorkflowButtons.tsx
import type { StatusDocumento } from '../types'

interface Props {
  status: StatusDocumento
  onSalvar: () => void
  onEnviar: () => void
  onAprovar: () => void
  onReprovar: () => void
  onCorrigir: () => void
  onHistorico: () => void
  salvando?: boolean
}

export function WorkflowButtons({
  status,
  onSalvar,
  onEnviar,
  onAprovar,
  onReprovar,
  onCorrigir,
  onHistorico,
  salvando,
}: Props) {
  const editavel = status === 'RASCUNHO' || status === 'CORRECAO'

  return (
    <div className="workflow-buttons">
      <button className="btn btn-secondary" onClick={onHistorico}>
        🕐 Histórico
      </button>

      {editavel && (
        <button className="btn btn-primary" onClick={onSalvar} disabled={salvando}>
          {salvando ? 'Salvando...' : '💾 Salvar'}
        </button>
      )}

      {editavel && (
        <button className="btn btn-warning" onClick={onEnviar}>
          📤 Enviar para Análise
        </button>
      )}

      {status === 'ENVIADO_ANALISE' && (
        <>
          <button className="btn btn-success" onClick={onAprovar}>
            ✅ Aprovar
          </button>
          <button className="btn btn-danger" onClick={onReprovar}>
            ❌ Reprovar
          </button>
        </>
      )}

      {status === 'REPROVADO' && (
        <button className="btn btn-warning" onClick={onCorrigir}>
          🔄 Iniciar Correção
        </button>
      )}

      {status === 'APROVADO' && (
        <button className="btn btn-success" onClick={() => alert('Integração Signiflow — em breve')}>
          ✍️ Enviar para Assinatura
        </button>
      )}
    </div>
  )
}
