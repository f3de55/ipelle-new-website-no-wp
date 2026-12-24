import { leggi, modifica } from '../contenuti';
import { aMano, compareIn, inOrdine, type Categoria } from '../eventi';
import type { Contenuti, Evento, NomeCollezione, Prodotto } from '../modello';
import { cestina, prendiDalCestino } from './cestino';
import { errore } from './errore';
import { immaginiDi, pulisciImmagini } from './file-immagini';
import { rendiUnica } from './salva';
import { collezioni } from './schema';

type Voce = Contenuti[NomeCollezione][number];

const SPARITA = 'Questa voce non esiste più: forse è stata eliminata.';
const NON_NEL_CESTINO = 'Questa voce non è più nel cestino.';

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
  let i = -1;
  let voce: Voce;
  await modifica(nome, (tutte: Voce[]) => {
    i = posto(tutte, id);
    [voce] = tutte.splice(i, 1);
  });
  const { codice, uscite } = await cestina({ collezione: nome, posto: i, voce: voce! });
  await pulisciImmagini(uscite.flatMap((e) => immaginiDi(e.collezione, e.voce)));
  return codice;
}

export async function ripristinaVoce(codice: string) {
  const [eliminata] = await prendiDalCestino((e) => e.codice === codice);
  if (!eliminata) throw errore(NON_NEL_CESTINO);
  const { collezione, voce } = eliminata;
  await modifica(collezione, (tutte: Voce[]) => {
    rendiUnica(voce, tutte, voce.id);
    if (collezione === 'eventi') {
      const evento = voce as Evento;
      if (aMano(tutte as Evento[])) evento.aMano = true;
      else delete evento.aMano;
    }
    tutte.splice(eliminata.posto, 0, voce);
  });
  return { collezione, id: voce.id };
}

export async function eliminaPerSempre(codice: string) {
  const [eliminata] = await prendiDalCestino((e) => e.codice === codice);
  if (!eliminata) throw errore(NON_NEL_CESTINO);
  await pulisciImmagini(immaginiDi(eliminata.collezione, eliminata.voce));
}

export async function svuotaCestino() {
  const eliminate = await prendiDalCestino(() => true);
  await pulisciImmagini(eliminate.flatMap((e) => immaginiDi(e.collezione, e.voce)));
}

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

function scavalcabile(v: Voce, filtro: string) {
  const e = v as Evento;
  if (e.inArrivo) return false;
  if (!filtro) return true;
  return filtro === 'nascosti' ? !e.pubblicato : compareIn(e, filtro as Categoria);
}

function fissaOrdine(nome: NomeCollezione, tutte: Voce[]) {
  if (nome !== 'eventi') return;
  tutte.splice(0, tutte.length, ...inOrdine(tutte as Evento[]).map((e) => ({ ...e, aMano: true })));
}

export const ordinaPerData = () =>
  modifica('eventi', (tutte) => {
    tutte.splice(0, tutte.length, ...tutte.map(({ aMano: _, ...e }) => e));
  });

export const spostaVoce = (nome: NomeCollezione, id: string, verso: 'su' | 'giu', filtro = '') =>
  modifica(nome, (tutte: Voce[]) => {
    fissaOrdine(nome, tutte);
    const i = posto(tutte, id);
    const passo = verso === 'su' ? -1 : 1;
    let j = i + passo;
    while (tutte[j] && (gruppo(tutte[j]) !== gruppo(tutte[i]) || !scavalcabile(tutte[j], filtro))) j += passo;
    if (tutte[j]) tutte.splice(j, 0, ...tutte.splice(i, 1));
  });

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
