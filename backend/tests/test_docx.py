# backend/tests/test_docx.py
# FASE 2 — Geração de documentos
# Escrever implementação em services/docx_service.py

import pytest
from pathlib import Path

from services.docx_service import DocxService


@pytest.fixture
def service(tmp_path):
    return DocxService(output_path=tmp_path)


TEMPLATE_SIMPLES = "O objeto é {{OBJETO}} no valor de R$ {{VALOR}}."
TEMPLATE_MULTIPLOS = "Contrato: {{OBJETO}}. Prazo: {{PRAZO}}. Responsável: {{RESPONSAVEL}}."


# --- GERAÇÃO BÁSICA ---

def test_gerar_docx_cria_arquivo_fisico(service, tmp_path):
    caminho = service.gerar(
        template_conteudo=TEMPLATE_SIMPLES,
        valores={"OBJETO": "Cadeiras ergonômicas", "VALOR": "15.000,00"},
        nome_arquivo="tr_teste"
    )
    assert Path(caminho).exists()
    assert caminho.endswith(".docx")


def test_gerar_docx_substitui_todas_as_variaveis(service):
    caminho = service.gerar(
        template_conteudo=TEMPLATE_MULTIPLOS,
        valores={
            "OBJETO": "Serviço de limpeza",
            "PRAZO": "12 meses",
            "RESPONSAVEL": "João Silva"
        },
        nome_arquivo="tr_multiplos"
    )
    # Ler o docx gerado e verificar conteúdo
    from docx import Document
    doc = Document(caminho)
    texto = " ".join(p.text for p in doc.paragraphs)
    assert "Serviço de limpeza" in texto
    assert "12 meses" in texto
    assert "João Silva" in texto


def test_gerar_docx_nao_deixa_variaveis_nao_substituidas(service):
    caminho = service.gerar(
        template_conteudo=TEMPLATE_SIMPLES,
        valores={"OBJETO": "Mesas", "VALOR": "5.000,00"},
        nome_arquivo="tr_limpo"
    )
    from docx import Document
    doc = Document(caminho)
    texto = " ".join(p.text for p in doc.paragraphs)
    assert "{{" not in texto
    assert "}}" not in texto


# --- CASOS DE ERRO ---

def test_gerar_docx_com_variavel_faltando_levanta_erro(service):
    with pytest.raises(ValueError, match="VALOR"):
        service.gerar(
            template_conteudo=TEMPLATE_SIMPLES,
            valores={"OBJETO": "Cadeiras"},  # falta VALOR
            nome_arquivo="tr_incompleto"
        )


def test_gerar_docx_com_conteudo_vazio_levanta_erro(service):
    with pytest.raises(ValueError, match="conteudo"):
        service.gerar(
            template_conteudo="",
            valores={},
            nome_arquivo="tr_vazio"
        )


# --- NOME DE ARQUIVO ---

def test_gerar_docx_sanitiza_nome_do_arquivo(service):
    caminho = service.gerar(
        template_conteudo=TEMPLATE_SIMPLES,
        valores={"OBJETO": "X", "VALOR": "Y"},
        nome_arquivo="TR com espaços e/barras"
    )
    nome = Path(caminho).name
    assert " " not in nome
    assert "/" not in nome
