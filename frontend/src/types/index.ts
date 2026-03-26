// src/types/index.ts

export type TipoDocumento = 'TR_LICITACAO' | 'TR_COMPRA_DIRETA' | 'EDITAL'

export type StatusDocumento =
  | 'RASCUNHO'
  | 'ENVIADO_ANALISE'
  | 'APROVADO'
  | 'REPROVADO'
  | 'CORRECAO'

export interface Campo {
  tipo: 'textarea' | 'input' | 'select'
  label: string
  valor: string
  opcoes?: string[]
}

export interface Consideracao {
  requer_correcao: boolean
  texto: string
}

export interface Subitem {
  id: string
  numero: string
  titulo: string
  campos: Campo[]
  consideracao: Consideracao
}

export interface Clausula {
  numero: number
  titulo: string
  subitens: Subitem[]
}

export interface HistoricoVersao {
  versao: number
  status: StatusDocumento
  usuario: string
  data_hora: string
}

export interface Documento {
  id: string
  numero: number
  ano: number
  tipo: TipoDocumento
  status: StatusDocumento
  secretaria: string
  unidade_orcamentaria?: string
  objeto: string
  justificativa?: string
  valor_estimado?: string
  clausulas: Clausula[]
  historico: HistoricoVersao[]
  signiflow_envelope_id: string | null
  criado_por: string
  criado_em: string
  atualizado_em: string
}

export interface DocumentoResumo {
  id: string
  numero: number
  ano: number
  tipo: TipoDocumento
  status: StatusDocumento
  secretaria: string
  objeto: string
  valor_estimado?: string
  criado_por: string
  criado_em: string
}