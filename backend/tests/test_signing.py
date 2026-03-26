# backend/tests/test_signing.py
# FASE 3 — Assinatura digital via Signiflow
# IMPORTANTE: nunca chamar a API real aqui — sempre mockar

import pytest
from unittest.mock import patch, MagicMock

from services.signiflow_service import SigniflowService


@pytest.fixture
def service():
    return SigniflowService(
        api_url="https://mock.signiflow.test",
        api_key="fake-key-para-testes"
    )


DESTINATARIOS_VALIDOS = [
    {"nome": "Maria Gestora", "email": "maria@sjc.sp.gov.br"},
    {"nome": "João Diretor", "email": "joao@sjc.sp.gov.br"},
]


# --- ENVIO PARA ASSINATURA ---

def test_enviar_para_assinatura_retorna_envelope_id(service, tmp_path):
    doc = tmp_path / "tr_teste.docx"
    doc.write_bytes(b"fake docx content")

    with patch.object(service, "_post") as mock_post:
        mock_post.return_value = {"envelopeId": "env-abc-123", "status": "ENVIADO"}
        resultado = service.enviar_para_assinatura(
            doc_path=str(doc),
            destinatarios=DESTINATARIOS_VALIDOS
        )

    assert resultado["envelope_id"] == "env-abc-123"


def test_enviar_para_assinatura_inclui_todos_os_destinatarios(service, tmp_path):
    doc = tmp_path / "tr_teste.docx"
    doc.write_bytes(b"fake docx content")

    with patch.object(service, "_post") as mock_post:
        mock_post.return_value = {"envelopeId": "env-xyz", "status": "ENVIADO"}
        service.enviar_para_assinatura(
            doc_path=str(doc),
            destinatarios=DESTINATARIOS_VALIDOS
        )
        payload = mock_post.call_args[1]["payload"]

    assert len(payload["destinatarios"]) == 2


def test_enviar_para_assinatura_sem_destinatarios_levanta_erro(service, tmp_path):
    doc = tmp_path / "tr.docx"
    doc.write_bytes(b"content")
    with pytest.raises(ValueError, match="destinatario"):
        service.enviar_para_assinatura(doc_path=str(doc), destinatarios=[])


def test_enviar_arquivo_inexistente_levanta_erro(service):
    with pytest.raises(FileNotFoundError):
        service.enviar_para_assinatura(
            doc_path="/nao/existe.docx",
            destinatarios=DESTINATARIOS_VALIDOS
        )


# --- CONSULTA DE STATUS ---

def test_verificar_status_retorna_status_do_envelope(service):
    with patch.object(service, "_get") as mock_get:
        mock_get.return_value = {"envelopeId": "env-123", "status": "PENDENTE"}
        status = service.verificar_status("env-123")

    assert status["status"] == "PENDENTE"
    assert status["envelope_id"] == "env-123"


def test_verificar_status_envelope_inexistente_levanta_erro(service):
    with patch.object(service, "_get") as mock_get:
        mock_get.side_effect = Exception("404 Not Found")
        with pytest.raises(Exception, match="404"):
            service.verificar_status("env-nao-existe")


def test_verificar_status_assinado_retorna_status_correto(service):
    with patch.object(service, "_get") as mock_get:
        mock_get.return_value = {"envelopeId": "env-456", "status": "CONCLUIDO"}
        status = service.verificar_status("env-456")

    assert status["status"] == "CONCLUIDO"
