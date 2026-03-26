// src/pages/DocumentForm.tsx
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { StatusBadge } from '../components/StatusBadge'
import { WorkflowButtons } from '../components/WorkflowButtons'
import { ClausulaPanel } from '../components/ClausulaPanel'
import { HistoricoModal } from '../components/HistoricoModal'
import { MOCK_DOCUMENTOS, SECRETARIAS } from '../mocks/documentos'
import type { Documento, StatusDocumento } from '../types'
import './DocumentForm.css'

// Gera as 9 cláusulas padrão do TR_LICITACAO (mock do backend)
function gerarClausulasMock() {
  const titulos = [
    'Do Objeto',
    'Da Justificativa',
    'Dos Requisitos da Contratação',
    'Do Modelo de Execução do Objeto',
    'Do Modelo de Gestão do Contrato',
    'Critérios de Medição e Pagamento',
    'Critérios de Seleção do Fornecedor',
    'Da Estimativa do Valor da Contratação',
    'Dos Recursos Orçamentários',
  ]
  return titulos.map((titulo, idx) => ({
    numero: idx + 1,
    titulo,
    subitens: [{
      id: crypto.randomUUID(),
      numero: `${idx + 1}.1`,
      titulo,
      campos: [{ tipo: 'textarea' as const, label: 'Descrição', valor: '' }],
      consideracao: { requer_correcao: false, texto: '' },
    }],
  }))
}

function criarDocumentoVazio(): Documento {
  return {
    id: '',
    numero: 0,
    ano: new Date().getFullYear(),
    tipo: 'TR_LICITACAO',
    status: 'RASCUNHO',
    secretaria: '',
    unidade_orcamentaria: '',
    objeto: '',
    justificativa: '',
    valor_estimado: '',
    clausulas: gerarClausulasMock(),
    historico: [{ versao: 1, status: 'RASCUNHO', usuario: '771197-ANDRE', data_hora: new Date().toISOString() }],
    signiflow_envelope_id: null,
    criado_por: '771197-ANDRE',
    criado_em: new Date().toISOString(),
    atualizado_em: new Date().toISOString(),
  }
}

// Versão = número de reprovações + 1
// V1 = sem reprovações, V2 = 1 reprovação, etc.
function calcularVersao(historico: Documento['historico']): number {
  return historico.filter(h => h.status === 'REPROVADO').length + 1
}

