/** Normaliza para comparação: sem acento, minúsculo e sem espaços nas pontas. */
export function normalizar(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/** Formata nota no padrão brasileiro: 7.5 → "7,5". */
export function formatarNota(nota) {
  return String(Number(nota.toFixed(1))).replace('.', ',');
}

export function escaparHtml(texto) {
  return String(texto ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
