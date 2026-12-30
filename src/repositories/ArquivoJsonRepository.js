import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/** Lê arquivos JSON de configuração a partir da raiz do projeto. */
export class ArquivoJsonRepository {
  #raiz;

  constructor(raiz) {
    this.#raiz = raiz;
  }

  ler(caminhoRelativo, padrao) {
    const caminho = join(this.#raiz, caminhoRelativo);
    if (!existsSync(caminho)) {
      if (padrao !== undefined) return padrao;
      throw new Error(`Arquivo não encontrado: ${caminhoRelativo}.`);
    }
    try {
      return JSON.parse(readFileSync(caminho, 'utf8'));
    } catch (erro) {
      throw new Error(`${caminhoRelativo} não é um JSON válido: ${erro.message}`);
    }
  }
}
