import { $ } from '../comum/utils.js';
import { mascaraDataBR, isoDaBR } from '../comum/datas.js';
import { ligarBusca } from '../comum/busca-produtos.js';
import { ligarCalendario } from './calendario.js';
import { carregarValidades, salvarValidades, urlImagemSegura } from './regras.js';

let produtoSelecionado = null;
let timerConfirmacao;

function mostrarErro(mensagem) {
  $('erro').textContent = mensagem;
  $('erro').hidden = !mensagem;
}

function mostrarConfirmacao() {
  clearTimeout(timerConfirmacao);
  $('confirmacaoCadastro').hidden = false;
  timerConfirmacao = setTimeout(() => {
    $('confirmacaoCadastro').hidden = true;
  }, 1800);
}

ligarBusca(
  $('produto'),
  $('sugestoes'),
  (produto) => {
    produtoSelecionado = produto;
    mostrarErro('');
  },
  {
    container: $('produto').closest('.product-field'),
  },
);

$('validade').addEventListener('input', (evento) => {
  evento.target.value = mascaraDataBR(evento.target.value);
});
ligarCalendario($('validade'), $('abrirValidadeCalendario'), $('calendarioValidade'));
$('produto').addEventListener('input', () => {
  produtoSelecionado = null;
});

$('cadastro').addEventListener('submit', (evento) => {
  evento.preventDefault();
  if (!produtoSelecionado) {
    mostrarErro('Selecione um produto na lista de sugestões.');
    return;
  }
  const validadeISO = isoDaBR($('validade').value);
  if (!validadeISO) {
    mostrarErro('Informe uma data de validade válida (dd/mm/aaaa).');
    return;
  }
  const quantidade = Number($('quantidade').value || 1);
  const registros = carregarValidades();
  registros.push({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    codigo: produtoSelecionado.codigo,
    nome: produtoSelecionado.nome,
    imagem: urlImagemSegura(produtoSelecionado.imagem),
    validade: validadeISO,
    quantidade: quantidade > 0 ? Math.floor(quantidade) : 1,
  });
  if (!salvarValidades(registros)) {
    mostrarErro('Não foi possível salvar no aparelho. Libere espaço e tente novamente.');
    return;
  }
  produtoSelecionado = null;
  $('produto').value = '';
  $('validade').value = '';
  $('quantidade').value = '1';
  mostrarErro('');
  mostrarConfirmacao();
});
