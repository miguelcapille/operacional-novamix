import { $, hojeISO } from '../comum/utils.js';
import { mostrarResultado, esconderResultado } from '../comum/resultado.js';
import { gerarPdfQualidade } from './pdf.js';
import { ligarCalendario, isoDaBR } from './calendario.js';

const CHAVE = 'qualidade.validades';
let registros = [];
let modoRemocao = false;
let idParaExcluir = null;
let filtroOrdem = '';

function diasParaISO(iso) {
  const [ano, mes, dia] = iso.split('-').map(Number);
  return Date.UTC(ano, mes - 1, dia) / 86400000;
}
function hojeDias() {
  const hoje = new Date();
  return Date.UTC(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()) / 86400000;
}
function diasParaValidade(validade) { return diasParaISO(validade) - hojeDias(); }
function classificacao(validade) {
  const dias = diasParaValidade(validade);
  if (dias <= 5) return 'red';
  if (dias <= 10) return 'yellow';
  return 'green';
}
function dataBR(iso) { return iso ? iso.split('-').reverse().join('/') : ''; }
function formatarDataBR(valor) {
  const digitos = valor.replace(/\D/g, '').slice(0, 8);
  if (digitos.length <= 2) return digitos;
  if (digitos.length <= 4) return `${digitos.slice(0, 2)}/${digitos.slice(2)}`;
  return `${digitos.slice(0, 2)}/${digitos.slice(2, 4)}/${digitos.slice(4)}`;
}
function carregar() {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE) ?? '[]');
    registros = Array.isArray(salvo) ? salvo : [];
  } catch (erro) {
    console.error('Não foi possível carregar os registros.', erro);
  }
}
function salvar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(registros)); }
  catch (erro) { console.error('Não foi possível salvar os registros.', erro); }
}
function filtrados() {
  const filtro = isoDaBR($('filtroData').value);
  const itens = registros.filter((r) => !filtro || r.validade === filtro);
  itens.sort((a, b) => {
    if (filtroOrdem === 'proximas') return a.validade.localeCompare(b.validade) || a.nome.localeCompare(b.nome);
    if (filtroOrdem === 'distantes') return b.validade.localeCompare(a.validade) || a.nome.localeCompare(b.nome);
    return a.validade.localeCompare(b.validade) || a.nome.localeCompare(b.nome);
  });
  return itens;
}
function renderizar() {
  const itens = filtrados();
  if (!itens.length) {
    $('lista').innerHTML = '<div class="vazio">Nenhum registro encontrado.</div>';
    return;
  }
  $('lista').replaceChildren(...itens.map((registro) => {
    const classe = classificacao(registro.validade);
    const dias = diasParaValidade(registro.validade);
    const prazo = dias < 0 ? `${Math.abs(dias)} dia(s) vencido(s)` : dias === 0 ? 'Vence hoje' : `Vence em ${dias} dia(s)`;
    const card = document.createElement('div');
    card.className = `registro ${classe}${modoRemocao ? ' modo-remocao' : ''}`;
    const imagem = registro.imagem
      ? `<button type="button" class="produto-imagem" data-imagem="${registro.imagem}" aria-label="Ampliar imagem"><img src="${registro.imagem}" alt="${registro.nome}"></button>`
      : '<div class="produto-imagem sem-imagem" aria-hidden="true"></div>';
    card.innerHTML = `<button type="button" class="excluir-item" data-excluir="${registro.id}" aria-label="Excluir item">×</button>
      <div><strong>${registro.nome}</strong><small>Código ${registro.codigo} · Quantidade ${registro.quantidade}</small><small>Validade: ${dataBR(registro.validade)} · ${prazo}</small></div>
      ${imagem}
      <label class="registro-selecao ${modoRemocao ? 'visivel' : ''}"><input type="checkbox" checked aria-label="Selecionar registro" data-selecionar="${registro.id}"></label>`;
    return card;
  }));
}

$('filtroData').addEventListener('input', (evento) => {
  evento.target.value = formatarDataBR(evento.target.value);
  renderizar();
});
ligarCalendario($('filtroData'), $('abrirCalendario'), $('calendarioFiltro'));
$('filtroOrdem').addEventListener('click', () => {
  const opcoes = $('filtroOpcoes');
  opcoes.hidden = !opcoes.hidden;
  $('filtroOrdem').setAttribute('aria-expanded', !opcoes.hidden);
});
$('filtroOpcoes').addEventListener('click', (evento) => {
  const opcao = evento.target.closest('[data-ordem]');
  if (!opcao) return;
  filtroOrdem = opcao.dataset.ordem;
  $('filtroTexto').textContent = opcao.textContent;
  $('filtroOpcoes').hidden = true;
  $('filtroOrdem').setAttribute('aria-expanded', 'false');
  renderizar();
});
$('lista').addEventListener('click', (evento) => {
  const imagem = evento.target.closest('[data-imagem]');
  if (imagem) {
    $('imagemAmpliada').src = imagem.dataset.imagem;
    $('imagemModal').hidden = false;
    return;
  }
  const idExcluir = evento.target.dataset.excluir;
  if (idExcluir) {
    idParaExcluir = idExcluir;
    $('confirmacao').hidden = false;
  }
});
$('fecharImagem').addEventListener('click', () => {
  $('imagemModal').hidden = true;
  $('imagemAmpliada').removeAttribute('src');
});
$('imagemModal').addEventListener('click', (evento) => {
  if (evento.target === $('imagemModal')) {
    $('imagemModal').hidden = true;
    $('imagemAmpliada').removeAttribute('src');
  }
});
$('cancelarExcluir').addEventListener('click', () => {
  idParaExcluir = null;
  $('confirmacao').hidden = true;
});
$('confirmarExcluir').addEventListener('click', () => {
  if (!idParaExcluir) return;
  registros = registros.filter((registro) => registro.id !== idParaExcluir);
  idParaExcluir = null;
  $('confirmacao').hidden = true;
  salvar();
  renderizar();
  esconderResultado();
});
$('limpar').addEventListener('click', () => {
  if (!modoRemocao) {
    modoRemocao = true;
    $('limpar').textContent = 'Excluir selecionados';
    renderizar();
    return;
  }
  const selecionados = Array.from($('lista').querySelectorAll('[data-selecionar]:checked')).map((caixa) => caixa.dataset.selecionar);
  registros = registros.filter((registro) => !selecionados.includes(registro.id));
  salvar();
  modoRemocao = false;
  $('limpar').textContent = 'Remover tudo';
  renderizar();
  esconderResultado();
  $('confirmacaoRemocao').hidden = false;
  setTimeout(() => {
    $('confirmacaoRemocao').hidden = true;
  }, 1800);
});
$('gerarPdf').addEventListener('click', () => {
  const itens = filtrados();
  if (!itens.length) { alert('Não há registros para gerar o PDF.'); return; }
  const filtro = isoDaBR($('filtroData').value);
  mostrarResultado(`Qualidade-Validades-${filtro || 'todos'}.pdf`, () => gerarPdfQualidade(itens));
});

carregar();
renderizar();
