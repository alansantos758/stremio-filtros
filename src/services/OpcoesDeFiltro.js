import { formatarNota } from '../util/texto.js';

/**
 * Monta as opções do menu suspenso do Stremio para um catálogo:
 * nota mínima, streaming e as combinações dos dois. Ficam de fora as opções
 * vazias e as que não reduzem a lista de onde partem (não filtram nada).
 */
export class OpcoesDeFiltro {
  #config;

  constructor(config) {
    this.#config = config;
  }

  gerar(filmes, perfil) {
    const notas = (perfil.filtroStremio?.notas ?? this.#config.filtroStremio.notas).map(n => this.#porNota(n));
    const streamings = perfil.filtroStremio?.streamings ?? this.#config.filtroStremio.streamings;

    return [
      ...this.#aplicar(filmes, notas),
      ...streamings.flatMap(nome => {
        const [streaming] = this.#aplicar(filmes, [this.#porStreaming(nome)]);
        if (!streaming) return [];
        const combinacoes = this.#aplicar(streaming.filmes, notas)
          .map(opcao => ({ ...opcao, rotulo: `${streaming.rotulo} · ${opcao.rotulo}` }));
        return [streaming, ...combinacoes];
      })
    ];
  }

  /** Filtra `filmes` por cada critério; descarta as vazias e as que não reduzem a lista. */
  #aplicar(filmes, criterios) {
    return criterios
      .map(({ rotulo, aceita }) => ({ rotulo, filmes: filmes.filter(aceita) }))
      .filter(opcao => opcao.filmes.length > 0 && opcao.filmes.length < filmes.length);
  }

  #porNota(nota) {
    return { rotulo: `Nota ${formatarNota(nota)}+`, aceita: filme => filme.nota >= nota };
  }

  #porStreaming(nome) {
    const ids = this.#config.streamings[nome] ?? [];
    return { rotulo: nome, aceita: filme => filme.streamings.some(id => ids.includes(id)) };
  }
}
