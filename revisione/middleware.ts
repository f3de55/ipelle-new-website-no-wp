import { defineMiddleware } from 'astro:middleware';
import { autenticato } from '../src/lib/admin/accesso';
import { leggi } from './dati';

const RIQUADRO = '/admin/revisione/riquadro/';

export const onRequest = defineMiddleware(async (contesto, prossimo) => {
  const { request, url } = contesto;
  const esclusa = /^\/(admin|presentazione)(\/|$)/.test(url.pathname) || request.headers.get('sec-fetch-dest') === 'iframe';
  const attiva = !esclusa && (await leggi()).attiva && (await autenticato(contesto.session));
  const risposta = await prossimo();
  if (!attiva || !risposta.headers.get('content-type')?.startsWith('text/html')) return risposta;

  const pagina = await risposta.text();
  const headers = { cookie: request.headers.get('cookie') ?? '' };
  const riquadro = await (await contesto.rewrite(new Request(new URL(RIQUADRO, url), { headers }))).text();
  const intestazioni = new Headers(risposta.headers);
  intestazioni.delete('content-length');
  intestazioni.set('cache-control', 'no-store');
  return new Response(
    pagina.replace(/<\/body>(?![\s\S]*<\/body>)/, () => `${riquadro.replace(/^<!doctype html>/i, '')}</body>`),
    { status: risposta.status, headers: intestazioni },
  );
});
