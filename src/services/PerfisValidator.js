const ID_VALIDO = /^[a-z0-9-]+$/;
const CODIGO_PAIS = /^[A-Z]{2}$/;
const CODIGO_IDIOMA = /^[a-z]{2}$/;
const ANO_MINIMO = 1874;
const ANO_MAXIMO = 2100;

/** Confere o config/perfis.json e devolve as mensagens de erro em português. */
export class PerfisValidator {
  #config;

  constructor(config) {
    this.#config = config;
  }

  validar(dados) {
    if (!dados || !Array.isArray(dados.perfis) || dados.perfis.length === 0) {
      return ['perfis.json precisa de uma lista "perfis" com pelo menos um perfil.'];
    }
    const erros = [];
    const ids = new Set();
    dados.perfis.forEach((perfil, indice) => {
      const onde = `Perfil ${indice + 1}${perfil?.id ? ` (${perfil.id})` : ''}`;
      if (!perfil || typeof perfil !== 'object') {
        erros.push(`${onde}: precisa ser um objeto.`);
        return;
      }
      if (ids.has(perfil.id)) erros.push(`${onde}: id repetido.`);
      ids.add(perfil.id);
      erros.push(...this.#validarPerfil(perfil).map(erro => `${onde}: ${erro}`));
    });
    return erros;
  }

  #validarPerfil(perfil) {
    return [
      ...this.#validarIdentificacao(perfil),
      ...this.#validarGrupo(perfil.generos, 'generos', true),
      ...this.#validarGrupo(perfil.palavrasChave, 'palavrasChave', false),
      ...validarNumero(perfil.notaMinima, 'notaMinima', 0, 10),
      ...this.#validarVotos(perfil.votos),
      ...this.#validarAnos(perfil.anos),
      ...validarCodigos(perfil.paises, 'paises', CODIGO_PAIS, 'duas letras maiúsculas, ex.: "ES"'),
      ...validarCodigos(perfil.idiomas, 'idiomas', CODIGO_IDIOMA, 'duas letras minúsculas, ex.: "es"'),
      ...this.#validarStreamings(perfil.streamings, 'streamings'),
      ...this.#validarOrdem(perfil.ordem),
      ...validarNumero(perfil.maxFilmes, 'maxFilmes', 1, 1000),
      ...this.#validarFiltroStremio(perfil.filtroStremio)
    ];
  }

  #validarIdentificacao(perfil) {
    const erros = [];
    if (typeof perfil.id !== 'string' || !ID_VALIDO.test(perfil.id)) {
      erros.push('"id" é obrigatório e só aceita letras minúsculas, números e hífen.');
    }
    if (typeof perfil.nome !== 'string' || !perfil.nome.trim()) {
      erros.push('"nome" é obrigatório.');
    }
    return erros;
  }

  #validarGrupo(grupo, campo, aceitaModo) {
    if (grupo === undefined) return [];
    if (typeof grupo !== 'object' || grupo === null) return [`"${campo}" precisa ser um objeto.`];
    const erros = [
      ...validarListaDeTextos(grupo.incluir, `${campo}.incluir`),
      ...validarListaDeTextos(grupo.excluir, `${campo}.excluir`)
    ];
    if (aceitaModo && grupo.modo !== undefined && !this.#config.modosGeneros.includes(grupo.modo)) {
      erros.push(`"${campo}.modo" deve ser ${this.#config.modosGeneros.map(m => `"${m}"`).join(' ou ')}.`);
    }
    return erros;
  }

  #validarVotos(votos) {
    if (votos === undefined) return [];
    const erros = [
      ...validarNumero(votos.minimo, 'votos.minimo', 0, 10_000_000),
      ...validarNumero(votos.maximo, 'votos.maximo', 0, 10_000_000)
    ];
    if (erros.length === 0 && votos.minimo !== undefined && votos.maximo !== undefined && votos.minimo > votos.maximo) {
      erros.push('"votos.minimo" não pode ser maior que "votos.maximo".');
    }
    return erros;
  }

  #validarAnos(anos) {
    if (anos === undefined) return [];
    const erros = [
      ...validarNumero(anos.de, 'anos.de', ANO_MINIMO, ANO_MAXIMO),
      ...validarNumero(anos.ate, 'anos.ate', ANO_MINIMO, ANO_MAXIMO)
    ];
    if (erros.length === 0 && anos.de !== undefined && anos.ate !== undefined && anos.de > anos.ate) {
      erros.push('"anos.de" não pode ser maior que "anos.ate".');
    }
    return erros;
  }

  #validarStreamings(lista, campo) {
    const erros = validarListaDeTextos(lista, campo);
    if (erros.length > 0 || lista === undefined) return erros;
    const conhecidos = Object.keys(this.#config.streamings);
    return lista
      .filter(nome => !conhecidos.includes(nome))
      .map(nome => `streaming "${nome}" desconhecido em "${campo}". Use: ${conhecidos.join(', ')}.`);
  }

  #validarOrdem(ordem) {
    if (ordem === undefined) return [];
    const ordens = Object.keys(this.#config.ordens);
    return ordens.includes(ordem) ? [] : [`"ordem" deve ser ${ordens.map(o => `"${o}"`).join(', ')}.`];
  }

  #validarFiltroStremio(filtro) {
    if (filtro === undefined) return [];
    const erros = [];
    if (filtro.notas !== undefined) {
      if (!Array.isArray(filtro.notas)) erros.push('"filtroStremio.notas" precisa ser uma lista de números.');
      else filtro.notas.forEach((nota, i) => erros.push(...validarNumero(nota, `filtroStremio.notas[${i}]`, 0, 10)));
    }
    erros.push(...this.#validarStreamings(filtro.streamings, 'filtroStremio.streamings'));
    return erros;
  }
}

function validarNumero(valor, campo, minimo, maximo) {
  if (valor === undefined) return [];
  if (typeof valor !== 'number' || Number.isNaN(valor) || valor < minimo || valor > maximo) {
    return [`"${campo}" deve ser um número entre ${minimo} e ${maximo}.`];
  }
  return [];
}

function validarListaDeTextos(lista, campo) {
  if (lista === undefined) return [];
  if (!Array.isArray(lista) || lista.some(item => typeof item !== 'string' || !item.trim())) {
    return [`"${campo}" precisa ser uma lista de textos.`];
  }
  return [];
}

function validarCodigos(lista, campo, padrao, exemplo) {
  const erros = validarListaDeTextos(lista, campo);
  if (erros.length > 0 || lista === undefined) return erros;
  return lista
    .filter(codigo => !padrao.test(codigo))
    .map(codigo => `código "${codigo}" inválido em "${campo}" (${exemplo}).`);
}
