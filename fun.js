// Seu código formatado conforme pedido (somente identação/organização, sem alterações lógicas)
// ================================================================

// ====== VARIÁVEIS E ELEMENTOS ======
let carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
const contadorCarrinho = document.getElementById('contador-carrinho');
const listaCarrinho = document.getElementById('lista-carrinho');
const totalCarrinho = document.getElementById('total-carrinho');
const produtosContainer = document.getElementById('produtos');
const filtrosContainerId = 'filtros-container';
const audio = new Audio('assets/sounds/ding.mp3');

// ====== AJUDANTES ======
function formatarPreco(num) {
    return num.toFixed(2).replace('.', ',');
}

function calcularMedia(avaliacoesArr) {
    if (!avaliacoesArr || avaliacoesArr.length === 0) return 0;
    const soma = avaliacoesArr.reduce((a, b) => a + b, 0);
    return Math.round((soma / avaliacoesArr.length) * 10) / 10;
}

function pegarAvaliacoesGlobais() {
    return JSON.parse(localStorage.getItem('avaliacoes')) || {};
}

function salvarAvaliacoesGlobais(obj) {
    localStorage.setItem('avaliacoes', JSON.stringify(obj));
}

function animarAdicionarAoCarrinho(targetEl) {
    audio.pause();
    audio.currentTime = 0;
    audio.play?.();

    const burst = document.createElement('div');
    burst.className = 'burst-stars';
    burst.innerHTML = '⭐';
    document.body.appendChild(burst);

    const rect = targetEl.getBoundingClientRect();
    burst.style.left = (rect.left + rect.width / 2) + 'px';
    burst.style.top = (rect.top + rect.height / 2) + 'px';

    setTimeout(() => burst.classList.add('burst-animate'), 10);
    setTimeout(() => burst.remove(), 1200);
}

// ====== CARREGAR PRODUTOS ======
let allProducts = [];

async function carregarProdutos() {
    try {
        const resposta = await fetch('http://localhost/estilo_master_api/produto.php');
        const produtos = await resposta.json();

        allProducts = produtos;
        renderizarFiltros();
        renderizarProdutos(produtos);
    } catch (erro) {
        console.error("Erro ao conectar à API:", erro);
        mostrarAlerta("Erro ao carregar produtos da API!", "erro");
    }
}

function renderizarProdutos(produtos) {
    produtosContainer.innerHTML = '';

    if (!document.getElementById(filtrosContainerId)) renderizarFiltros();

    produtos.forEach(produto => {
        const avaliacoesGlobais = pegarAvaliacoesGlobais();
        const avalsDoProduto = avaliacoesGlobais[produto.id] || [];

        const media = calcularMedia(
            avalsDoProduto.length ? avalsDoProduto : (produto.avaliacoes || [])
        );

        const reviewsCount = (produto.reviews || 0) + (avalsDoProduto.length ? avalsDoProduto.length : 0);

        const div = document.createElement('div');
        div.classList.add('produto');
        if (produto.novo) div.classList.add('badge-novo-parent');

        div.dataset.id = produto.id;
        div.dataset.nome = produto.nome;
        div.dataset.preco = produto.preco;
        div.dataset.promocao = produto.promocao || 0;

        const badgesHtml = [];
        if (produto.promocao && produto.promocao > 0)
            badgesHtml.push(`<span class="badge promocao">-${produto.promocao}%</span>`);
        if (produto.vendidos && produto.vendidos >= 100)
            badgesHtml.push(`<span class="badge mais-vendido">🔥 Mais vendido</span>`);
        if (produto.novo)
            badgesHtml.push(`<span class="badge novo">🆕 Novo</span>`);
        if (produto.estoque !== undefined && produto.estoque <= 0)
            badgesHtml.push(`<span class="badge esgotado">🚫 Esgotado</span>`);

        const precoHtml = produto.promocao
            ? `<p class="preco">
                    <span class="preco-antigo">R$ ${formatarPreco(produto.preco)}</span>
                    R$ ${formatarPreco(produto.preco * (1 - produto.promocao / 100))}
               </p>`
            : `<p class="preco">R$ ${formatarPreco(produto.preco)}</p>`;

        div.innerHTML = `
            <div class="produto-img-wrap">
                <img src="${produto.img}" alt="${produto.nome}" class="produto-img">
                <div class="badges">${badgesHtml.join('')}</div>
            </div>
            <h3 class="produto-nome">${produto.nome}</h3>
            <div class="avaliacao">
                <div class="estrelas-visual" data-id="${produto.id}" title="Clique para avaliar"></div>
                <span class="nota">${media.toFixed(1)}</span>
                <span class="reviews">(${reviewsCount})</span>
            </div>
            ${precoHtml}
            <div class="acoes">
                <button class="btn-add" data-id="${produto.id}" ${(produto.estoque !== undefined && produto.estoque <= 0) ? 'disabled' : ''}>Adicionar ao carrinho</button>
            </div>
        `;

        produtosContainer.appendChild(div);

        montarEstrelasVisual(produto.id, media);
    });

    document.querySelectorAll('.btn-add').forEach(btn => {
        btn.addEventListener('click', event => {
            const produtoEl = event.target.closest('.produto');
            const precoOriginal = parseFloat(produtoEl.dataset.preco);
const promocao = produtoEl.dataset.promocao ? parseFloat(produtoEl.dataset.promocao) : 0;
const precoFinal = promocao > 0 ? precoOriginal * (1 - promocao / 100) : precoOriginal;

const produto = {
    id: produtoEl.dataset.id,
    nome: produtoEl.dataset.nome,
    preco: precoFinal
};
            adicionarAoCarrinho(produto);
            animarAdicionarAoCarrinho(event.currentTarget);
        });
    });

    document.querySelectorAll('.estrelas-visual').forEach(container => {
        const id = container.dataset.id;
        container.addEventListener('click', e => {
            const rect = container.getBoundingClientRect();
            const relativeX = e.clientX - rect.left;
            const starWidth = rect.width / 5;
            let chosen = Math.ceil(relativeX / starWidth);

            chosen = Math.min(Math.max(chosen, 1), 5);

            registrarAvaliacao(id, chosen);
            renderizarProdutos(aplicarFiltroAtual(allProducts));
        });
    });

    atualizarCarrinho();
}

