import { defineMiddleware } from 'astro:middleware';

declare const __PRESENTAZIONE__: { sessione?: string; accesso?: string };
const { sessione, accesso } = __PRESENTAZIONE__;

export const onRequest = defineMiddleware(async ({ url, request, session, redirect }, prossimo) => {
  const presentazione = /^\/presentazione(\/|$)/.test(url.pathname);
  if (presentazione && sessione && !(await session?.get(sessione))) return redirect(`${accesso}?da=${encodeURIComponent(url.pathname + url.search)}`);

  const risposta = await prossimo();
  if (presentazione) {
    risposta.headers.set('Cache-Control', 'no-store');
    risposta.headers.set('X-Robots-Tag', 'noindex');
  } else if (request.headers.get('sec-fetch-dest') === 'iframe') risposta.headers.append('Content-Security-Policy', "script-src 'self' 'unsafe-inline'");
  return risposta;
});
