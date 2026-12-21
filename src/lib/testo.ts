const ENTITA: Record<string, string> = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

export const testoSemplice = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(?:#(\d+)|#x([\da-f]+)|([a-z]+));/gi, (entita, dec, hex, nome) =>
      dec || hex ? String.fromCodePoint(parseInt(dec ?? hex, dec ? 10 : 16)) : (ENTITA[nome.toLowerCase()] ?? entita),
    )
    .replace(/\s+/g, ' ')
    .replace(/\s([.,;:!?»”])/g, '$1')
    .trim();

export function estratto(html: string, parole = 13) {
  const testo = testoSemplice(html);
  return testo && testo.split(' ').slice(0, parole).join(' ') + '...';
}
