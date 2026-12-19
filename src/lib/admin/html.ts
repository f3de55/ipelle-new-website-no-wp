// Ripulisce l'HTML dell'editor: restano solo i tag che il sito sa impaginare, senza stili né attributi
// (tranne l'href dei link). Il testo incollato da Word o da altri siti perde così la formattazione estranea.

const PERMESSI = new Set(['p', 'h2', 'h3', 'strong', 'b', 'em', 'i', 'u', 'ul', 'ol', 'li', 'a', 'br']);
const RINOMINA: Record<string, string> = { div: 'p', h1: 'h2', h4: 'h3', h5: 'h3', h6: 'h3' };
const BLOCCO = '<(?:p|h2|h3|ul|ol)\\b';
const TESTO_SCIOLTO = new RegExp(`^(?!${BLOCCO})[\\s\\S]+?(?=${BLOCCO}|$)`);
export const LINK_SICURO = /^(https?:|mailto:|tel:|\/|#)/i;

export function pulisciHtml(html: string): string {
  const pulito = html
    .replace(/<(script|style|template|iframe|object)[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(\/?)([a-z0-9]+)\b([^>]*)>/gi, (_, chiusura: string, tag: string, attributi: string) => {
      const nome = RINOMINA[tag.toLowerCase()] ?? tag.toLowerCase();
      if (!PERMESSI.has(nome)) return '';
      if (nome !== 'a' || chiusura) return `<${chiusura}${nome}>`;
      const href = attributi.match(/href\s*=\s*("([^"]*)"|'([^']*)')/i);
      const url = (href?.[2] ?? href?.[3] ?? '').trim();
      if (!LINK_SICURO.test(url)) return '<a>';
      const esterno = /^https?:/i.test(url) && !/^https?:\/\/(www\.)?ipelle\.eu/i.test(url);
      return `<a href="${url.replace(/"/g, '&quot;')}"${esterno ? ' target="_blank" rel="noopener"' : ''}>`;
    })
    .replace(/&nbsp;/g, ' ')
    .trim();
  // Un editor svuotato lascia tag senza testo; la prima riga scritta può restare fuori da ogni paragrafo.
  if (!pulito.replace(/<[^>]+>/g, '').trim()) return '';
  return pulito.replace(TESTO_SCIOLTO, (testo) => `<p>${testo.trim()}</p>`);
}
