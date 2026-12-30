import { $, paraNomeDeArquivo, textosPreenchidos, lerStorage, gravarStorage } from '../comum/utils.js';
import { hojeISO, dataBR } from '../comum/datas.js';
import { iniciarResultado, mostrarResultado, esconderResultado } from '../comum/resultado.js';
import { adicionarProduto, preencherLista, atualizarLista, valoresComFornecedor, produtosPreenchidos, focarPrimeiroProduto } from './lista.js';
import { gerarPdfRupturas } from './pdf.js';

const CHAVE_RASCUNHOS = 'rupturas.rascunhos';
const CATEGORIAS = ['Alimentos', 'Não alimentos'];
const rascunhos = new Map();
let categoria = null;

function rascunhoValido(rascunho) {
  return rascunho
    && typeof rascunho.loja === 'string'
    && typeof rascunho.responsavel === 'string'
    && typeof rascunho.data === 'string'
    && Array.isArray(rascunho.produtos)
    && rascunho.produtos.every((produto) => typeof produto === 'string'
      || (produto && typeof produto.nome === 'string' && typeof produto.fornecedor === 'string'));
}

function restaurarRascunhos() {
  const salvo = lerStorage(CHAVE_RASCUNHOS, {});
  if (!salvo || typeof salvo !== 'object' || Array.isArray(salvo)) return;
  CATEGORIAS.forEach((nome) => {
    if (rascunhoValido(salvo[nome])) rascunhos.set(nome, salvo[nome]);
  });
}

function capturarRascunho() {
  return {
    loja: $('loja').value,
    responsavel: $('responsavel').value,
    data: $('data').value,
    produtos: valoresComFornecedor(),
  };
}

function salvarRascunho() {
  if (!categoria) return;
  rascunhos.set(categoria, capturarRascunho());
  gravarStorage(CHAVE_RASCUNHOS, Object.fromEntries(rascunhos));
}

function aoMudar() {
  esconderResultado();
  $('error').hidden = true;
  atualizarLista();
  salvarRascunho();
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
  salvarRascunho();
  mostrarTela('menu');
}

function enviar(evento) {
  evento.preventDefault();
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

iniciarResultado();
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
window.addEventListener('pagehide', salvarRascunho);

restaurarRascunhos();
