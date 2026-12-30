import { dataBR, isoDaBR } from '../comum/datas.js';

const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

function criarBotao(texto, atributos = {}) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.textContent = texto;
  Object.entries(atributos).forEach(([chave, valor]) => botao.setAttribute(chave, valor));
  return botao;
}

export function ligarCalendario(campoTexto, botao, painel) {
  let exibido = new Date();
  const hoje = new Date();

  function renderizar() {
    const ano = exibido.getFullYear();
    const mes = exibido.getMonth();
    const primeiro = new Date(ano, mes, 1).getDay();
    const total = new Date(ano, mes + 1, 0).getDate();
    const atual = campoTexto.value ? isoDaBR(campoTexto.value) : '';

    const topo = document.createElement('div');
    topo.className = 'calendario-topo';
    const titulo = document.createElement('span');
    titulo.className = 'calendario-mes';
    titulo.textContent = `${MESES[mes]} ${ano}`;
    topo.append(
      criarBotao('‹', { 'data-mover': '-1', 'aria-label': 'Mês anterior' }),
      titulo,
      criarBotao('›', { 'data-mover': '1', 'aria-label': 'Próximo mês' }),
    );

    const grade = document.createElement('div');
    grade.className = 'calendario-dias';
    for (let i = 0; i < primeiro; i++) {
      grade.append(document.createElement('span'));
    }
    for (let dia = 1; dia <= total; dia++) {
      const iso = `${ano}-${String(mes + 1).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
      const celula = criarBotao(String(dia), { 'data-dia': iso });
      if (iso === atual) celula.className = 'selecionado';
      grade.append(celula);
    }

    painel.replaceChildren(topo, grade);
  }

  botao.addEventListener('click', () => {
    const iso = isoDaBR(campoTexto.value);
    if (iso) {
      const [ano, mes, dia] = iso.split('-').map(Number);
      exibido = new Date(ano, mes - 1, dia);
    } else {
      exibido = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
    }
    renderizar();
    painel.hidden = !painel.hidden;
  });

  painel.addEventListener('click', (evento) => {
    const alvo = evento.target.closest('button');
    if (!alvo) return;
    if (alvo.dataset.mover !== undefined) {
      exibido = new Date(exibido.getFullYear(), exibido.getMonth() + Number(alvo.dataset.mover), 1);
      renderizar();
      return;
    }
    if (alvo.dataset.dia) {
      campoTexto.value = dataBR(alvo.dataset.dia);
      painel.hidden = true;
      campoTexto.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });

  campoTexto.addEventListener('input', () => {
    if (!painel.hidden) renderizar();
  });

  document.addEventListener('click', (evento) => {
    if (painel.hidden) return;
    if (!painel.contains(evento.target) && !botao.contains(evento.target)) {
      painel.hidden = true;
    }
  });

  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape' && !painel.hidden) painel.hidden = true;
  });
}
