import { escaparHtml } from '../util/texto.js';

/** Página de entrada do site, com o botão para instalar o addon no Stremio. */
export class PaginaInicial {
  #urlPublica;

  constructor(urlPublica) {
    this.#urlPublica = (urlPublica ?? '').replace(/\/+$/, '');
  }

  gerar(manifest) {
    const urlManifest = `${this.#urlPublica}/manifest.json`;
    const urlStremio = urlManifest.replace(/^https?:\/\//, 'stremio://');
    const catalogos = manifest.catalogs
      .map(c => `<li>${escaparHtml(c.name)} <small>(${c.extra[0]?.options.length ?? 0} filtros)</small></li>`)
      .join('');

    return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escaparHtml(manifest.name)}</title>
<style>
  body { font-family: system-ui, sans-serif; background: #15131a; color: #ece8f2; max-width: 40rem; margin: 3rem auto; padding: 0 1rem; line-height: 1.5; }
  a.botao { display: inline-block; background: #7b5bd6; color: #fff; padding: .7rem 1.2rem; border-radius: .5rem; text-decoration: none; font-weight: 600; }
  code { background: #2a2633; padding: .15rem .4rem; border-radius: .3rem; word-break: break-all; }
  small { color: #a49db0; }
</style>
</head>
<body>
<h1>${escaparHtml(manifest.name)}</h1>
<p>${escaparHtml(manifest.description)}</p>
<p><a class="botao" href="${escaparHtml(urlStremio)}">Instalar no Stremio</a></p>
<p>Ou cole este endereço na busca de addons do Stremio:<br><code>${escaparHtml(urlManifest)}</code></p>
<h2>Catálogos</h2>
<ul>${catalogos}</ul>
</body>
</html>
`;
  }
}
