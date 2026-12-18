const SENHA_MESTRE = "Nat175907";
const URL_API_BASE = "https://aliancascamarsan1993.pythonanywhere.com";
const URL_API_PRODUTOS = `${URL_API_BASE}/produtos`;
const URL_API_NUMISMATICA = `${URL_API_BASE}/numismatica`;
const URL_API_DEPOIMENTOS = `${URL_API_BASE}/depoimentos`;
const URL_API_ADMIN_DEPOIMENTOS = `${URL_API_BASE}/admin/depoimentos`;

const secaoLogin = document.getElementById('secao-login');
const secaoPainel = document.getElementById('secao-painel');
const formLogin = document.getElementById('form-login');
const formProduto = document.getElementById('form-produto');
const btnSair = document.getElementById('btn-sair');

formLogin.addEventListener('submit', function (e) {
    e.preventDefault();
    const senhaDigitada = document.getElementById('senha-admin').value;

    if (senhaDigitada === SENHA_MESTRE) {
        secaoLogin.style.display = 'none';
        secaoPainel.style.display = 'block';
        carregarProdutosAdmin();
        carregarNumismaticaAdmin();
        carregarDepoimentosAdmin();
        carregarEventosAdmin();
        carregarPedidosAdmin();
        inicializarDatasRelatorio();
        inicializarSanfonaAdmin();
        carregarModuloInsumos();
    } else {
        alert('Senha incorreta!');
    }
});

// Variável global para gerir a ordem das imagens antes do envio
let arquivosSelecionados = [];
const inputImagem = document.getElementById('imagem-prod');

// Criar dinamicamente uma área para pré-visualizar e escolher a capa
if (inputImagem) {
    const containerPreview = document.createElement('div');
    containerPreview.id = 'preview-imagens-admin';
    containerPreview.style.cssText = 'display: flex; flex-wrap: wrap; gap: 10px; margin-top: 10px;';
    inputImagem.parentNode.insertBefore(containerPreview, inputImagem.nextSibling);

    inputImagem.addEventListener('change', function (e) {
        arquivosSelecionados = Array.from(e.target.files);
        atualizarPreviewImagens();
    });
}

function atualizarPreviewImagens() {
    const containerPreview = document.getElementById('preview-imagens-admin');
    if (!containerPreview) return;
    containerPreview.innerHTML = '';

    if (arquivosSelecionados.length > 0) {
        const aviso = document.createElement('p');
        aviso.style.cssText = 'width: 100%; font-size: 0.85rem; color: #666; margin-bottom: 5px;';
        aviso.innerHTML = '⭐ <strong>Capa actual:</strong> (A primeira imagem com moldura dourada será a capa). Clique noutra para definir como capa:';
        containerPreview.appendChild(aviso);
    }

    arquivosSelecionados.forEach((file, index) => {
        const reader = new FileReader();
        reader.onload = function (e) {
            const miniaturaWrapper = document.createElement('div');
            const ehCapa = index === 0;

            miniaturaWrapper.style.cssText = `
                position: relative;
                width: 70px;
                height: 70px;
                border: 3px solid ${ehCapa ? 'var(--dourado, #c9a227)' : 'transparent'};
                border-radius: 8px;
                overflow: hidden;
                cursor: pointer;
                box-shadow: 0 2px 5px rgba(0,0,0,0.2);
                transition: transform 0.2s;
            `;

            const img = document.createElement('img');
            img.src = e.target.result;
            img.style.cssText = 'width: 100%; height: 100%; object-fit: cover; display: block;';
            miniaturaWrapper.appendChild(img);

            if (ehCapa) {
                const badge = document.createElement('span');
                badge.innerText = 'CAPA';
                badge.style.cssText = 'position: absolute; bottom: 0; left: 0; right: 0; background: rgba(201,162,39,0.9); color: #1d1d1d; font-size: 9px; font-weight: bold; text-align: center;';
                miniaturaWrapper.appendChild(badge);
            }

            miniaturaWrapper.addEventListener('click', () => {
                const imagemClicada = arquivosSelecionados.splice(index, 1)[0];
                arquivosSelecionados.unshift(imagemClicada);
                atualizarPreviewImagens();
            });

            containerPreview.appendChild(miniaturaWrapper);
        };
        reader.readAsDataURL(file);
    });
}

// --- FUNÇÃO PARA CARREGAR PRODUTOS NO PAINEL ADMIN ---
async function carregarProdutosAdmin() {
    const listaDiv = document.getElementById('lista-produtos-admin');
    if (!listaDiv) return;

    listaDiv.innerHTML = '<p>A carregar produtos...</p>';

    try {
        const resposta = await fetch(URL_API_PRODUTOS);
        const produtos = await resposta.json();

        if (produtos.length === 0) {
            listaDiv.innerHTML = '<p>Nenhum produto cadastrado no momento.</p>';
            return;
        }

        let html = '<h3>Produtos Cadastrados (Gerir)</h3><div style="display: flex; flex-direction: column; gap: 10px;">';

        produtos.forEach(prod => {
            const produtoId = prod.id || prod._id;
            // Pega a primeira imagem disponível ou usa um placeholder se não houver
            const imagemSrc = (prod.imagens && prod.imagens.length > 0) ? prod.imagens[0] : '../assets/logo/logo.png';
            
            html += `
                <div style="display: flex; justify-content: space-between; align-items: center; background: #f9f9f9; padding: 12px; border: 1px solid #ddd; border-radius: 8px; gap: 15px;">
                    <div style="display: flex; align-items: center; gap: 12px;">
                        <img src="${imagemSrc}" alt="${prod.nome}" style="width: 50px; height: 50px; object-fit: contain; border-radius: 6px; border: 1px solid #ccc; background: #fff;">
                        <div>
                            <strong>${prod.nome}</strong> - R$ ${parseFloat(prod.preco).toFixed(2)}
                            <br><small style="color: #666;">${prod.material || ''} | ${prod.largura_mm || ''}mm</small>
                        </div>
                    </div>
                    <div style="display: flex; gap: 10px; flex-shrink: 0;">
                        <button type="button" onclick="prepararEdicao('${produtoId}', '${encodeURIComponent(JSON.stringify(prod))}')" style="background: #c9a227; color: #fff; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer;">Editar</button>
                        <button type="button" onclick="excluirProduto('${produtoId}')" style="background: #d9534f; color: #fff; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer;">Excluir</button>
                    </div>
                </div>
            `;
        });

        html += '</div>';
        listaDiv.innerHTML = html;

    } catch (erro) {
        console.error('Erro ao carregar produtos:', erro);
        listaDiv.innerHTML = '<p style="color: red;">Erro ao carregar lista de produtos da API.</p>';
    }
}

// --- FUNÇÃO PARA EXCLUIR PRODUTO ---
window.excluirProduto = async function (id) {
    if (!confirm('Tem certeza de que deseja excluir este produto?')) return;

    try {
        const resposta = await fetch(`${URL_API_PRODUTOS}/${id}`, {
            method: 'DELETE'
        });

        if (resposta.ok) {
            alert('Produto excluído com sucesso!');
            carregarProdutosAdmin();
        } else {
            alert('Erro ao excluir o produto.');
        }
    } catch (erro) {
        console.error('Erro:', erro);
        alert('Não foi possível comunicar com a API para excluir.');
    }
}

