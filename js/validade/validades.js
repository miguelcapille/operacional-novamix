import { $ } from '../comum/utils.js';
import { dataBR, mascaraDataBR, isoDaBR } from '../comum/datas.js';
import { iniciarResultado, mostrarResultado, esconderResultado } from '../comum/resultado.js';
import { gerarPdfValidades } from './pdf.js';
import { ligarCalendario } from './calendario.js';
import { carregarValidades, salvarValidades, classificarValidade, textoPrazo, urlImagemSegura } from './regras.js';

let registros = [];
let modoRemocao = false;
let idParaExcluir = null;
let filtroOrdem = '';
let timerRemocao;

function filtrados() {
  const filtro = isoDaBR($('filtroData').value);
  const itens = registros.filter((registro) => !filtro || registro.validade === filtro);
  itens.sort((a, b) => {
    const fator = filtroOrdem === 'distantes' ? -1 : 1;
    return fator * a.validade.localeCompare(b.validade) || a.nome.localeCompare(b.nome);
  });
  return itens;
}

function criarCardRegistro(registro) {
  const { dias, classe } = classificarValidade(registro.validade);
  const card = document.createElement('div');
  card.className = `registro ${classe}${modoRemocao ? ' modo-remocao' : ''}`;

  const botaoExcluir = document.createElement('button');
  botaoExcluir.type = 'button';
  botaoExcluir.className = 'excluir-item';
  botaoExcluir.dataset.excluir = registro.id;
  botaoExcluir.setAttribute('aria-label', `Excluir ${registro.nome}`);
  botaoExcluir.textContent = '×';

  const info = document.createElement('div');
  const titulo = document.createElement('strong');
  titulo.textContent = registro.nome;
  const linhaCodigo = document.createElement('small');
  linhaCodigo.textContent = `Código ${registro.codigo} · Quantidade ${registro.quantidade}`;
  const linhaValidade = document.createElement('small');
  linhaValidade.textContent = `Validade: ${dataBR(registro.validade)} · ${textoPrazo(dias)}`;
  info.append(titulo, linhaCodigo, linhaValidade);

  const srcImagem = urlImagemSegura(registro.imagem);
  let blocoImagem;
  if (srcImagem) {
    blocoImagem = document.createElement('button');
    blocoImagem.type = 'button';
    blocoImagem.className = 'produto-imagem';
    blocoImagem.dataset.imagem = srcImagem;
    blocoImagem.setAttribute('aria-label', `Ampliar imagem de ${registro.nome}`);
    const img = document.createElement('img');
    img.src = srcImagem;
    img.alt = registro.nome;
    img.loading = 'lazy';
    blocoImagem.append(img);
  } else {
    blocoImagem = document.createElement('div');
    blocoImagem.className = 'produto-imagem sem-imagem';
    blocoImagem.setAttribute('aria-hidden', 'true');
  }

  const labelSelecao = document.createElement('label');
  labelSelecao.className = `registro-selecao${modoRemocao ? ' visivel' : ''}`;
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.checked = true;
  checkbox.dataset.selecionar = registro.id;
  checkbox.setAttribute('aria-label', `Selecionar ${registro.nome}`);
  labelSelecao.append(checkbox);

  card.append(botaoExcluir, info, blocoImagem, labelSelecao);
  return card;
}

function renderizar() {
  const itens = filtrados();
  if (!itens.length) {
    const vazio = document.createElement('div');
    vazio.className = 'vazio';
    vazio.textContent = 'Nenhum registro encontrado.';
    $('lista').replaceChildren(vazio);
    return;
  }
  $('lista').replaceChildren(...itens.map(criarCardRegistro));
}

function atualizarBotoesRemocao() {
  $('limpar').textContent = modoRemocao ? 'Excluir selecionados' : 'Remover tudo';
  $('cancelarRemocao').hidden = !modoRemocao;
}

function fecharDropdown() {
  $('filtroOpcoes').hidden = true;
  $('filtroOrdem').setAttribute('aria-expanded', 'false');
}

function fecharImagem() {
  const modal = $('imagemModal');
  if (modal.open) modal.close();
  $('imagemAmpliada').removeAttribute('src');
}

