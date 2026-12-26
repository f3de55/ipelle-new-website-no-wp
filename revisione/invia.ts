import type { APIContext, APIRoute } from 'astro';
import { z } from 'astro/zod';
import { apriFile, caricaPezzo, Errore, ricevi } from './dati';
import { PESO_MASSIMO } from './limiti';

const pagina = z.string().trim().min(1).max(200);
const richieste = z.discriminatedUnion('tipo', [
  z.object({
    tipo: z.literal('file'),
    pagina,
    nome: z.string().min(1).max(300),
    formato: z.string().max(150),
    peso: z.number().int().min(1).max(PESO_MASSIMO),
  }),
  z.object({
    tipo: z.literal('richiesta'),
    pagina,
    indirizzo: z
      .string()
      .regex(/^\/(?![/\\])/)
      .max(500),
    sezione: z.string().trim().max(200),
    testo: z.string().trim().max(20000),
    file: z.array(z.object({ nome: z.string().max(300), url: z.string().startsWith('https://drive.google.com/file/d/') })).max(100),
  }),
]);

async function rispondi({ request, url }: APIContext, lavoro: () => Promise<unknown>) {
  if (request.headers.get('origin') !== url.origin) return new Response(null, { status: 403 });
  try {
    return Response.json((await lavoro()) ?? {});
  } catch (e) {
    if (e instanceof Errore) return Response.json({ errore: e.message }, { status: 502 });
    if (e instanceof z.ZodError) return Response.json({ errore: 'Richiesta non valida.' }, { status: 400 });
    throw e;
  }
}

export const POST: APIRoute = (contesto) =>
  rispondi(contesto, async () => {
    const dati = richieste.parse(await contesto.request.json());
    if (dati.tipo === 'file') return apriFile(dati);
    const { tipo: _, ...nuova } = dati;
    if (!nuova.testo && !nuova.file.length) throw new Errore('Scrivi un testo o aggiungi un file.');
    return ricevi({ ...nuova, indirizzo: new URL(nuova.indirizzo, contesto.url).href });
  });

export const PUT: APIRoute = (contesto) =>
  rispondi(contesto, async () => {
    const intestazione = (nome: string) => contesto.request.headers.get(nome) ?? '';
    return caricaPezzo(intestazione('x-sessione'), Number(intestazione('x-da')), Number(intestazione('x-peso')), await contesto.request.arrayBuffer());
  });