function montarEstrelasVisual(id, media) {
    const el = document.querySelector(`.estrelas-visual[data-id="${id}"]`);
    if (!el) return;

    el.innerHTML = '';

    const filled = Math.round(media);

    for (let i = 1; i <= 5; i++) {
        const span = document.createElement('span');
        span.className = i <= filled ? 'star filled' : 'star';
        span.textContent = '★';
        el.appendChild(span);
    }
}

function registrarAvaliacao(produtoId, nota) {
    const avaliacoes = pegarAvaliacoesGlobais();
    avaliacoes[produtoId] = avaliacoes[produtoId] || [];
    avaliacoes[produtoId].push(nota);
    salvarAvaliacoesGlobais(avaliacoes);
    mostrarAlerta(`Obrigado pela avaliação (${nota}★)!`, 'sucesso');
}

// ====== FILTROS ======
let filtroAtual = null;

function renderizarFiltros() {
    if (document.getElementById(filtrosContainerId)) return;

    const container = document.createElement('div');
    container.id = filtrosContainerId;
    container.className = 'filtros-container';

    container.innerHTML = `
        <div class="filtro-group">
            <label>Filtrar por:</label>
            <select id="select-filtro">
                <option value="">— Nenhum —</option>
                <option value="maior-avaliacao">⭐ Maior avaliação</option>
                <option value="menor-preco">💵 Menor preço</option>
                <option value="mais-vendidos">🔥 Mais vendidos</option>
                <option value="novidades">🆕 Novidades</option>
            </select>
            <button id="btn-limpar-filtro" class="btn-pequeno">Limpar</button>
        </div>
    `;

    produtosContainer.parentNode.insertBefore(container, produtosContainer);

    document.getElementById('select-filtro').addEventListener('change', e => {
        filtroAtual = e.target.value || null;
        renderizarProdutos(aplicarFiltroAtual(allProducts));
    });

    document.getElementById('btn-limpar-filtro').addEventListener('click', () => {
        filtroAtual = null;
        document.getElementById('select-filtro').value = '';
        renderizarProdutos(allProducts);
    });
}

function aplicarFiltroAtual(lista) {
    if (!filtroAtual) return lista.slice();

    const avaliacoesGlobais = pegarAvaliacoesGlobais();
    const listaCopia = lista.slice();

    switch (filtroAtual) {
        case 'maior-avaliacao':
            return listaCopia.sort((a, b) => {
                const ma = calcularMedia(avaliacoesGlobais[a.id] || a.avaliacoes || []);
                const mb = calcularMedia(avaliacoesGlobais[b.id] || b.avaliacoes || []);
                return mb - ma;
            });

        case 'menor-preco':
            return listaCopia.sort((a, b) => (a.preco * (1 - (a.promocao || 0) / 100)) - (b.preco * (1 - (b.promocao || 0) / 100)));

        case 'mais-vendidos':
            return listaCopia.sort((a, b) => (b.vendidos || 0) - (a.vendidos || 0));

        case 'novidades':
            return listaCopia.filter(p => p.novo);

        default:
            return lista.slice();
    }
}

// ====== CARRINHO ======
function salvarCarrinho() {
    localStorage.setItem('carrinho', JSON.stringify(carrinho));
}

function adicionarAoCarrinho(produto) {
    const item = carrinho.find(p => p.id === produto.id);

    if (item) item.quantidade++;
    else carrinho.push({ ...produto, quantidade: 1 });

    salvarCarrinho();
    atualizarCarrinho();
    mostrarAlerta(`${produto.nome} adicionado ao carrinho!`, 'sucesso');
}

