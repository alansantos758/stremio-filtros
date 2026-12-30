import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Config } from '../src/Config.js';
import { PerfisValidator } from '../src/services/PerfisValidator.js';

const validador = new PerfisValidator(Config);

test('os perfis do repositório são válidos', () => {
  const dados = JSON.parse(readFileSync(new URL('../config/perfis.json', import.meta.url), 'utf8'));
  assert.deepEqual(validador.validar(dados), []);
});

test('exige lista de perfis', () => {
  assert.equal(validador.validar({}).length, 1);
  assert.equal(validador.validar({ perfis: [] }).length, 1);
});

test('aponta id inválido, id repetido e nome vazio', () => {
  const erros = validador.validar({ perfis: [{ id: 'a', nome: 'A' }, { id: 'a', nome: '' }, { id: 'Com Espaço', nome: 'B' }] });
  assert.ok(erros.some(e => e.includes('id repetido')));
  assert.ok(erros.some(e => e.includes('"nome" é obrigatório')));
  assert.ok(erros.some(e => e.includes('Com Espaço') && e.includes('"id"')));
});

test('aponta faixas e valores desconhecidos', () => {
  const erros = validador.validar({
    perfis: [{
      id: 'x', nome: 'X',
      notaMinima: 11,
      votos: { minimo: 500, maximo: 100 },
      anos: { de: 2020, ate: 1990 },
      streamings: ['Netflox'],
      ordem: 'aleatoria',
      paises: ['br'],
      generos: { incluir: ['Terror'], modo: 'algum' },
      filtroStremio: { notas: [7, 'oito'] }
    }]
  });
  for (const trecho of ['notaMinima', 'votos.minimo', 'anos.de', 'Netflox', '"ordem"', '"br"', 'generos.modo', 'filtroStremio.notas[1]']) {
    assert.ok(erros.some(e => e.includes(trecho)), `faltou erro de ${trecho}: ${erros.join(' | ')}`);
  }
});
