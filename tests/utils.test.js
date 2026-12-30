import test from 'node:test';
import assert from 'node:assert/strict';
import { semAcentos, paraNomeDeArquivo } from '../js/comum/utils.js';
import { dataBR, hojeISO, mascaraDataBR, isoDaBR, diasAte } from '../js/comum/datas.js';
import { classificarValidade, textoPrazo, urlImagemSegura } from '../js/validade/regras.js';

test('semAcentos e paraNomeDeArquivo limpam acentos e símbolos', () => {
  assert.equal(semAcentos('Açúcar Cristal São João'), 'Acucar Cristal Sao Joao');
  assert.equal(paraNomeDeArquivo('Não alimentos / Loja 1!'), 'Nao-alimentos-Loja-1');
});

test('dataBR e hojeISO formatam datas corretamente', () => {
  assert.equal(dataBR('2026-12-30'), '30/12/2026');
  assert.equal(dataBR(''), '');
  assert.equal(hojeISO(new Date(2026, 0, 5)), '2026-01-05');
});

test('mascaraDataBR formata digitação incremental', () => {
  assert.equal(mascaraDataBR('12'), '12');
  assert.equal(mascaraDataBR('1205'), '12/05');
  assert.equal(mascaraDataBR('1205202699'), '12/05/2026');
});

test('isoDaBR aceita datas válidas e rejeita datas inexistentes', () => {
  assert.equal(isoDaBR('30/12/2026'), '2026-12-30');
  assert.equal(isoDaBR('29/02/2024'), '2024-02-29'); // ano bissexto
  assert.equal(isoDaBR('29/02/2026'), '');           // não bissexto
  assert.equal(isoDaBR('31/02/2026'), '');
  assert.equal(isoDaBR('99/99/9999'), '');
  assert.equal(isoDaBR('12/2026'), '');
});

test('diasAte, classificarValidade e textoPrazo calculam prazos sem erro de fuso', () => {
  const ref = new Date(2026, 11, 30); // 30/12/2026
  assert.equal(diasAte('2026-12-30', ref), 0);
  assert.equal(diasAte('2026-12-28', ref), -2);
  assert.equal(diasAte('2027-01-04', ref), 5);
  assert.equal(diasAte('2027-01-05', ref), 6);
  assert.equal(diasAte('2027-01-10', ref), 11);

  assert.deepEqual(classificarValidade('2027-01-04', ref), { dias: 5, classe: 'red', rotulo: 'Vermelho' });
  assert.deepEqual(classificarValidade('2027-01-05', ref), { dias: 6, classe: 'yellow', rotulo: 'Amarelo' });
  assert.deepEqual(classificarValidade('2027-01-10', ref), { dias: 11, classe: 'green', rotulo: 'Verde' });

  assert.equal(textoPrazo(-2), '2 dia(s) vencido(s)');
  assert.equal(textoPrazo(0), 'Vence hoje');
  assert.equal(textoPrazo(3), 'Vence em 3 dia(s)');
});

test('urlImagemSegura permite apenas http/https válidos', () => {
  assert.equal(urlImagemSegura('https://cdn.novamix.com/img.png'), 'https://cdn.novamix.com/img.png');
  assert.equal(urlImagemSegura('http://cdn.novamix.com/img.png'), 'http://cdn.novamix.com/img.png');
  assert.equal(urlImagemSegura('javascript:alert(1)'), null);
  assert.equal(urlImagemSegura('data:image/svg+xml,<svg/>'), null);
  assert.equal(urlImagemSegura('não é url'), null);
  assert.equal(urlImagemSegura(null), null);
});