function atualizarCarrinho() {
    listaCarrinho.innerHTML = '';

    let total = 0;
    let totalItens = 0;

    if (carrinho.length === 0) {
        listaCarrinho.innerHTML = '<li style="text-align:center; opacity:0.6;">Carrinho vazio</li>';
    } else {
        carrinho.forEach(item => {
            const li = document.createElement('li');
            const subtotal = item.preco * item.quantidade;

            li.innerHTML = `
                <span>${item.nome} (${item.quantidade}x)</span>
                <div>
                    <button class="menos" data-id="${item.id}">−</button>
                    <button class="mais" data-id="${item.id}">+</button>
                    <button class="remover" data-id="${item.id}">🗑</button>
                </div>
            `;

            listaCarrinho.appendChild(li);
            total += subtotal;
            totalItens += item.quantidade;
        });
    }

    totalCarrinho.textContent = total.toFixed(2);
    contadorCarrinho.textContent = totalItens;

    document.querySelectorAll('.menos').forEach(btn =>
        btn.addEventListener('click', e => diminuirQuantidade(e.target.dataset.id))
    );
    document.querySelectorAll('.mais').forEach(btn =>
        btn.addEventListener('click', e => aumentarQuantidade(e.target.dataset.id))
    );
    document.querySelectorAll('.remover').forEach(btn =>
        btn.addEventListener('click', e => removerDoCarrinho(e.target.dataset.id))
    );
}

function diminuirQuantidade(id) {
    const item = carrinho.find(p => p.id === id);
    if (item) {
        item.quantidade--;
        if (item.quantidade <= 0) removerDoCarrinho(id);
    }
    salvarCarrinho();
    atualizarCarrinho();
}

function aumentarQuantidade(id) {
    const item = carrinho.find(p => p.id === id);
    if (item) item.quantidade++;
    salvarCarrinho();
    atualizarCarrinho();
}

function removerDoCarrinho(id) {
    carrinho = carrinho.filter(item => item.id !== id);
    salvarCarrinho();
    atualizarCarrinho();
}

// ====== ALERTAS ======
function mostrarAlerta(msg, tipo = 'info') {
    const alerta = document.getElementById('alerta');
    alerta.textContent = msg;
    alerta.className = 'alerta mostrar';

    if (tipo === 'erro') alerta.style.background = '#dc3545';
    if (tipo === 'sucesso') alerta.style.background = '#28a745';

    setTimeout(() => alerta.classList.remove('mostrar'), 2500);
}

window.alert = (msg, tipo) => mostrarAlerta(msg, tipo);

// ====== MODO ESCURO ======
const btnTema = document.getElementById('btn-toggle-tema');
btnTema && btnTema.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    btnTema.textContent = document.body.classList.contains('dark')
        ? "☀️ Claro"
        : "🌙 Escuro";
});
// ====== ABRIR E FECHAR CARRINHO ======
const btnAbrirCarrinho = document.getElementById("abrir-carrinho");
const modalCarrinho = document.getElementById("modal-carrinho");
const btnFecharCarrinho = document.getElementById("fechar-carrinho");

btnAbrirCarrinho.addEventListener("click", () => {
    modalCarrinho.style.display = "flex";
});

btnFecharCarrinho.addEventListener("click", () => {
    modalCarrinho.style.display = "none";
});

window.addEventListener("click", (e) => {
    if (e.target === modalCarrinho) {
        modalCarrinho.style.display = "none";
    }
});


// ====== ABRIR CHECKOUT ======
const btnFinalizar = document.getElementById("btn-finalizar");
const modalCheckout = document.getElementById("modal-checkout");
const fecharCheckout = document.getElementById("fechar-checkout");
const resumoPedido = document.getElementById("resumo-pedido");

btnFinalizar.addEventListener("click", () => {

    // Montar resumo da compra
    let html = "<h3>Resumo do Pedido:</h3>";
    let total = 0;

    carrinho.forEach(item => {
        total += item.preco * item.quantidade;
        html += `
            <p>${item.quantidade}x ${item.nome} — R$ ${item.preco.toFixed(2)}</p>
        `;
    });

    html += `<h3>Total: R$ ${total.toFixed(2)}</h3>`;
    resumoPedido.innerHTML = html;

    modalCheckout.style.display = "flex";
    modalCarrinho.style.display = "none";
});

fecharCheckout.addEventListener("click", () => {
    modalCheckout.style.display = "none";
});


// ====== FECHAR MODAL DE SUCESSO ======
const modalSucesso = document.getElementById("modal-sucesso");
const fecharSucesso = document.getElementById("fechar-sucesso");
const voltarLoja = document.getElementById("btn-voltar-loja");

fecharSucesso.addEventListener("click", () => {
    modalSucesso.style.display = "none";
});

voltarLoja.addEventListener("click", () => {
    modalSucesso.style.display = "none";
});

// ====== INICIALIZAÇÃO ======
carregarProdutos();
atualizarCarrinho();
