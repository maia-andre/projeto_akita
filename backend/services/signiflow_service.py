from pathlib import Path


class SigniflowService:
    def __init__(self, api_url, api_key):
        self.api_url = api_url
        self.api_key = api_key

    def _post(self, endpoint, payload):
        """Faz POST para a API do Signiflow. Mockar em testes."""
        import requests
        response = requests.post(
            f"{self.api_url}/{endpoint}",
            json=payload,
            headers={"Authorization": f"Bearer {self.api_key}"}
        )
        response.raise_for_status()
        return response.json()

    def _get(self, endpoint):
        """Faz GET para a API do Signiflow. Mockar em testes."""
        import requests
        response = requests.get(
            f"{self.api_url}/{endpoint}",
            headers={"Authorization": f"Bearer {self.api_key}"}
        )
        response.raise_for_status()
        return response.json()

    def enviar_para_assinatura(self, doc_path, destinatarios):
        if not destinatarios:
            raise ValueError("destinatarios não pode ser vazio")

        if not Path(doc_path).exists():
            raise FileNotFoundError(f"Arquivo não encontrado: {doc_path}")

        payload = {
            "documento": doc_path,
            "destinatarios": destinatarios,
        }

        resultado = self._post("envelopes", payload=payload)

        return {
            "envelope_id": resultado["envelopeId"],
            "status": resultado.get("status", "ENVIADO"),
        }

    def verificar_status(self, envelope_id):
        resultado = self._get(f"envelopes/{envelope_id}")
        return {
            "envelope_id": resultado["envelopeId"],
            "status": resultado["status"],
        }