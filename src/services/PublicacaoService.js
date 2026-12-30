/**
 * Orquestra a geração do addon: valida os perfis, busca os filmes de cada um,
 * tira os já vistos, monta os filtros e grava os arquivos.
 */
export class PublicacaoService {
  #deps;

  constructor(deps) {
    this.#deps = deps;
  }

  async executar() {
    const { config, configuracao, validador, filtroJaVistos, gerador, saida, log } = this.#deps;

    const dados = configuracao.ler(config.arquivos.perfis);
    const erros = validador.validar(dados);
    if (erros.length > 0) {
      throw new Error(`Corrija o ${config.arquivos.perfis}:\n- ${erros.join('\n- ')}`);
    }

    const jaVistos = configuracao.ler(config.arquivos.jaVistos, { filmes: [] });
    await filtroJaVistos.carregar(jaVistos.filmes ?? []);

    const catalogos = [];
    for (const perfil of dados.perfis) {
      const catalogo = await this.#montarCatalogo(perfil);
      log(`${perfil.nome}: ${catalogo.filmes.length} filmes, ${catalogo.opcoes.length} filtros.`);
      catalogos.push(catalogo);
    }

    saida.substituirTudo(gerador.gerar(catalogos));
    log(`Addon gerado em ${config.arquivos.saida}/.`);
  }

  async #montarCatalogo(perfil) {
    const { config, resolvedor, consultaBuilder, coletor, filtroJaVistos, opcoesDeFiltro } = this.#deps;
    const resolvido = await resolvedor.resolver(perfil);
    const consulta = consultaBuilder.montar(resolvido);
    const limite = perfil.maxFilmes ?? config.padroesPerfil.maxFilmes;
    const filmes = filtroJaVistos.filtrar(await coletor.coletar(consulta, limite));
    return { perfil, filmes, opcoes: opcoesDeFiltro.gerar(filmes, perfil) };
  }
}
