// src/components/HistoricoModal.tsx
import type { HistoricoVersao } from '../types'
import { StatusBadge } from './StatusBadge'
import './HistoricoModal.css'

interface Props {
  historico: HistoricoVersao[]
  onFechar: () => void
}

export function HistoricoModal({ historico, onFechar }: Props) {
  return (
    <div className="modal-overlay" onClick={onFechar}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Histórico de Versões</h3>
          <button className="modal-close" onClick={onFechar}>×</button>
        </div>
        <div className="modal-body">
          {historico.length === 0 ? (
            <p className="modal-empty">Nenhuma versão registrada.</p>
          ) : (
            <ul className="historico-list">
              {historico.map((item, idx) => {
                const isUltima = idx === historico.length - 1
                const dataFormatada = new Date(item.data_hora).toLocaleString('pt-BR')
                return (
                  <li key={idx} className={`historico-item ${isUltima ? 'atual' : ''}`}>
                    <div className="historico-versao">
                      <strong>V{item.versao}</strong>
                      <StatusBadge status={item.status} />
                    </div>
                    <div className="historico-info">
                      <span className="historico-usuario">👤 {item.usuario}</span>
                      <span className="historico-data">
                        {isUltima ? '🕐 Agora' : dataFormatada}
                      </span>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onFechar}>Fechar</button>
        </div>
      </div>
    </div>
  )
}
