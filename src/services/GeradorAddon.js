import { formatarNota } from '../util/texto.js';

/**
 * Gera os arquivos estáticos que o Stremio lê: manifest.json e um JSON por
 * catálogo e por opção do menu suspenso (catalog/movie/<id>/genre=<opção>.json).
 */
export class GeradorAddon {
  #config;
  #paginaInicial;

  constructor({ config, paginaInicial }) {
    this.#config = config;
    this.#paginaInicial = paginaInicial;
  }

  /** @param catalogos [{ perfil, filmes, opcoes: [{ rotulo, filmes }] }] */
  gerar(catalogos) {
    const manifest = this.#manifest(catalogos);
    return [
      arquivoJson('manifest.json', manifest),
      ...catalogos.flatMap(catalogo => this.#arquivosDoCatalogo(catalogo)),
      { caminho: 'index.html', conteudo: this.#paginaInicial.gerar(manifest) }
    ];
  }

  #manifest(catalogos) {
    const { addon } = this.#config;
    return {
      id: addon.id,
      version: addon.versao,
      name: addon.nome,
      description: addon.descricao,
      resources: ['catalog'],
      types: ['movie'],
      catalogs: catalogos.map(({ perfil, opcoes }) => ({
        type: 'movie',
        id: perfil.id,
        name: perfil.nome,
        extra: opcoes.length > 0
          ? [{ name: 'genre', options: opcoes.map(opcao => opcao.rotulo), isRequired: false }]
          : []
      })),
      behaviorHints: { configurable: false }
    };
  }

  #arquivosDoCatalogo({ perfil, filmes, opcoes }) {
    const base = `catalog/movie/${perfil.id}`;
    return [
      arquivoJson(`${base}.json`, this.#lista(filmes)),
      ...opcoes.map(opcao => arquivoJson(`${base}/genre=${opcao.rotulo}.json`, this.#lista(opcao.filmes)))
    ];
  }

  #lista(filmes) {
    return { metas: filmes.map(filme => this.#previa(filme)) };
  }

  #previa(filme) {
    const onde = this.#nomesDosStreamings(filme.streamings);
    const cabecalho = `⭐ ${formatarNota(filme.nota)} no TMDB` + (onde.length ? ` · ${onde.join(', ')}` : '');
    return {
      id: filme.imdbId,
      type: 'movie',
      name: filme.titulo,
      poster: filme.poster ?? undefined,
      releaseInfo: filme.ano,
      description: filme.sinopse ? `${cabecalho}\n\n${filme.sinopse}` : cabecalho
    };
  }

  #nomesDosStreamings(ids) {
    return Object.entries(this.#config.streamings)
      .filter(([, idsDoServico]) => idsDoServico.some(id => ids.includes(id)))
      .map(([nome]) => nome);
  }
}

function arquivoJson(caminho, dados) {
  return { caminho, conteudo: JSON.stringify(dados) };
}
