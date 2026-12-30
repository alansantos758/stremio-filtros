import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Config } from '../src/Config.js';
import { Container } from '../src/Container.js';
import { TmdbFalso } from './TmdbFalso.js';

function prepararProjeto(perfis, jaVistos) {
  const raiz = mkdtempSync(join(tmpdir(), 'stremio-filtros-'));
  mkdirSync(join(raiz, 'config'));
  writeFileSync(join(raiz, 'config/perfis.json'), JSON.stringify(perfis));
  if (jaVistos) writeFileSync(join(raiz, 'config/ja-vistos.json'), JSON.stringify(jaVistos));
  return raiz;
}

function detalhes(id, nota, provedores) {
  return {
    id, imdb_id: id === 4 ? '' : `tt${id}`, title: `Filme ${id}`, release_date: '2010-05-01',
    vote_average: nota, vote_count: 500, poster_path: `/p${id}.jpg`, overview: 'Sinopse.',
    'watch/providers': { results: { BR: { flatrate: provedores.map(provider_id => ({ provider_id })) } } }
  };
}

function tmdbDoCenario() {
  const filmes = { 1: detalhes(1, 8.2, [8]), 2: detalhes(2, 7.1, []), 3: detalhes(3, 6.6, [119]), 4: detalhes(4, 9, []) };
  const respostas = {
    '/genre/movie/list': { genres: [{ id: 9648, name: 'Mistério' }, { id: 35, name: 'Comédia' }] },
    '/search/keyword': ({ query }) => ({ results: query === 'gothic' ? [{ id: 10, name: 'gothic' }] : [] }),
    '/search/movie': ({ query }) => ({ results: query === 'Filme 2' ? [{ id: 2 }] : [] }),
    '/discover/movie': ({ page }) => ({ total_pages: 2, results: page === 1 ? [{ id: 1 }, { id: 2 }] : [{ id: 3 }, { id: 4 }] })
  };
  for (const [id, dados] of Object.entries(filmes)) respostas[`/movie/${id}`] = dados;
  return new TmdbFalso(respostas);
}

class SaidaEmMemoria {
  substituirTudo(arquivos) {
    this.arquivos = Object.fromEntries(arquivos.map(a => [a.caminho, a.conteudo]));
  }
}

test('gera manifest, catálogos e filtros a partir dos perfis', async () => {
  const raiz = prepararProjeto(
    { perfis: [{ id: 'misterio', nome: 'Mistério', generos: { incluir: ['misterio'] }, palavrasChave: { incluir: ['gothic', 'inexistente'] }, filtroStremio: { notas: [7, 8], streamings: ['Netflix'] } }] },
    { filmes: ['Filme 2 (2010)', 'Nada (1999)'] }
  );
  const tmdb = tmdbDoCenario();
  const saida = new SaidaEmMemoria();
  const avisos = [];

  await Container.criarPublicacao({ raiz, tmdb, saida, log: m => avisos.push(m), env: { URL_PUBLICA: 'https://exemplo.github.io/addon/' } }).executar();

  const manifest = JSON.parse(saida.arquivos['manifest.json']);
  assert.equal(manifest.id, Config.addon.id);
  assert.deepEqual(manifest.catalogs[0].extra[0].options, ['Nota 7+', 'Nota 8+', 'Netflix']);

  const todos = JSON.parse(saida.arquivos['catalog/movie/misterio.json']).metas;
  assert.deepEqual(todos.map(m => m.id), ['tt1', 'tt3'], 'sem o já visto (2) e sem o filme sem IMDb (4)');
  assert.match(todos[0].description, /^⭐ 8,2 no TMDB · Netflix/);
  assert.equal(todos[0].poster, 'https://image.tmdb.org/t/p/w342/p1.jpg');

  assert.deepEqual(JSON.parse(saida.arquivos['catalog/movie/misterio/genre=Netflix.json']).metas.map(m => m.id), ['tt1']);
  assert.ok(saida.arquivos['index.html'].includes('stremio://exemplo.github.io/addon/manifest.json'));

  const discover = tmdb.chamadas.find(c => c.caminho === '/discover/movie').parametros;
  assert.equal(discover.with_genres, '9648');
  assert.equal(discover.with_keywords, '10');
  assert.ok(avisos.some(a => a.includes('inexistente')));
  assert.ok(avisos.some(a => a.includes('Nada (1999)')));
});

test('para com a lista de erros quando o perfil é inválido', async () => {
  const raiz = prepararProjeto({ perfis: [{ id: 'x', nome: 'X', notaMinima: 20 }] });
  const servico = Container.criarPublicacao({ raiz, tmdb: tmdbDoCenario(), saida: new SaidaEmMemoria(), log: () => {} });
  await assert.rejects(servico.executar(), /notaMinima/);
});

test('gênero inexistente para a geração com mensagem clara', async () => {
  const raiz = prepararProjeto({ perfis: [{ id: 'x', nome: 'X', generos: { incluir: ['Faroeste Espacial'] } }] });
  const servico = Container.criarPublicacao({ raiz, tmdb: tmdbDoCenario(), saida: new SaidaEmMemoria(), log: () => {} });
  await assert.rejects(servico.executar(), /Faroeste Espacial.*Mistério/);
});
