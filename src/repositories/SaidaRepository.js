import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

/** Grava os arquivos estáticos do addon na pasta de saída. */
export class SaidaRepository {
  #pasta;

  constructor(pasta) {
    this.#pasta = pasta;
  }

  substituirTudo(arquivos) {
    rmSync(this.#pasta, { recursive: true, force: true });
    for (const { caminho, conteudo } of arquivos) {
      const destino = join(this.#pasta, caminho);
      mkdirSync(dirname(destino), { recursive: true });
      writeFileSync(destino, conteudo, 'utf8');
    }
  }
}
