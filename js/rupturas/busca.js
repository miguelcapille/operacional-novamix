// Busca de produtos por nome ou código. Quem consulta o CISS é a função em api/buscar-produtos.js.

async function buscarProdutos(termo, signal) {
  const resposta = await fetch(`/api/buscar-produtos?q=${encodeURIComponent(termo)}`, { signal });
  if (!resposta.ok) throw new Error(`A busca respondeu ${resposta.status}`);
  const produtos = await resposta.json();
  return produtos;
}

// Mostra sugestões em "lista" enquanto a pessoa digita em "input".
export function ligarBusca(input, lista, aoEscolher) {
  let espera;
  let pedido;

  function cancelarBusca() {
    clearTimeout(espera);
    pedido?.abort();
  }

  function opcao(produto) {
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.textContent = `${produto.codigo} - ${produto.nome} · Fornecedor: ${produto.fornecedor || 'Não informado'}`;
    botao.addEventListener('click', () => {
      cancelarBusca();
      input.value = `${produto.codigo} - ${produto.nome}`;
      input.dataset.fornecedor = produto.fornecedor || 'Não informado';
      lista.replaceChildren();
      aoEscolher(produto);
    });
    return botao;
  }

  function aviso(motivo) {
    const paragrafo = document.createElement('p');
    paragrafo.textContent = `${motivo} O texto digitado vai para o relatório assim mesmo.`;
    return paragrafo;
  }

  async function mostrarSugestoes(termo) {
    pedido = new AbortController();
    try {
      const achados = await buscarProdutos(termo, pedido.signal);
      lista.replaceChildren(...(achados.length ? achados.map(opcao) : [aviso('Produto não encontrado.')]));
    } catch (erro) {
      if (erro.name !== 'AbortError') lista.replaceChildren(aviso('Não foi possível buscar agora.'));
    }
  }

  input.addEventListener('input', () => {
    cancelarBusca();
    delete input.dataset.fornecedor;
    const termo = input.value.trim();
    if (termo.length < 2) return lista.replaceChildren();
    // Espera a pessoa parar de digitar, para não fazer um pedido a cada letra.
    espera = setTimeout(() => mostrarSugestoes(termo), 300);
  });

  // "Enter" no teclado do celular só fecha o teclado, sem gerar o PDF no meio da busca.
  input.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    input.blur();
  });
}

// Tocar fora da linha do produto fecha as sugestões.
document.addEventListener('click', (e) => {
  document.querySelectorAll('.suggestions').forEach((lista) => {
    if (!lista.parentElement.contains(e.target)) lista.replaceChildren();
  });
});
