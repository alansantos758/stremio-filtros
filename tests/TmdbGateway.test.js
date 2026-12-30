import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Config } from '../src/Config.js';
import { TmdbGateway } from '../src/gateways/TmdbGateway.js';

function resposta(status, corpo = {}, headers = {}) {
  return { ok: status < 400, status, json: async () => corpo, headers: { get: nome => headers[nome] ?? null } };
}

test('usa api_key para chave v3 e Bearer para token v4', async () => {
  const chamadas = [];
  const fetchFn = async (url, opcoes) => { chamadas.push({ url: String(url), opcoes }); return resposta(200); };

  await new TmdbGateway({ chave: 'abc123', config: Config, fetchFn }).get('/x', { a: 1, vazio: '' });
  await new TmdbGateway({ chave: 'eyJtoken', config: Config, fetchFn }).get('/x');

  assert.equal(chamadas[0].url, 'https://api.themoviedb.org/3/x?a=1&api_key=abc123');
  assert.equal(chamadas[1].opcoes.headers.Authorization, 'Bearer eyJtoken');
  assert.ok(!chamadas[1].url.includes('api_key'));
});

test('repete após 429 e falha sem expor a chave', async () => {
  const status = [429, 200];
  const esperas = [];
  const gateway = new TmdbGateway({
    chave: 'segredo', config: Config,
    fetchFn: async () => resposta(status.shift(), { ok: true }, { 'retry-after': '2' }),
    esperar: async ms => esperas.push(ms)
  });
  assert.deepEqual(await gateway.get('/x'), { ok: true });
  assert.deepEqual(esperas, [2000]);

  const falha = new TmdbGateway({ chave: 'segredo', config: Config, fetchFn: async () => resposta(401), esperar: async () => {} });
  await assert.rejects(falha.get('/y'), erro => erro.message === 'TMDB respondeu 401 em /y.');
});

test('exige a chave', () => {
  assert.throws(() => new TmdbGateway({ chave: '', config: Config }), /TMDB_CHAVE/);
});
