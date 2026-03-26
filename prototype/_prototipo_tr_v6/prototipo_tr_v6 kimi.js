// Funções de Navegação e Menu Lateral
function toggleSubmenu(id) {
    const submenu = document.getElementById('submenu-' + id);
    const arrow = document.getElementById('arrow-' + id);
    if (submenu.classList.contains('show')) {
        submenu.classList.remove('show');
        arrow.classList.remove('expanded');
    } else {
        submenu.classList.add('show');
        arrow.classList.add('expanded');
    }
}

function showPage(pageName) {
    document.querySelectorAll('.page-content').forEach(page => page.classList.add('hidden'));
    document.getElementById('page-' + pageName).classList.remove('hidden');
}

// ======= VARIÁVEIS GLOBAIS DO HISTÓRICO DE VERSÕES =======
let historicoVersoes = [];
let versaoAtual = 0;
let numeroTR = '';
let nomeRequisitante = 'ANDRE MAIA MARTINS';
let nomeAnalista = '';

// Histórico Modal
function abrirHistorico(event) {
    event.preventDefault();
    renderizarHistorico();
    document.getElementById('modal-historico').classList.remove('hidden');
}

function fecharHistorico() {
    document.getElementById('modal-historico').classList.add('hidden');
}

// Função para renderizar o histórico de versões no modal
function renderizarHistorico() {
    const listaHistorico = document.querySelector('#modal-historico .modal-body ul');
    if (!listaHistorico) return;

    let html = '';

    if (historicoVersoes.length === 0) {
        html = '<li style="padding: 12px; color: #666; text-align: center;">Nenhuma versão registrada ainda.</li>';
    } else {
        historicoVersoes.forEach((versao, index) => {
            const isUltima = index === historicoVersoes.length - 1;
            const agora = isUltima ? '<span style="color: #0078d4; font-weight: bold;">Agora</span>' : `<span style="color: #666;">${versao.data}</span>`;

            let statusTexto = '';
            let corStatus = '';

            switch(versao.status) {
                case 'CRIACAO':
                    statusTexto = 'Criação (Elaboração)';
                    corStatus = '#666';
                    break;
                case 'ENVIO_ANALISE':
                    statusTexto = 'Enviado para Análise';
                    corStatus = '#ffc107';
                    break;
                case 'APROVADO':
                    statusTexto = 'Aprovado';
                    corStatus = '#28a745';
                    break;
                case 'REPROVADO':
                    statusTexto = 'Retornado para Correção';
                    corStatus = '#dc3545';
                    break;
                case 'CORRECAO':
                    statusTexto = 'Correção';
                    corStatus = '#17a2b8';
                    break;
                default:
                    statusTexto = versao.status;
                    corStatus = '#666';
            }

            html += `
                <li style="padding: 12px; display: flex; justify-content: space-between; border-bottom: 1px solid #eee;">
                    <span>
                        <strong style="color: ${corStatus};">V${versao.numero}</strong> - ${statusTexto}<br>
                        <small style="color: #666; font-size: 11px;">Por: ${versao.usuario}</small>
                    </span>
                    ${agora}
                </li>
            `;
        });
    }

    listaHistorico.innerHTML = html;
}

// Função auxiliar para obter data e hora atual formatada
function obterDataHoraAtual() {
    const agora = new Date();
    const data = agora.toLocaleDateString('pt-BR');
    const hora = agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    return `${data} ${hora}`;
}

// Função para adicionar entrada no histórico
function adicionarVersaoHistorico(numeroVersao, status, usuario) {
    historicoVersoes.push({
        numero: numeroVersao,
        status: status,
        usuario: usuario,
        data: obterDataHoraAtual()
    });
}

// Alternar Modelos de TR (Licitação vs Compra Direta)
function mudarModeloTR() {
    const modelo = document.getElementById('tr-modelo').value;
    const boxCompraDireta = document.getElementById('modelo-compra-direta');
    const boxLicitacao = document.getElementById('modelo-licitacao');

    if (modelo === 'licitacao') {
        boxCompraDireta.classList.add('hidden');
        boxLicitacao.classList.remove('hidden');
    } else {
        boxCompraDireta.classList.remove('hidden');
        boxLicitacao.classList.add('hidden');
    }
}

// Navegação entre abas das cláusulas
function showClausula(id, prefixo) {
    document.querySelectorAll('.tab-' + prefixo).forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.content-' + prefixo).forEach(content => content.classList.remove('active'));
    
    event.target.classList.add('active');
    document.getElementById('clausula-' + id).classList.add('active');
}

