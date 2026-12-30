import test from 'node:test';
import assert from 'node:assert/strict';
import { filtrarProdutos, normalizar } from '../api/_catalogo.js';

const CATALOGO_MOCK = [
  { codigo: 100, codigoNormalizado: '100', nome: 'CREME DE LEITE 200G', nomeNormalizado: 'CREME DE LEITE 200G', fornecedor: 'NESTLE', imagem: null, chave: '100 - CREME DE LEITE 200G' },
  { codigo: 205, codigoNormalizado: '205', nome: 'LEITE INTEGRAL 1L', nomeNormalizado: 'LEITE INTEGRAL 1L', fornecedor: 'ITAMBE', imagem: null, chave: '205 - LEITE INTEGRAL 1L' },
  { codigo: 310, codigoNormalizado: '310', nome: 'AÇÚCAR CRISTAL 5KG', nomeNormalizado: 'ACUCAR CRISTAL 5KG', fornecedor: 'UNIAO', imagem: 'https://exemplo.com/acucar.png', chave: '310 - ACUCAR CRISTAL 5KG' },
  { codigo: 2050, codigoNormalizado: '2050', nome: 'ACHOCOLATADO 400G', nomeNormalizado: 'ACHOCOLATADO 400G', fornecedor: 'TODDY', imagem: null, chave: '2050 - ACHOCOLATADO 400G' },
];

test('normalizar remove acentos e padroniza caixa alta', () => {
  assert.equal(normalizar('  açúcar refinado '), 'ACUCAR REFINADO');
});

test('filtrarProdutos busca sem acento e em qualquer ordem de palavras', () => {
  const achados = filtrarProdutos(CATALOGO_MOCK, 'cristal acucar');
  assert.equal(achados.length, 1);
  assert.equal(achados[0].codigo, 310);
  assert.equal(achados[0].fornecedor, 'UNIAO');
  assert.equal(achados[0].imagem, 'https://exemplo.com/acucar.png');
  assert.equal('chave' in achados[0], false);
});

test('filtrarProdutos prioriza código exato e prefixo de nome', () => {
  const porCodigo = filtrarProdutos(CATALOGO_MOCK, '205');
  assert.equal(porCodigo[0].codigo, 205);

  const porNome = filtrarProdutos(CATALOGO_MOCK, 'leite');
  assert.equal(porNome[0].codigo, 205); // "LEITE INTEGRAL" antes de "CREME DE LEITE"
});

test('filtrarProdutos exige ao menos 2 caracteres', () => {
  assert.deepEqual(filtrarProdutos(CATALOGO_MOCK, 'a'), []);
  assert.deepEqual(filtrarProdutos(CATALOGO_MOCK, ' '), []);
});
