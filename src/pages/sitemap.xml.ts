import type { APIRoute } from 'astro';
import { lingue, linguaPredefinita, type Lingua } from '../i18n/lingue';
import { pagine, type Pagina } from '../i18n/rotte';
import { seo } from '../i18n/seo';
import { leggi, percorsiCategoria, percorsiDi, urlProdotto, urlServizio } from '../lib/contenuti';
import { percorsiEvento } from '../lib/eventi';

export const GET: APIRoute = async ({ site }) => {
  const assoluto = (p: string) => new URL(p, site).href;
  const indicizzabili = (Object.keys(pagine) as Pagina[]).filter((p) => !seo[p][linguaPredefinita].robots?.includes('noindex'));
  const [servizi, categorie, prodotti, eventi] = await Promise.all([leggi('servizi'), leggi('categorie'), leggi('prodotti'), leggi('eventi')]);

  const gruppi: Partial<Record<Lingua, string>>[] = [
    ...indicizzabili.map((p) => pagine[p]),
    ...servizi.filter((v) => v.pubblicato).map((v) => percorsiDi(v, urlServizio)),
    ...categorie.filter((v) => v.pubblicato).map((v) => percorsiCategoria(v, prodotti)),
    ...prodotti.filter((v) => v.pubblicato).map((v) => percorsiDi(v, urlProdotto)),
    ...eventi.filter((v) => v.pubblicato).map(percorsiEvento),
  ];

  const voci = gruppi.flatMap((percorsi) => {
    const presenti = lingue.filter((l) => percorsi[l]);
    const alternativi =
      presenti.length > 1 ? presenti.map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${assoluto(percorsi[l]!)}"/>`).join('') : '';
    return presenti.map((l) => `<url><loc>${assoluto(percorsi[l]!)}</loc>${alternativi}</url>`);
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${voci.join('\n')}
</urlset>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
