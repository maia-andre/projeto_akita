# backend/tests/test_workflow.py
# FASE 1 — Workflow de status e histórico de versões

import pytest
from services.document_service import DocumentService


@pytest.fixture
def service(tmp_path):
    return DocumentService(storage_path=tmp_path)


@pytest.fixture
def doc_rascunho(service):
    return service.criar(tipo="TR_LICITACAO", secretaria="020", objeto="Obj teste", criado_por="requisitante")


# --- TRANSIÇÕES VÁLIDAS ---

def test_rascunho_pode_ir_para_enviado_analise(service, doc_rascunho):
    service.transicionar(doc_rascunho["id"], novo_status="ENVIADO_ANALISE", usuario="requisitante")
    doc = service.buscar(doc_rascunho["id"])
    assert doc["status"] == "ENVIADO_ANALISE"


def test_enviado_analise_pode_ir_para_aprovado(service, doc_rascunho):
    service.transicionar(doc_rascunho["id"], novo_status="ENVIADO_ANALISE", usuario="requisitante")
    service.transicionar(doc_rascunho["id"], novo_status="APROVADO", usuario="analista")
    doc = service.buscar(doc_rascunho["id"])
    assert doc["status"] == "APROVADO"


def test_enviado_analise_pode_ir_para_reprovado(service, doc_rascunho):
    service.transicionar(doc_rascunho["id"], novo_status="ENVIADO_ANALISE", usuario="requisitante")
    # Marcar ao menos uma consideração antes de reprovar
    doc = service.buscar(doc_rascunho["id"])
    subitem_id = doc["clausulas"][0]["subitens"][0]["id"]
    service.marcar_consideracao(doc_rascunho["id"], clausula_numero=1,
                                 subitem_id=subitem_id, texto="Falta detalhar o objeto")
    service.transicionar(doc_rascunho["id"], novo_status="REPROVADO", usuario="analista")
    doc = service.buscar(doc_rascunho["id"])
    assert doc["status"] == "REPROVADO"


def test_reprovado_pode_ir_para_correcao(service, doc_rascunho):
    service.transicionar(doc_rascunho["id"], novo_status="ENVIADO_ANALISE", usuario="req")
    doc = service.buscar(doc_rascunho["id"])
    subitem_id = doc["clausulas"][0]["subitens"][0]["id"]
    service.marcar_consideracao(doc_rascunho["id"], clausula_numero=1,
                                 subitem_id=subitem_id, texto="Corrigir")
    service.transicionar(doc_rascunho["id"], novo_status="REPROVADO", usuario="analista")
    service.transicionar(doc_rascunho["id"], novo_status="CORRECAO", usuario="req")
    doc = service.buscar(doc_rascunho["id"])
    assert doc["status"] == "CORRECAO"


def test_correcao_pode_voltar_para_enviado_analise(service, doc_rascunho):
    service.transicionar(doc_rascunho["id"], novo_status="ENVIADO_ANALISE", usuario="req")
    doc = service.buscar(doc_rascunho["id"])
    subitem_id = doc["clausulas"][0]["subitens"][0]["id"]
    service.marcar_consideracao(doc_rascunho["id"], 1, subitem_id, "Corrigir")
    service.transicionar(doc_rascunho["id"], novo_status="REPROVADO", usuario="analista")
    service.transicionar(doc_rascunho["id"], novo_status="CORRECAO", usuario="req")
    service.transicionar(doc_rascunho["id"], novo_status="ENVIADO_ANALISE", usuario="req")
    doc = service.buscar(doc_rascunho["id"])
    assert doc["status"] == "ENVIADO_ANALISE"


# --- TRANSIÇÕES INVÁLIDAS ---

def test_rascunho_nao_pode_ir_direto_para_aprovado(service, doc_rascunho):
    with pytest.raises(ValueError, match="transição"):
        service.transicionar(doc_rascunho["id"], novo_status="APROVADO", usuario="analista")


