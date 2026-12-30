/** Converte um perfil já resolvido nos parâmetros do /discover/movie do TMDB. */
export class ConsultaTmdbBuilder {
  #config;

  constructor(config) {
    this.#config = config;
  }

  montar(perfil) {
    const padroes = this.#config.padroesPerfil;
    const { ids } = perfil;
    const modo = perfil.generos?.modo ?? padroes.modoGeneros;
    const temStreaming = ids.streamings.length > 0;

    const parametros = {
      language: this.#config.tmdb.idioma,
      include_adult: false,
      include_video: false,
      sort_by: this.#config.ordens[perfil.ordem ?? padroes.ordem],
      'vote_average.gte': perfil.notaMinima,
      'vote_count.gte': perfil.votos?.minimo ?? padroes.votosMinimos,
      'vote_count.lte': perfil.votos?.maximo,
      with_genres: juntar(ids.generosIncluir, modo === 'todos' ? ',' : '|'),
      without_genres: juntar(ids.generosExcluir, ','),
      with_keywords: juntar(ids.palavrasIncluir, '|'),
      without_keywords: juntar(ids.palavrasExcluir, ','),
      'primary_release_date.gte': perfil.anos?.de ? `${perfil.anos.de}-01-01` : undefined,
      'primary_release_date.lte': perfil.anos?.ate ? `${perfil.anos.ate}-12-31` : undefined,
      with_origin_country: juntar(perfil.paises, '|'),
      with_original_language: juntar(perfil.idiomas, '|'),
      with_watch_providers: temStreaming ? juntar(ids.streamings, '|') : undefined,
      watch_region: temStreaming ? this.#config.tmdb.regiao : undefined,
      with_watch_monetization_types: temStreaming ? 'flatrate' : undefined
    };

    return Object.fromEntries(Object.entries(parametros).filter(([, valor]) => valor !== undefined));
  }
}

function juntar(lista, separador) {
  return lista && lista.length > 0 ? lista.join(separador) : undefined;
}
