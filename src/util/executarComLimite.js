/**
 * Executa `tarefa` para cada item com no máximo `limite` chamadas simultâneas,
 * preservando a ordem dos resultados.
 */
export async function executarComLimite(itens, limite, tarefa) {
  const resultados = new Array(itens.length);
  let proximo = 0;

  async function trabalhador() {
    while (proximo < itens.length) {
      const indice = proximo++;
      resultados[indice] = await tarefa(itens[indice], indice);
    }
  }

  const quantidade = Math.max(1, Math.min(limite, itens.length));
  await Promise.all(Array.from({ length: quantidade }, trabalhador));
  return resultados;
}
