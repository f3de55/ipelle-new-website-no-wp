import type { AstroComponentFactory } from 'astro/runtime/server/index.js';
import type { Lingua } from '../i18n/lingue';
import { rotte, type ChiaveRotta } from '../i18n/rotte';
import { seo } from '../i18n/seo';
import { servizi } from '../data/servizi';
import { prodotti } from '../data/prodotti';
import { categorieProdotto } from '../data/categorie-prodotto';
import Home from './Home.astro';
import Azienda from './Azienda.astro';
import Contatti from './Contatti.astro';
import Servizi from './Servizi.astro';
import Prodotti from './Prodotti.astro';
import Privacy from './Privacy.astro';
import Termini from './Termini.astro';
import Servizio from './Servizio.astro';
import Prodotto from './Prodotto.astro';
import CategoriaProdotto from './CategoriaProdotto.astro';

const statiche: Partial<Record<ChiaveRotta, AstroComponentFactory>> = {
  home: Home,
  azienda: Azienda,
  contatti: Contatti,
  servizi: Servizi,
  prodotti: Prodotti,
  'privacy-policy': Privacy,
  'termini-e-condizioni': Termini,
};

export interface PaginaRisolta {
  Componente: AstroComponentFactory;
  props: Record<string, unknown>;
}

export function risolviPagina(chiave: ChiaveRotta, lingua: Lingua): PaginaRisolta | null {
  const base = { lingua, seo: seo[chiave][lingua], percorsi: rotte[chiave] };
  const statica = statiche[chiave];
  if (statica) return { Componente: statica, props: { lingua } };
  const servizio = servizi.find((s) => s.chiave === chiave)?.[lingua];
  if (servizio) return { Componente: Servizio, props: { ...base, d: servizio } };
  const prodotto = prodotti.find((p) => p.chiave === chiave)?.[lingua];
  if (prodotto) return { Componente: Prodotto, props: { ...base, d: prodotto } };
  const categoria = categorieProdotto.find((c) => c.chiave === chiave)?.[lingua];
  if (categoria) {
    const elenco = prodotti.flatMap((p) => (p[lingua]?.breadcrumb.some((b) => b.href === rotte[chiave][lingua]) ? [{ chiave: p.chiave, ...p[lingua]! }] : []));
    return { Componente: CategoriaProdotto, props: { ...base, d: categoria, prodotti: elenco } };
  }
  return null;
}
