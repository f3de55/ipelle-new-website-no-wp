/** Testo di un HTML, su una riga e senza spazi prima della punteggiatura. */
export const testoSemplice = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\s([.,;:!?»”])/g, '$1')
    .trim();

/** Prime parole del testo, per la card di un evento. */
export function estratto(html: string, parole = 13) {
  const testo = testoSemplice(html);
  return testo && testo.split(' ').slice(0, parole).join(' ') + '...';
}
