export const $ = (id) => document.getElementById(id);

export const semAcentos = (texto) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '');

export const paraNomeDeArquivo = (texto) => semAcentos(texto).replace(/[^a-zA-Z0-9]+/g, '-');

// "2026-12-11" -> "11/12/2026"
export const dataBR = (iso) => iso.split('-').reverse().join('/');

// Data de hoje no formato do <input type="date">, no fuso do aparelho.
export function hojeISO() {
  const hoje = new Date();
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  const dia = String(hoje.getDate()).padStart(2, '0');
  return `${hoje.getFullYear()}-${mes}-${dia}`;
}

// O "required" do HTML aceita um campo só com espaços; aqui não.
export function textosPreenchidos(...ids) {
  for (const id of ids) {
    const campo = $(id);
    if (campo.value.trim()) continue;
    campo.value = '';
    campo.reportValidity();
    return false;
  }
  return true;
}
