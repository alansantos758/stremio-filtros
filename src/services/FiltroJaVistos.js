const IMDB_ID = /^tt\d+$/;
const TITULO_COM_ANO = /^(.*)\((\d{4})\)\s*$/;

/**
 * Tira dos catálogos os filmes de config/ja-vistos.json. Cada item pode ser
 * um IMDb id ("tt1234567") ou "Título (ano)".
 */
export class FiltroJaVistos {
  #tmdb;
  #log;
  #excluidos = new Set();

  constructor({ tmdb, log }) {
    this.#tmdb = tmdb;
    this.#log = log;
  }

  async carregar(itens) {
    this.#excluidos = new Set();
    for (const item of itens) {
      const chave = await this.#identificar(String(item).trim());
      if (chave === null) this.#log(`Aviso: "${item}" (já vistos) não foi encontrado no TMDB.`);
      else this.#excluidos.add(chave);
    }
  }

  filtrar(filmes) {
    return filmes.filter(filme => !this.#excluidos.has(filme.tmdbId) && !this.#excluidos.has(filme.imdbId));
  }

  async #identificar(item) {
    if (IMDB_ID.test(item)) return item;
    const [, titulo, ano] = item.match(TITULO_COM_ANO) ?? [null, item, undefined];
    const { results = [] } = await this.#tmdb.get('/search/movie', { query: titulo.trim(), year: ano });
    return results[0]?.id ?? null;
  }
}
