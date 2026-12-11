// Tela inicial: instalar o app no celular e ativar o service worker.
import { $ } from './comum/utils.js';

let convite = null; // evento do navegador que abre o diálogo de instalação

function avisar(mensagem) {
  $('status').textContent = mensagem;
  $('status').hidden = false;
}

async function instalar() {
  if (convite) {
    const evento = convite;
    convite = null; // o navegador só deixa usar uma vez
    try {
      await evento.prompt();
      const { outcome } = await evento.userChoice;
      if (outcome === 'accepted') return avisar('Instalação solicitada. Confira o ícone na tela inicial.');
    } catch (erro) {
      console.error(erro);
    }
  }
  // Sem diálogo nativo (iPhone, por exemplo): mostra o passo a passo.
  $('instructions').hidden = false;
  if (!window.isSecureContext) avisar('Para instalar, abra o endereço HTTPS publicado.');
}

const jaInstalado = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
if (jaInstalado) $('installBox').hidden = true;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  convite = e;
});
window.addEventListener('appinstalled', () => ($('installBox').hidden = true));
$('install').addEventListener('click', instalar);

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch((erro) => console.error(erro));
}
