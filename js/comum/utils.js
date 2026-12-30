export const $ = (id) => document.getElementById(id);

export const semAcentos = (texto) => String(texto ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export const paraNomeDeArquivo = (texto) => semAcentos(texto).replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-+|-+$/g, '');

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

export function lerStorage(chave, fallback) {
  try {
    const bruto = localStorage.getItem(chave);
    if (bruto === null) return fallback;
    const valor = JSON.parse(bruto);
    return valor ?? fallback;
  } catch (erro) {
    console.error(`Não foi possível ler "${chave}" do armazenamento local.`, erro);
    return fallback;
  }
}

export function gravarStorage(chave, valor) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
    return true;
  } catch (erro) {
    console.error(`Não foi possível salvar "${chave}" no armazenamento local.`, erro);
    return false;
  }
}
