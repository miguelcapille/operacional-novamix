// Painel "PDF pronto": compartilhar ou baixar o relatório gerado.
import { $ } from './utils.js';

let arquivo = null;
let iniciado = false;

// Usado quando o formulário muda e o PDF gerado fica desatualizado.
export function esconderResultado() {
  arquivo = null;
  const painel = $('result');
  if (painel) painel.hidden = true;
}

export function mostrarResultado(nome, gerarPdf) {
  iniciarResultado();
  try {
    arquivo = new File([gerarPdf()], nome, { type: 'application/pdf' });
  } catch (erro) {
    console.error(erro);
    alert('Não foi possível gerar o PDF. Confira os campos e tente novamente.');
    return;
  }
  $('filename').textContent = arquivo.name;
  $('message').textContent = 'Escolha o WhatsApp no menu de compartilhamento e selecione o grupo ou contato.';
  $('result').hidden = false;
  $('result').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function baixar() {
  if (!arquivo) return;
  const url = URL.createObjectURL(arquivo);
  const link = document.createElement('a');
  link.href = url;
  link.download = arquivo.name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

async function compartilhar() {
  if (!arquivo) return;
  try {
    if (navigator.canShare?.({ files: [arquivo] })) {
      await navigator.share({ files: [arquivo] });
      $('message').textContent = 'Menu de compartilhamento concluído. Confira o envio no WhatsApp.';
      return;
    }
  } catch (erro) {
    if (erro.name === 'AbortError') return; // a pessoa fechou o menu
  }
  baixar();
  $('message').textContent = 'Este navegador não compartilha arquivos diretamente. O PDF foi solicitado para download. Abra o WhatsApp, escolha o grupo ou contato e anexe o PDF como documento.';
}

export function iniciarResultado() {
  if (iniciado) return;
  const botaoDownload = $('download');
  const botaoShare = $('share');
  if (!botaoDownload || !botaoShare) return;
  iniciado = true;
  botaoDownload.addEventListener('click', baixar);
  botaoShare.addEventListener('click', compartilhar);
}
