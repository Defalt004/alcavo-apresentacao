import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { hero, planos, confianca, faq, precos, chamadaFinal, comparativo, quemFaz } from '../src/content.js';

// Qualquer sinal de valor, parcela ou condição de pagamento.
const VALOR = /R\$|parcel|sem juros|a partir de|\b\d{1,2}x\b/i;

export function acharValores(texto) {
  return texto.match(new RegExp(VALOR.source, 'gi')) ?? [];
}

test('src/content.js não tem valores', () => {
  const texto = JSON.stringify({ hero, planos, confianca, faq, precos, chamadaFinal, comparativo, quemFaz });
  assert.deepEqual(acharValores(texto), []);
});

test('planos não têm campos de preço e têm resumo', () => {
  for (const p of planos) {
    for (const chave of ['preco', 'precoTexto', 'parcela']) {
      assert.ok(!(chave in p), `${p.id} não deve ter ${chave}`);
    }
    assert.equal(typeof p.resumo, 'string');
    assert.ok(p.resumo.length > 0, `${p.id} sem resumo`);
  }
});

const distIndex = new URL('../dist/index.html', import.meta.url);
const distSkip = existsSync(distIndex) ? false : 'dist/ ausente: rode npm run build';

test('dist/index.html não tem valores', { skip: distSkip }, () => {
  const html = readFileSync(distIndex, 'utf8');
  assert.deepEqual(acharValores(html), []);
});