// Adição Dinâmica de Subitens com Lógica Sequencial Preservada
function adicionarSubitem(clausulaId, numClausula) {
    const container = document.getElementById(clausulaId + '-subitens');
    const subitems = container.querySelectorAll('.subitem-container');
    
    let novoNumeroStr = "1";
    if (subitems.length > 0) {
        const ultimoSubitem = subitems[subitems.length - 1];
        const dataSubitem = ultimoSubitem.getAttribute('data-subitem');
        const partes = dataSubitem.split('.');
        novoNumeroStr = (parseInt(partes[1]) + 1).toString();
    }

    const div = document.createElement('div');
    div.className = 'subitem-container';
    div.setAttribute('data-subitem', numClausula + '.' + novoNumeroStr);
    
    div.innerHTML = `
        <div class="subitem-header">
            <span class="subclausula-title">
                <span class="subclausula-numero">${numClausula}.${novoNumeroStr}</span> - 
                <input type="text" placeholder="Título do subitem..." style="border: none; border-bottom: 1px solid #ddd; background: transparent; font-size: 13px; font-weight: 600; color: #005a9e; min-width: 300px;" class="tr-input">
            </span>
            <span class="remove-subitem-btn" onclick="removerSubitem(this)">🗑️ Remover</span>
        </div>
        <textarea rows="4" class="tr-input" placeholder="Descreva o conteúdo deste subitem..."></textarea>
        
        <div class="analise-container hidden">
            <label class="check-label"><input type="checkbox" class="check-consideracao" onchange="toggleConsideracao(this)"> ⚠️ Requer correção</label>
            <textarea class="texto-consideracao hidden tr-input" rows="2" placeholder="Descreva a correção..."></textarea>
        </div>
    `;

    container.appendChild(div);
}

function removerSubitem(btn) {
    if (confirm('Deseja remover este subitem?')) {
        btn.closest('.subitem-container').remove();
    }
}

// Tabela de Itens Dinâmica Preservada
function addItem(btn) {
    const list = btn.parentElement;
    const rows = list.querySelectorAll('.item-row');
    const newRow = document.createElement('div');
    newRow.className = 'item-row';
    newRow.innerHTML = `<span>${rows.length + 1}</span><input type="text" class="item-codigo tr-input" placeholder="Código" style="width: 100%;"><input type="text" class="item-desc tr-input" placeholder="Descrição" style="width: 100%;"><select class="item-unid tr-input" style="width: 100%;"><option>SV</option><option>UN</option><option>KG</option></select><input type="number" class="item-qtde tr-input" placeholder="0" style="width: 100%;"><span class="remove-btn" onclick="removeItem(this)">🗑️</span>`;
    list.insertBefore(newRow, btn);
}

function addRequisito(btn) {
    const list = btn.parentElement;
    const rows = list.querySelectorAll('.item-row');
    const newRow = document.createElement('div');
    newRow.className = 'item-row';
    newRow.style.cssText = 'grid-template-columns: 50px 1fr 100px;';
    newRow.innerHTML = `<span>${rows.length + 1}</span><input type="text" class="req-desc tr-input" placeholder="Ex: Novo requisito técnico" style="width: 100%;"><span class="remove-btn" onclick="removeItem(this)">🗑️</span>`;
    list.insertBefore(newRow, btn);
}

function addInsumo(btn) {
    const list = btn.parentElement;
    const newRow = document.createElement('div');
    newRow.className = 'item-row';
    newRow.style.cssText = 'grid-template-columns: 1fr 150px 100px 50px;';
    newRow.innerHTML = `<input type="text" class="insumo-desc tr-input" placeholder="Ex: Novo insumo" style="width: 100%;"><select class="insumo-unid tr-input" style="width: 100%;"><option>Pacote</option><option>KG</option><option>Unidade</option></select><input type="number" class="insumo-qtde tr-input" placeholder="0" style="width: 100%;"><span class="remove-btn" onclick="removeItem(this)">🗑️</span>`;
    list.insertBefore(newRow, btn);
}

function addLocal(btn) {
    const list = btn.parentElement;
    const newRow = document.createElement('div');
    newRow.className = 'item-row';
    newRow.style.cssText = 'grid-template-columns: 100px 1fr 50px;';
    newRow.innerHTML = `<input type="number" class="local-qtde tr-input" placeholder="Qtde" style="width: 100%;"><input type="text" class="local-desc tr-input" placeholder="Local de instalação/execução" style="width: 100%;"><span class="remove-btn" onclick="removeItem(this)">🗑️</span>`;
    list.insertBefore(newRow, btn);
}

