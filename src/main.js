import { Container } from './Container.js';

// Ponto de entrada: só delega. Uso: TMDB_CHAVE=... node src/main.js
try {
  await Container.criarPublicacao().executar();
} catch (erro) {
  console.error(erro.message);
  process.exitCode = 1;
}
