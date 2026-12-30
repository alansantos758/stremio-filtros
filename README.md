# Filtros de Filmes (addon do Stremio)

Catálogos de filmes montados com os filtros do TMDB. Cada **perfil** vira uma prateleira no Stremio, e cada prateleira tem um menu com filtros de **nota**, **streaming no Brasil** e as combinações dos dois (ex.: "Netflix · Nota 7+").

## Como funciona

- O GitHub Actions roda `npm run build` a cada push na `main` e toda segunda-feira.
- O build consulta o TMDB e gera arquivos JSON estáticos em `dist/`.
- O GitHub Pages serve esses arquivos e o Stremio os lê como um addon comum.
- Não existe servidor, e a chave do TMDB fica só nos *secrets* do repositório.

## O que dá para mudar sem mexer no código

| Arquivo | Para quê |
|---|---|
| `config/perfis.json` | Perfis (prateleiras) e seus filtros |
| `config/ja-vistos.json` | Filmes que não devem aparecer: `"tt1234567"` (IMDb) ou `"Título (ano)"` |

Basta editar o arquivo pelo próprio GitHub (ícone de lápis) e salvar. Em cerca de 2 minutos o addon atualiza. Se algo estiver errado, a execução no Actions falha e lista os erros em português.

### Campos de um perfil

| Campo | Exemplo | Observação |
|---|---|---|
| `id` | `"misterio-de-epoca"` | Obrigatório: minúsculas, números e hífen. Mudar o id cria outra prateleira. |
| `nome` | `"Mistério de época"` | Obrigatório. |
| `generos` | `{ "incluir": ["Mistério"], "excluir": ["Comédia"], "modo": "qualquer" }` | Nomes em português, como no TMDB. `modo`: `qualquer` (padrão) ou `todos`. |
| `palavrasChave` | `{ "incluir": ["gothic", "vampire"], "excluir": [] }` | Palavras-chave do TMDB, em inglês. Basta qualquer uma delas para o filme entrar. |
| `notaMinima` | `6.5` | De 0 a 10. |
| `votos` | `{ "minimo": 50, "maximo": 10000 }` | O máximo corta os filmes famosos; o mínimo corta os sem avaliação. |
| `anos` | `{ "de": 1970, "ate": 2005 }` | |
| `paises` | `["ES", "FR"]` | País de origem, em código de duas letras. |
| `idiomas` | `["es", "ko"]` | Idioma original. |
| `streamings` | `["Netflix", "MUBI"]` | Só filmes disponíveis nesses serviços no Brasil. |
| `ordem` | `"nota"` | `nota`, `popularidade` ou `recentes`. |
| `maxFilmes` | `200` | Padrão: 200. |
| `filtroStremio` | `{ "notas": [7, 8], "streamings": ["Netflix"] }` | Opções do menu do Stremio. Se ficar de fora, valem as do `src/Config.js`. |

Streamings aceitos: Netflix, Prime Video, Max, Disney+, Globoplay, Apple TV+, Paramount+ e MUBI.

### Voltar ao padrão

Os perfis originais estão no histórico do Git. No GitHub, abra `config/perfis.json` → **History**, escolha a versão e copie o conteúdo.

## O que fica fixo no código (`src/Config.js`)

Os ids de provedor de cada streaming, a região (BR), o idioma (pt-BR), o id do addon e a URL do TMDB. Se o id do addon mudar, o Stremio passa a tratá-lo como outro addon e será preciso reinstalar.

## Rodar no PC

```bash
npm test
TMDB_CHAVE=sua_chave npm run build   # gera dist/
```

## Limitações

- O Stremio não deixa addons verem o seu histórico, por isso o `ja-vistos.json` é mantido à mão.
- O menu do Stremio aceita um filtro por vez. As combinações aparecem como opções prontas.
- Os dados de streaming vêm do TMDB (via JustWatch) e são atualizados uma vez por semana.