// --- FUNÇÃO PARA PREPARAR A EDIÇÃO DE PRODUTO ---
window.prepararEdicao = function (id, prodJsonStr) {
    const prod = JSON.parse(decodeURIComponent(prodJsonStr));

    document.getElementById('edit-produto-id').value = id;
    document.getElementById('nome-prod').value = prod.nome || '';
    document.getElementById('desc-prod').value = prod.descricao || '';
    document.getElementById('preco-prod').value = prod.preco || '';
    document.getElementById('largura-mm').value = prod.largura_mm || '';
    document.getElementById('material').value = prod.material || '';

    // Campos de filtro e especificações (sem duplicar "acabamento")
    document.getElementById('filtro-formato').value = prod.formato || '';
    document.getElementById('filtro-frisos').value = prod.frisos || '';
    document.getElementById('filtro-acabamento-detalhe').value = prod.acabamento || '';
    document.getElementById('filtro-aco').value = prod.aco || '';
    document.getElementById('filtro-finalidade').value = prod.finalidade || '';
    document.getElementById('filtro-tipo-peca').value = prod.tipo || '';
    document.getElementById('acabamento').value = prod.acabamento || '';
    document.getElementById('revestimento').value = prod.revestimento || '';
    document.getElementById('personalizacao').value = prod.personalizacao || '';
    document.getElementById('disponibilidade').value = prod.disponibilidade || '';

    document.getElementById('btn-salvar-prod').innerText = 'Atualizar Produto';
    document.getElementById('btn-cancelar-edicao').style.display = 'block';

    document.getElementById('form-produto').closest('.bloco-sanfona')?.classList.add('ativo');
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

// --- ENVIO DO FORMULÁRIO DE PRODUTO (CRIAÇÃO OU ATUALIZAÇÃO) ---
formProduto.addEventListener('submit', async function (e) {
    e.preventDefault();

    const idEdicao = document.getElementById('edit-produto-id').value;
    const isEditando = idEdicao !== '';

    const acabamentoValor =
        document.getElementById('acabamento')?.value.trim() ||
        document.getElementById('filtro-acabamento-detalhe')?.value ||
        'Polido';

    const formData = new FormData();
    formData.append('nome', document.getElementById('nome-prod').value);
    formData.append('descricao', document.getElementById('desc-prod').value);
    formData.append('preco', document.getElementById('preco-prod').value);
    formData.append('largura_mm', document.getElementById('largura-mm').value);
    formData.append('material', document.getElementById('material').value);
    formData.append('formato', document.getElementById('filtro-formato').value);
    formData.append('frisos', document.getElementById('filtro-frisos').value);
    formData.append('aco', document.getElementById('filtro-aco').value);
    formData.append('finalidade', document.getElementById('filtro-finalidade').value);
    formData.append('tipo', document.getElementById('filtro-tipo-peca').value);
    formData.append('acabamento', acabamentoValor);
    formData.append('revestimento', document.getElementById('revestimento').value);
    formData.append('personalizacao', document.getElementById('personalizacao').value);
    formData.append('disponibilidade', document.getElementById('disponibilidade').value);

    arquivosSelecionados.forEach(file => {
        formData.append('imagens', file);
    });

    const urlDestino = isEditando ? `${URL_API_PRODUTOS}/${idEdicao}` : URL_API_PRODUTOS;
    const metodoHttp = isEditando ? 'PUT' : 'POST';

    try {
        const resposta = await fetch(urlDestino, {
            method: metodoHttp,
            body: formData
        });

        if (resposta.ok) {
            alert(isEditando ? 'Produto atualizado com sucesso!' : 'Produto cadastrado com sucesso!');
            formProduto.reset();
            document.getElementById('edit-produto-id').value = '';
            document.getElementById('btn-salvar-prod').innerText = 'Salvar Produto no Banco';
            document.getElementById('btn-cancelar-edicao').style.display = 'none';
            arquivosSelecionados = [];

            const containerPreview = document.getElementById('preview-imagens-admin');
            if (containerPreview) containerPreview.innerHTML = '';

            carregarProdutosAdmin();
        } else {
            alert('Erro ao guardar o produto na API.');
        }
    } catch (erro) {
        console.error('Erro:', erro);
        alert('Não foi possível ligar à API.');
    }
});

// --- LIGAR PRÉ-VISUALIZAÇÃO DE IMAGENS DA NUMISMÁTICA ---
let arquivosNumSelecionados = [];
const inputNumImagem = document.getElementById('num-imagens');

if (inputNumImagem) {
    const containerPreviewNum = document.createElement('div');
    containerPreviewNum.id = 'preview-numismatica-admin';
    containerPreviewNum.style.cssText = 'display: flex; flex-wrap: wrap; gap: 10px; margin-top: 10px;';
    inputNumImagem.parentNode.insertBefore(containerPreviewNum, inputNumImagem.nextSibling);

    inputNumImagem.addEventListener('change', function (e) {
        arquivosNumSelecionados = Array.from(e.target.files);
        atualizarPreviewNumismatica();
    });
}
function atualizarPreviewNumismatica() {
    const containerPreviewNum = document.getElementById('preview-numismatica-admin');
    if (!containerPreviewNum) return;
    containerPreviewNum.innerHTML = '';

    if (arquivosNumSelecionados.length > 0) {
        const aviso = document.createElement('p');
        aviso.style.cssText = 'width: 100%; font-size: 0.85rem; color: #666; margin-bottom: 5px;';
        aviso.innerHTML = '⭐ <strong>Capa actual:</strong> (A primeira imagem com moldura dourada será a capa). Clique noutra para definir como capa:';
        containerPreviewNum.appendChild(aviso);
    }

    arquivosNumSelecionados.forEach((file, index) => {
        const reader = new FileReader();
        reader.onload = function (e) {
            const miniaturaWrapper = document.createElement('div');
            const ehCapa = index === 0;

            miniaturaWrapper.style.cssText = `
                position: relative;
                width: 70px;
                height: 70px;
                border: 3px solid ${ehCapa ? 'var(--dourado, #c9a227)' : 'transparent'};
                border-radius: 8px;
                overflow: hidden;
                cursor: pointer;
                box-shadow: 0 2px 5px rgba(0,0,0,0.2);
                transition: transform 0.2s;
            `;

            const img = document.createElement('img');
            img.src = e.target.result;
            img.style.cssText = 'width: 100%; height: 100%; object-fit: cover; display: block;';
            miniaturaWrapper.appendChild(img);

            if (ehCapa) {
                const badge = document.createElement('span');
                badge.innerText = 'CAPA';
                badge.style.cssText = 'position: absolute; bottom: 0; left: 0; right: 0; background: rgba(201,162,39,0.9); color: #1d1d1d; font-size: 9px; font-weight: bold; text-align: center;';
                miniaturaWrapper.appendChild(badge);
            }

            miniaturaWrapper.addEventListener('click', () => {
                const imagemClicada = arquivosNumSelecionados.splice(index, 1)[0];
                arquivosNumSelecionados.unshift(imagemClicada);
                atualizarPreviewNumismatica();
            });

            containerPreviewNum.appendChild(miniaturaWrapper);
        };
        reader.readAsDataURL(file);
    });
}
// =====================================================
// LÓGICA DAS SECÇÕES SANFONA (ACCORDION) NO ADMIN
// =====================================================
function inicializarSanfonaAdmin() {
    const botoesHeader = document.querySelectorAll('.btn-sanfona-header');

    botoesHeader.forEach(botao => {
        // Evita duplicar escutadores de evento se a função for chamada mais de uma vez
        botao.replaceWith(botao.cloneNode(true));
    });

    // Re-seleciona os botões clonados para adicionar o evento limpo
    document.querySelectorAll('.btn-sanfona-header').forEach(botao => {
        botao.addEventListener('click', function () {
            const blocoPai = this.closest('.bloco-sanfona');
            blocoPai.classList.toggle('ativo');
        });
    });
}
// --- BOTÃO SAIR / BLOQUEAR PAINEL ---
document.addEventListener('click', function (e) {
    if (e.target && (e.target.id === 'btn-sair' || e.target.closest('#btn-sair'))) {
        e.preventDefault();

        if (secaoPainel) secaoPainel.style.display = 'none';
        if (secaoLogin) secaoLogin.style.display = 'block';

        const inputSenha = document.getElementById('senha-admin');
        if (inputSenha) inputSenha.value = '';

        if (formProduto) formProduto.reset();
        document.getElementById('edit-produto-id').value = '';
        document.getElementById('btn-salvar-prod').innerText = 'Salvar Produto no Banco';
        const btnCancelar = document.getElementById('btn-cancelar-edicao');
        if (btnCancelar) btnCancelar.style.display = 'none';

        arquivosSelecionados = [];
        const containerPreview = document.getElementById('preview-imagens-admin');
        if (containerPreview) containerPreview.innerHTML = '';
    }
});

// --- GESTÃO DE DEPOIMENTOS NO ADMIN ---
async function carregarDepoimentosAdmin() {
    const listaDiv = document.getElementById('lista-depoimentos-admin');
    if (!listaDiv) return;

    listaDiv.innerHTML = '<p>A carregar depoimentos...</p>';

    try {
        const resposta = await fetch(URL_API_ADMIN_DEPOIMENTOS);
        const depoimentos = await resposta.json();

        if (depoimentos.length === 0) {
            listaDiv.innerHTML = '<p>Nenhum depoimento cadastrado no momento.</p>';
            return;
        }

        let html = '<div class="admin-lista-depoimentos">';

        depoimentos.forEach(dep => {
            const idDep = dep.id || dep._id;
            const statusClass = dep.aprovado ? 'badge-aprovado' : 'badge-pendente';
            const statusTexto = dep.aprovado ? 'Aprovado' : 'Pendente';

            html += `
                <div class="admin-depoimento-card">
                    <div class="admin-depoimento-info">
                        <div>
                            <span class="badge-status ${statusClass}">${statusTexto}</span> 
                            <strong>${dep.nome}</strong> (${dep.cidade}) - ${dep.estrelas} ⭐
                        </div>
                        <p>"${dep.mensagem}"</p>
                    </div>
                    <div class="admin-depoimento-acoes">
                        ${!dep.aprovado ? `<button type="button" class="btn-aprovar-admin" onclick="aprovarDepoimento('${idDep}')">Aprovar</button>` : ''}
                        <button type="button" class="btn-excluir-admin" onclick="excluirDepoimento('${idDep}')">Excluir</button>
                    </div>
                </div>
            `;
        });

        html += '</div>';
        listaDiv.innerHTML = html;

    } catch (erro) {
        console.error('Erro ao carregar depoimentos:', erro);
        listaDiv.innerHTML = '<p>Erro ao carregar a lista de depoimentos.</p>';
    }
}

window.aprovarDepoimento = async function (id) {
    try {
        const resposta = await fetch(`${URL_API_DEPOIMENTOS}/${id}/aprovar`, {
            method: 'PUT'
        });

        if (resposta.ok) {
            alert('Depoimento aprovado com sucesso!');
            carregarDepoimentosAdmin();
        } else {
            alert('Erro ao aprovar o depoimento.');
        }
    } catch (erro) {
        console.error('Erro:', erro);
        alert('Não foi possível comunicar com a API.');
    }
}

window.excluirDepoimento = async function (id) {
    if (!confirm('Tem certeza de que deseja excluir permanentemente este depoimento?')) return;

    try {
        const resposta = await fetch(`${URL_API_DEPOIMENTOS}/${id}`, {
            method: 'DELETE'
        });

        if (resposta.ok) {
            alert('Depoimento excluído com sucesso!');
            carregarDepoimentosAdmin();
        } else {
            alert('Erro ao excluir o depoimento.');
        }
    } catch (erro) {
        console.error('Erro:', erro);
        alert('Não foi possível comunicar com a API para excluir.');
    }
}
// =====================================================
// GESTÃO DE EVENTOS NO PAINEL ADMIN
// =====================================================

const URL_API_EVENTOS = `${URL_API_BASE}/eventos`;
const formEvento = document.getElementById('form-evento');

async function carregarEventosAdmin() {
    const listaDiv = document.getElementById('lista-eventos-admin');
    if (!listaDiv) return;

    listaDiv.innerHTML = '<p>A carregar eventos...</p>';

    try {
        const resposta = await fetch(URL_API_EVENTOS);
        const eventos = await resposta.json();

        if (eventos.length === 0) {
            listaDiv.innerHTML = '<p>Nenhum evento cadastrado no momento.</p>';
            return;
        }

        let html = '<h3>Eventos Cadastrados (Gerir)</h3><div style="display: flex; flex-direction: column; gap: 10px;">';

        eventos.forEach(ev => {
            const eventoId = ev.id;
            // No caso de eventos, se houver imagem guardada
            const imagemSrc = ev.imagem ? ev.imagem : '../assets/logo/logo.png';

            html += `
                <div style="display: flex; justify-content: space-between; align-items: center; background: #f9f9f9; padding: 12px; border: 1px solid #ddd; border-radius: 8px; text-align: left; gap: 15px;">
                    <div style="display: flex; align-items: center; gap: 12px;">
                        <img src="${imagemSrc}" alt="${ev.nome}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 6px; border: 1px solid #ccc; background: #fff;">
                        <div>
                            <strong>${ev.nome}</strong> (${Array.isArray(ev.datas) ? ev.datas.join(', ') : (ev.data || '')})
                            <br><small style="color: #666;">📍 ${ev.local}</small>
                        </div>
                    </div>
                    <div style="display: flex; gap: 10px; flex-shrink: 0;">
                        <button type="button" onclick="prepararEdicaoEvento('${eventoId}', '${encodeURIComponent(JSON.stringify(ev))}')" style="background: #c9a227; color: #fff; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer;">Editar</button>
                        <button type="button" onclick="excluirEvento('${eventoId}')" style="background: #d9534f; color: #fff; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer;">Excluir</button>
                    </div>
                </div>
            `;
        });

        html += '</div>';
        listaDiv.innerHTML = html;

    } catch (erro) {
        console.error('Erro ao carregar eventos:', erro);
        listaDiv.innerHTML = '<p style="color: red;">Erro ao carregar lista de eventos da API.</p>';
    }
}

window.excluirEvento = async function (id) {
    if (!confirm('Tem certeza de que deseja excluir este evento?')) return;

    try {
        const resposta = await fetch(`${URL_API_EVENTOS}/${id}`, {
            method: 'DELETE'
        });

        if (resposta.ok) {
            alert('Evento excluído com sucesso!');
            carregarEventosAdmin();
        } else {
            alert('Erro ao excluir o evento.');
        }
    } catch (erro) {
        console.error('Erro:', erro);
        alert('Não foi possível comunicar com a API para excluir.');
    }
}
window.prepararEdicaoEvento = function (id, eventoJsonStr) {
    const ev = JSON.parse(decodeURIComponent(eventoJsonStr));

    document.getElementById('edit-evento-id').value = id;
    document.getElementById('evento-nome').value = ev.nome || '';
    document.getElementById('evento-desc').value = ev.descricao || '';
    
    const datasStr = Array.isArray(ev.datas) ? ev.datas.join(', ') : (ev.data || '');
    document.getElementById('evento-datas').value = datasStr;

    document.getElementById('evento-local').value = ev.local || '';
    document.getElementById('evento-mapa').value = ev.mapa || '';
    document.getElementById('evento-instagram').value = ev.instagram || '';
    document.getElementById('evento-horario').value = ev.horario || '';

    document.getElementById('btn-salvar-evento').innerText = 'Atualizar Evento';
    document.getElementById('btn-cancelar-edicao-evento').style.display = 'block';

    // Abre a sanfona de eventos automaticamente ao editar
    document.getElementById('form-evento').closest('.bloco-sanfona')?.classList.add('ativo');

    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
}

document.getElementById('btn-cancelar-edicao-evento')?.addEventListener('click', function () {
    formEvento.reset();
    document.getElementById('edit-evento-id').value = '';
    document.getElementById('btn-salvar-evento').innerText = 'Salvar Evento no Banco';
    this.style.display = 'none';
});

if (formEvento) {
    formEvento.addEventListener('submit', async function (e) {
        e.preventDefault();

        const idEdicao = document.getElementById('edit-evento-id').value;
        const isEditando = idEdicao !== '';

        const formData = new FormData();
        formData.append('nome', document.getElementById('evento-nome').value);
        formData.append('descricao', document.getElementById('evento-desc').value);
        
        // Envia as datas inseridas no novo input
        formData.append('datas', document.getElementById('evento-datas').value);
        
        formData.append('local', document.getElementById('evento-local').value);
        formData.append('mapa', document.getElementById('evento-mapa').value);
        formData.append('instagram', document.getElementById('evento-instagram').value);
        formData.append('horario', document.getElementById('evento-horario').value);

        const inputImg = document.getElementById('evento-imagem');
        if (inputImg && inputImg.files.length > 0) {
            formData.append('imagem', inputImg.files[0]);
        }

        const urlDestino = isEditando ? `${URL_API_EVENTOS}/${idEdicao}` : URL_API_EVENTOS;
        const metodoHttp = isEditando ? 'PUT' : 'POST';

        try {
            const resposta = await fetch(urlDestino, {
                method: metodoHttp,
                body: formData
            });

            if (resposta.ok) {
                alert(isEditando ? 'Evento atualizado com sucesso!' : 'Evento cadastrado com sucesso!');
                formEvento.reset();
                document.getElementById('edit-evento-id').value = '';
                document.getElementById('btn-salvar-evento').innerText = 'Salvar Evento no Banco';
                document.getElementById('btn-cancelar-edicao-evento').style.display = 'none';
                carregarEventosAdmin();
            } else {
                alert('Erro ao guardar o evento na API.');
            }
        } catch (erro) {
            console.error('Erro:', erro);
            alert('Não foi possível ligar à API.');
        }
    });
}
const formNumismatica = document.getElementById('form-numismatica');

async function carregarNumismaticaAdmin() {
    const listaDiv = document.getElementById('lista-numismatica-admin');
    if (!listaDiv) return;

    listaDiv.innerHTML = '<p>A carregar moedas e notas...</p>';

    try {
        const resposta = await fetch(URL_API_NUMISMATICA);
        const itens = await resposta.json();

        if (itens.length === 0) {
            listaDiv.innerHTML = '<p>Nenhuma peça cadastrada no momento.</p>';
            return;
        }

        let html = '<h3>Peças Cadastradas (Gerir)</h3><div style="display: flex; flex-direction: column; gap: 10px;">';

        itens.forEach(item => {
            const itemId = item.id || item._id;
            const imagemSrc = (item.imagens && item.imagens.length > 0) ? item.imagens[0] : '../assets/logo/logo.png';

            html += `
                <div style="display: flex; justify-content: space-between; align-items: center; background: #f9f9f9; padding: 12px; border: 1px solid #ddd; border-radius: 8px; text-align: left; gap: 15px;">
                    <div style="display: flex; align-items: center; gap: 12px;">
                        <img src="${imagemSrc}" alt="${item.nome}" style="width: 50px; height: 50px; object-fit: contain; border-radius: 6px; border: 1px solid #ccc; background: #fff;">
                        <div>
                            <strong>${item.nome}</strong> (${item.tipo}) - R$ ${parseFloat(item.preco).toFixed(2)}
                            <br><small style="color: #666;">Ano: ${item.ano || 'N/D'} | Estado: ${item.estado_conservacao || 'N/D'}</small>
                        </div>
                    </div>
                    <div style="display: flex; gap: 10px; flex-shrink: 0;">
                        <button type="button" onclick="prepararEdicaoNumismatica('${itemId}', '${encodeURIComponent(JSON.stringify(item))}')" style="background: #c9a227; color: #fff; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer;">Editar</button>
                        <button type="button" onclick="excluirNumismatica('${itemId}')" style="background: #d9534f; color: #fff; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer;">Excluir</button>
                    </div>
                </div>
            `;
        });

        html += '</div>';
        listaDiv.innerHTML = html;

    } catch (erro) {
        console.error('Erro ao carregar numismática:', erro);
        listaDiv.innerHTML = '<p style="color: red;">Erro ao carregar lista da API.</p>';
    }
}

window.excluirNumismatica = async function (id) {
    if (!confirm('Tem certeza de que deseja excluir esta peça?')) return;

    try {
        const resposta = await fetch(`${URL_API_NUMISMATICA}/${id}`, {
            method: 'DELETE'
        });

        if (resposta.ok) {
            alert('Peça excluída com sucesso!');
            carregarNumismaticaAdmin();
        } else {
            alert('Erro ao excluir a peça.');
        }
    } catch (erro) {
        console.error('Erro:', erro);
        alert('Não foi possível comunicar com a API.');
    }
}

window.prepararEdicaoNumismatica = function (id, itemJsonStr) {
    const item = JSON.parse(decodeURIComponent(itemJsonStr));

    document.getElementById('edit-numismatica-id').value = id;
    document.getElementById('num-nome').value = item.nome || '';
    document.getElementById('num-desc').value = item.descricao || '';
    document.getElementById('num-preco').value = item.preco || '';
    document.getElementById('num-tipo').value = item.tipo || 'Moeda';
    document.getElementById('num-ano').value = item.ano || '';
    document.getElementById('num-estado').value = item.estado_conservacao || '';

    document.getElementById('btn-salvar-num').innerText = 'Atualizar Peça';
    document.getElementById('btn-cancelar-edicao-num').style.display = 'block';

    // Abre a sanfona de numismática automaticamente ao editar
    document.getElementById('form-numismatica').closest('.bloco-sanfona')?.classList.add('ativo');

    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
}

document.getElementById('btn-cancelar-edicao-num')?.addEventListener('click', function () {
    formNumismatica.reset();
    document.getElementById('edit-numismatica-id').value = '';
    document.getElementById('btn-salvar-num').innerText = 'Salvar Peça no Acervo';
    this.style.display = 'none';
    arquivosNumSelecionados = [];
    const containerPreview = document.getElementById('preview-numismatica-admin');
    if (containerPreview) containerPreview.innerHTML = '';
});

if (formNumismatica) {
    formNumismatica.addEventListener('submit', async function (e) {
        e.preventDefault();

        const idEdicao = document.getElementById('edit-numismatica-id').value;
        const isEditando = idEdicao !== '';

        const formData = new FormData();
        formData.append('nome', document.getElementById('num-nome').value);
        formData.append('descricao', document.getElementById('num-desc').value);
        formData.append('preco', document.getElementById('num-preco').value);
        formData.append('tipo', document.getElementById('num-tipo').value);
        formData.append('ano', document.getElementById('num-ano').value);
        formData.append('estado_conservacao', document.getElementById('num-estado').value);

        // Garante que todas as imagens (com a capa na primeira posição) são enviadas
        arquivosNumSelecionados.forEach(file => {
            formData.append('imagens', file);
        });

        const urlDestino = isEditando ? `${URL_API_NUMISMATICA}/${idEdicao}` : URL_API_NUMISMATICA;
        const metodoHttp = isEditando ? 'PUT' : 'POST';

        try {
            const resposta = await fetch(urlDestino, {
                method: metodoHttp,
                body: formData
            });

            if (resposta.ok) {
                alert(isEditando ? 'Peça atualizada com sucesso!' : 'Peça cadastrada com sucesso!');
                formNumismatica.reset();
                document.getElementById('edit-numismatica-id').value = '';
                document.getElementById('btn-salvar-num').innerText = 'Salvar Peça no Acervo';
                document.getElementById('btn-cancelar-edicao-num').style.display = 'none';
                arquivosNumSelecionados = [];

                const containerPreview = document.getElementById('preview-numismatica-admin');
                if (containerPreview) containerPreview.innerHTML = '';

                carregarNumismaticaAdmin();
            } else {
                alert('Erro ao guardar a peça na API.');
            }
        } 
        catch (erro) {
            console.error('Erro:', erro);
            alert('Não foi possível ligar à API.');
        }
    });
}
// =====================================================
// GESTÃO DE PEDIDOS DE ALIANÇAS E RELATÓRIOS
// =====================================================
const URL_API_PEDIDOS = `${URL_API_BASE}/pedidos`;
const WHATSAPP_ADMIN = "5554996322787";

let cacheProdutosPedidos = [];
let cachePedidos = [];

function dataHojeLocalISO() {
    const agora = new Date();
    const ano = agora.getFullYear();
    const mes = String(agora.getMonth() + 1).padStart(2, "0");
    const dia = String(agora.getDate()).padStart(2, "0");
    return `${ano}-${mes}-${dia}`;
}

function primeiroDiaMesLocalISO() {
    const agora = new Date();
    const ano = agora.getFullYear();
    const mes = String(agora.getMonth() + 1).padStart(2, "0");
    return `${ano}-${mes}-01`;
}

function formatarDataBR(iso) {
    if (!iso) return "—";
    const [ano, mes, dia] = iso.split("-");
    return (ano && mes && dia) ? `${dia}/${mes}/${ano}` : iso;
}

function formatarMoeda(valor) {
    return `R$ ${Number(valor || 0).toFixed(2).replace(".", ",")}`;
}

async function preencherSelectProdutosPedido() {
    const select = document.getElementById("ped-produto-id");
    if (!select) return;

    try {
        const resp = await fetch(URL_API_PRODUTOS);
        cacheProdutosPedidos = await resp.json();

        select.innerHTML = `<option value="">Selecione um produto do catálogo</option>`;
        cacheProdutosPedidos.forEach(p => {
            const opt = document.createElement("option");
            opt.value = p.id;
            opt.textContent = `${p.nome} — ${formatarMoeda(p.preco)}`;
            select.appendChild(opt);
        });
    } catch (e) {
        select.innerHTML = `<option value="">Erro ao carregar produtos</option>`;
    }
}

function sincronizarOpcoesVendaAvulsa() {
    const chkAvulsa = document.getElementById("ped-venda-avulsa");
    const wrapCaixinha = document.getElementById("wrap-incluir-caixinha");
    const chkCaixinha = document.getElementById("ped-incluir-caixinha");
    if (!chkAvulsa || !wrapCaixinha) return;

    const ativa = chkAvulsa.checked;
    wrapCaixinha.style.display = ativa ? "flex" : "none";
    if (!ativa && chkCaixinha) chkCaixinha.checked = false;
}

document.getElementById("ped-venda-avulsa")?.addEventListener("change", sincronizarOpcoesVendaAvulsa);

document.getElementById("ped-produto-id")?.addEventListener("change", function () {
    const prod = cacheProdutosPedidos.find(p => String(p.id) === String(this.value));
    const specsDiv = document.getElementById("ped-produto-specs");
    const inputValor = document.getElementById("ped-valor-unit");

    if (!prod) {
        if (specsDiv) specsDiv.textContent = "";
        return;
    }

    if (inputValor) inputValor.value = Number(prod.preco || 0).toFixed(2);
    if (specsDiv) {
        const detalhes = [
            prod.largura_mm ? `Largura: ${prod.largura_mm}mm` : "",
            prod.material ? `Material: ${prod.material}` : "",
            prod.formato ? `Formato: ${prod.formato}` : "",
            prod.frisos ? `Frisos: ${prod.frisos}` : "",
            prod.acabamento ? `Acabamento: ${prod.acabamento}` : "",
            prod.aco ? `Aço: ${prod.aco}` : ""
        ].filter(Boolean).join(" | ");
        specsDiv.textContent = detalhes || "Produto selecionado do banco.";
    }
});

function montarLinkWhatsAppPedido(pedido, tipo) {
    let titulo = "🛠️ *ORDEM DE PRODUÇÃO — CamarSan*";
    if (tipo === "URGENTE") titulo = "⚠️ *AVISO DE URGÊNCIA (ENTREGA AMANHÃ/HOJE) — CamarSan*";
    if (tipo === "ATRASADO") titulo = "🚨 *PEDIDO ATRASADO — CamarSan*";

    const texto = [
        titulo,
        `Pedido #${pedido.id}`,
        `Cliente: ${pedido.cliente_nome}`,
        pedido.cliente_telefone ? `WhatsApp do Cliente: ${pedido.cliente_telefone}` : "",
        pedido.cliente_cidade ? `Cidade: ${pedido.cliente_cidade}` : "",
        `Produto: ${pedido.produto_nome} (x${pedido.quantidade})`,
        pedido.produto_especificacoes ? `Especificações: ${pedido.produto_especificacoes}` : "",
        pedido.venda_avulsa
            ? `Tipo de Venda: AVULSA (1 aliança)${pedido.incluir_caixinha_avulsa ? " • Com caixinha" : " • Sem caixinha"}`
            : "",
        pedido.aro_medidas ? `Aro/Medidas: ${pedido.aro_medidas}` : "",
        `Valor Total: ${formatarMoeda(pedido.valor_total)}`,
        `Data do Pedido: ${formatarDataBR(pedido.data_pedido)}`,
        `Prazo de Entrega: ${formatarDataBR(pedido.prazo_entrega)}`,
        pedido.observacoes ? `Obs: ${pedido.observacoes}` : ""
    ].filter(Boolean).join("\n");

    return `https://wa.me/${WHATSAPP_ADMIN}?text=${encodeURIComponent(texto)}`;
}

async function carregarPedidosAdmin() {
    await preencherSelectProdutosPedido();

    const inputDataPedido = document.getElementById("ped-data-pedido");
    if (inputDataPedido && !inputDataPedido.value) {
        inputDataPedido.value = dataHojeLocalISO();
    }

    const listaDiv = document.getElementById("lista-pedidos-admin");
    if (!listaDiv) return;

    listaDiv.innerHTML = "<p>Carregando pedidos...</p>";

    try {
        const resp = await fetch(URL_API_PEDIDOS);
        cachePedidos = await resp.json();
        renderizarPedidosAdmin();
    } catch (e) {
        listaDiv.innerHTML = "<p style='color:red;'>Erro ao carregar pedidos da API.</p>";
    }
}

function renderizarPedidosAdmin() {
    const listaDiv = document.getElementById("lista-pedidos-admin");
    const resumoDiv = document.getElementById("resumo-alertas-pedidos");
    if (!listaDiv) return;

    const urgentes = cachePedidos.filter(p => p.alerta === "URGENTE");
    const atrasados = cachePedidos.filter(p => p.alerta === "ATRASADO");

    if (resumoDiv) {
        if (urgentes.length === 0 && atrasados.length === 0) {
            resumoDiv.innerHTML = `<div class="alerta-pedidos-ok">Nenhum pedido urgente ou atrasado hoje.</div>`;
        } else {
            resumoDiv.innerHTML = `
                <div class="alerta-pedidos-box">
                    ${atrasados.length ? `<strong>🚨 ${atrasados.length} atrasado(s)</strong>` : ""}
                    ${urgentes.length ? `<strong>⚠️ ${urgentes.length} urgente(s) (D-1)</strong>` : ""}
                </div>
            `;
        }
    }

    const filtroStatus = document.getElementById("filtro-status-pedido")?.value || "Todos";
    const termoBusca = (document.getElementById("busca-pedido")?.value || "").toLowerCase().trim();

    const prioridadeStatus = {
        "Em produção": 0,
        "Concluído": 1,
        "Devolução": 2,
        "Cancelado": 3
    };

    const filtrados = cachePedidos
        .filter(p => {
            const bateStatus =
                filtroStatus === "Todos" ||
                p.status === filtroStatus ||
                p.alerta === filtroStatus;
            const bateBusca =
                !termoBusca ||
                p.cliente_nome.toLowerCase().includes(termoBusca) ||
                p.produto_nome.toLowerCase().includes(termoBusca);
            return bateStatus && bateBusca;
        })
        .sort((a, b) => {
            const pa = prioridadeStatus[a.status] ?? 9;
            const pb = prioridadeStatus[b.status] ?? 9;
            if (pa !== pb) return pa - pb;
            return String(a.prazo_entrega || "").localeCompare(String(b.prazo_entrega || ""));
        });

    if (filtrados.length === 0) {
        listaDiv.innerHTML = "<p>Nenhum pedido encontrado para este filtro.</p>";
        return;
    }

    listaDiv.innerHTML = filtrados.map(p => {
        let badge = `<span class="badge-pedido badge-producao">${p.status}</span>`;
        if (p.alerta === "ATRASADO") badge = `<span class="badge-pedido badge-atrasado">ATRASADO (${Math.abs(p.dias_restantes)}d)</span>`;
        else if (p.alerta === "URGENTE") badge = `<span class="badge-pedido badge-urgente">URGENTE</span>`;
        else if (p.status === "Concluído") badge = `<span class="badge-pedido badge-concluido">Concluído</span>`;
        else if (p.status === "Cancelado") badge = `<span class="badge-pedido badge-cancelado">Cancelado</span>`;
        else if (p.status === "Devolução") badge = `<span class="badge-pedido badge-devolucao">Devolução</span>`;

        const tipoMsg = p.alerta === "ATRASADO" ? "ATRASADO" : (p.alerta === "URGENTE" ? "URGENTE" : "ORDEM");
        const textoBtnZap = p.alerta === "ATRASADO" ? "📲 Enviar Atraso" : (p.alerta === "URGENTE" ? "📲 Enviar Urgência" : "📲 Ordem Produção");
        const linkZap = montarLinkWhatsAppPedido(p, tipoMsg);

        return `
            <div class="pedido-card-admin">
                <div class="pedido-card-topo">
                    <div>
                        <strong>#${p.id} — ${p.cliente_nome}</strong>
                        <br><small>${p.produto_nome} (x${p.quantidade}) • ${formatarMoeda(p.valor_total)}</small>
                    </div>
                    ${badge}
                </div>
                <div class="pedido-card-detalhes">
                    <small>📅 Pedido: ${formatarDataBR(p.data_pedido)} | ⏳ Prazo: ${formatarDataBR(p.prazo_entrega)}</small>
                    ${p.venda_avulsa ? `<br><small>💍 <strong>Venda avulsa (1 aliança)</strong>${p.incluir_caixinha_avulsa ? " • Com caixinha" : " • Sem caixinha"}</small>` : ""}
                    ${p.aro_medidas ? `<br><small>💍 Aro/Medidas: ${p.aro_medidas}</small>` : ""}
                    ${p.motivo_cancelamento ? `<br><small>❌ Motivo cancelamento: ${p.motivo_cancelamento}</small>` : ""}
                    ${p.motivo_devolucao ? `<br><small>↩️ Motivo devolução: ${p.motivo_devolucao}</small>` : ""}
                </div>
                <div class="pedido-card-acoes">
                    <a href="${linkZap}" target="_blank" class="btn-pedido-zap">${textoBtnZap}</a>
                    ${p.status === "Em produção" ? `
                        <button type="button" class="btn-pedido-concluir" onclick="alterarStatusPedido(${p.id}, 'Concluído')">Concluir</button>
                        <button type="button" class="btn-pedido-cancelar" onclick="alterarStatusPedido(${p.id}, 'Cancelado')">Cancelar</button>
                    ` : ""}
                    ${p.status === "Concluído" ? `
                        <button type="button" class="btn-pedido-devolucao" onclick="alterarStatusPedido(${p.id}, 'Devolução')">Marcar Devolução</button>
                    ` : ""}
                </div>
            </div>
        `;
    }).join("");
}

document.getElementById("filtro-status-pedido")?.addEventListener("change", renderizarPedidosAdmin);
document.getElementById("busca-pedido")?.addEventListener("input", renderizarPedidosAdmin);

document.getElementById("form-pedido")?.addEventListener("submit", async function (e) {
    e.preventDefault();

    const payload = {
        cliente_nome: document.getElementById("ped-cliente-nome").value,
        cliente_telefone: document.getElementById("ped-cliente-tel").value,
        cliente_cidade: document.getElementById("ped-cliente-cidade").value,
        produto_id: document.getElementById("ped-produto-id").value,
        quantidade: document.getElementById("ped-quantidade").value,
        valor_unitario: document.getElementById("ped-valor-unit").value,
        aro_medidas: document.getElementById("ped-aro").value,
        venda_avulsa: document.getElementById("ped-venda-avulsa")?.checked || false,
        incluir_caixinha_avulsa: document.getElementById("ped-incluir-caixinha")?.checked || false,
        data_pedido: document.getElementById("ped-data-pedido").value,
        prazo_entrega: document.getElementById("ped-prazo-entrega").value,
        observacoes: document.getElementById("ped-obs").value
    };

    try {
        const resp = await fetch(URL_API_PEDIDOS, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        const data = await resp.json();

        if (!resp.ok) {
            alert(data.erro || "Erro ao cadastrar pedido.");
            return;
        }

        this.reset();
        sincronizarOpcoesVendaAvulsa();
        const inputDataPedido = document.getElementById("ped-data-pedido");
        if (inputDataPedido) inputDataPedido.value = dataHojeLocalISO();
        const specsDiv = document.getElementById("ped-produto-specs");
        if (specsDiv) specsDiv.textContent = "";

        await carregarPedidosAdmin();

        if (confirm("Pedido cadastrado! Deseja abrir a Ordem de Produção no WhatsApp agora?")) {
            window.open(montarLinkWhatsAppPedido(data.pedido, "ORDEM"), "_blank");
        }
    } catch (err) {
        alert("Erro de comunicação com a API.");
    }
});

window.alterarStatusPedido = async function (id, novoStatus) {
    let motivo = "";
    if (novoStatus === "Cancelado") {
        motivo = prompt("Informe o motivo do cancelamento (obrigatório):");
        if (!motivo || !motivo.trim()) return;
    } else if (novoStatus === "Devolução") {
        motivo = prompt("Informe o motivo da devolução (opcional):") || "Não informado";
    } else if (!confirm(`Confirmar mudança para "${novoStatus}"?`)) {
        return;
    }

    try {
        const resp = await fetch(`${URL_API_PEDIDOS}/${id}/status`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: novoStatus, motivo })
        });
        const data = await resp.json();
        if (resp.ok) {
            carregarPedidosAdmin();
        } else {
            alert(data.erro || "Erro ao atualizar status.");
        }
    } catch (err) {
        alert("Erro ao comunicar com a API.");
    }
};

