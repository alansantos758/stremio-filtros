import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Config } from '../src/Config.js';
import { OpcoesDeFiltro } from '../src/services/OpcoesDeFiltro.js';
import { filme } from './TmdbFalso.js';

const opcoes = new OpcoesDeFiltro(Config);
const filmes = [
  filme({ tmdbId: 1, nota: 8.1, streamings: [8] }),
  filme({ tmdbId: 2, nota: 7.2, streamings: [119] }),
  filme({ tmdbId: 3, nota: 6.4, streamings: [] }),
  filme({ tmdbId: 4, nota: 6.2, streamings: [8] })
];

test('gera nota, streaming e combinações, sem opções vazias ou que não filtram', () => {
  const resultado = opcoes.gerar(filmes, { filtroStremio: { notas: [6, 7, 8], streamings: ['Netflix', 'Prime Video', 'MUBI'] } });
  const porRotulo = Object.fromEntries(resultado.map(o => [o.rotulo, o.filmes.map(f => f.tmdbId)]));
  assert.deepEqual(porRotulo, {
    'Nota 7+': [1, 2],
    'Nota 8+': [1],
    'Netflix': [1, 4],
    'Netflix · Nota 7+': [1],
    'Netflix · Nota 8+': [1],
    'Prime Video': [2]
  });
});

test('formata nota decimal em português', () => {
  const resultado = opcoes.gerar(filmes, { filtroStremio: { notas: [7.5], streamings: [] } });
  assert.deepEqual(resultado.map(o => o.rotulo), ['Nota 7,5+']);
});
