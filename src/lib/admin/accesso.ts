import { createHash, timingSafeEqual } from 'node:crypto';
import type { APIContext, AstroSession } from 'astro';
import { DASHBOARD_PASSWORD } from 'astro:env/server';

type Contesto = Pick<APIContext, 'request' | 'clientAddress'>;

const TENTATIVI = 10;
const FINESTRA = 15 * 60 * 1000;
const CHIAVE = 'dashboard';
const errori = new Map<string, { n: number; da: number }>();

const impronta = (testo: string) => createHash('sha256').update(testo).digest();

const mittente = ({ request, clientAddress }: Contesto) => request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() || clientAddress;

export function verificaPassword(password: string, contesto: Contesto): 'ok' | 'errata' | 'bloccato' {
  const ip = mittente(contesto);
  const ora = Date.now();
  for (const [chiave, e] of errori) if (ora - e.da > FINESTRA) errori.delete(chiave);
  const e = errori.get(ip) ?? { n: 0, da: ora };
  if (e.n >= TENTATIVI) return 'bloccato';
  if (DASHBOARD_PASSWORD && timingSafeEqual(impronta(password), impronta(DASHBOARD_PASSWORD))) {
    errori.delete(ip);
    return 'ok';
  }
  errori.set(ip, { ...e, n: e.n + 1 });
  return 'errata';
}

export const autenticato = async (sessione: AstroSession | undefined) => (await sessione?.get(CHIAVE)) === true;

export async function entra(sessione: AstroSession | undefined) {
  if (!sessione) return;
  await sessione.regenerate();
  sessione.set(CHIAVE, true);
}

export const esci = (sessione: AstroSession | undefined) => sessione?.destroy();