function inicializarDatasRelatorio() {
    const inicioEl = document.getElementById("rel-inicio");
    const fimEl = document.getElementById("rel-fim");
    if (!inicioEl || !fimEl || inicioEl.value) return;

    inicioEl.value = primeiroDiaMesLocalISO();
    fimEl.value = dataHojeLocalISO();
}

document.getElementById("btn-gerar-relatorio")?.addEventListener("click", async function () {
    const inicio = document.getElementById("rel-inicio").value;
    const fim = document.getElementById("rel-fim").value;
    const div = document.getElementById("resultado-relatorio-admin");
    if (!div) return;

    div.innerHTML = "<p>Gerando relatório...</p>";

    try {
        const resp = await fetch(`${URL_API_PEDIDOS}/relatorio?inicio=${encodeURIComponent(inicio)}&fim=${encodeURIComponent(fim)}`);
        const r = await resp.json();

        const rankingHtml = r.produtos_mais_vendidos.length
            ? r.produtos_mais_vendidos.map(([nome, qtd]) => `<li>${nome}: <strong>${qtd}</strong> un.</li>`).join("")
            : "<li>Nenhuma venda concluída no período.</li>";

        div.innerHTML = `
            <div class="relatorio-kpis-grid">
                <div class="kpi-card"><span>Faturamento Líquido</span><strong>${formatarMoeda(r.faturamento_liquido)}</strong></div>
                <div class="kpi-card"><span>Faturamento Bruto</span><strong>${formatarMoeda(r.faturamento_bruto)}</strong></div>
                <div class="kpi-card"><span>Devoluções (${r.qtd_devolucoes})</span><strong>${formatarMoeda(r.valor_devolucoes)}</strong></div>
                <div class="kpi-card"><span>Cancelado (${r.qtd_cancelados})</span><strong>${formatarMoeda(r.valor_cancelado)}</strong></div>
                <div class="kpi-card"><span>Clientes Únicos</span><strong>${r.clientes_unicos}</strong></div>
                <div class="kpi-card"><span>Ticket Médio</span><strong>${formatarMoeda(r.ticket_medio)}</strong></div>
                <div class="kpi-card"><span>Custo Produção</span><strong>${formatarMoeda(r.custo_producao)}</strong></div>
                <div class="kpi-card"><span>Perdas/Quebras (${r.qtd_perdas})</span><strong>${formatarMoeda(r.custo_perdas)}</strong></div>
                <div class="kpi-card"><span>Lucro Bruto Real</span><strong>${formatarMoeda(r.lucro_bruto_real)}</strong></div>
                <div class="kpi-card"><span>Margem Real</span><strong>${r.margem_real}%</strong></div>
            </div>
            <div class="relatorio-detalhes">
                <p><strong>Pedidos no período:</strong> ${r.total_pedidos} (${r.qtd_concluidos} concluídos • ${r.qtd_em_producao} em produção)</p>
                <p><strong>Pontualidade:</strong> ${r.entregas_no_prazo} no prazo • ${r.entregas_fora_prazo} fora do prazo</p>
                <p><strong>Taxas:</strong> Cancelamento ${r.taxa_cancelamento}% • Devolução ${r.taxa_devolucao}%</p>
                <p style="margin-top:10px;"><strong>Produtos mais vendidos:</strong></p>
                <ul style="padding-left:18px;">${rankingHtml}</ul>
            </div>
        `;
    } catch (err) {
        div.innerHTML = "<p style='color:red;'>Erro ao gerar relatório.</p>";
    }
});
// =====================================================
// INSUMOS, LOTES, FICHA DE CUSTO E PERDAS
// =====================================================
const URL_API_INSUMOS = `${URL_API_BASE}/insumos`;
const URL_API_LOTES = `${URL_API_BASE}/insumos/lotes`;
const URL_API_CUSTOS = `${URL_API_BASE}/custos-produtos`;
const URL_API_PERDAS = `${URL_API_BASE}/perdas`;

