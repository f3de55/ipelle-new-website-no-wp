import { defineMiddleware } from 'astro:middleware';
import { autenticato } from './lib/admin/accesso';

// Vecchi URL di WordPress (Rank Math, WPML, paginazioni) ancora indicizzati: 301 verso quelli nuovi.
const spostamenti: [RegExp, string][] = [
  [/^\/(sitemap_index|page-sitemap|post-sitemap|servizio-sitemap|product-sitemap|category-sitemap|product_cat-sitemap)\.xml$/, '/sitemap.xml'],
  [/^\/en\/home\/?$/, '/en/'],
  [/^\/en\/events\/category\/senza-categoria\/?$/, '/en/events/'],
  [/^\/(eventi|en\/events)\/page\/\d+\/?$/, '/$1/'],
  [/^\/(eventi\/categoria|en\/events\/category)\/([^/]+)\/page\/\d+\/?$/, '/$1/$2/'],
];

const ADMIN = /^\/admin(\/|$)/;
const ACCESSO = '/admin/accedi/';

export const onRequest = defineMiddleware(async (contesto, prossimo) => {
  const { url, request } = contesto;
  const percorso = url.pathname;
  for (const [modello, verso] of spostamenti) if (modello.test(percorso)) return contesto.redirect(percorso.replace(modello, verso), 301);

  if (request.method === 'POST' && percorso.startsWith('/_actions/') && request.headers.get('origin') !== url.origin)
    return new Response('Forbidden', { status: 403 });

  const admin = ADMIN.test(percorso);
  if (admin && percorso !== ACCESSO && !(await autenticato(contesto.session)))
    return contesto.redirect(`${ACCESSO}?da=${encodeURIComponent(percorso + url.search)}`);

  const risposta = await prossimo();
  risposta.headers.set('X-Content-Type-Options', 'nosniff');
  risposta.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (admin) {
    risposta.headers.set('Cache-Control', 'no-store');
    risposta.headers.set('X-Robots-Tag', 'noindex');
    risposta.headers.set('X-Frame-Options', 'DENY');
  }
  return risposta;
});
