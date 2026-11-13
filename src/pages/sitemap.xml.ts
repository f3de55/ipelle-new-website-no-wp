import type { APIRoute } from 'astro';
import { lingue, type Lingua } from '../i18n/lingue';
import { rotte, type ChiaveRotta } from '../i18n/rotte';
import { risolviPagina } from '../modelli/indice';
import { percorsiEvento, tuttiGliEventi } from '../lib/eventi';

export const prerender = false;

const eventiStatici: ChiaveRotta[] = ['eventi', 'eventi/categoria/next', 'eventi/categoria/archivio'];

export const GET: APIRoute = async ({ site }) => {
  const assoluto = (p: string) => new URL(p, site).href;
  const gruppi: Partial<Record<Lingua, string>>[] = [];
  for (const chiave of Object.keys(rotte) as ChiaveRotta[]) {
    if (eventiStatici.includes(chiave) || lingue.some((l) => risolviPagina(chiave, l))) gruppi.push(rotte[chiave]);
  }
  for (const e of await tuttiGliEventi()) if (e.pubblicato) gruppi.push(percorsiEvento(e));
  const voci = gruppi.flatMap((g) =>
    lingue
      .filter((l) => g[l])
      .map((l) => {
        const alternative = lingue
          .filter((x) => g[x])
          .map((x) => `<xhtml:link rel="alternate" hreflang="${x}" href="${assoluto(g[x]!)}"/>`)
          .join('');
        return `<url><loc>${assoluto(g[l]!)}</loc>${Object.keys(g).length > 1 ? alternative : ''}</url>`;
      }),
  );
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${voci.join('')}</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
