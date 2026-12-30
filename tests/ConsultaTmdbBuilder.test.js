import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Config } from '../src/Config.js';
import { ConsultaTmdbBuilder } from '../src/services/ConsultaTmdbBuilder.js';

const builder = new ConsultaTmdbBuilder(Config);
const semIds = { generosIncluir: [], generosExcluir: [], palavrasIncluir: [], palavrasExcluir: [], streamings: [] };

test('aplica padrões quando o perfil é mínimo', () => {
  assert.deepEqual(builder.montar({ id: 'a', nome: 'A', ids: semIds }), {
    language: 'pt-BR',
    include_adult: false,
    include_video: false,
    sort_by: 'vote_average.desc',
    'vote_count.gte': 30
  });
});

test('converte todos os filtros', () => {
  const consulta = builder.montar({
    id: 'a', nome: 'A',
    generos: { modo: 'todos' },
    notaMinima: 6.5,
    votos: { minimo: 50, maximo: 9000 },
    anos: { de: 1980, ate: 2005 },
    paises: ['ES', 'FR'],
    idiomas: ['es'],
    ordem: 'recentes',
    ids: { generosIncluir: [9648, 27], generosExcluir: [35, 16], palavrasIncluir: [1, 2], palavrasExcluir: [3], streamings: [8, 119] }
  });
  assert.equal(consulta.with_genres, '9648,27');
  assert.equal(consulta.without_genres, '35,16');
  assert.equal(consulta.with_keywords, '1|2');
  assert.equal(consulta.without_keywords, '3');
  assert.equal(consulta['vote_average.gte'], 6.5);
  assert.equal(consulta['vote_count.lte'], 9000);
  assert.equal(consulta['primary_release_date.gte'], '1980-01-01');
  assert.equal(consulta['primary_release_date.lte'], '2005-12-31');
  assert.equal(consulta.with_origin_country, 'ES|FR');
  assert.equal(consulta.with_watch_providers, '8|119');
  assert.equal(consulta.watch_region, 'BR');
  assert.equal(consulta.sort_by, 'primary_release_date.desc');
});

test('gêneros no modo "qualquer" usam OU', () => {
  const consulta = builder.montar({ id: 'a', nome: 'A', ids: { ...semIds, generosIncluir: [1, 2] } });
  assert.equal(consulta.with_genres, '1|2');
});
