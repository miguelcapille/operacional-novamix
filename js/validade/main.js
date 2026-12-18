import { $ } from '../comum/utils.js';
import { ligarBusca } from './busca.js';
import { ligarCalendario, isoDaBR } from './calendario.js';

const CHAVE = 'qualidade.validades';
let produtoSelecionado = null;

function carregar() {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE) ?? '[]');
    return Array.isArray(salvo) ? salvo : [];
  } catch (erro) {
    console.error('Não foi possível carregar os registros.', erro);
    return [];
  }
}

function salvar(registros) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(registros));
  } catch (erro) {
    console.error('Não foi possível salvar os registros.', erro);
  }
}

function erro(mensagem) {
  $('erro').textContent = mensagem;
  $('erro').hidden = !mensagem;
}

ligarBusca($('produto'), $('sugestoes'), (produto) => {
  produtoSelecionado = produto;
  erro('');
});
$('validade').addEventListener('input', (evento) => {
  const digitos=evento.target.value.replace(/\D/g,'').slice(0,8);
  if(digitos.length<=2)evento.target.value=digitos;
  else if(digitos.length<=4)evento.target.value=`${digitos.slice(0,2)}/${digitos.slice(2)}`;
  else evento.target.value=`${digitos.slice(0,2)}/${digitos.slice(2,4)}/${digitos.slice(4)}`;
});
ligarCalendario($('validade'), $('abrirValidadeCalendario'), $('calendarioValidade'));
$('produto').addEventListener('input', () => {
  produtoSelecionado = null;
});

$('cadastro').addEventListener('submit', (evento) => {
  evento.preventDefault();
  if (!produtoSelecionado) {
    erro('Selecione um produto na lista de sugestões.');
    return;
  }
  const validadeISO=isoDaBR($('validade').value);
  if (!validadeISO) {
    erro('Informe a validade.');
    return;
  }
  const quantidade = Number($('quantidade').value || 1);
  const registros = carregar();
  registros.push({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    codigo: produtoSelecionado.codigo,
    nome: produtoSelecionado.nome,
    imagem: produtoSelecionado.imagem || null,
    validade: validadeISO,
    quantidade: quantidade > 0 ? Math.floor(quantidade) : 1,
  });
  salvar(registros);
  produtoSelecionado = null;
  $('produto').value = '';
  $('validade').value = '';
  $('quantidade').value = '1';
  erro('');
  $('confirmacaoCadastro').hidden = false;
  setTimeout(() => {
    $('confirmacaoCadastro').hidden = true;
  }, 1800);
});
