import { stat } from 'node:fs/promises';
import path from 'node:path';
import servizi from '../data/iniziali/servizi.json';
import categorie from '../data/iniziali/categorie.json';
import prodotti from '../data/iniziali/prodotti.json';
import eventi from '../data/iniziali/eventi.json';
import { lingue, type Lingua } from '../i18n/lingue';
import { percorso } from '../i18n/rotte';
import type { Categoria, Contenuti, Evento, NomeCollezione, Prodotto, Servizio, Tradotto } from './modello';
import { inSerie, leggiJson, percorsi, scriviJson } from './storage';

const iniziali = { servizi, categorie, prodotti, eventi } as unknown as Contenuti;
const memoria = new Map<NomeCollezione, { versione: number; voci: unknown[] }>();

const file = (nome: NomeCollezione) => path.join(percorsi.data, `${nome}.json`);

async function versione(nome: NomeCollezione) {
  try {
    return (await stat(file(nome))).mtimeMs;
  } catch {
    return -1;
  }
}

export async function leggi<N extends NomeCollezione>(nome: N): Promise<Contenuti[N]> {
  const v = await versione(nome);
  const salvata = memoria.get(nome);
  if (salvata?.versione === v) return salvata.voci as Contenuti[N];
  const voci = v < 0 ? structuredClone(iniziali[nome]) : await leggiJson<Contenuti[N]>(file(nome), iniziali[nome]);
  memoria.set(nome, { versione: v, voci });
  return voci;
}

export function modifica<N extends NomeCollezione>(nome: N, cambia: (voci: Contenuti[N]) => Contenuti[N] | void) {
  return inSerie(async () => {
    const voci = [...(await leggi(nome))] as Contenuti[N];
    const nuove = cambia(voci) ?? voci;
    await scriviJson(file(nome), nuove);
    memoria.set(nome, { versione: await versione(nome), voci: nuove });
    return nuove;
  });
}

type ConTesti = Servizio | Categoria | Prodotto | Evento;

export function traduci<T extends ConTesti>(voce: T, lingua: Lingua): Tradotto<T> | undefined {
  const testi = voce[lingua];
  if (!testi) return undefined;
  const { it: _it, en: _en, ...resto } = voce;
  return { ...resto, ...testi } as Tradotto<T>;
}

export async function pubblicati<N extends 'servizi' | 'categorie' | 'prodotti'>(nome: N, lingua: Lingua) {
  return (await leggi(nome)).flatMap((v) => (v.pubblicato && v[lingua] ? [traduci(v as ConTesti, lingua)!] : [])) as Tradotto<Contenuti[N][number]>[];
}

export const urlServizio = (s: Servizio, lingua: Lingua) => s[lingua] && percorso('servizio', lingua, s[lingua]!.slug);
export const urlProdotto = (p: Prodotto, lingua: Lingua) => p[lingua] && percorso('prodotto', lingua, p[lingua]!.slug);
export const urlCategoria = (c: Categoria, lingua: Lingua) => c[lingua] && percorso('categoria', lingua, c[lingua]!.slug);

export const percorsiDi = <T>(voce: T, url: (v: T, l: Lingua) => string | undefined): Partial<Record<Lingua, string>> =>
  Object.fromEntries(lingue.flatMap((l) => (url(voce, l) ? [[l, url(voce, l)]] : [])));

export function prodottoUnico(prodotti: Prodotto[], categoria: string, lingua: Lingua) {
  const suoi = prodotti.filter((p) => p.pubblicato && p[lingua] && p.categoria === categoria);
  return suoi.length === 1 ? suoi[0] : undefined;
}

export const percorsiCategoria = (categoria: Categoria, prodotti: Prodotto[]) =>
  percorsiDi(categoria, (c, l) => (prodottoUnico(prodotti, c.id, l) ? undefined : urlCategoria(c, l)));
