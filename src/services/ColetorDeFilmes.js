import { executarComLimite } from '../util/executarComLimite.js';

/**
 * Busca os filmes de uma consulta no TMDB e completa cada um com IMDb id e
 * streamings no Brasil. Guarda os detalhes para reaproveitar entre perfis.
 */
export class ColetorDeFilmes {
  #tmdb;
  #config;
  #detalhes = new Map();

  constructor({ tmdb, config }) {
    this.#tmdb = tmdb;
    this.#config = config;
  }

  async coletar(consulta, limite) {
    const ids = await this.#buscarIds(consulta, limite);
    const filmes = await executarComLimite(ids, this.#config.tmdb.concorrencia, id => this.#detalhar(id));
    return filmes.filter(filme => filme.imdbId);
  }

  async #buscarIds(consulta, limite) {
    const ids = [];
    let pagina = 1;
    let totalPaginas = 1;
    while (ids.length < limite && pagina <= totalPaginas && pagina <= this.#config.tmdb.maxPaginas) {
      const resposta = await this.#tmdb.get('/discover/movie', { ...consulta, page: pagina });
      totalPaginas = resposta.total_pages ?? 0;
      ids.push(...(resposta.results ?? []).map(resultado => resultado.id));
      pagina++;
    }
    return [...new Set(ids)].slice(0, limite);
  }

  async #detalhar(id) {
    if (!this.#detalhes.has(id)) {
      this.#detalhes.set(id, this.#buscarDetalhes(id));
    }
    return this.#detalhes.get(id);
  }

  async #buscarDetalhes(id) {
    const dados = await this.#tmdb.get(`/movie/${id}`, {
      language: this.#config.tmdb.idioma,
      append_to_response: 'watch/providers'
    });
    return this.#paraFilme(dados);
  }

  #paraFilme(dados) {
    const provedores = dados['watch/providers']?.results?.[this.#config.tmdb.regiao]?.flatrate ?? [];
    return {
      tmdbId: dados.id,
      imdbId: dados.imdb_id || null,
      titulo: dados.title,
      ano: (dados.release_date ?? '').slice(0, 4),
      nota: dados.vote_average ?? 0,
      votos: dados.vote_count ?? 0,
      poster: dados.poster_path ? this.#config.tmdb.imagemUrl + dados.poster_path : null,
      sinopse: dados.overview ?? '',
      streamings: provedores.map(provedor => provedor.provider_id)
    };
  }
}
