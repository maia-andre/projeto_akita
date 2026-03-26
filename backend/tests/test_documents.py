# backend/tests/test_documents.py
# FASE 1 — CRUD de documentos (TRs)
# Esses testes devem FALHAR inicialmente.

import pytest
from uuid import UUID
from services.document_service import DocumentService


@pytest.fixture
def service(tmp_path):
    return DocumentService(storage_path=tmp_path)


# --- CRIAÇÃO ---

def test_criar_tr_retorna_id_valido(service):
    doc = service.criar(
        tipo="TR_LICITACAO",
        secretaria="020-SGAF",
        objeto="Contratação de serviços de limpeza",
        criado_por="771197-ANDRE"
    )
    assert UUID(doc["id"])


def test_criar_tr_inicia_com_status_rascunho(service):
    doc = service.criar(tipo="TR_LICITACAO", secretaria="020-SGAF",
                        objeto="Obj", criado_por="771197-ANDRE")
    assert doc["status"] == "RASCUNHO"


def test_criar_tr_gera_numero_sequencial(service):
    d1 = service.criar(tipo="TR_LICITACAO", secretaria="020", objeto="A", criado_por="u1")
    d2 = service.criar(tipo="TR_LICITACAO", secretaria="020", objeto="B", criado_por="u1")
    assert d2["numero"] == d1["numero"] + 1


def test_criar_tr_licitacao_inclui_9_clausulas(service):
    doc = service.criar(tipo="TR_LICITACAO", secretaria="020", objeto="X", criado_por="u1")
    assert len(doc["clausulas"]) == 9


def test_criar_tr_compra_direta_inclui_clausulas_proprias(service):
    doc = service.criar(tipo="TR_COMPRA_DIRETA", secretaria="020", objeto="X", criado_por="u1")
    assert len(doc["clausulas"]) > 0


def test_criar_tr_registra_versao_inicial_no_historico(service):
    doc = service.criar(tipo="TR_LICITACAO", secretaria="020", objeto="X", criado_por="771197-ANDRE")
    assert len(doc["historico"]) == 1
    assert doc["historico"][0]["versao"] == 1
    assert doc["historico"][0]["status"] == "RASCUNHO"
    assert doc["historico"][0]["usuario"] == "771197-ANDRE"


def test_criar_documento_com_tipo_invalido_levanta_erro(service):
    with pytest.raises(ValueError, match="tipo"):
        service.criar(tipo="CONTRATO", secretaria="020", objeto="X", criado_por="u1")


def test_criar_documento_sem_objeto_levanta_erro(service):
    with pytest.raises(ValueError, match="objeto"):
        service.criar(tipo="TR_LICITACAO", secretaria="020", objeto="", criado_por="u1")


# --- ATUALIZAÇÃO DE CLÁUSULAS ---

def test_atualizar_clausula_em_rascunho_persiste(service):
    doc = service.criar(tipo="TR_LICITACAO", secretaria="020", objeto="X", criado_por="u1")
    service.atualizar_subitem(
        doc_id=doc["id"],
        clausula_numero=1,
        subitem_id=doc["clausulas"][0]["subitens"][0]["id"],
        valores={"descricao": "Serviço de limpeza predial"}
    )
    atualizado = service.buscar(doc["id"])
    valor = atualizado["clausulas"][0]["subitens"][0]["campos"][0]["valor"]
    assert valor == "Serviço de limpeza predial"


def test_nao_permite_editar_documento_em_enviado_analise(service):
    doc = service.criar(tipo="TR_LICITACAO", secretaria="020", objeto="X", criado_por="u1")
    service.transicionar(doc["id"], novo_status="ENVIADO_ANALISE", usuario="u1")
    with pytest.raises(PermissionError, match="editar"):
        service.atualizar_subitem(
            doc_id=doc["id"],
            clausula_numero=1,
            subitem_id=doc["clausulas"][0]["subitens"][0]["id"],
            valores={"descricao": "Nova descrição"}
        )


def test_nao_permite_editar_documento_aprovado(service):
    doc = service.criar(tipo="TR_LICITACAO", secretaria="020", objeto="X", criado_por="u1")
    service.transicionar(doc["id"], novo_status="ENVIADO_ANALISE", usuario="u1")
    service.transicionar(doc["id"], novo_status="APROVADO", usuario="analista1")
    with pytest.raises(PermissionError, match="editar"):
        service.atualizar_subitem(
            doc_id=doc["id"],
            clausula_numero=1,
            subitem_id=doc["clausulas"][0]["subitens"][0]["id"],
            valores={"descricao": "Mudança indevida"}
        )


# --- ADIÇÃO DE SUBITENS DINÂMICOS ---

def test_adicionar_subitem_em_clausula_incrementa_numero(service):
    doc = service.criar(tipo="TR_LICITACAO", secretaria="020", objeto="X", criado_por="u1")
    qtd_antes = len(doc["clausulas"][0]["subitens"])
    service.adicionar_subitem(doc["id"], clausula_numero=1, titulo="Novo subitem")
    atualizado = service.buscar(doc["id"])
    assert len(atualizado["clausulas"][0]["subitens"]) == qtd_antes + 1


def test_remover_subitem_dinamico_reduz_lista(service):
    doc = service.criar(tipo="TR_LICITACAO", secretaria="020", objeto="X", criado_por="u1")
    service.adicionar_subitem(doc["id"], clausula_numero=1, titulo="Subitem extra")
    atualizado = service.buscar(doc["id"])
    subitem_id = atualizado["clausulas"][0]["subitens"][-1]["id"]
    service.remover_subitem(doc["id"], clausula_numero=1, subitem_id=subitem_id)
    final = service.buscar(doc["id"])
    ids = [s["id"] for s in final["clausulas"][0]["subitens"]]
    assert subitem_id not in ids


# --- LISTAGEM E BUSCA ---

def test_listar_retorna_todos_os_documentos(service):
    service.criar(tipo="TR_LICITACAO", secretaria="020", objeto="A", criado_por="u1")
    service.criar(tipo="TR_COMPRA_DIRETA", secretaria="020", objeto="B", criado_por="u1")
    assert len(service.listar()) == 2


def test_buscar_id_inexistente_retorna_none(service):
    assert service.buscar("nao-existe") is None