async function carregarModuloInsumos() {
    const loteData = document.getElementById("lote-data");
    const perdaData = document.getElementById("perda-data");
    if (loteData && !loteData.value) loteData.value = dataHojeLocalISO();
    if (perdaData && !perdaData.value) perdaData.value = dataHojeLocalISO();

    await Promise.all([
        carregarInsumosAdmin(),
        carregarLotesAdmin(),
        carregarCustosProdutosAdmin(),
        carregarPerdasAdmin()
    ]);
}

async function carregarInsumosAdmin() {
    const listaDiv = document.getElementById("lista-insumos-admin");
    if (!listaDiv) return;

    try {
        const resp = await fetch(URL_API_INSUMOS);
        const insumos = await resp.json();

        const opcoes = `<option value="">Selecione um insumo</option>` +
            insumos.map(i => `<option value="${i.id}">${i.nome} (${i.unidade})</option>`).join("");

        ["lote-insumo-id", "cp-insumo-id", "perda-insumo-id"].forEach(id => {
            const sel = document.getElementById(id);
            if (sel) sel.innerHTML = opcoes;
        });

        listaDiv.innerHTML = insumos.length
            ? insumos.map(i => `
                <div class="item-admin-linha">
                    <span><strong>${i.nome}</strong> (${i.unidade}) — Ref: ${formatarMoeda(i.custo_referencia)}</span>
                    <button type="button" class="btn-pedido-cancelar" onclick="excluirInsumo(${i.id})">Excluir</button>
                </div>
            `).join("")
            : "<p><small>Nenhum insumo cadastrado.</small></p>";
    } catch (e) {
        listaDiv.innerHTML = "<p style='color:red;'>Erro ao carregar insumos.</p>";
    }
}

