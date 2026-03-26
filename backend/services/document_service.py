import json
import uuid
from datetime import datetime
from pathlib import Path


TIPOS_VALIDOS = {"TR_LICITACAO", "TR_COMPRA_DIRETA", "EDITAL"}

TRANSICOES_VALIDAS = {
    "RASCUNHO":        {"ENVIADO_ANALISE"},
    "ENVIADO_ANALISE": {"APROVADO", "REPROVADO"},
    "APROVADO":        set(),
    "REPROVADO":       {"CORRECAO"},
    "CORRECAO":        {"ENVIADO_ANALISE"},
}

STATUS_EDITAVEIS = {"RASCUNHO", "CORRECAO"}


def _clausulas_tr_licitacao():
    titulos = [
        "Do Objeto",
        "Da Justificativa",
        "Dos Requisitos da Contratação",
        "Do Modelo de Execução do Objeto",
        "Do Modelo de Gestão do Contrato",
        "Critérios de Medição e Pagamento",
        "Critérios de Seleção do Fornecedor",
        "Da Estimativa do Valor da Contratação",
        "Dos Recursos Orçamentários",
    ]
    clausulas = []
    for i, titulo in enumerate(titulos, start=1):
        clausulas.append({
            "numero": i,
            "titulo": titulo,
            "subitens": [_novo_subitem(i, 1, titulo)],
        })
    return clausulas


def _clausulas_tr_compra_direta():
    titulos = [
        "Do Objeto",
        "Da Justificativa",
        "Dos Requisitos da Contratação",
        "Da Estimativa do Valor",
        "Dos Recursos Orçamentários",
    ]
    clausulas = []
    for i, titulo in enumerate(titulos, start=1):
        clausulas.append({
            "numero": i,
            "titulo": titulo,
            "subitens": [_novo_subitem(i, 1, titulo)],
        })
    return clausulas


def _clausulas_edital():
    return _clausulas_tr_licitacao()  # mesma estrutura por enquanto


def _novo_subitem(num_clausula, num_subitem, titulo=""):
    return {
        "id": str(uuid.uuid4()),
        "numero": f"{num_clausula}.{num_subitem}",
        "titulo": titulo,
        "campos": [{"tipo": "textarea", "label": "Descrição", "valor": ""}],
        "consideracao": {"requer_correcao": False, "texto": ""},
    }


def _clausulas_para_tipo(tipo):
    if tipo == "TR_LICITACAO":
        return _clausulas_tr_licitacao()
    elif tipo == "TR_COMPRA_DIRETA":
        return _clausulas_tr_compra_direta()
    elif tipo == "EDITAL":
        return _clausulas_edital()