def test_aprovado_nao_pode_ser_reprovado(service, doc_rascunho):
    service.transicionar(doc_rascunho["id"], novo_status="ENVIADO_ANALISE", usuario="req")
    service.transicionar(doc_rascunho["id"], novo_status="APROVADO", usuario="analista")
    with pytest.raises(ValueError, match="transição"):
        service.transicionar(doc_rascunho["id"], novo_status="REPROVADO", usuario="analista")


def test_reprovar_sem_consideracoes_levanta_erro(service, doc_rascunho):
    service.transicionar(doc_rascunho["id"], novo_status="ENVIADO_ANALISE", usuario="req")
    with pytest.raises(ValueError, match="consideração"):
        service.transicionar(doc_rascunho["id"], novo_status="REPROVADO", usuario="analista")


# --- HISTÓRICO DE VERSÕES ---

def test_cada_transicao_adiciona_entrada_no_historico(service, doc_rascunho):
    service.transicionar(doc_rascunho["id"], novo_status="ENVIADO_ANALISE", usuario="req")
    doc = service.buscar(doc_rascunho["id"])
    assert len(doc["historico"]) == 2  # RASCUNHO + ENVIADO_ANALISE


def test_historico_registra_usuario_correto(service, doc_rascunho):
    service.transicionar(doc_rascunho["id"], novo_status="ENVIADO_ANALISE", usuario="771197-ANDRE")
    doc = service.buscar(doc_rascunho["id"])
    assert doc["historico"][-1]["usuario"] == "771197-ANDRE"


def test_versoes_sao_incrementais(service, doc_rascunho):
    service.transicionar(doc_rascunho["id"], novo_status="ENVIADO_ANALISE", usuario="req")
    service.transicionar(doc_rascunho["id"], novo_status="APROVADO", usuario="analista")
    doc = service.buscar(doc_rascunho["id"])
    versoes = [h["versao"] for h in doc["historico"]]
    assert versoes == list(range(1, len(versoes) + 1))


# --- CONSIDERAÇÕES DO ANALISTA ---

def test_marcar_consideracao_em_subitem(service, doc_rascunho):
    service.transicionar(doc_rascunho["id"], novo_status="ENVIADO_ANALISE", usuario="req")
    doc = service.buscar(doc_rascunho["id"])
    subitem_id = doc["clausulas"][0]["subitens"][0]["id"]
    service.marcar_consideracao(doc_rascunho["id"], clausula_numero=1,
                                 subitem_id=subitem_id, texto="Detalhar melhor")
    atualizado = service.buscar(doc_rascunho["id"])
    consideracao = atualizado["clausulas"][0]["subitens"][0]["consideracao"]
    assert consideracao["requer_correcao"] is True
    assert consideracao["texto"] == "Detalhar melhor"


def test_limpar_consideracao_remove_flag(service, doc_rascunho):
    service.transicionar(doc_rascunho["id"], novo_status="ENVIADO_ANALISE", usuario="req")
    doc = service.buscar(doc_rascunho["id"])
    subitem_id = doc["clausulas"][0]["subitens"][0]["id"]
    service.marcar_consideracao(doc_rascunho["id"], 1, subitem_id, "Erro")
    service.limpar_consideracao(doc_rascunho["id"], 1, subitem_id)
    atualizado = service.buscar(doc_rascunho["id"])
    assert atualizado["clausulas"][0]["subitens"][0]["consideracao"]["requer_correcao"] is False


# --- GERAÇÃO DE .DOCX (pré-condição de status) ---

def test_gerar_docx_exige_status_aprovado(service, doc_rascunho):
    with pytest.raises(PermissionError, match="APROVADO"):
        service.validar_pode_gerar_docx(doc_rascunho["id"])


def test_gerar_docx_permitido_quando_aprovado(service, doc_rascunho):
    service.transicionar(doc_rascunho["id"], novo_status="ENVIADO_ANALISE", usuario="req")
    service.transicionar(doc_rascunho["id"], novo_status="APROVADO", usuario="analista")
    # não deve levantar exceção
    service.validar_pode_gerar_docx(doc_rascunho["id"])
