// Linhas de produtos do formulário de rupturas.
import { $ } from '../comum/utils.js';
import { ligarBusca } from '../comum/busca-produtos.js';

const campos = () => Array.from($('products').querySelectorAll('input'));
const desligarPorLinha = new WeakMap();

export const produtosPreenchidos = () => campos().map((campo) => ({
  nome: campo.value.trim(),
  fornecedor: campo.dataset.fornecedor || 'Não informado',
})).filter((produto) => produto.nome);

export const valoresComFornecedor = () => campos().map((campo) => ({
  nome: campo.value,
  fornecedor: campo.dataset.fornecedor || '',
}));

export const focarPrimeiroProduto = () => campos()[0]?.focus();

// Atualiza a numeração, os rótulos de acessibilidade e o total.
export function atualizarLista() {
  $('count').textContent = produtosPreenchidos().length;
  Array.from($('products').children).forEach((linha, i) => {
    linha.querySelector('.num').textContent = `${i + 1}.`;
    linha.querySelector('input').setAttribute('aria-label', `Nome completo do produto ${i + 1}`);
    linha.querySelector('.remove').setAttribute('aria-label', `Remover produto ${i + 1}`);
  });
}

// "aoMudar" é chamado quando um produto é escolhido ou removido.
export function adicionarProduto(aoMudar, valor = '') {
  const linha = $('modelo-produto').content.firstElementChild.cloneNode(true);
  const input = linha.querySelector('input');
  const fornecedor = linha.querySelector('.supplier');

  if (valor && typeof valor === 'object') {
    input.value = valor.nome || '';
    input.dataset.fornecedor = valor.fornecedor || '';
    fornecedor.textContent = valor.fornecedor ? `Fornecedor: ${valor.fornecedor}` : '';
  } else {
    input.value = typeof valor === 'string' ? valor : '';
  }

  linha.querySelector('.remove').addEventListener('click', () => {
    desligarPorLinha.get(linha)?.();
    desligarPorLinha.delete(linha);
    linha.remove();
    if (!campos().length) adicionarProduto(aoMudar);
    aoMudar();
  });

  const desligar = ligarBusca(
    input,
    linha.querySelector('.suggestions'),
    (produto) => {
      input.dataset.fornecedor = produto.fornecedor || 'Não informado';
      fornecedor.textContent = `Fornecedor: ${input.dataset.fornecedor}`;
      aoMudar();
    },
    {
      formatarOpcao: (produto) => `${produto.codigo} - ${produto.nome} · Fornecedor: ${produto.fornecedor || 'Não informado'}`,
      mensagemVazio: 'Produto não encontrado. O texto digitado vai para o relatório assim mesmo.',
      mensagemErro: 'Não foi possível buscar agora. O texto digitado vai para o relatório assim mesmo.',
      container: linha,
    },
  );
  desligarPorLinha.set(linha, desligar);

  input.addEventListener('input', () => {
    delete input.dataset.fornecedor;
    fornecedor.textContent = '';
  });

  $('products').append(linha);
  atualizarLista();
  return input;
}

export function preencherLista(aoMudar, valores) {
  Array.from($('products').children).forEach((linha) => {
    desligarPorLinha.get(linha)?.();
    desligarPorLinha.delete(linha);
  });
  $('products').replaceChildren();
  valores.forEach((valor) => adicionarProduto(aoMudar, valor));
}
