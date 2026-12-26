import type { APIRoute } from 'astro';
import { salva } from '../archivio';
import { Errore } from '../schema';

export const POST: APIRoute = async ({ request }) => {
  const { id, dati, impronta, dentro } = await request.json();
  try {
    return Response.json(await salva(String(id), dati, String(impronta ?? ''), dentro));
  } catch (e) {
    if (e instanceof Errore) return Response.json({ errore: e.message }, { status: 400 });
    throw e;
  }
};