class DocumentService:
    def __init__(self, storage_path):
        self.storage_path = Path(storage_path)
        self.storage_path.mkdir(parents=True, exist_ok=True)

    def _caminho(self, doc_id):
        return self.storage_path / f"{doc_id}.json"

    def _salvar(self, doc):
        doc["atualizado_em"] = datetime.now().isoformat()
        self._caminho(doc["id"]).write_text(
            json.dumps(doc, ensure_ascii=False, indent=2), encoding="utf-8"
        )
        return doc

    def _carregar(self, doc_id):
        caminho = self._caminho(doc_id)
        if not caminho.exists():
            return None
        return json.loads(caminho.read_text(encoding="utf-8"))

    def _proximo_numero(self):
        numeros = []
        for f in self.storage_path.glob("*.json"):
            try:
                doc = json.loads(f.read_text(encoding="utf-8"))
                numeros.append(doc.get("numero", 0))
            except Exception:
                pass
        return max(numeros, default=0) + 1

    # --- CRUD ---

    def criar(self, tipo, secretaria, objeto, criado_por, **kwargs):
        if tipo not in TIPOS_VALIDOS:
            raise ValueError(f"tipo inválido: '{tipo}'. Use: {TIPOS_VALIDOS}")
        if not objeto or not objeto.strip():
            raise ValueError("objeto não pode ser vazio")

        agora = datetime.now().isoformat()
        doc = {
            "id": str(uuid.uuid4()),
            "numero": self._proximo_numero(),
            "ano": datetime.now().year,
            "tipo": tipo,
            "status": "RASCUNHO",
            "secretaria": secretaria,
            "objeto": objeto,
            "justificativa": kwargs.get("justificativa", ""),
            "valor_estimado": kwargs.get("valor_estimado", ""),
            "clausulas": _clausulas_para_tipo(tipo),
            "historico": [{
                "versao": 1,
                "status": "RASCUNHO",
                "usuario": criado_por,
                "data_hora": agora,
            }],
            "signiflow_envelope_id": None,
            "criado_por": criado_por,
            "criado_em": agora,
            "atualizado_em": agora,
        }
        return self._salvar(doc)

    def buscar(self, doc_id):
        return self._carregar(doc_id)

    def listar(self):
        docs = []
        for f in self.storage_path.glob("*.json"):
            try:
                docs.append(json.loads(f.read_text(encoding="utf-8")))
            except Exception:
                pass
        return docs

    # --- EDIÇÃO DE SUBITENS ---

    def atualizar_subitem(self, doc_id, clausula_numero, subitem_id, valores):
        doc = self._carregar(doc_id)
        if doc["status"] not in STATUS_EDITAVEIS:
            raise PermissionError(
                f"Não é permitido editar documento com status '{doc['status']}'. "
                f"Só é possível editar em: {STATUS_EDITAVEIS}"
            )
        clausula = next(c for c in doc["clausulas"] if c["numero"] == clausula_numero)
        subitem = next(s for s in clausula["subitens"] if s["id"] == subitem_id)
        for campo in subitem["campos"]:
            label_key = campo["label"].lower().replace(" ", "_")
            for k, v in valores.items():
                if k.lower() == label_key or k.lower() == campo["label"].lower():
                    campo["valor"] = v
                elif k == "descricao" and campo["label"] == "Descrição":
                    campo["valor"] = v
        return self._salvar(doc)

    def adicionar_subitem(self, doc_id, clausula_numero, titulo=""):
        doc = self._carregar(doc_id)
        clausula = next(c for c in doc["clausulas"] if c["numero"] == clausula_numero)
        num_subitem = len(clausula["subitens"]) + 1
        clausula["subitens"].append(_novo_subitem(clausula_numero, num_subitem, titulo))
        return self._salvar(doc)

    def remover_subitem(self, doc_id, clausula_numero, subitem_id):
        doc = self._carregar(doc_id)
        clausula = next(c for c in doc["clausulas"] if c["numero"] == clausula_numero)
        clausula["subitens"] = [s for s in clausula["subitens"] if s["id"] != subitem_id]
        return self._salvar(doc)

    # --- WORKFLOW ---

    def transicionar(self, doc_id, novo_status, usuario):
        doc = self._carregar(doc_id)
        status_atual = doc["status"]
        permitidos = TRANSICOES_VALIDAS.get(status_atual, set())

        if novo_status not in permitidos:
            raise ValueError(
                f"transição inválida: '{status_atual}' → '{novo_status}'. "
                f"Permitidas: {permitidos}"
            )

        if novo_status == "REPROVADO":
            tem_consideracao = any(
                s["consideracao"]["requer_correcao"]
                for c in doc["clausulas"]
                for s in c["subitens"]
            )
            if not tem_consideracao:
                raise ValueError(
                    "Para reprovar é necessário ao menos uma consideração marcada em um subitem"
                )

        proxima_versao = len(doc["historico"]) + 1
        doc["status"] = novo_status
        doc["historico"].append({
            "versao": proxima_versao,
            "status": novo_status,
            "usuario": usuario,
            "data_hora": datetime.now().isoformat(),
        })
        return self._salvar(doc)

    # --- CONSIDERAÇÕES ---

    def marcar_consideracao(self, doc_id, clausula_numero, subitem_id, texto):
        doc = self._carregar(doc_id)
        clausula = next(c for c in doc["clausulas"] if c["numero"] == clausula_numero)
        subitem = next(s for s in clausula["subitens"] if s["id"] == subitem_id)
        subitem["consideracao"] = {"requer_correcao": True, "texto": texto}
        return self._salvar(doc)

    def limpar_consideracao(self, doc_id, clausula_numero, subitem_id):
        doc = self._carregar(doc_id)
        clausula = next(c for c in doc["clausulas"] if c["numero"] == clausula_numero)
        subitem = next(s for s in clausula["subitens"] if s["id"] == subitem_id)
        subitem["consideracao"] = {"requer_correcao": False, "texto": ""}
        return self._salvar(doc)

    # --- VALIDAÇÃO PRÉ-GERAÇÃO ---

    def validar_pode_gerar_docx(self, doc_id):
        doc = self._carregar(doc_id)
        if doc["status"] != "APROVADO":
            raise PermissionError(
                f"Documento precisa estar APROVADO para gerar .docx. Status atual: '{doc['status']}'"
            )