import { $, hojeISO, dataBR, paraNomeDeArquivo, textosPreenchidos } from '../comum/utils.js';
import { mostrarResultado, esconderResultado } from '../comum/resultado.js';
import { SECOES } from './perguntas.js';
import { gerarPdfChecklist } from './pdf.js';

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

$('form').addEventListener('input', () => {
  atualizarProgresso();
  esconderResultado();
});

$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!textosPreenchidos('loja', 'responsavel', 'assinatura')) return;
  const dados = lerFormulario();
  const nome = `Checklist-${paraNomeDeArquivo(dados.loja)}-${$('data').value}.pdf`;
  mostrarResultado(nome, () => gerarPdfChecklist(dados));
});
