/** TMDB de mentira para os testes: responde por caminho e registra as chamadas. */
export class TmdbFalso {
  constructor(respostas) {
    this.respostas = respostas;
    this.chamadas = [];
  }

  async get(caminho, parametros = {}) {
    this.chamadas.push({ caminho, parametros });
    const resposta = this.respostas[caminho];
    if (resposta === undefined) throw new Error(`Caminho sem resposta no teste: ${caminho}`);
    return typeof resposta === 'function' ? resposta(parametros) : resposta;
  }
}

export function filme(dados) {
  return { tmdbId: 1, imdbId: 'tt1', titulo: 'X', ano: '2000', nota: 7, votos: 100, poster: null, sinopse: '', streamings: [], ...dados };
}
