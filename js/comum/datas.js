const MS_POR_DIA = 86_400_000;

// "2026-12-11" -> "11/12/2026"
export function dataBR(iso) {
  if (!iso || typeof iso !== 'string') return '';
  const partes = iso.split('-');
  return partes.length === 3 ? partes.reverse().join('/') : '';
}

// Data de hoje no formato do <input type="date">, no fuso local do aparelho.
export function hojeISO(referencia = new Date()) {
  const ano = referencia.getFullYear();
  const mes = String(referencia.getMonth() + 1).padStart(2, '0');
  const dia = String(referencia.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

// Formata digitação incremental como "dd/mm/aaaa".
export function mascaraDataBR(valor) {
  const digitos = String(valor ?? '').replace(/\D/g, '').slice(0, 8);
  if (digitos.length <= 2) return digitos;
  if (digitos.length <= 4) return `${digitos.slice(0, 2)}/${digitos.slice(2)}`;
  return `${digitos.slice(0, 2)}/${digitos.slice(2, 4)}/${digitos.slice(4)}`;
}

// Converte "dd/mm/aaaa" em "aaaa-mm-dd" somente se a data realmente existir no calendário.
export function isoDaBR(valor) {
  const digitos = String(valor ?? '').replace(/\D/g, '');
  if (digitos.length !== 8) return '';
  const dia = Number(digitos.slice(0, 2));
  const mes = Number(digitos.slice(2, 4));
  const ano = Number(digitos.slice(4, 8));
  if (ano < 1900 || ano > 2999 || mes < 1 || mes > 12 || dia < 1 || dia > 31) return '';
  const data = new Date(Date.UTC(ano, mes - 1, dia));
  if (data.getUTCFullYear() !== ano || data.getUTCMonth() !== mes - 1 || data.getUTCDate() !== dia) {
    return '';
  }
  return `${String(ano).padStart(4, '0')}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
}

// Diferença em dias inteiros entre uma data ISO e hoje (imune a horário de verão).
export function diasAte(iso, referencia = new Date()) {
  const [ano, mes, dia] = String(iso).split('-').map(Number);
  const alvo = Date.UTC(ano, mes - 1, dia) / MS_POR_DIA;
  const hoje = Date.UTC(referencia.getFullYear(), referencia.getMonth(), referencia.getDate()) / MS_POR_DIA;
  return alvo - hoje;
}
