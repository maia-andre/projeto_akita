// src/components/ClausulaPanel.tsx
import type { Clausula, Subitem } from '../types'
import './ClausulaPanel.css'

interface Props {
  clausulas: Clausula[]
  editavel: boolean
  onCampoChange: (clausulaNum: number, subitemId: string, label: string, valor: string) => void
  onAdicionarSubitem: (clausulaNum: number) => void
  onRemoverSubitem: (clausulaNum: number, subitemId: string) => void
  onConsideracaoChange: (clausulaNum: number, subitemId: string, texto: string) => void
  onToggleConsideracao: (clausulaNum: number, subitemId: string, ativo: boolean) => void
  modoAnalise?: boolean
}

export function ClausulaPanel({
  clausulas,
  editavel,
  onCampoChange,
  onAdicionarSubitem,
  onRemoverSubitem,
  onConsideracaoChange,
  onToggleConsideracao,
  modoAnalise = false,
}: Props) {
  const [abaAtiva, setAbaAtiva] = useState(0)

  return (
    <div className="clausula-panel">
      {/* Tabs */}
      <div className="clausula-tabs">
        {clausulas.map((c, idx) => (
          <button
            key={c.numero}
            className={`clausula-tab ${abaAtiva === idx ? 'active' : ''}`}
            onClick={() => setAbaAtiva(idx)}
          >
            {c.numero}. {c.titulo}
          </button>
        ))}
      </div>

      {/* Conteúdo da aba ativa */}
      {clausulas.map((clausula, idx) => (
        <div
          key={clausula.numero}
          className={`clausula-content ${abaAtiva === idx ? 'active' : ''}`}
        >
          {clausula.subitens.map(subitem => (
            <SubitemCard
              key={subitem.id}
              clausulaNum={clausula.numero}
              subitem={subitem}
              editavel={editavel}
              modoAnalise={modoAnalise}
              onCampoChange={onCampoChange}
              onRemover={onRemoverSubitem}
              onConsideracaoChange={onConsideracaoChange}
              onToggleConsideracao={onToggleConsideracao}
            />
          ))}

          {editavel && (
            <button
              className="btn-add-subitem"
              onClick={() => onAdicionarSubitem(clausula.numero)}
            >
              + Adicionar subitem
            </button>
          )}
        </div>
      ))}
    </div>
  )
}

// --- SubitemCard ---
interface SubitemProps {
  clausulaNum: number
  subitem: Subitem
  editavel: boolean
  modoAnalise: boolean
  onCampoChange: (clausulaNum: number, subitemId: string, label: string, valor: string) => void
  onRemover: (clausulaNum: number, subitemId: string) => void
  onConsideracaoChange: (clausulaNum: number, subitemId: string, texto: string) => void
  onToggleConsideracao: (clausulaNum: number, subitemId: string, ativo: boolean) => void
}

function SubitemCard({
  clausulaNum, subitem, editavel, modoAnalise,
  onCampoChange, onRemover, onConsideracaoChange, onToggleConsideracao,
}: SubitemProps) {
  return (
    <div className={`subitem-card ${subitem.consideracao.requer_correcao ? 'requer-correcao' : ''}`}>
      <div className="subitem-header">
        <span className="subitem-numero">{subitem.numero}</span>
        <span className="subitem-titulo">{subitem.titulo}</span>
        {editavel && subitem.numero.includes('.') && parseInt(subitem.numero.split('.')[1]) > 1 && (
          <button
            className="btn-remover-subitem"
            onClick={() => onRemover(clausulaNum, subitem.id)}
            title="Remover subitem"
          >
            🗑️
          </button>
        )}
      </div>

      {subitem.campos.map(campo => (
        <div key={campo.label} className="campo-group">
          <label className="campo-label">{campo.label}</label>
          <textarea
            className="input campo-textarea"
            rows={4}
            value={campo.valor}
            disabled={!editavel}
            placeholder={editavel ? `Descreva ${campo.label.toLowerCase()}...` : ''}
            onChange={e => onCampoChange(clausulaNum, subitem.id, campo.label, e.target.value)}
          />
        </div>
      ))}

      {/* Consideração do analista */}
      {modoAnalise && (
        <div className="consideracao-area">
          <label className="consideracao-toggle">
            <input
              type="checkbox"
              checked={subitem.consideracao.requer_correcao}
              onChange={e => onToggleConsideracao(clausulaNum, subitem.id, e.target.checked)}
            />
            <span>⚠️ Requer correção</span>
          </label>
          {subitem.consideracao.requer_correcao && (
            <textarea
              className="input consideracao-textarea"
              rows={2}
              placeholder="Descreva o que precisa ser corrigido..."
              value={subitem.consideracao.texto}
              onChange={e => onConsideracaoChange(clausulaNum, subitem.id, e.target.value)}
            />
          )}
        </div>
      )}

      {/* Exibir consideração para quem vai corrigir */}
      {!modoAnalise && subitem.consideracao.requer_correcao && (
        <div className="consideracao-leitura">
          <strong>⚠️ Correção solicitada:</strong> {subitem.consideracao.texto}
        </div>
      )}
    </div>
  )
}

import { useState } from 'react'
