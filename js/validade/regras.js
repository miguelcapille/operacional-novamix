// Regras e persistência compartilhadas do módulo Gestão de Validade.
import { lerStorage, gravarStorage } from '../comum/utils.js';
import { diasAte } from '../comum/datas.js';

export const CHAVE_VALIDADES = 'qualidade.validades';

export function carregarValidades() {
  const salvo = lerStorage(CHAVE_VALIDADES, []);
  return Array.isArray(salvo) ? salvo : [];
}

export function salvarValidades(registros) {
  return gravarStorage(CHAVE_VALIDADES, registros);
}

export function classificarValidade(validadeISO, referencia = new Date()) {
  const dias = diasAte(validadeISO, referencia);
  if (dias <= 5) return { dias, classe: 'red', rotulo: 'Vermelho' };
  if (dias <= 10) return { dias, classe: 'yellow', rotulo: 'Amarelo' };
  return { dias, classe: 'green', rotulo: 'Verde' };
}

export function textoPrazo(dias) {
  if (dias < 0) return `${Math.abs(dias)} dia(s) vencido(s)`;
  if (dias === 0) return 'Vence hoje';
  return `Vence em ${dias} dia(s)`;
}

export function urlImagemSegura(url) {
  if (!url || typeof url !== 'string') return null;
  try {
    const analisada = new URL(url);
    return analisada.protocol === 'https:' || analisada.protocol === 'http:' ? analisada.href : null;
  } catch {
    return null;
  }
}
