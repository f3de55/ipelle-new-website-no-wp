import { createHash } from 'node:crypto';
import { lingue, type Lingua } from '../../i18n/lingue';
import { leggi, modifica } from '../contenuti';
import { aMano, perFine } from '../eventi';
import type { Immagine } from '../immagini';
import type { Contenuti, Evento, NomeCollezione } from '../modello';
import { slugDa } from '../slug';
import { errore } from './errore';
import { caricaImmagine, pulisciImmagini } from './file-immagini';
import { pulisciHtml } from './html';
import { collezioni, type Collezione } from './schema';

type Voce = Contenuti[NomeCollezione][number];
type Oggetto = Record<string, unknown>;

const DATA = /^\d{4}-\d{2}-\d{2}$/;

function unico(proposto: string, usati: Set<string>) {
  const base = proposto || 'senza-nome';
  let slug = base;
  for (let n = 2; usati.has(slug); n++) slug = `${base}-${n}`;
  return slug;
}

/** Id libero e indirizzi che nessun'altra voce usa. `altre` non contiene la voce. */
export function rendiUnica(voce: Voce, altre: Voce[], idProposto?: string) {
  // «nuovo» è la pagina che crea una voce: non può essere anche il nome di una voce.
  if (idProposto !== undefined) voce.id = unico(idProposto, new Set(['nuovo', ...altre.map((v) => v.id)]));
  for (const lingua of lingue) {
    const testi = voce[lingua];
    if (testi) testi.slug = unico(testi.slug, new Set(altre.flatMap((v) => v[lingua]?.slug ?? [])));
  }
}

/** Riconosce se una voce è cambiata da quando è stato aperto il modulo. */
export const impronta = (voce: Voce) => createHash('sha1').update(JSON.stringify(voce)).digest('hex');

function dataValida(v: string) {
  const data = new Date(`${v}T00:00:00Z`);
  return DATA.test(v) && !Number.isNaN(data.getTime()) && data.toISOString().startsWith(v);
}

function imposta(oggetto: Oggetto, percorso: string, v: unknown) {
  const chiavi = percorso.split('.');
  const ultima = chiavi.pop()!;
  const fondo = chiavi.reduce((o, k) => (o[k] ??= {}) as Oggetto, oggetto);
  if (v === '' && chiavi.length) delete fondo[ultima];
  else fondo[ultima] = v;
}

// I moduli inviano gli a capo come due caratteri: contandone uno solo il limite è lo stesso che vede chi scrive.
const testo = (dati: FormData, chiave: string) =>
  String(dati.get(chiave) ?? '')
    .replace(/\r\n/g, '\n')
    .trim();

/** Testi di una lingua, oppure `undefined` se manca il titolo: senza titolo la voce non esiste in quella lingua. */
function leggiTesti(c: Collezione, dati: FormData, lingua: Lingua, attuali: Oggetto | undefined) {
  const principale = testo(dati, `${lingua}.${c.principale}`) || testo(dati, `${lingua}.${c.nome}`);
  if (!principale) return undefined;
  const testi: Oggetto = { ...attuali, seo: {} };
  for (const campo of c.testi) {
    let v = testo(dati, `${lingua}.${campo.nome}`);
    if (campo.tipo === 'riga') v = v.replace(/\s+/g, ' ');
    if (campo.nome === c.principale || campo.nome === c.nome) v ||= principale.slice(0, campo.max);
    if (campo.tipo === 'ricco') v = pulisciHtml(v);
    if (campo.tipo === 'slug') v = slugDa(v) || slugDa(testo(dati, `${lingua}.${c.nome}`) || principale);
    if (campo.max && v.length > campo.max) throw errore(`«${campo.etichetta}» (${lingua.toUpperCase()}) supera i ${campo.max} caratteri.`);
    imposta(testi, campo.nome, v);
  }
  return testi;
}

/** Testi da tradurre, senza indirizzo e campi per Google: se cambiano in italiano la traduzione va riletta. */
const daTradurre = (c: Collezione, testi: unknown) =>
  JSON.stringify(c.testi.filter((t) => t.posto !== 'google').map((t) => (testi as Oggetto | undefined)?.[t.nome] ?? ''));

/** I vecchi indirizzi restano validi: il sito li porta su quello nuovo. */
function ricordaIndirizzi(voce: Voce, prima: Voce) {
  for (const lingua of lingue) {
    const [vecchio, nuovo] = [prima[lingua]?.slug, voce[lingua]?.slug];
    if (!vecchio || !nuovo || vecchio === nuovo) continue;
    const precedenti = [...new Set([...(voce.precedenti?.[lingua] ?? []), vecchio])].filter((s) => s !== nuovo);
    voce.precedenti = { ...voce.precedenti, [lingua]: precedenti };
  }
}

