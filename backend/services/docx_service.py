import re
from pathlib import Path
from docx import Document


class DocxService:
    def __init__(self, output_path):
        self.output_path = Path(output_path)
        self.output_path.mkdir(parents=True, exist_ok=True)

    def _sanitizar_nome(self, nome):
        nome = re.sub(r'[\\/*?:"<>|/\s]', '_', nome)
        return nome.strip('_') or "documento"

    def _detectar_variaveis(self, conteudo):
        return re.findall(r'\{\{(\w+)\}\}', conteudo)

    def gerar(self, template_conteudo, valores, nome_arquivo):
        if not template_conteudo or not template_conteudo.strip():
            raise ValueError("conteudo não pode ser vazio")

        # Verificar variáveis faltando
        variaveis = self._detectar_variaveis(template_conteudo)
        for var in variaveis:
            if var not in valores:
                raise ValueError(
                    f"Variável '{var}' encontrada no template mas não fornecida em valores"
                )

        # Substituir variáveis
        texto_final = template_conteudo
        for var, val in valores.items():
            texto_final = texto_final.replace(f"{{{{{var}}}}}", val)

        # Criar o .docx
        doc = Document()
        doc.add_paragraph(texto_final)

        nome_sanitizado = self._sanitizar_nome(nome_arquivo)
        caminho = self.output_path / f"{nome_sanitizado}.docx"
        doc.save(str(caminho))
        return str(caminho)