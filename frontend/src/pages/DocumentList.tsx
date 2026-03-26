// src/pages/DocumentList.tsx
import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { StatusBadge } from '../components/StatusBadge'
import { MOCK_DOCUMENTOS, SECRETARIAS } from '../mocks/documentos'
import type { Documento } from '../types'
import './DocumentList.css'

const TIPO_LABELS: Record<string, string> = {
  TR_LICITACAO: 'TR - Licitação',
  TR_COMPRA_DIRETA: 'TR - Compra Direta',
  EDITAL: 'Edital',
}

export function DocumentList() {
  const navigate = useNavigate()
  const [filtroTexto, setFiltroTexto] = useState('')
  const [filtroSecretaria, setFiltroSecretaria] = useState('')
  const [filtroStatus, setFiltroStatus] = useState('')
  const [filtroTipo, setFiltroTipo] = useState('')

  const documentosFiltrados = useMemo(() => {
    return MOCK_DOCUMENTOS.filter(doc => {
      const matchTexto = !filtroTexto ||
        doc.objeto.toLowerCase().includes(filtroTexto.toLowerCase()) ||
        String(doc.numero).includes(filtroTexto)
      const matchSecretaria = !filtroSecretaria || doc.secretaria === filtroSecretaria
      const matchStatus = !filtroStatus || doc.status === filtroStatus
      const matchTipo = !filtroTipo || doc.tipo === filtroTipo
      return matchTexto && matchSecretaria && matchStatus && matchTipo
    })
  }, [filtroTexto, filtroSecretaria, filtroStatus, filtroTipo])

  const limparFiltros = () => {
    setFiltroTexto('')
    setFiltroSecretaria('')
    setFiltroStatus('')
    setFiltroTipo('')
  }

  return (
    <div className="document-list">
      <h1 className="page-title">Termos de Referência e Editais</h1>

      {/* Filtros */}
      <div className="card filter-card">
        <div className="filter-row">
          <div className="filter-group">
            <label>Buscar:</label>
            <input
              className="input"
              placeholder="Nº do TR ou palavra-chave..."
              value={filtroTexto}
              onChange={e => setFiltroTexto(e.target.value)}
              style={{ minWidth: 240 }}
            />
          </div>
          <div className="filter-group">
            <label>Secretaria:</label>
            <select
              className="input"
              value={filtroSecretaria}
              onChange={e => setFiltroSecretaria(e.target.value)}
              style={{ minWidth: 300 }}
            >
              {SECRETARIAS.map(s => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
          <div className="filter-group">
            <label>Status:</label>
            <select
              className="input"
              value={filtroStatus}
              onChange={e => setFiltroStatus(e.target.value)}
            >
              <option value="">Todos</option>
              <option value="RASCUNHO">Rascunho</option>
              <option value="ENVIADO_ANALISE">Em análise</option>
              <option value="APROVADO">Aprovado</option>
              <option value="REPROVADO">Reprovado</option>
              <option value="CORRECAO">Correção</option>
            </select>
          </div>
          <div className="filter-group">
            <label>Tipo:</label>
            <select
              className="input"
              value={filtroTipo}
              onChange={e => setFiltroTipo(e.target.value)}
            >
              <option value="">Todos</option>
              <option value="TR_LICITACAO">TR - Licitação</option>
              <option value="TR_COMPRA_DIRETA">TR - Compra Direta</option>
              <option value="EDITAL">Edital</option>
            </select>
          </div>
          <div className="filter-group filter-actions">
            <label>&nbsp;</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-secondary" onClick={limparFiltros}>Limpar</button>
              <button className="btn btn-success" onClick={() => navigate('/documentos/novo')}>
                + Incluir
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tabela */}
      <div className="card table-card">
        <div className="table-info">
          {documentosFiltrados.length} documento(s) encontrado(s)
        </div>
        <div className="table-wrapper">
          <table className="doc-table">
            <thead>
              <tr>
                <th>Nº/Ano</th>
                <th>Tipo</th>
                <th>Secretaria</th>
                <th>Objeto</th>
                <th>Valor Estimado</th>
                <th>Status</th>
                <th>Versão</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {documentosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={8} className="empty-row">
                    Nenhum documento encontrado com os filtros informados.
                  </td>
                </tr>
              ) : (
                documentosFiltrados.map(doc => (
                  <DocumentRow
                    key={doc.id}
                    doc={doc}
                    onEditar={() => navigate(`/documentos/${doc.id}`)}
                  />
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function DocumentRow({ doc, onEditar }: { doc: Documento; onEditar: () => void }) {
  const versaoAtual = doc.historico.length

  return (
    <tr>
      <td className="col-numero">
        <strong>{doc.numero}</strong>/{doc.ano}
      </td>
      <td>
        <span className="tipo-tag">{TIPO_LABELS[doc.tipo] ?? doc.tipo}</span>
      </td>
      <td className="col-secretaria">{doc.secretaria}</td>
      <td className="col-objeto">{doc.objeto}</td>
      <td className="col-valor">{doc.valor_estimado ?? '—'}</td>
      <td><StatusBadge status={doc.status} /></td>
      <td className="col-versao">V{versaoAtual}</td>
      <td className="col-acoes">
        <button className="btn btn-sm btn-primary" onClick={onEditar} title="Abrir">
          ✏️ Abrir
        </button>
      </td>
    </tr>
  )
}