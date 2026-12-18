import { $, hojeISO, dataBR, paraNomeDeArquivo, textosPreenchidos } from '../comum/utils.js';
import { mostrarResultado, esconderResultado } from '../comum/resultado.js';
import { SECOES } from './perguntas.js';
import { gerarPdfChecklist } from './pdf.js';

const CHAVE_RASCUNHO = 'checklist.rascunho';
const totalDePerguntas = SECOES.reduce((n, s) => n + s.perguntas.length, 0);
const copiar = (idDoModelo) => $(idDoModelo).content.firstElementChild.cloneNode(true);

function montarPergunta(pergunta, nome) {
  const bloco = copiar('modelo-pergunta');
  bloco.querySelector('legend').textContent = pergunta;
  bloco.querySelectorAll('input').forEach((opcao) => (opcao.name = nome));
  return bloco;
}

function montarSecao({ titulo, perguntas }, i) {
  const secao = copiar('modelo-secao');
  secao.querySelector('h2').textContent = `${i + 1}. ${titulo}`;
  const campoObservacoes = secao.querySelector('.field');
  campoObservacoes.querySelector('label').htmlFor = `obs${i}`;
  campoObservacoes.querySelector('textarea').id = `obs${i}`;
  perguntas.forEach((p, j) => campoObservacoes.before(montarPergunta(p, `q${i}_${j}`)));
  return secao;
}

function atualizarProgresso() {
  const respondidas = $('form').querySelectorAll('input[type=radio]:checked').length;
  $('progress').textContent = `${respondidas} de ${totalDePerguntas} itens respondidos`;
  $('bar').style.width = `${(100 * respondidas) / totalDePerguntas}%`;
}

function capturarRascunho() {
  const respostas = {};
  $('form').querySelectorAll('input[type=radio]:checked').forEach((opcao) => {
    respostas[opcao.name] = opcao.value;
  });
  return {
    loja: $('loja').value,
    responsavel: $('responsavel').value,
    data: $('data').value,
    nivel: $('nivel').value,
    pendencias: $('pendencias').value,
    assinatura: $('assinatura').value,
    respostas,
    observacoes: SECOES.map((_, i) => $(`obs${i}`).value),
  };
}

function salvarRascunho() {
  try {
    localStorage.setItem(CHAVE_RASCUNHO, JSON.stringify(capturarRascunho()));
  } catch (erro) {
    console.error('Não foi possível salvar o rascunho do checklist.', erro);
  }
}

function restaurarRascunho() {
  try {
    const rascunho = JSON.parse(localStorage.getItem(CHAVE_RASCUNHO) ?? 'null');
    if (!rascunho || typeof rascunho !== 'object') return;
    $('loja').value = typeof rascunho.loja === 'string' ? rascunho.loja : '';
    $('responsavel').value = typeof rascunho.responsavel === 'string' ? rascunho.responsavel : '';
    $('data').value = typeof rascunho.data === 'string' && rascunho.data ? rascunho.data : hojeISO();
    $('nivel').value = typeof rascunho.nivel === 'string' ? rascunho.nivel : '';
    $('pendencias').value = typeof rascunho.pendencias === 'string' ? rascunho.pendencias : '';
    $('assinatura').value = typeof rascunho.assinatura === 'string' ? rascunho.assinatura : '';

    if (rascunho.respostas && typeof rascunho.respostas === 'object') {
      Object.entries(rascunho.respostas).forEach(([nome, valor]) => {
        const opcao = $('form').querySelector(`input[name="${nome}"][value="${valor}"]`);
        if (opcao) opcao.checked = true;
      });
    }
    if (Array.isArray(rascunho.observacoes)) {
      rascunho.observacoes.forEach((texto, i) => {
        if (typeof texto === 'string' && $(`obs${i}`)) $(`obs${i}`).value = texto;
      });
    }
  } catch (erro) {
    console.error('Não foi possível restaurar o rascunho do checklist.', erro);
  }
}

function lerFormulario() {
  const respostas = new FormData($('form'));
  const valor = (id) => $(id).value.trim();
  return {
    loja: valor('loja'),
    responsavel: valor('responsavel'),
    data: dataBR($('data').value),
    nivel: $('nivel').value,
    pendencias: valor('pendencias'),
    assinatura: valor('assinatura'),
    secoes: SECOES.map(({ titulo, perguntas }, i) => ({
      titulo,
      itens: perguntas.map((pergunta, j) => ({ pergunta, resposta: respostas.get(`q${i}_${j}`) })),
      observacoes: valor(`obs${i}`),
    })),
  };
}

$('sections').append(...SECOES.map(montarSecao));
$('data').value = hojeISO();
restaurarRascunho();
atualizarProgresso();

$('form').addEventListener('input', () => {
  atualizarProgresso();
  esconderResultado();
  salvarRascunho();
});
$('form').addEventListener('change', salvarRascunho);
window.addEventListener('pagehide', salvarRascunho);

$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!textosPreenchidos('loja', 'responsavel', 'assinatura')) return;
  salvarRascunho();
  const dados = lerFormulario();
  const nome = `Checklist-${paraNomeDeArquivo(dados.loja)}-${$('data').value}.pdf`;
  mostrarResultado(nome, () => gerarPdfChecklist(dados));
});
