const ENTITA: Record<string, string> = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

/**
 * Testo di un HTML, su una riga e senza spazi prima della punteggiatura. Le entità («&amp;») tornano
 * caratteri: il testo finisce in attributi e JSON-LD, che Astro codifica di nuovo da sé.
 */
export const testoSemplice = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(?:#(\d+)|#x([\da-f]+)|([a-z]+));/gi, (entita, dec, hex, nome) =>
      dec || hex ? String.fromCodePoint(parseInt(dec ?? hex, dec ? 10 : 16)) : (ENTITA[nome.toLowerCase()] ?? entita),
    )
    .replace(/\s+/g, ' ')
    .replace(/\s([.,;:!?»”])/g, '$1')
    .trim();

/** Prime parole del testo, per la card di un evento. */
export function estratto(html: string, parole = 13) {
  const testo = testoSemplice(html);
  return testo && testo.split(' ').slice(0, parole).join(' ') + '...';
}