function removeItem(btn) {
    btn.parentElement.remove();
}

// ======= FLUXO DE APROVAÇÃO E HISTÓRICO DE VERSÕES =======

function salvarTR() {
    // Se é a primeira vez salvando (versão 1)
    if (versaoAtual === 0) {
        versaoAtual = 1;
        numeroTR = Math.floor(Math.random() * 900) + 100;
        
        // Registra a criação da versão 1
        adicionarVersaoHistorico(1, 'CRIACAO', nomeRequisitante);
    }
    
    document.getElementById('tr-numero').value = numeroTR + '/2026';
    document.getElementById('tr-status').value = 'PENDENTE';
    document.getElementById('tr-numero-gerado').textContent = numeroTR;
    document.getElementById('msg-sucesso').classList.add('show');
    
    document.getElementById('btn-salvar-tr').classList.add('hidden');
    document.getElementById('btn-enviar-analise').classList.remove('hidden');
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function toggleConsideracao(checkbox) {
    const textarea = checkbox.closest('.analise-container').querySelector('.texto-consideracao');
    if (checkbox.checked) {
        textarea.classList.remove('hidden');
    } else {
        textarea.classList.add('hidden');
        textarea.value = '';
    }
}

function enviarParaAnalise() {
    document.getElementById('tr-status').value = 'EM ANÁLISE';
    document.getElementById('msg-analise').classList.add('show');
    document.getElementById('msg-sucesso').classList.remove('show');
    document.getElementById('msg-reprovado').classList.remove('show');
    
    document.getElementById('btn-enviar-analise').classList.add('hidden');
    document.getElementById('btn-salvar-tr').classList.add('hidden');

    document.querySelectorAll('.tr-input:not(.texto-consideracao)').forEach(el => el.disabled = true);

    document.querySelectorAll('.check-consideracao').forEach(cb => { cb.checked = false; cb.disabled = false; });
    document.querySelectorAll('.texto-consideracao').forEach(ta => { ta.value = ''; ta.classList.add('hidden'); ta.disabled = false; ta.readOnly = false; });
    document.querySelectorAll('.analise-container').forEach(container => { container.classList.remove('hidden'); });

    // Registra o envio para análise da versão atual
    adicionarVersaoHistorico(versaoAtual, 'ENVIO_ANALISE', nomeRequisitante);

    setTimeout(() => {
        alert('TR recebido pelo setor de análise!\nMarque a caixa "Requer correção" nos itens que precisar e escreva a consideração.');
        document.getElementById('btn-aprovar').classList.remove('hidden');
        document.getElementById('btn-reprovar').classList.remove('hidden');
    }, 500);

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function aprovarTR() {
    const marcados = document.querySelectorAll('.check-consideracao:checked');
    if (marcados.length > 0) {
        alert(`Não é possível aprovar. Existem ${marcados.length} item(ns) marcado(s) para correção. Utilize o botão Reprovar.`);
        return;
    }

    document.getElementById('tr-status').value = 'APROVADO';
    document.getElementById('msg-aprovado').classList.add('show');
    document.getElementById('msg-analise').classList.remove('show');
    
    document.getElementById('btn-aprovar').classList.add('hidden');
    document.getElementById('btn-reprovar').classList.add('hidden');
    document.getElementById('btn-gerar-pdf').classList.remove('hidden');

    document.querySelectorAll('.analise-container').forEach(c => c.classList.add('hidden'));

    // Registra a aprovação da versão atual
    adicionarVersaoHistorico(versaoAtual, 'APROVADO', nomeAnalista || 'Analista Administrativo');

    alert('TR Aprovado com sucesso!');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function reprovarTR() {
    const marcados = document.querySelectorAll('.check-consideracao:checked');
    if (marcados.length === 0) {
        if(!confirm('Nenhum item foi marcado com apontamentos. Deseja mesmo devolver o TR sem pedir correções?')) return;
    }

    document.getElementById('tr-status').value = 'EM ELABORAÇÃO (CORREÇÃO)';
    document.getElementById('msg-reprovado').classList.add('show');
    document.getElementById('msg-analise').classList.remove('show');
    
    document.getElementById('btn-aprovar').classList.add('hidden');
    document.getElementById('btn-reprovar').classList.add('hidden');
    document.getElementById('btn-enviar-analise').classList.remove('hidden');
    document.getElementById('btn-salvar-tr').classList.remove('hidden');

    document.querySelectorAll('.tr-input:not(.texto-consideracao)').forEach(el => el.disabled = false);

    document.querySelectorAll('.analise-container').forEach(container => {
        const cb = container.querySelector('.check-consideracao');
        const ta = container.querySelector('.texto-consideracao');
        
        if (cb.checked) {
            container.classList.remove('hidden');
            cb.disabled = true; 
            ta.readOnly = true; 
        } else {
            container.classList.add('hidden');
        }
    });

    // Registra a reprovação da versão atual
    adicionarVersaoHistorico(versaoAtual, 'REPROVADO', nomeAnalista || 'Analista Administrativo');
    
    // Incrementa para a próxima versão
    versaoAtual++;
    
    // Registra o início da correção (nova versão)
    adicionarVersaoHistorico(versaoAtual, 'CORRECAO', nomeRequisitante);

    alert('TR retornado para o elaborador!\nOs itens apontados estão visíveis para que sejam feitas as correções.\nNova versão ' + versaoAtual + ' iniciada.');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ======= FUNÇÕES DE PDF - GERAÇÃO COMPLETA DO TR =======

function gerarPDF() {
    if (document.getElementById('tr-status').value !== 'APROVADO') {
        alert('O TR precisa estar aprovado para gerar o PDF.');
        return;
    }
    
    const modelo = document.getElementById('tr-modelo').value;
    const isCompraDireta = modelo === 'compra_direta';
    
    const numero = document.getElementById('tr-numero-gerado').textContent;
    const data = document.getElementById('tr-data').value;
    const secretaria = document.getElementById('tr-secretaria');
    const secretariaTexto = secretaria.options[secretaria.selectedIndex].text;
    const unidade = document.getElementById('tr-unidade').value;
    const valor = document.getElementById('tr-valor').value;
    const objeto = document.getElementById('tr-objeto').value;
    const justificativa = document.getElementById('tr-justificativa').value;
    
    let pdfHTML = `
    <div class="pdf-documento">
        <div class="pdf-cabecalho">
            <h1>PREFEITURA MUNICIPAL DE SÃO JOSÉ DOS CAMPOS</h1>
            <h2>${secretariaTexto}</h2>
            <div class="pdf-linha"></div>
        </div>
        
        <div class="pdf-titulo-principal">TERMO DE REFERÊNCIA Nº ${numero}/2026</div>
        <div class="pdf-subtitulo">${isCompraDireta ? 'COMPRA DIRETA' : 'LICITAÇÃO'} - Lei 14.133/2021</div>
        
        <div class="pdf-info-geral">
            <p><strong>Data de Emissão:</strong> ${data}</p>
            <p><strong>Unidade Orçamentária:</strong> ${unidade || 'Não informada'}</p>
            <p><strong>Valor Estimado:</strong> ${valor || 'Não informado'}</p>
        </div>
        
        <div class="pdf-secao">
            <h3>1. DO OBJETO</h3>
            <p><strong>1.1 - Definição do Objeto</strong></p>
            <div class="pdf-texto">${objeto || 'Não informado'}</div>
            
            ${coletarClausulasPDF(isCompraDireta)}
        </div>
        
        <div class="pdf-secao">
            <h3>2. JUSTIFICATIVA</h3>
            <div class="pdf-texto">${justificativa || 'Não informada'}</div>
        </div>
        
        ${gerarHistoricoPDF()}
        
        <div class="pdf-rodape">
            <p>Documento gerado em ${obterDataHoraAtual()} - Sistema ADMC</p>
            <p>Termo de Referência aprovado conforme fluxo de versões registrado</p>
        </div>
    </div>
    `;
    
    document.getElementById('pdf-content').innerHTML = pdfHTML;
    document.getElementById('pdf-modal').classList.remove('hidden');
}

function coletarClausulasPDF(isCompraDireta) {
    let html = '';
    const prefixo = isCompraDireta ? 'cd' : 'lic';
    
    for (let i = 1; i <= 9; i++) {
        const subitensContainer = document.getElementById(`c${i}-${prefixo}-subitens`);
        if (subitensContainer) {
            const subitens = subitensContainer.querySelectorAll('.subitem-container');
            if (subitens.length > 0) {
                html += `<div class="pdf-subsecao">`;
                subitens.forEach(subitem => {
                    const tituloElement = subitem.querySelector('.subclausula-title');
                    const tituloTexto = tituloElement ? tituloElement.textContent.trim() : '';
                    if (tituloTexto) {
                        html += `<p class="pdf-subtitulo-clausula">${tituloTexto}</p>`;
                    }
                    const formElements = subitem.querySelectorAll('input.tr-input:not([type="checkbox"]), textarea.tr-input:not(.texto-consideracao), select.tr-input');
                    formElements.forEach(el => {
                        if (el.value && el.value.trim()) {
                            const label = el.previousElementSibling;
                            if (label && label.tagName === 'LABEL') {
                                html += `<p class="pdf-campo"><strong>${label.textContent}</strong> ${el.value}</p>`;
                            } else {
                                html += `<div class="pdf-texto">${el.value}</div>`;
                            }
                        }
                    });
                    const itemList = subitem.querySelector('.item-list');
                    if (itemList) {
                        html += coletarItensTabela(itemList);
                    }
                });
                html += `</div>`;
            }
        }
    }
    return html;
}

function coletarItensTabela(itemList) {
    let html = '';
    const rows = itemList.querySelectorAll('.item-row');
    if (rows.length > 0) {
        html += '<table class="pdf-tabela"><thead><tr>';
        const firstRow = rows[0];
        if (firstRow.querySelector('.item-codigo')) {
            html += '<th>Item</th><th>Código</th><th>Descrição</th><th>Unid.</th><th>Qtde</th>';
        } else if (firstRow.querySelector('.req-desc')) {
            html += '<th>Nº</th><th>Requisito Técnico</th>';
        } else if (firstRow.querySelector('.insumo-desc')) {
            html += '<th>Item</th><th>Unidade</th><th>Quantidade</th>';
        } else if (firstRow.querySelector('.local-desc')) {
            html += '<th>Qtde</th><th>Local</th>';
        }
        html += '</tr></thead><tbody>';
        rows.forEach((row, idx) => {
            html += '<tr>';
            if (row.querySelector('.item-codigo')) {
                const num = row.querySelector('span')?.textContent || (idx + 1);
                html += `<td>${num}</td>`;
                html += `<td>${row.querySelector('.item-codigo')?.value || '-'}</td>`;
                html += `<td>${row.querySelector('.item-desc')?.value || '-'}</td>`;
                html += `<td>${row.querySelector('.item-unid')?.value || '-'}</td>`;
                html += `<td>${row.querySelector('.item-qtde')?.value || '-'}</td>`;
            } else if (row.querySelector('.req-desc')) {
                html += `<td>${idx + 1}</td>`;
                html += `<td>${row.querySelector('.req-desc')?.value || '-'}</td>`;
            } else if (row.querySelector('.insumo-desc')) {
                html += `<td>${row.querySelector('.insumo-desc')?.value || '-'}</td>`;
                html += `<td>${row.querySelector('.insumo-unid')?.value || '-'}</td>`;
                html += `<td>${row.querySelector('.insumo-qtde')?.value || '-'}</td>`;
            } else if (row.querySelector('.local-desc')) {
                html += `<td>${row.querySelector('.local-qtde')?.value || '-'}</td>`;
                html += `<td>${row.querySelector('.local-desc')?.value || '-'}</td>`;
            }
            html += '</tr>';
        });
        html += '</tbody></table>';
    }
    return html;
}

function gerarHistoricoPDF() {
    if (historicoVersoes.length === 0) return '';
    let html = `
    <div class="pdf-secao">
        <h3>HISTÓRICO DE VERSÕES E APROVAÇÕES</h3>
        <table class="pdf-tabela">
            <thead>
                <tr>
                    <th>Versão</th>
                    <th>Ação</th>
                    <th>Responsável</th>
                    <th>Data/Hora</th>
                </tr>
            </thead>
            <tbody>
    `;
    historicoVersoes.forEach(versao => {
        let statusTexto = '';
        switch(versao.status) {
            case 'CRIACAO': statusTexto = 'Criação (Elaboração)'; break;
            case 'ENVIO_ANALISE': statusTexto = 'Enviado para Análise'; break;
            case 'APROVADO': statusTexto = 'Aprovado'; break;
            case 'REPROVADO': statusTexto = 'Retornado para Correção'; break;
            case 'CORRECAO': statusTexto = 'Correção'; break;
            default: statusTexto = versao.status;
        }
        html += `
            <tr>
                <td style="text-align: center;"><strong>V${versao.numero}</strong></td>
                <td>${statusTexto}</td>
                <td>${versao.usuario}</td>
                <td>${versao.data}</td>
            </tr>
        `;
    });
    html += '</tbody></table></div>';
    return html;
}

function closePDF() {
    document.getElementById('pdf-modal').classList.add('hidden');
}

function downloadPDF() {
    alert('PDF gerado e baixado com sucesso!');
}