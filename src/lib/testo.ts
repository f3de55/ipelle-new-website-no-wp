/** Prime parole del testo, per la card di un evento. */
export function estratto(html: string, parole = 13) {
  const testo = html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return testo && testo.split(' ').slice(0, parole).join(' ') + '...';
}