document.getElementById("form-insumo")?.addEventListener("submit", async function (e) {
    e.preventDefault();
    const payload = {
        nome: document.getElementById("ins-nome").value,
        unidade: document.getElementById("ins-unidade").value,
        custo_referencia: document.getElementById("ins-custo-ref").value
    };
    const resp = await fetch(URL_API_INSUMOS, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });
    if (resp.ok) {
        this.reset();
        carregarModuloInsumos();
    } else {
        alert("Erro ao cadastrar insumo.");
    }
});

window.excluirInsumo = async function (id) {
    if (!confirm("Excluir este insumo e seus vínculos?")) return;
    await fetch(`${URL_API_INSUMOS}/${id}`, { method: "DELETE" });
    carregarModuloInsumos();
};

async function carregarLotesAdmin() {
    const listaDiv = document.getElementById("lista-lotes-admin");
    if (!listaDiv) return;
    try {
        const resp = await fetch(URL_API_LOTES);
        const lotes = await resp.json();
        listaDiv.innerHTML = lotes.length
            ? lotes.slice(0, 10).map(l => `
                <div class="item-admin-linha">
                    <span><strong>${formatarDataBR(l.data_compra)}</strong> — ${l.insumo_nome}: ${l.quantidade} ${l.insumo_unidade} × ${formatarMoeda(l.custo_unitario)}</span>
                    <button type="button" class="btn-pedido-cancelar" onclick="excluirLote(${l.id})">X</button>
                </div>
            `).join("")
            : "<p><small>Nenhum lote registrado.</small></p>";
    } catch (e) {
        listaDiv.innerHTML = "<p style='color:red;'>Erro ao carregar lotes.</p>";
    }
}

