import { subscribe } from 'node:diagnostics_channel';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { defineMiddleware } from 'astro:middleware';
import { autenticato } from './lib/admin/accesso';

const spostamenti: [RegExp, string][] = [
  [/^\/(sitemap_index|page-sitemap|post-sitemap|servizio-sitemap|product-sitemap|category-sitemap|product_cat-sitemap)\.xml$/, '/sitemap.xml'],
  [/^\/en\/home\/?$/, '/en/'],
  [/^\/en\/events\/category\/senza-categoria\/?$/, '/en/events/'],
  [/^\/(eventi|en\/events)\/page\/\d+\/?$/, '/$1/'],
  [/^\/(eventi\/categoria|en\/events\/category)\/([^/]+)\/page\/\d+\/?$/, '/$1/$2/'],
];

const ADMIN = /^\/admin(\/|$)/;
const ACCESSO = '/admin/accedi/';

const INTESTAZIONI = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};
const POLITICA = "base-uri 'self'; form-action 'self'; object-src 'none'; frame-ancestors";

if (import.meta.env.PROD)
  subscribe('http.server.request.start', (messaggio) => {
    const { request, response } = messaggio as { request: IncomingMessage; response: ServerResponse };
    if (request.url?.startsWith('/media/')) response.setHeader('Cache-Control', 'public, max-age=604800, stale-while-revalidate=86400');
  });

function comprimi(risposta: Response, accettate: string | null) {
  const comprimibile = /^(text\/|application\/(json|xml))/.test(risposta.headers.get('Content-Type') ?? '');
  if (!risposta.body || !comprimibile || risposta.headers.has('Content-Encoding')) return risposta;
  risposta.headers.append('Vary', 'Accept-Encoding');
  if (!accettate?.includes('gzip')) return risposta;
  risposta.headers.set('Content-Encoding', 'gzip');
  risposta.headers.delete('Content-Length');
  return new Response(risposta.body.pipeThrough(new CompressionStream('gzip')), risposta);
}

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
  for (const [nome, valore] of Object.entries(INTESTAZIONI)) risposta.headers.set(nome, valore);
  risposta.headers.set('Content-Security-Policy', `${POLITICA} ${admin ? "'none'" : "'self'"}`);
  if (url.protocol === 'https:') risposta.headers.set('Strict-Transport-Security', 'max-age=31536000');
  if (admin) {
    risposta.headers.set('Cache-Control', 'no-store');
    risposta.headers.set('X-Robots-Tag', 'noindex');
  }
  return import.meta.env.PROD ? comprimi(risposta, request.headers.get('accept-encoding')) : risposta;
});
