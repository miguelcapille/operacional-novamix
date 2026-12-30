// Busca compartilhada de produtos por nome ou código (/api/buscar-produtos).
const DEBOUNCE_MS = 300;
const registros = new Set();
let ouvinteGlobalLigado = false;

function garantirOuvinteGlobal() {
  if (ouvinteGlobalLigado) return;
  ouvinteGlobalLigado = true;
  document.addEventListener('click', (evento) => {
    for (const registro of registros) {
      if (!registro.container.isConnected) {
        registros.delete(registro);
        continue;
      }
      if (!registro.container.contains(evento.target)) registro.fechar();
    }
  });
}

async function consultarApi(termo, signal) {
  const resposta = await fetch(`/api/buscar-produtos?q=${encodeURIComponent(termo)}`, { signal });
  if (!resposta.ok) throw new Error(`A busca respondeu ${resposta.status}`);
  const dados = await resposta.json();
  return Array.isArray(dados) ? dados : [];
}

function criarAviso(texto) {
  const paragrafo = document.createElement('p');
  paragrafo.textContent = texto;
  return paragrafo;
}

/**
 * Liga sugestões em "lista" enquanto a pessoa digita em "input".
 */
export function ligarBusca(input, lista, aoSelecionar, opcoes = {}) {
  const {
    formatarOpcao = (produto) => `${produto.codigo} - ${produto.nome}`,
    mensagemVazio = 'Produto não encontrado.',
    mensagemErro = 'Não foi possível buscar agora.',
    container = lista.parentElement,
  } = opcoes;

  let espera;
  let pedido;

  const cancelar = () => {
    clearTimeout(espera);
    pedido?.abort();
  };

  const fechar = () => {
    cancelar();
    lista.replaceChildren();
  };

  const registro = { container, fechar };
  registros.add(registro);
  garantirOuvinteGlobal();

  function criarOpcao(produto) {
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.textContent = formatarOpcao(produto);
    botao.addEventListener('click', () => {
      fechar();
      input.value = `${produto.codigo} - ${produto.nome}`;
      aoSelecionar(produto);
    });
    return botao;
  }

  async function mostrarSugestoes(termo) {
    pedido = new AbortController();
    lista.replaceChildren(criarAviso('Buscando...'));
    try {
      const achados = await consultarApi(termo, pedido.signal);
      if (!achados.length) {
        lista.replaceChildren(criarAviso(mensagemVazio));
        return;
      }
      lista.replaceChildren(...achados.map(criarOpcao));
    } catch (erro) {
      if (erro.name !== 'AbortError') {
        lista.replaceChildren(criarAviso(mensagemErro));
      }
    }
  }

  input.addEventListener('input', () => {
    cancelar();
    const termo = input.value.trim();
    if (termo.length < 2) {
      lista.replaceChildren();
      return;
    }
    // Espera a pessoa parar de digitar para não disparar uma requisição por letra.
    espera = setTimeout(() => mostrarSugestoes(termo), DEBOUNCE_MS);
  });

  input.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') {
      fechar();
      return;
    }
    // "Enter" no teclado do celular só fecha o teclado, sem submeter o formulário no meio da busca.
    if (evento.key === 'Enter') {
      evento.preventDefault();
      input.blur();
    }
  });

  return () => {
    fechar();
    registros.delete(registro);
  };
}
