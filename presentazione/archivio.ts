import { createHash, randomBytes } from 'node:crypto';
import { mkdir, readdir, readFile, rename, stat, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { iniziali, type Capitolo, type Contenuti, type Eliminata, type Esempi, type Slide } from './contenuti';
import { controlla, Errore, nomiEsempi, parti, partiEsempi, pulisci, type Dati, type Parte } from './schema';

export const CARTELLA = path.resolve(process.env.DATA_DIR ?? 'data', 'presentazione');
const FILE = path.join(CARTELLA, 'contenuti.json');
const GIORNO = 24 * 60 * 60 * 1000;
const QUANTE_ELIMINATE = 30;

let memoria: Promise<Contenuti> | undefined;
let coda: Promise<unknown> = Promise.resolve();

async function daFile(): Promise<Contenuti> {
  let testo: string;
  try {
    testo = await readFile(FILE, 'utf8');
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return iniziali;
    throw e;
  }
  let salvati: Contenuti;
  try {
    salvati = JSON.parse(testo);
  } catch {
    console.error(`Presentazione illeggibile, messa da parte: ${FILE}.illeggibile`);
    await rename(FILE, `${FILE}.illeggibile`);
    return iniziali;
  }
  const esempi = Object.fromEntries(Object.entries(iniziali.esempi).map(([k, v]) => [k, { ...v, ...salvati.esempi?.[k as keyof Esempi] }]));
  return { ...iniziali, ...salvati, cliente: { ...iniziali.cliente, ...salvati.cliente }, esempi: esempi as unknown as Esempi };
}

export const leggi = () =>
  (memoria ??= daFile().catch((e) => {
    memoria = undefined;
    throw e;
  }));

function cambia(compito: (contenuti: Contenuti) => Contenuti) {
  const lavoro = coda.then(async () => {
    const dopo = compito(await leggi());
    const testo = JSON.stringify(dopo, null, 2);
    const provvisorio = `${FILE}.${randomBytes(6).toString('hex')}.tmp`;
    await mkdir(CARTELLA, { recursive: true });
    await writeFile(provvisorio, testo);
    await rename(provvisorio, FILE);
    memoria = Promise.resolve(dopo);
    await togliInutili(testo);
  });
  coda = lavoro.catch(() => {});
  return lavoro;
}

async function togliInutili(testo: string) {
  for (const nome of await readdir(CARTELLA)) {
    if (!/\.(webp|pdf)$/.test(nome) || testo.includes(nome)) continue;
    const file = path.join(CARTELLA, nome);
    if (Date.now() - (await stat(file)).mtimeMs > GIORNO) await unlink(file);
  }
}

export function pronti(contenuti: Contenuti): Contenuti {
  const { nome, dominio, studio } = contenuti.cliente;
  const parole = Object.entries({ cliente: nome, dominio, studio });
  const testo = parole.reduce((t, [parola, vale]) => t.replaceAll(`{${parola}}`, () => JSON.stringify(vale).slice(1, -1)), JSON.stringify(contenuti));
  return JSON.parse(testo);
}

export async function bozza(request: Request) {
  const salvati = await leggi();
  if (request.method !== 'POST') return { id: '', contenuti: pronti(salvati) };
  const modulo = await request.formData();
  const campo = (nome: string) => String(modulo.get(nome) ?? '');
  const { id, contenuti } = applica(salvati, campo('id'), JSON.parse(campo('dati')), campo('dentro'));
  return { id, contenuti: pronti(contenuti) };
}

export type Posto = { tipo: 'cliente' } | { tipo: 'capitolo' | 'slide'; capitolo?: Capitolo } | { tipo: 'esempio'; esempio: keyof Esempi };

export interface Trovata {
  posto: Posto;
  titolo: string;
  parti: Parte[];
  dati: Dati;
}

const casuale = () => randomBytes(5).toString('hex');
const comeDati = (voce: object) => voce as Dati;
const eEsempio = (id: string): id is `esempio-${keyof Esempi}` => id.startsWith('esempio-') && Object.hasOwn(nomiEsempi, id.slice(8));

export function trova(c: Contenuti, id: string, dentro?: string | null): Trovata | undefined {
  if (id === 'cliente') return { posto: { tipo: 'cliente' }, titolo: 'Cliente e copertina', parti: parti.cliente, dati: comeDati(c.cliente) };
  if (eEsempio(id)) {
    const esempio = id.slice(8) as keyof Esempi;
    return { posto: { tipo: 'esempio', esempio }, titolo: nomiEsempi[esempio], parti: partiEsempi[esempio], dati: comeDati(c.esempi[esempio]) };
  }
  if (id === 'nuovo-capitolo') return { posto: { tipo: 'capitolo' }, titolo: 'Nuovo capitolo', parti: parti.capitolo, dati: {} };
  if (id === 'nuova-slide') {
    const capitolo = c.capitoli.find((k) => k.id === dentro);
    const dati: Dati = { tipo: 'schermi', schermi: [{ mostra: 'immagine' }] };
    return capitolo && { posto: { tipo: 'slide', capitolo }, titolo: 'Nuova slide', parti: parti.slide, dati };
  }
  for (const capitolo of c.capitoli) {
    if (capitolo.id === id) return { posto: { tipo: 'capitolo', capitolo }, titolo: capitolo.titolo, parti: parti.capitolo, dati: comeDati(capitolo) };
    const slide = capitolo.slide.find((s) => s.id === id);
    if (slide) return { posto: { tipo: 'slide', capitolo }, titolo: slide.titolo, parti: parti.slide, dati: comeDati(slide) };
  }
}

const conSlide = (c: Contenuti, fai: (k: Capitolo) => Slide[]): Contenuti => ({ ...c, capitoli: c.capitoli.map((k) => ({ ...k, slide: fai(k) })) });

const campiDi = (voce: Trovata) => voce.parti.flatMap((p) => p.campi);

export const impronta = (voce: Trovata) =>
  createHash('sha1')
    .update(JSON.stringify(pulisci(campiDi(voce), voce.dati)))
    .digest('hex');

function normalizza({ posto }: Trovata, dati: Dati) {
  if (posto.tipo !== 'cliente') return dati;
  const dominio = String(dati.dominio)
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .replace(/[/\s<>].*$/, '');
  return { ...dati, dominio, nome: String(dati.nome).replace(/[<>]/g, ''), studio: String(dati.studio).replace(/[<>]/g, '') };
}

export function applica(c: Contenuti, id: string, nuovi: unknown, dentro?: string | null) {
  const voce = trova(c, id, dentro);
  if (!voce) throw new Errore('Questa slide non c’è più: forse è stata eliminata da un’altra scheda.');
  const { posto } = voce;
  const dati = { ...voce.dati, ...normalizza(voce, pulisci(campiDi(voce), nuovi)) };
  if (posto.tipo === 'cliente') return { id, dati, contenuti: { ...c, cliente: dati as unknown as Contenuti['cliente'] } };
  if (posto.tipo === 'esempio') return { id, dati, contenuti: { ...c, esempi: { ...c.esempi, [posto.esempio]: dati } } };
  if (posto.tipo === 'capitolo') {
    if (posto.capitolo) return { id, dati, contenuti: { ...c, capitoli: c.capitoli.map((k) => (k.id === id ? (dati as unknown as Capitolo) : k)) } };
    const capitolo = { ...dati, id: casuale(), slide: [] } as unknown as Capitolo;
    return { id: capitolo.id, dati, contenuti: { ...c, capitoli: [...c.capitoli, capitolo] } };
  }
  const slide = { ...dati, id: id === 'nuova-slide' ? casuale() : id } as unknown as Slide;
  const casa = c.capitoli.find((k) => k.id === dentro) ?? posto.capitolo;
  const contenuti = conSlide(c, (k) => {
    if (k !== casa) return k.slide.filter((s) => s.id !== id);
    return k.slide.some((s) => s.id === id) ? k.slide.map((s) => (s.id === id ? slide : s)) : [...k.slide, slide];
  });
  return { id: slide.id, dati, contenuti };
}

export async function salva(id: string, dati: unknown, prima: string, dentro?: string | null) {
  let salvata = { id, impronta: '' };
  await cambia((c) => {
    const voce = trova(c, id, dentro);
    if (voce && prima && impronta(voce) !== prima)
      throw new Errore('Nel frattempo questa slide è cambiata in un’altra scheda. Copia ciò che ti serve e ricarica la pagina.');
    const nuova = applica(c, id, dati, dentro);
    controlla(campiDi(voce!), nuova.dati);
    salvata = { id: nuova.id, impronta: impronta({ ...voce!, dati: nuova.dati }) };
    return nuova.contenuti;
  });
  return salvata;
}

function inserisci<T extends { id: string }>(elenco: T[], voce: T, prima?: string) {
  const posto = elenco.findIndex((x) => x.id === prima);
  return posto < 0 ? [...elenco, voce] : elenco.toSpliced(posto, 0, voce);
}

export const porta = (id: string, dentro: string, prima: string) =>
  cambia((c) => {
    if (id === prima) return c;
    const capitolo = c.capitoli.find((k) => k.id === id);
    if (capitolo)
      return {
        ...c,
        capitoli: inserisci(
          c.capitoli.filter((k) => k !== capitolo),
          capitolo,
          prima,
        ),
      };
    const slide = c.capitoli.flatMap((k) => k.slide).find((s) => s.id === id);
    if (!slide || !c.capitoli.some((k) => k.id === dentro)) return c;
    return conSlide(c, (k) => {
      const altre = k.slide.filter((s) => s !== slide);
      return k.id === dentro ? inserisci(altre, slide, prima) : altre;
    });
  });

export const nascondi = (id: string) =>
  cambia((c) => {
    const gira = <T extends Capitolo | Slide>(v: T): T => (v.id === id ? { ...v, nascosta: !v.nascosta } : v);
    return { ...c, capitoli: c.capitoli.map((k) => ({ ...gira(k), slide: k.slide.map(gira) })) };
  });

export async function duplica(id: string) {
  const copia = casuale();
  await cambia((c) => {
    const capitolo = c.capitoli.find((k) => k.id === id);
    if (capitolo) {
      const nuovo = { ...capitolo, id: copia, slide: capitolo.slide.map((s) => ({ ...s, id: casuale() })) };
      return { ...c, capitoli: c.capitoli.flatMap((k) => (k === capitolo ? [k, nuovo] : [k])) };
    }
    return conSlide(c, (k) => k.slide.flatMap((s) => (s.id === id ? [s, { ...s, id: copia }] : [s])));
  });
  return copia;
}

export const elimina = (id: string) =>
  cambia((c) => {
    const quando = new Date().toISOString();
    const accanto = (elenco: { id: string }[]) => elenco[elenco.findIndex((x) => x.id === id) + 1]?.id;
    const intero = c.capitoli.find((k) => k.id === id);
    const casa = c.capitoli.find((k) => k.slide.some((s) => s.id === id));
    let tolta: Eliminata;
    if (intero) tolta = { quando, prima: accanto(c.capitoli), intero };
    else if (casa) tolta = { quando, capitolo: casa.id, prima: accanto(casa.slide), slide: casa.slide.find((s) => s.id === id)! };
    else return c;
    const senza = conSlide({ ...c, capitoli: c.capitoli.filter((k) => k !== intero) }, (k) => k.slide.filter((s) => s.id !== id));
    return { ...senza, eliminate: [tolta, ...c.eliminate].slice(0, QUANTE_ELIMINATE) };
  });

export const idEliminata = (e: Eliminata) => ('intero' in e ? e.intero.id : e.slide.id);

export const ripristina = (id: string) =>
  cambia((c) => {
    const tolta = c.eliminate.find((e) => idEliminata(e) === id);
    if (!tolta) return c;
    const eliminate = c.eliminate.filter((e) => e !== tolta);
    if ('intero' in tolta) return { ...c, eliminate, capitoli: inserisci(c.capitoli, tolta.intero, tolta.prima) };
    const casa = c.capitoli.find((k) => k.id === tolta.capitolo) ?? c.capitoli.at(-1);
    if (!casa) throw new Errore('Prima aggiungi un capitolo: la slide non saprebbe dove andare.');
    return { ...conSlide(c, (k) => (k.id === casa.id ? inserisci(k.slide, tolta.slide, tolta.prima) : k.slide)), eliminate };
  });
