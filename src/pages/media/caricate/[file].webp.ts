import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { APIRoute } from 'astro';
import { percorsi } from '../../../lib/storage';

// Immagini caricate dalla dashboard: stanno in DATA_DIR/media, fuori dalla build.
export const GET: APIRoute = async ({ params }) => {
  const nome = params.file ?? '';
  if (!/^[a-z0-9-]+$/.test(nome)) return new Response(null, { status: 404 });
  try {
    const dati = await readFile(path.join(percorsi.media, `${nome}.webp`));
    return new Response(dati, { headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=31536000, immutable' } });
  } catch {
    return new Response(null, { status: 404 });
  }
};
