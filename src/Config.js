/**
 * Valores padrão do addon. O que muda com frequência (perfis de filtro e
 * filmes já vistos) fica em config/*.json; aqui só o que é estrutural.
 */
export const Config = Object.freeze({
  addon: Object.freeze({
    id: 'community.filtros-de-filmes',
    versao: '1.0.0',
    nome: 'Filtros de Filmes',
    descricao: 'Catálogos de filmes montados com filtros do TMDB: gênero, clima, nota, fama, país, época e streaming no Brasil.'
  }),

  tmdb: Object.freeze({
    baseUrl: 'https://api.themoviedb.org/3',
    imagemUrl: 'https://image.tmdb.org/t/p/w342',
    idioma: 'pt-BR',
    regiao: 'BR',
    concorrencia: 8,
    tentativas: 4,
    maxPaginas: 500
  }),

  arquivos: Object.freeze({
    perfis: 'config/perfis.json',
    jaVistos: 'config/ja-vistos.json',
    saida: 'dist'
  }),

  padroesPerfil: Object.freeze({
    maxFilmes: 200,
    votosMinimos: 30,
    ordem: 'nota',
    modoGeneros: 'qualquer'
  }),

  /** Opções do menu suspenso do Stremio, quando o perfil não define as suas. */
  filtroStremio: Object.freeze({
    notas: Object.freeze([6.5, 7, 7.5, 8]),
    streamings: Object.freeze(['Netflix', 'Prime Video', 'Max', 'Disney+', 'Globoplay', 'MUBI'])
  }),

  /** Nome exibido → ids de provedor no TMDB (região BR). */
  streamings: Object.freeze({
    'Netflix': Object.freeze([8, 1796]),
    'Prime Video': Object.freeze([119, 2100]),
    'Max': Object.freeze([1899, 384]),
    'Disney+': Object.freeze([337]),
    'Globoplay': Object.freeze([307]),
    'Apple TV+': Object.freeze([350]),
    'Paramount+': Object.freeze([531]),
    'MUBI': Object.freeze([11])
  }),

  ordens: Object.freeze({
    nota: 'vote_average.desc',
    popularidade: 'popularity.desc',
    recentes: 'primary_release_date.desc'
  }),

  modosGeneros: Object.freeze(['qualquer', 'todos'])
});
