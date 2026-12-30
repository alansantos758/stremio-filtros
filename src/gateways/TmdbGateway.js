/**
 * Acesso HTTP à API do TMDB. Aceita a chave v3 (api_key) ou o token v4
 * (Bearer, começa com "eyJ"). Repete em caso de limite de taxa ou erro 5xx.
 */
export class TmdbGateway {
  #chave;
  #config;
  #fetch;
  #esperar;

  constructor({ chave, config, fetchFn = globalThis.fetch, esperar = esperarMs }) {
    if (!chave) {
      throw new Error('Defina a chave do TMDB na variável de ambiente TMDB_CHAVE.');
    }
    this.#chave = chave.trim();
    this.#config = config;
    this.#fetch = fetchFn;
    this.#esperar = esperar;
  }

  async get(caminho, parametros = {}) {
    const { url, headers } = this.#montarRequisicao(caminho, parametros);
    const tentativas = this.#config.tmdb.tentativas;

    for (let tentativa = 1; tentativa <= tentativas; tentativa++) {
      const resposta = await this.#fetch(url, { headers });
      if (resposta.ok) return resposta.json();

      const temporario = resposta.status === 429 || resposta.status >= 500;
      if (!temporario || tentativa === tentativas) {
        throw new Error(`TMDB respondeu ${resposta.status} em ${caminho}.`);
      }
      const segundos = Number(resposta.headers.get('retry-after')) || tentativa;
      await this.#esperar(segundos * 1000);
    }
    throw new Error(`TMDB não respondeu em ${caminho}.`);
  }

  #montarRequisicao(caminho, parametros) {
    const url = new URL(this.#config.tmdb.baseUrl + caminho);
    for (const [nome, valor] of Object.entries(parametros)) {
      if (valor !== undefined && valor !== null && valor !== '') {
        url.searchParams.set(nome, String(valor));
      }
    }
    const headers = { accept: 'application/json' };
    if (this.#chave.startsWith('eyJ')) {
      headers.Authorization = `Bearer ${this.#chave}`;
    } else {
      url.searchParams.set('api_key', this.#chave);
    }
    return { url, headers };
  }
}

function esperarMs(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