export function DocumentForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isNovo = !id

  const docInicial = isNovo
    ? criarDocumentoVazio()
    : (MOCK_DOCUMENTOS.find(d => d.id === id) ?? criarDocumentoVazio())

  const [doc, setDoc] = useState<Documento>(docInicial)
  const [mostrarHistorico, setMostrarHistorico] = useState(false)
  const [salvando, setSalvando] = useState(false)
  const [mensagem, setMensagem] = useState<{ tipo: 'sucesso' | 'erro'; texto: string } | null>(null)

  const editavel = doc.status === 'RASCUNHO' || doc.status === 'CORRECAO'
  const modoAnalise = doc.status === 'ENVIADO_ANALISE'
  const versaoAtual = calcularVersao(doc.historico)

  function exibirMensagem(tipo: 'sucesso' | 'erro', texto: string) {
    setMensagem({ tipo, texto })
    setTimeout(() => setMensagem(null), 4000)
  }

  function handleSalvar() {
    setSalvando(true)
    setTimeout(() => {
      setSalvando(false)
      exibirMensagem('sucesso', `V${versaoAtual} salva com sucesso.`)
    }, 600)
  }

  // Registra evento no histórico SEM incrementar versão
  function registrarEvento(novoStatus: StatusDocumento, usuario = '771197-ANDRE') {
    setDoc(prev => ({
      ...prev,
      status: novoStatus,
      historico: [
        ...prev.historico,
        { versao: calcularVersao(prev.historico), status: novoStatus, usuario, data_hora: new Date().toISOString() },
      ],
    }))
  }

  function handleEnviar() {
    if (!doc.objeto.trim()) {
      exibirMensagem('erro', 'Preencha o objeto antes de enviar.')
      return
    }
    registrarEvento('ENVIADO_ANALISE')
    exibirMensagem('sucesso', `V${versaoAtual} enviada para análise.`)
  }

  function handleAprovar() {
    registrarEvento('APROVADO', '880001-ANALISTA DPGR')
    exibirMensagem('sucesso', `V${versaoAtual} aprovada. Pronta para assinatura.`)
  }

  function handleReprovar() {
    const temConsideracao = doc.clausulas.some(c =>
      c.subitens.some(s => s.consideracao.requer_correcao)
    )
    if (!temConsideracao) {
      exibirMensagem('erro', 'Marque ao menos uma consideração antes de reprovar.')
      return
    }
    // Reprovar é o único evento que incrementa a versão
    setDoc(prev => {
      const versaoReprovada = calcularVersao(prev.historico)
      const proximaVersao = versaoReprovada + 1
      return {
        ...prev,
        status: 'CORRECAO',
        historico: [
          ...prev.historico,
          { versao: versaoReprovada, status: 'REPROVADO', usuario: '880001-ANALISTA DPGR', data_hora: new Date().toISOString() },
          { versao: proximaVersao, status: 'CORRECAO', usuario: '771197-ANDRE', data_hora: new Date().toISOString() },
        ],
      }
    })
    exibirMensagem('erro', `V${versaoAtual} reprovada. TR retornado como V${versaoAtual + 1} para correção.`)
  }

  function handleCorrigir() {
    registrarEvento('CORRECAO')
  }

  function handleCampoChange(clausulaNum: number, subitemId: string, label: string, valor: string) {
    setDoc(prev => ({
      ...prev,
      clausulas: prev.clausulas.map(c =>
        c.numero !== clausulaNum ? c : {
          ...c,
          subitens: c.subitens.map(s =>
            s.id !== subitemId ? s : {
              ...s,
              campos: s.campos.map(campo =>
                campo.label !== label ? campo : { ...campo, valor }
              ),
            }
          ),
        }
      ),
    }))
  }

  function handleAdicionarSubitem(clausulaNum: number) {
    setDoc(prev => ({
      ...prev,
      clausulas: prev.clausulas.map(c => {
        if (c.numero !== clausulaNum) return c
        const num = c.subitens.length + 1
        return {
          ...c,
          subitens: [...c.subitens, {
            id: crypto.randomUUID(),
            numero: `${clausulaNum}.${num}`,
            titulo: `Subitem ${num}`,
            campos: [{ tipo: 'textarea' as const, label: 'Descrição', valor: '' }],
            consideracao: { requer_correcao: false, texto: '' },
          }],
        }
      }),
    }))
  }

  function handleRemoverSubitem(clausulaNum: number, subitemId: string) {
    setDoc(prev => ({
      ...prev,
      clausulas: prev.clausulas.map(c =>
        c.numero !== clausulaNum ? c : {
          ...c,
          subitens: c.subitens.filter(s => s.id !== subitemId),
        }
      ),
    }))
  }

  function handleToggleConsideracao(clausulaNum: number, subitemId: string, ativo: boolean) {
    setDoc(prev => ({
      ...prev,
      clausulas: prev.clausulas.map(c =>
        c.numero !== clausulaNum ? c : {
          ...c,
          subitens: c.subitens.map(s =>
            s.id !== subitemId ? s : {
              ...s,
              consideracao: { ...s.consideracao, requer_correcao: ativo },
            }
          ),
        }
      ),
    }))
  }

  function handleConsideracaoChange(clausulaNum: number, subitemId: string, texto: string) {
    setDoc(prev => ({
      ...prev,
      clausulas: prev.clausulas.map(c =>
        c.numero !== clausulaNum ? c : {
          ...c,
          subitens: c.subitens.map(s =>
            s.id !== subitemId ? s : {
              ...s,
              consideracao: { ...s.consideracao, texto },
            }
          ),
        }
      ),
    }))
  }

  return (
    <div className="document-form">
      <div className="form-topbar">
        <div className="form-topbar-left">
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/documentos')}>
            ← Voltar
          </button>
          <h1 className="form-titulo">
            {isNovo ? 'Novo Documento' : `TR Nº ${doc.numero}/${doc.ano}`}
          </h1>
          <span className="versao-tag">V{versaoAtual}</span>
          <StatusBadge status={doc.status} />
        </div>
        <WorkflowButtons
          status={doc.status}
          onSalvar={handleSalvar}
          onEnviar={handleEnviar}
          onAprovar={handleAprovar}
          onReprovar={handleReprovar}
          onCorrigir={handleCorrigir}
          onHistorico={() => setMostrarHistorico(true)}
          salvando={salvando}
        />
      </div>

      {mensagem && (
        <div className={`mensagem mensagem-${mensagem.tipo}`}>
          {mensagem.tipo === 'sucesso' ? '✅' : '❌'} {mensagem.texto}
        </div>
      )}

      <div className="card dados-gerais">
        <h2 className="section-title">Dados Gerais</h2>
        <div className="form-row">
          <div className="form-group">
            <label>Tipo <span className="required">*</span></label>
            <select
              className="input"
              value={doc.tipo}
              disabled={!editavel}
              onChange={e => setDoc(prev => ({ ...prev, tipo: e.target.value as any }))}
            >
              <option value="TR_LICITACAO">TR - Licitação</option>
              <option value="TR_COMPRA_DIRETA">TR - Compra Direta</option>
              <option value="EDITAL">Edital</option>
            </select>
          </div>
          <div className="form-group" style={{ flex: 2 }}>
            <label>Secretaria <span className="required">*</span></label>
            <select
              className="input"
              value={doc.secretaria}
              disabled={!editavel}
              onChange={e => setDoc(prev => ({ ...prev, secretaria: e.target.value }))}
            >
              <option value="">Selecione...</option>
              {SECRETARIAS.filter(s => s.value).map(s => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Valor Estimado</label>
            <input
              className="input"
              value={doc.valor_estimado ?? ''}
              disabled={!editavel}
              placeholder="R$ 0,00"
              onChange={e => setDoc(prev => ({ ...prev, valor_estimado: e.target.value }))}
            />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group" style={{ flex: 3 }}>
            <label>Objeto <span className="required">*</span></label>
            <input
              className="input"
              value={doc.objeto}
              disabled={!editavel}
              placeholder="Descreva o objeto da contratação..."
              onChange={e => setDoc(prev => ({ ...prev, objeto: e.target.value }))}
            />
          </div>
          <div className="form-group" style={{ flex: 2 }}>
            <label>Unidade Orçamentária</label>
            <input
              className="input"
              value={doc.unidade_orcamentaria ?? ''}
              disabled={!editavel}
              placeholder="Ex: SGAF/DIVISÃO DE COMPRAS"
              onChange={e => setDoc(prev => ({ ...prev, unidade_orcamentaria: e.target.value }))}
            />
          </div>
        </div>
      </div>

      <ClausulaPanel
        clausulas={doc.clausulas}
        editavel={editavel}
        modoAnalise={modoAnalise}
        onCampoChange={handleCampoChange}
        onAdicionarSubitem={handleAdicionarSubitem}
        onRemoverSubitem={handleRemoverSubitem}
        onToggleConsideracao={handleToggleConsideracao}
        onConsideracaoChange={handleConsideracaoChange}
      />

      {mostrarHistorico && (
        <HistoricoModal
          historico={doc.historico}
          onFechar={() => setMostrarHistorico(false)}
        />
      )}
    </div>
  )
}