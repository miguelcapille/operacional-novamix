// Linhas de produtos do formulário de rupturas.
import { $ } from '../comum/utils.js';
import { ligarBusca } from './busca.js';

const campos = () => Array.from($('products').querySelectorAll('input'));

export const valoresDigitados = () => campos().map((campo) => campo.value);

export const produtosPreenchidos = () => valoresDigitados().map((v) => v.trim()).filter(Boolean);

export const focarPrimeiroProduto = () => campos()[0].focus();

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
  input.value = valor;
  linha.querySelector('.remove').addEventListener('click', () => {
    linha.remove();
    if (!campos().length) adicionarProduto(aoMudar);
    aoMudar();
  });
  ligarBusca(input, linha.querySelector('.suggestions'), aoMudar);
  $('products').append(linha);
  atualizarLista();
  return input;
}

export function preencherLista(aoMudar, valores) {
  $('products').replaceChildren();
  valores.forEach((valor) => adicionarProduto(aoMudar, valor));
}
