import { readdir, unlink } from 'node:fs/promises';
import path from 'node:path';
import { ActionError } from 'astro:actions';
import { lingue, type Lingua } from '../../i18n/lingue';
import { leggi, modifica } from '../contenuti';
import { elaboraImmagine } from '../elaborazione-immagini';
import type { Immagine } from '../immagini';
import type { Contenuti, NomeCollezione, Prodotto } from '../modello';
import { percorsi } from '../storage';
import { slugDa } from '../slug';
import { pulisciHtml } from './html';
import { collezioni, valore } from './schema';

type Voce = Contenuti[NomeCollezione][number];
type Oggetto = Record<string, unknown>;

export const CARTELLA_PUBBLICA = '/media/caricate';
const PESO_MASSIMO = 20 * 1024 * 1024;
const DATA = /^\d{4}-\d{2}-\d{2}$/;

const errore = (message: string) => new ActionError({ code: 'BAD_REQUEST', message });

function unico(base: string, usati: Set<string>) {
  let slug = base || 'senza-nome';
  for (let n = 2; usati.has(slug); n++) slug = `${base}-${n}`;
  return slug;
}

function imposta(oggetto: Oggetto, percorso: string, v: unknown) {
  const chiavi = percorso.split('.');
  const ultima = chiavi.pop()!;
  const fondo = chiavi.reduce((o, k) => (o[k] ??= {}) as Oggetto, oggetto);
  if (v === '' && chiavi.length) delete fondo[ultima];
  else fondo[ultima] = v;
}

const testo = (dati: FormData, chiave: string) => String(dati.get(chiave) ?? '').trim();

async function caricaImmagine(file: File, nome: string) {
  if (!file.type.startsWith('image/')) throw errore(`«${file.name}» non è un’immagine.`);
  if (file.size > PESO_MASSIMO) throw errore(`«${file.name}» supera i 20 MB.`);
  try {
    return await elaboraImmagine(Buffer.from(await file.arrayBuffer()), percorsi.media, nome, CARTELLA_PUBBLICA);
  } catch {
    throw errore(`Non riesco a leggere «${file.name}»: prova a salvarla come JPG o PNG.`);
  }
}

/** Cancella i file di un'immagine caricata dalla dashboard (quelle originali del sito stanno in public e restano). */
async function eliminaImmagine(img: Immagine | undefined) {
  if (!img?.src.startsWith(`${CARTELLA_PUBBLICA}/`)) return;
  const nome = path.basename(img.src);
  const file = await readdir(percorsi.media).catch(() => [] as string[]);
  await Promise.all(file.filter((f) => f.startsWith(`${nome}-`)).map((f) => unlink(path.join(percorsi.media, f)).catch(() => {})));
}

const immaginiDi = (nome: NomeCollezione, voce: Voce) =>
  collezioni[nome].comuni.filter((c) => c.tipo === 'immagine').map((c) => valore(voce, c.nome) as Immagine | undefined);

