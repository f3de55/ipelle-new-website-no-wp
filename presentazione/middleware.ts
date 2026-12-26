import { defineMiddleware } from 'astro:middleware';

declare const __PRESENTAZIONE__: { sessione?: string; accesso?: string };
const { sessione, accesso } = __PRESENTAZIONE__;

export const onRequest = defineMiddleware(async ({ url, request, session, redirect }, prossimo) => {
  const presentazione = /^\/(admin\/)?presentazione(\/|$)/.test(url.pathname);
  if (presentazione && sessione && !(await session?.get(sessione))) return redirect(`${accesso}?da=${encodeURIComponent(url.pathname + url.search)}`);

  const risposta = await prossimo();
  if (presentazione) {
    const file = url.pathname.startsWith('/presentazione/file/') && risposta.ok;
    risposta.headers.set('Cache-Control', file ? 'private, max-age=31536000, immutable' : 'no-store');
    risposta.headers.set('X-Robots-Tag', 'noindex');
    if (file) risposta.headers.set('Content-Security-Policy', "frame-ancestors 'self'");
  } else if (request.headers.get('sec-fetch-dest') === 'iframe') risposta.headers.append('Content-Security-Policy', "script-src 'self' 'unsafe-inline'");
  return risposta;
});
