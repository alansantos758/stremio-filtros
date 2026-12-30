import { normalizar } from '../util/texto.js';

/**
 * Troca os nomes legíveis do perfil (gêneros, palavras-chave, streamings)
 * pelos ids que a busca do TMDB exige.
 */
export class ResolvedorDeNomes {
  #tmdb;
  #config;
  #log;
  #generos = null;
  #palavras = new Map();

  constructor({ tmdb, config, log }) {
    this.#tmdb = tmdb;
    this.#config = config;
    this.#log = log;
  }

  async resolver(perfil) {
    return {
      ...perfil,
      ids: {
        generosIncluir: await this.#idsDeGeneros(perfil.generos?.incluir),
        generosExcluir: await this.#idsDeGeneros(perfil.generos?.excluir),
        palavrasIncluir: await this.#idsDePalavras(perfil.palavrasChave?.incluir),
        palavrasExcluir: await this.#idsDePalavras(perfil.palavrasChave?.excluir),
        streamings: this.#idsDeStreamings(perfil.streamings)
      }
    };
  }

  async #idsDeGeneros(nomes = []) {
    if (nomes.length === 0) return [];
    const generos = await this.#carregarGeneros();
    return nomes.map(nome => {
      const genero = generos.find(g => normalizar(g.name) === normalizar(nome));
      if (!genero) {
        throw new Error(`Gênero "${nome}" não existe no TMDB. Use: ${generos.map(g => g.name).join(', ')}.`);
      }
      return genero.id;
    });
  }

  async #carregarGeneros() {
    if (!this.#generos) {
      const resposta = await this.#tmdb.get('/genre/movie/list', { language: this.#config.tmdb.idioma });
      this.#generos = resposta.genres;
    }
    return this.#generos;
  }

  async #idsDePalavras(nomes = []) {
    const ids = [];
    for (const nome of nomes) {
      const id = await this.#idDePalavra(nome);
      if (id !== null) ids.push(id);
    }
    return ids;
  }

  async #idDePalavra(nome) {
    const chave = normalizar(nome);
    if (!this.#palavras.has(chave)) {
      this.#palavras.set(chave, await this.#buscarPalavra(nome));
    }
    return this.#palavras.get(chave);
  }

  async #buscarPalavra(nome) {
    const { results = [] } = await this.#tmdb.get('/search/keyword', { query: nome });
    const exata = results.find(k => normalizar(k.name) === normalizar(nome));
    if (exata) return exata.id;
    if (results.length === 0) {
      this.#log(`Aviso: palavra-chave "${nome}" não existe no TMDB e foi ignorada.`);
      return null;
    }
    this.#log(`Aviso: palavra-chave "${nome}" não existe exata; usando "${results[0].name}".`);
    return results[0].id;
  }

  #idsDeStreamings(nomes = []) {
    return nomes.flatMap(nome => this.#config.streamings[nome] ?? []);
  }
}
