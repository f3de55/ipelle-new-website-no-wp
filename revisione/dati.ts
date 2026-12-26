import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { inSerie, leggiJson, percorsi, scriviJson } from '../src/lib/storage';

export interface FileInviato {
  nome: string;
  url: string;
}

export interface Richiesta {
  id: string;
  quando: string;
  pagina: string;
  indirizzo: string;
  sezione: string;
  testo: string;
  file: FileInviato[];
  suDrive: boolean;
}

interface Revisione {
  attiva: boolean;
  google?: string;
  cartella?: string;
  richieste: Richiesta[];
}

export class Errore extends Error {}

const FILE = path.join(percorsi.data, 'revisione.json');
const SCRIPT = /^https:\/\/script\.google\.com\/(a\/)?macros\/[\w./-]+\/exec$/;
const SESSIONE = 'https://www.googleapis.com/upload/drive/v3/files?';
const ATTESA = 90_000;

let memoria: Revisione | undefined;

export const leggi = async () => (memoria ??= await leggiJson<Revisione>(FILE, { attiva: false, richieste: [] }));

const cambia = (nuovi: (r: Revisione) => Partial<Revisione>) =>
  inSerie(async () => {
    const prima = await leggi();
    const dopo = { ...prima, ...nuovi(prima) };
    await scriviJson(FILE, dopo);
    memoria = dopo;
  });

async function chiedi<T>(script: string | undefined, dati: Record<string, unknown>): Promise<T> {
  if (!script) throw new Errore('Google Drive non è ancora collegato.');
  let risposta: T & { errore?: string };
  try {
    const r = await fetch(script, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dati),
      signal: AbortSignal.timeout(ATTESA),
    });
    risposta = await r.json();
  } catch {
    throw new Errore('Google non risponde come previsto. Controlla che l’app web sia aperta a «Chiunque», poi riprova.');
  }
  if (risposta.errore) throw new Errore(risposta.errore);
  return risposta;
}

export const accendi = (attiva: boolean) => cambia(() => ({ attiva }));

export async function collega(link: string) {
  if (!SCRIPT.test(link)) throw new Errore('Il link non è quello giusto: comincia con https://script.google.com/macros/ e finisce con /exec.');
  const { cartella } = await chiedi<{ cartella: string }>(link, { lavoro: 'collega' });
  await cambia(() => ({ google: link, cartella, attiva: true }));
  await spedisci();
}

let spedizione: Promise<void> | undefined;

export const spedisci = () => (spedizione ??= manda().finally(() => (spedizione = undefined)));

async function manda() {
  const inviate = new Set<string>();
  for (;;) {
    const { google, richieste } = await leggi();
    const prossima = richieste.find((r) => !r.suDrive && !inviate.has(r.id));
    if (!google || !prossima) return;
    await chiedi(google, { lavoro: 'richiesta', ...prossima });
    inviate.add(prossima.id);
    await cambia((r) => ({ richieste: r.richieste.map((x) => (x.id === prossima.id ? { ...x, suDrive: true } : x)) }));
  }
}

export async function ricevi(nuova: Omit<Richiesta, 'id' | 'quando' | 'suDrive'>) {
  const richiesta = { id: randomUUID(), quando: new Date().toISOString(), ...nuova, suDrive: false };
  await cambia((r) => ({ richieste: [...r.richieste, richiesta] }));
  spedisci().catch((e) => console.error('Revisione, richiesta non ancora su Drive:', e.message));
}

export async function apriFile(dati: { pagina: string; nome: string; formato: string; peso: number }) {
  const { google } = await leggi();
  const { sessione } = await chiedi<{ sessione: string }>(google, { lavoro: 'file', ...dati });
  if (!sessione?.startsWith(SESSIONE)) throw new Errore('Google Drive non ha aperto il caricamento: riprova.');
  return { sessione };
}

export async function caricaPezzo(sessione: string, da: number, peso: number, pezzo: ArrayBuffer) {
  if (!sessione.startsWith(SESSIONE)) throw new Errore('Caricamento non valido.');
  let risposta: Response;
  try {
    risposta = await fetch(sessione, {
      method: 'PUT',
      headers: { 'Content-Range': pezzo.byteLength ? `bytes ${da}-${da + pezzo.byteLength - 1}/${peso}` : `bytes */${peso}` },
      body: pezzo,
      redirect: 'manual',
      signal: AbortSignal.timeout(ATTESA),
    });
  } catch {
    throw new Errore('Google Drive non risponde: riprova.');
  }
  if (risposta.status === 308) return { arrivati: Number(risposta.headers.get('range')?.split('-')[1] ?? -1) + 1 };
  if (!risposta.ok) throw new Errore(`Google Drive ha rifiutato il file (${risposta.status}).`);
  const { id, name } = await risposta.json();
  return { file: { nome: name, url: `https://drive.google.com/file/d/${id}/view` } satisfies FileInviato };
}