export async function salvaVoce(nome: NomeCollezione, dati: FormData): Promise<string> {
  const c = collezioni[nome];
  const voci: Voce[] = await leggi(nome);
  const id = testo(dati, 'id');
  const esistente = voci.find((v) => v.id === id);
  if (id && !esistente) throw errore('Questa voce non esiste più: forse è stata eliminata.');
  const altre = voci.filter((v) => v !== esistente);

  const voce = (esistente ? structuredClone(esistente) : { id: '', pubblicato: false }) as Voce & Oggetto;
  voce.pubblicato = dati.get('pubblicato') === '1';

  // Testi per lingua: l'italiano è obbligatorio, l'inglese c'è solo se ha il nome (come una traduzione WPML).
  for (const lingua of lingue) {
    const nomeVoce = testo(dati, `${lingua}.${c.nome}`);
    if (!nomeVoce) {
      if (lingua === 'it') throw errore(`Scrivi ${c.nome === 'titolo' ? 'il titolo' : 'il nome'} in italiano.`);
      delete voce[lingua];
      continue;
    }
    const testi: Oggetto = { ...(voce[lingua] as Oggetto | undefined), seo: {} };
    for (const campo of c.testi) {
      let v = testo(dati, `${lingua}.${campo.nome}`);
      if (campo.tipo === 'ricco') v = pulisciHtml(v);
      if (campo.tipo === 'slug') v = unico(slugDa(v || nomeVoce), new Set(altre.flatMap((a) => a[lingua]?.slug ?? [])));
      if (campo.obbligatorio && !v) throw errore(`Manca «${campo.etichetta}» (${lingua.toUpperCase()}).`);
      if (campo.max && v.length > campo.max) throw errore(`«${campo.etichetta}» (${lingua.toUpperCase()}) supera i ${campo.max} caratteri.`);
      imposta(testi, campo.nome, v);
    }
    voce[lingua] = testi as never;
  }

  if (!esistente) voce.id = unico(slugDa(testo(dati, `it.${c.nome}`)), new Set(voci.map((v) => v.id)));
  if (nome === 'eventi' && !esistente) voce.creato = new Date().toISOString().slice(0, 10);

  const sostituite: (Immagine | undefined)[] = [];
  for (const campo of c.comuni) {
    if (campo.tipo === 'data') {
      const v = testo(dati, campo.nome);
      if (v && !DATA.test(v)) throw errore(`«${campo.etichetta}» non è una data valida.`);
      if (campo.obbligatorio && !v) throw errore(`Manca «${campo.etichetta}».`);
      voce[campo.nome] = v || null;
    } else if (campo.tipo === 'scelta') {
      const v = testo(dati, campo.nome);
      if (!(await campo.opzioni()).some((o) => o.valore === v)) throw errore(`Scegli «${campo.etichetta}».`);
      voce[campo.nome] = v;
    } else {
      const file = dati.get(campo.nome);
      if (file instanceof File && file.size > 0) {
        sostituite.push(voce[campo.nome] as Immagine | undefined);
        voce[campo.nome] = await caricaImmagine(file, `${nome}-${voce.id}-${campo.nome}-${Date.now().toString(36)}`);
      } else if (!voce[campo.nome]) throw errore(`Carica «${campo.etichetta}».`);
    }
  }
  if (typeof voce.inizio === 'string' && typeof voce.fine === 'string' && voce.inizio > voce.fine) throw errore('La data di inizio è dopo quella di fine.');

  await modifica(nome, (tutte: Voce[]) => {
    const i = tutte.findIndex((v) => v.id === voce.id);
    if (i >= 0) tutte[i] = voce;
    else tutte.push(voce);
  });
  await Promise.all(sostituite.map(eliminaImmagine));
  return voce.id;
}

export async function eliminaVoce(nome: NomeCollezione, id: string) {
  if (nome === 'categorie') {
    const usata = (await leggi('prodotti')).filter((p) => p.categoria === id).length;
    if (usata)
      throw errore(`Questa categoria ha ${usata === 1 ? 'un prodotto: spostalo' : `${usata} prodotti: spostali`} in un’altra categoria prima di eliminarla.`);
  }
  let eliminata: Voce | undefined;
  await modifica(nome, (tutte: Voce[]) => {
    const i = tutte.findIndex((v) => v.id === id);
    if (i >= 0) [eliminata] = tutte.splice(i, 1);
  });
  if (eliminata) await Promise.all(immaginiDi(nome, eliminata).map(eliminaImmagine));
}

/** Sposta una voce di un posto; i prodotti si scambiano solo con quelli della stessa categoria. */
export function spostaVoce(nome: NomeCollezione, id: string, verso: 'su' | 'giu') {
  const gruppo = (v: Voce) => (nome === 'prodotti' ? (v as Prodotto).categoria : '');
  return modifica(nome, (tutte: Voce[]) => {
    const i = tutte.findIndex((v) => v.id === id);
    if (i < 0) return;
    const passo = verso === 'su' ? -1 : 1;
    let j = i + passo;
    while (tutte[j] && gruppo(tutte[j]) !== gruppo(tutte[i])) j += passo;
    if (!tutte[j]) return;
    [tutte[i], tutte[j]] = [tutte[j], tutte[i]];
  });
}

export const lingueVoce = (voce: Voce): Lingua[] => lingue.filter((l) => voce[l]);
