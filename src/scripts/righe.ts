export function larghezzaRighe(elemento: Element): number {
  const intervallo = document.createRange();
  intervallo.selectNodeContents(elemento);
  const righe = [...intervallo.getClientRects()];
  if (!righe.length) return 0;
  return Math.max(...righe.map((r) => r.right)) - Math.min(...righe.map((r) => r.left));
}