function mostrarAvisoRemocao(texto) {
  clearTimeout(timerRemocao);
  $('confirmacaoRemocaoTitulo').textContent = texto;
  $('confirmacaoRemocao').hidden = false;
  timerRemocao = setTimeout(() => {
    $('confirmacaoRemocao').hidden = true;
  }, 1800);
}

iniciarResultado();

$('filtroData').addEventListener('input', (evento) => {
  evento.target.value = mascaraDataBR(evento.target.value);
  renderizar();
});
ligarCalendario($('filtroData'), $('abrirCalendario'), $('calendarioFiltro'));

$('filtroOrdem').addEventListener('click', () => {
  const abrir = $('filtroOpcoes').hidden;
  $('filtroOpcoes').hidden = !abrir;
  $('filtroOrdem').setAttribute('aria-expanded', String(abrir));
});
$('filtroOpcoes').addEventListener('click', (evento) => {
  const opcao = evento.target.closest('[data-ordem]');
  if (!opcao) return;
  filtroOrdem = opcao.dataset.ordem;
  $('filtroTexto').textContent = opcao.textContent;
  $('filtroOpcoes').querySelectorAll('[role="option"]').forEach((item) => {
    item.setAttribute('aria-selected', String(item === opcao));
  });
  fecharDropdown();
  renderizar();
});
document.addEventListener('click', (evento) => {
  if (!$('dropdownFiltro').contains(evento.target)) fecharDropdown();
});
document.addEventListener('keydown', (evento) => {
  if (evento.key === 'Escape' && !$('filtroOpcoes').hidden) fecharDropdown();
});

$('lista').addEventListener('click', (evento) => {
  const imagem = evento.target.closest('[data-imagem]');
  if (imagem) {
    $('imagemAmpliada').src = imagem.dataset.imagem;
    $('imagemModal').showModal();
    return;
  }
  const botaoExcluir = evento.target.closest('[data-excluir]');
  if (botaoExcluir) {
    idParaExcluir = botaoExcluir.dataset.excluir;
    $('confirmacao').showModal();
  }
});

$('fecharImagem').addEventListener('click', fecharImagem);
$('imagemModal').addEventListener('click', (evento) => {
  if (evento.target === $('imagemModal')) fecharImagem();
});
$('imagemModal').addEventListener('close', () => {
  $('imagemAmpliada').removeAttribute('src');
});

$('cancelarExcluir').addEventListener('click', () => {
  idParaExcluir = null;
  $('confirmacao').close();
});
$('confirmacao').addEventListener('click', (evento) => {
  if (evento.target === $('confirmacao')) {
    idParaExcluir = null;
    $('confirmacao').close();
  }
});
$('confirmarExcluir').addEventListener('click', () => {
  if (!idParaExcluir) return;
  registros = registros.filter((registro) => registro.id !== idParaExcluir);
  idParaExcluir = null;
  $('confirmacao').close();
  salvarValidades(registros);
  renderizar();
  esconderResultado();
});

$('cancelarRemocao').addEventListener('click', () => {
  modoRemocao = false;
  atualizarBotoesRemocao();
  renderizar();
});
$('limpar').addEventListener('click', () => {
  if (!modoRemocao) {
    if (!registros.length) return;
    modoRemocao = true;
    atualizarBotoesRemocao();
    renderizar();
    return;
  }
  const selecionados = Array.from($('lista').querySelectorAll('[data-selecionar]:checked'))
    .map((caixa) => caixa.dataset.selecionar);
  modoRemocao = false;
  atualizarBotoesRemocao();
  if (!selecionados.length) {
    renderizar();
    return;
  }
  const ids = new Set(selecionados);
  registros = registros.filter((registro) => !ids.has(registro.id));
  salvarValidades(registros);
  renderizar();
  esconderResultado();
  mostrarAvisoRemocao('Itens removidos com sucesso');
});

$('gerarPdf').addEventListener('click', () => {
  const itens = filtrados();
  if (!itens.length) {
    alert('Não há registros para gerar o PDF.');
    return;
  }
  const filtro = isoDaBR($('filtroData').value);
  mostrarResultado(`Validades-${filtro || 'todos'}.pdf`, () => gerarPdfValidades(itens));
});

registros = carregarValidades();
atualizarBotoesRemocao();
renderizar();
