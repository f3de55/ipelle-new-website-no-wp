import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { APIRoute } from 'astro';
import { CARTELLA } from '../archivio';
import { eFile } from '../schema';

export const GET: APIRoute = async ({ url }) => {
  if (!eFile(url.pathname)) return new Response(null, { status: 404 });
  try {
    const file = await readFile(path.join(CARTELLA, path.basename(url.pathname)));
    return new Response(new Uint8Array(file), { headers: { 'Content-Type': url.pathname.endsWith('.pdf') ? 'application/pdf' : 'image/webp' } });
  } catch {
    return new Response(null, { status: 404 });
  }
};
