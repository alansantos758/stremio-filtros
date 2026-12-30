import { join } from 'node:path';
import { Config } from './Config.js';
import { TmdbGateway } from './gateways/TmdbGateway.js';
import { ArquivoJsonRepository } from './repositories/ArquivoJsonRepository.js';
import { SaidaRepository } from './repositories/SaidaRepository.js';
import { PerfisValidator } from './services/PerfisValidator.js';
import { ResolvedorDeNomes } from './services/ResolvedorDeNomes.js';
import { ConsultaTmdbBuilder } from './services/ConsultaTmdbBuilder.js';
import { ColetorDeFilmes } from './services/ColetorDeFilmes.js';
import { FiltroJaVistos } from './services/FiltroJaVistos.js';
import { OpcoesDeFiltro } from './services/OpcoesDeFiltro.js';
import { GeradorAddon } from './services/GeradorAddon.js';
import { PaginaInicial } from './services/PaginaInicial.js';
import { PublicacaoService } from './services/PublicacaoService.js';

/** Único ponto onde as dependências são montadas. */
export class Container {
  static criarPublicacao({
    env = process.env,
    raiz = process.cwd(),
    config = Config,
    log = console.log,
    tmdb = new TmdbGateway({ chave: env.TMDB_CHAVE, config }),
    saida = new SaidaRepository(join(raiz, config.arquivos.saida))
  } = {}) {
    return new PublicacaoService({
      config,
      log,
      configuracao: new ArquivoJsonRepository(raiz),
      validador: new PerfisValidator(config),
      resolvedor: new ResolvedorDeNomes({ tmdb, config, log }),
      consultaBuilder: new ConsultaTmdbBuilder(config),
      coletor: new ColetorDeFilmes({ tmdb, config }),
      filtroJaVistos: new FiltroJaVistos({ tmdb, log }),
      opcoesDeFiltro: new OpcoesDeFiltro(config),
      gerador: new GeradorAddon({ config, paginaInicial: new PaginaInicial(env.URL_PUBLICA) }),
      saida
    });
  }
}
