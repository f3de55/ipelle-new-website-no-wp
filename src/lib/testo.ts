const ENTITA: Record<string, string> = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

export const testoSemplice = (html: string) =>
  html
    .replace(/<\/?(?:strong|b|em|i|u|a)\b[^>]*>/gi, '')
    .replace(/[.;,]?\s*<\/li>\s*<li[^>]*>/gi, '; ')
    .replace(/[.;,]?\s*<\/li>\s*<\/[uo]l>/gi, '. ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(?:#(\d+)|#x([\da-f]+)|([a-z]+));/gi, (entita, dec, hex, nome) =>
      dec || hex ? String.fromCodePoint(parseInt(dec ?? hex, dec ? 10 : 16)) : (ENTITA[nome.toLowerCase()] ?? entita),
    )
    .replace(/\s+/g, ' ')
    .replace(/\s([.,;:!?»”])/g, '$1')
    .trim();

export const sezioniDi = (html: string) =>
  html
    .split(/(?=<h2>)/)
    .map((parte) => ({ titolo: testoSemplice(parte.match(/^<h2>(.*?)<\/h2>/s)?.[1] ?? ''), testo: parte.replace(/^<h2>.*?<\/h2>/s, '').trim() }))
    .filter((s) => s.titolo || s.testo);

export const datiDi = (righe = '') =>
  righe.split('\n').flatMap((riga) => {
    const [nome, ...valore] = riga.split(':');
    return valore.length ? [{ nome: nome.trim(), valore: valore.join(':').trim() }] : [];
  });

export const conPuntini = (html: string) => html.trim() && html.replace(/[.,;:!?…\s]*((?:<\/\w+>\s*)*)$/, '...$1');

export function estratto(html: string, lettere = 88) {
  const testo = testoSemplice(html);
  return testo.length > lettere ? conPuntini(testo.slice(0, testo.lastIndexOf(' ', lettere))) : testo;
}