export async function salvaVoce(nome: NomeCollezione, dati: FormData): Promise<string> {
  const c = collezioni[nome];
  const voci: Voce[] = await leggi(nome);
  const id = testo(dati, 'id');
  const esistente = voci.find((v) => v.id === id);
  if (id && !esistente) throw errore('Questa voce non esiste più: forse è stata eliminata.');

  const voce = (esistente ? structuredClone(esistente) : { id: '', pubblicato: false }) as Voce & Oggetto;
  voce.pubblicato = dati.get('pubblicato') === '1';

  // L'italiano è obbligatorio, l'inglese c'è solo se ha il titolo (come una traduzione WPML).
  for (const lingua of lingue) {
    const testi = leggiTesti(c, dati, lingua, voce[lingua] as Oggetto | undefined);
    if (testi) voce[lingua] = testi as never;
    else if (lingua === 'it') throw errore(`Scrivi ${c.principale === 'titolo' ? 'il titolo' : 'il nome'} in italiano.`);
    else delete voce[lingua];
  }
  const cambiato = (l: Lingua) => !!esistente?.[l] && daTradurre(c, voce[l]) !== daTradurre(c, esistente[l]);
  if (!voce.en || cambiato('en') || dati.get('rivista') === '1') delete voce.daRivedere;
  else if (esistente?.en && cambiato('it')) voce.daRivedere = true;

  if (nome === 'eventi' && !esistente) voce.creato = new Date().toISOString().slice(0, 10);

  const daCaricare: { nome: string; file: File }[] = [];
  const sostituite: (Immagine | undefined)[] = [];
  for (const campo of c.comuni) {
    if (campo.tipo === 'data') {
      const v = testo(dati, campo.nome);
      if (v && !dataValida(v)) throw errore(`«${campo.etichetta}» non è una data valida.`);
      voce[campo.nome] = v || null;
    } else if (campo.tipo === 'scelta') {
      const v = testo(dati, campo.nome);
      if (!(await campo.opzioni()).some((o) => o.valore === v)) throw errore(`Scegli «${campo.etichetta}».`);
      voce[campo.nome] = v;
    } else {
      const file = dati.get(campo.nome);
      const presente = file instanceof File && file.size > 0;
      if (presente) daCaricare.push({ nome: campo.nome, file });
      else if (campo.facoltativa && dati.get(`${campo.nome}.togli`) === '1') {
        sostituite.push(voce[campo.nome] as Immagine | undefined);
        delete voce[campo.nome];
      } else if (!voce[campo.nome] && !campo.facoltativa) throw errore(`Manca ${campo.mancante ?? `«${campo.etichetta}»`}.`);
    }
  }
  if (typeof voce.inizio === 'string' && typeof voce.fine === 'string' && voce.inizio > voce.fine) throw errore('La data di inizio è dopo quella di fine.');

  // Le immagini si elaborano solo quando tutto il resto è valido; se qualcosa va storto non ne resta traccia.
  const nuove: Immagine[] = [];
  try {
    for (const { nome: campo, file } of daCaricare) {
      const base = voce.id || slugDa(voce.it!.slug) || 'senza-nome';
      const immagine = await caricaImmagine(file, `${nome}-${base}-${campo}`);
      nuove.push(immagine);
      sostituite.push(voce[campo] as Immagine | undefined);
      voce[campo] = immagine;
    }
    // Conflitti, id e indirizzi si controllano qui, dove le scritture avvengono una alla volta.
    await modifica(nome, (tutte: Voce[]) => {
      const i = esistente ? tutte.findIndex((v) => v.id === id) : -1;
      if (esistente && i < 0) throw errore('Questa voce non esiste più: forse è stata eliminata.');
      const aperta = testo(dati, 'impronta');
      if (esistente && aperta && aperta !== impronta(tutte[i]))
        throw errore('Nel frattempo questa voce è stata modificata altrove. Aprila di nuovo in un’altra scheda e riporta lì le tue modifiche.');
      rendiUnica(
        voce,
        tutte.filter((_, n) => n !== i),
        esistente ? undefined : slugDa(voce.it![c.nome as never]),
      );
      if (i < 0 && nome === 'eventi' && aMano(tutte as Evento[])) {
        // Ordine scelto a mano: il nuovo evento entra dove lo metterebbe la sua data.
        const nuovo = Object.assign(voce, { aMano: true }) as unknown as Evento;
        const prima = (tutte as Evento[]).findIndex((e) => perFine(nuovo, e) < 0);
        tutte.splice(prima < 0 ? tutte.length : prima, 0, voce);
      } else if (i < 0) tutte.push(voce);
      else {
        ricordaIndirizzi(voce, tutte[i]);
        tutte[i] = voce;
      }
    });
  } catch (e) {
    await pulisciImmagini(nuove);
    throw e;
  }
  await pulisciImmagini(sostituite);
  return voce.id;
}