document.getElementById("form-lote-insumo")?.addEventListener("submit", async function (e) {
    e.preventDefault();
    const payload = {
        insumo_id: document.getElementById("lote-insumo-id").value,
        data_compra: document.getElementById("lote-data").value,
        quantidade: document.getElementById("lote-qtd").value,
        custo_unitario: document.getElementById("lote-custo-unit").value,
        observacao: document.getElementById("lote-obs").value
    };
    const resp = await fetch(URL_API_LOTES, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });
    if (resp.ok) {
        this.reset();
        document.getElementById("lote-data").value = dataHojeLocalISO();
        carregarModuloInsumos();
    } else {
        alert("Erro ao salvar lote.");
    }
});

window.excluirLote = async function (id) {
    if (!confirm("Excluir este lote?")) return;
    await fetch(`${URL_API_LOTES}/${id}`, { method: "DELETE" });
    carregarModuloInsumos();
};

async function carregarCustosProdutosAdmin() {
    const listaDiv = document.getElementById("lista-custos-produtos-admin");
    const selProd = document.getElementById("cp-produto-id");
    if (!listaDiv) return;

    try {
        const resp = await fetch(URL_API_CUSTOS);
        const fichas = await resp.json();

        if (selProd) {
            selProd.innerHTML = `<option value="">Selecione o produto</option>` +
                fichas.map(f => `<option value="${f.produto_id}">${f.produto_nome}</option>`).join("");
        }

        listaDiv.innerHTML = fichas.map(f => `
            <div class="pedido-card-admin">
                <div class="pedido-card-topo">
                    <strong>${f.produto_nome}</strong>
                    <small>Venda: ${formatarMoeda(f.preco_venda)} | Custo: ${formatarMoeda(f.custo_total)} | Lucro: ${formatarMoeda(f.lucro_unitario)} (${f.margem_percentual}%)</small>
                </div>
                <div style="margin-top:6px;">
                    ${f.itens.length
                        ? f.itens.map(it => `
                            <div class="item-admin-linha">
                                <small>${it.insumo_nome}: ${it.quantidade} ${it.insumo_unidade} × ${formatarMoeda(it.custo_unitario_vigente)} = ${formatarMoeda(it.subtotal)}</small>
                                <button type="button" class="btn-pedido-cancelar" onclick="removerItemCusto(${it.id})">X</button>
                            </div>
                        `).join("")
                        : "<small style='color:#777;'>Nenhum insumo vinculado ainda.</small>"
                    }
                </div>
            </div>
        `).join("");
    } catch (e) {
        listaDiv.innerHTML = "<p style='color:red;'>Erro ao carregar fichas de custo.</p>";
    }
}

