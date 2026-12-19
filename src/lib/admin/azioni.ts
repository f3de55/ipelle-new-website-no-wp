// Azioni rapide degli elenchi: ordine, visibilità, copia, cestino. `modifica` esegue le scritture una alla volta.
import { leggi, modifica } from '../contenuti';
import { aMano, categoria as gruppoEvento, inOrdine, senzaData } from '../eventi';
import type { Contenuti, Evento, NomeCollezione, Prodotto } from '../modello';
import { cestina, leggiCestino, togliDalCestino } from './cestino';
import { errore } from './errore';
import { immaginiDi, pulisciImmagini } from './file-immagini';
import { rendiUnica } from './salva';
import { collezioni } from './schema';

type Voce = Contenuti[NomeCollezione][number];

const SPARITA = 'Questa voce non esiste più: forse è stata eliminata.';

function posto(tutte: Voce[], id: string) {
  const i = tutte.findIndex((v) => v.id === id);
  if (i < 0) throw errore(SPARITA);
  return i;
}

export async function eliminaVoce(nome: NomeCollezione, id: string) {
  if (nome === 'categorie') {
    const usata = (await leggi('prodotti')).filter((p) => p.categoria === id).length;
    if (usata)
      throw errore(`Questa categoria ha ${usata === 1 ? 'un prodotto: spostalo' : `${usata} prodotti: spostali`} in un’altra categoria prima di eliminarla.`);
  }
  const tutte: Voce[] = await leggi(nome);
  const i = posto(tutte, id);
  // Prima nel cestino, poi via dall'elenco: se qualcosa si interrompe a metà non si perde niente.
  const { codice, uscite } = await cestina({ collezione: nome, posto: i, voce: tutte[i] });
  await modifica(nome, (attuali: Voce[]) => void attuali.splice(posto(attuali, id), 1));
  await pulisciImmagini(uscite.flatMap((e) => immaginiDi(e.collezione, e.voce)));
  return codice;
}

/** Rimette una voce eliminata dov'era; se nel frattempo il suo nome o indirizzo è stato preso, ne riceve uno nuovo. */
export async function ripristinaVoce(codice: string) {
  const eliminata = (await leggiCestino()).find((e) => e.codice === codice);
  if (!eliminata) throw errore('Questa voce non è più nel cestino: forse è già stata ripristinata.');
  const voce = structuredClone(eliminata.voce);
  await modifica(eliminata.collezione, (tutte: Voce[]) => {
    rendiUnica(voce, tutte, voce.id);
    tutte.splice(eliminata.posto, 0, voce);
  });
  await togliDalCestino(codice);
  return { collezione: eliminata.collezione, id: voce.id };
}

/** Copia nascosta, subito dopo l'originale: utile per le fiere che tornano ogni anno. I campi per Google ripartono vuoti. */
export async function duplicaVoce(nome: NomeCollezione, id: string) {
  const c = collezioni[nome];
  let copia: Voce;
  await modifica(nome, (tutte: Voce[]) => {
    const i = posto(tutte, id);
    copia = structuredClone(tutte[i]);
    copia.pubblicato = false;
    delete copia.precedenti;
    if ('creato' in copia) copia.creato = new Date().toISOString().slice(0, 10);
    for (const [lingua, coda] of [
      ['it', ' (copia)'],
      ['en', ' (copy)'],
    ] as const) {
      const testi = copia[lingua] as Record<string, unknown> | undefined;
      if (!testi) continue;
      testi.seo = {};
      const massimo = c.testi.find((t) => t.nome === c.nome)!.max!;
      testi[c.nome] = `${String(testi[c.nome]).slice(0, massimo - coda.length)}${coda}`;
    }
    rendiUnica(copia, tutte, id);
    tutte.splice(i + 1, 0, copia);
  });
  return copia!.id;
}

export const mostraVoce = (nome: NomeCollezione, id: string, pubblicato: boolean) =>
  modifica(nome, (tutte: Voce[]) => {
    const i = posto(tutte, id);
    tutte[i] = { ...tutte[i], pubblicato };
  });

const gruppo = (v: Voce) => ('categoria' in v ? v.categoria : '');

/** La voce compare nel filtro dell'elenco eventi da cui si sta spostando. */
function mostrata(v: Voce, filtro: string) {
  if (!filtro) return true;
  const e = v as Evento;
  return filtro === 'nascosti' ? !e.pubblicato : senzaData(e) || gruppoEvento(e) === filtro;
}

/** Al primo spostamento l'ordine per data diventa quello salvato, da cambiare a mano. */
function fissaOrdine(nome: NomeCollezione, tutte: Voce[]) {
  if (nome !== 'eventi' || aMano(tutte as Evento[])) return;
  tutte.splice(0, tutte.length, ...inOrdine(tutte as Evento[]).map((e) => ({ ...e, aMano: true })));
}

/** Gli eventi tornano a seguire le date. */
export const ordinaPerData = () =>
  modifica('eventi', (tutte) => {
    tutte.splice(0, tutte.length, ...tutte.map(({ aMano: _, ...e }) => e));
  });

/** Sposta una voce di un posto tra quelle che si vedono: stessa categoria per i prodotti, stesso filtro per gli eventi. */
export const spostaVoce = (nome: NomeCollezione, id: string, verso: 'su' | 'giu', filtro = '') =>
  modifica(nome, (tutte: Voce[]) => {
    fissaOrdine(nome, tutte);
    const i = posto(tutte, id);
    const passo = verso === 'su' ? -1 : 1;
    let j = i + passo;
    while (tutte[j] && (gruppo(tutte[j]) !== gruppo(tutte[i]) || !mostrata(tutte[j], filtro))) j += passo;
    if (tutte[j]) tutte.splice(j, 0, ...tutte.splice(i, 1));
  });

/** Mette una voce tra due vicine (quelle che si vedono dopo il trascinamento); un prodotto può cambiare categoria. */
export async function ordinaVoce(nome: NomeCollezione, id: string, vicine: { dopo?: string; prima?: string }, categoria?: string) {
  if (nome === 'prodotti' && categoria && !(await leggi('categorie')).some((c) => c.id === categoria)) throw errore('Questa categoria non esiste più.');
  await modifica(nome, (tutte: Voce[]) => {
    fissaOrdine(nome, tutte);
    const [voce] = tutte.splice(posto(tutte, id), 1);
    const dopo = tutte.findIndex((v) => v.id === vicine.dopo);
    const prima = tutte.findIndex((v) => v.id === vicine.prima);
    const nuova = nome === 'prodotti' && categoria ? ({ ...voce, categoria } as Prodotto) : voce;
    tutte.splice(dopo >= 0 ? dopo + 1 : prima >= 0 ? prima : tutte.length, 0, nuova);
  });
}
