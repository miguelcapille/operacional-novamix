async function buscarProdutos(termo, signal) {
  const resposta = await fetch(`/api/buscar-produtos?q=${encodeURIComponent(termo)}`, { signal });
  if (!resposta.ok) throw new Error(`A busca respondeu ${resposta.status}`);
  return resposta.json();
}

export function ligarBusca(input, sugestoes, aoSelecionar) {
  let espera;
  let pedido;

  function limpar() {
    clearTimeout(espera);
    pedido?.abort();
  }

  input.addEventListener('input', () => {
    limpar();
    const termo = input.value.trim();
    if (termo.length < 2) {
      sugestoes.replaceChildren();
      return;
    }
    espera = setTimeout(async () => {
      pedido = new AbortController();
      try {
        const produtos = await buscarProdutos(termo, pedido.signal);
        sugestoes.replaceChildren(...produtos.map((produto) => {
          const botao = document.createElement('button');
          botao.type = 'button';
          botao.textContent = `${produto.codigo} - ${produto.nome}`;
          botao.addEventListener('click', () => {
            limpar();
            input.value = `${produto.codigo} - ${produto.nome}`;
            sugestoes.replaceChildren();
            aoSelecionar(produto);
          });
          return botao;
        }));
        if (!produtos.length) {
          const aviso = document.createElement('p');
          aviso.textContent = 'Produto não encontrado.';
          sugestoes.append(aviso);
        }
      } catch (erro) {
        if (erro.name !== 'AbortError') {
          const aviso = document.createElement('p');
          aviso.textContent = 'Não foi possível buscar agora.';
          sugestoes.replaceChildren(aviso);
        }
      }
    }, 300);
  });

  document.addEventListener('click', (evento) => {
    if (!evento.target.closest('.product-field')) sugestoes.replaceChildren();
  });
}
