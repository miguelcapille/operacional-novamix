import { $, hojeISO, dataBR, paraNomeDeArquivo, textosPreenchidos } from '../comum/utils.js';
import { mostrarResultado, esconderResultado } from '../comum/resultado.js';
import { adicionarProduto, preencherLista, atualizarLista, valoresDigitados, produtosPreenchidos, focarPrimeiroProduto } from './lista.js';
import { gerarPdfRupturas } from './pdf.js';

// O que foi digitado em cada categoria fica guardado enquanto a página estiver aberta.
const rascunhos = new Map();
let categoria = null;

function aoMudar() {
  esconderResultado();
  $('error').hidden = true;
  atualizarLista();
}

function mostrarTela(idDaTela) {
  $('menu').hidden = idDaTela !== 'menu';
  $('workspace').hidden = idDaTela !== 'workspace';
  window.scrollTo(0, 0);
}

function abrirLista(nova) {
  categoria = nova;
  const rascunho = rascunhos.get(nova) ?? { loja: '', responsavel: '', data: hojeISO(), produtos: [''] };
  $('category').textContent = nova;
  $('loja').value = rascunho.loja;
  $('responsavel').value = rascunho.responsavel;
  $('data').value = rascunho.data;
  preencherLista(aoMudar, rascunho.produtos);
  aoMudar();
  mostrarTela('workspace');
}

function voltarAoMenu() {
  rascunhos.set(categoria, {
    loja: $('loja').value,
    responsavel: $('responsavel').value,
    data: $('data').value,
    produtos: valoresDigitados(),
  });
  mostrarTela('menu');
}

function enviar(e) {
  e.preventDefault();
  if (!textosPreenchidos('responsavel')) return;
  const produtos = produtosPreenchidos();
  if (!produtos.length) {
    $('error').hidden = false;
    focarPrimeiroProduto();
    return;
  }
  const dados = {
    categoria,
    loja: $('loja').value,
    responsavel: $('responsavel').value.trim(),
    data: dataBR($('data').value),
    produtos,
  };
  const nome = `Rupturas-${paraNomeDeArquivo(categoria)}-${paraNomeDeArquivo(dados.loja)}-${$('data').value}.pdf`;
  mostrarResultado(nome, () => gerarPdfRupturas(dados));
}

document.querySelectorAll('[data-category]').forEach((botao) => {
  botao.addEventListener('click', () => abrirLista(botao.dataset.category));
});
$('back').addEventListener('click', voltarAoMenu);
$('add').addEventListener('click', () => {
  const input = adicionarProduto(aoMudar);
  aoMudar();
  input.focus();
});
$('form').addEventListener('input', aoMudar);
$('form').addEventListener('change', aoMudar);
$('form').addEventListener('submit', enviar);
