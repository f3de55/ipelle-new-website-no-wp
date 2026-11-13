import { defineMiddleware } from 'astro:middleware';

const spostamenti: [RegExp, string][] = [
  [/^\/wp-content\/uploads\/(\d{4}\/\d{2}\/.+)$/, '/media/$1'],
  [/^\/(sitemap_index|page-sitemap|post-sitemap|servizio-sitemap|product-sitemap|category-sitemap|product_cat-sitemap)\.xml$/, '/sitemap.xml'],
  [/^\/en\/home\/?$/, '/en/'],
  [/^\/(eventi|en\/events)\/page\/\d+\/?$/, '/$1/'],
  [/^\/(eventi\/categoria|en\/events\/category)\/([^/]+)\/page\/\d+\/?$/, '/$1/$2/'],
];

export const onRequest = defineMiddleware(async (contesto, prossimo) => {
  const percorso = contesto.url.pathname;
  for (const [modello, verso] of spostamenti) if (modello.test(percorso)) return contesto.redirect(percorso.replace(modello, verso), 301);
  const risposta = await prossimo();
  risposta.headers.set('X-Content-Type-Options', 'nosniff');
  risposta.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  return risposta;
});