document.getElementById("form-custo-produto")?.addEventListener("submit", async function (e) {
    e.preventDefault();
    const payload = {
        produto_id: document.getElementById("cp-produto-id").value,
        insumo_id: document.getElementById("cp-insumo-id").value,
        quantidade: document.getElementById("cp-qtd").value
    };
    const resp = await fetch(URL_API_CUSTOS, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });
    if (resp.ok) {
        this.reset();
        document.getElementById("cp-qtd").value = "1";
        carregarCustosProdutosAdmin();
    } else {
        alert("Erro ao vincular insumo.");
    }
});

window.removerItemCusto = async function (id) {
    await fetch(`${URL_API_CUSTOS}/${id}`, { method: "DELETE" });
    carregarCustosProdutosAdmin();
};

async function carregarPerdasAdmin() {
    const listaDiv = document.getElementById("lista-perdas-admin");
    if (!listaDiv) return;
    try {
        const resp = await fetch(URL_API_PERDAS);
        const perdas = await resp.json();
        listaDiv.innerHTML = perdas.length
            ? perdas.slice(0, 10).map(p => `
                <div class="item-admin-linha">
                    <span><strong>${formatarDataBR(p.data_perda)}</strong> — ${p.insumo_nome}: ${p.quantidade} ${p.insumo_unidade} (${formatarMoeda(p.valor_perda)}) ${p.motivo ? `• ${p.motivo}` : ""}</span>
                    <button type="button" class="btn-pedido-cancelar" onclick="excluirPerda(${p.id})">X</button>
                </div>
            `).join("")
            : "<p><small>Nenhuma perda registrada.</small></p>";
    } catch (e) {
        listaDiv.innerHTML = "<p style='color:red;'>Erro ao carregar perdas.</p>";
    }
}

document.getElementById("form-perda-insumo")?.addEventListener("submit", async function (e) {
    e.preventDefault();
    const payload = {
        insumo_id: document.getElementById("perda-insumo-id").value,
        data_perda: document.getElementById("perda-data").value,
        quantidade: document.getElementById("perda-qtd").value,
        motivo: document.getElementById("perda-motivo").value
    };
    const resp = await fetch(URL_API_PERDAS, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });
    if (resp.ok) {
        this.reset();
        document.getElementById("perda-data").value = dataHojeLocalISO();
        document.getElementById("perda-qtd").value = "1";
        carregarPerdasAdmin();
    } else {
        alert("Erro ao registrar perda.");
    }
});

window.excluirPerda = async function (id) {
    if (!confirm("Excluir este registro de perda?")) return;
    await fetch(`${URL_API_PERDAS}/${id}`, { method: "DELETE" });
    carregarPerdasAdmin();
};
