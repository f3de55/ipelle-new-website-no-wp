import type { Lingua } from '../i18n/lingue';
import { rotte } from '../i18n/rotte';
import { nomiCategoria, type Categoria } from './eventi';

export function categoriaDaPercorso(lingua: Lingua, percorso: string | undefined): { categoria?: Categoria; sposta?: string } {
  if (!percorso) return {};
  const slug = percorso.match(/^(?:categoria|category)\/([^/]+)$/)?.[1];
  const categoria = (Object.keys(nomiCategoria[lingua]) as Categoria[]).find((c) => nomiCategoria[lingua][c].slug === slug);
  return categoria ? { categoria } : { sposta: rotte.eventi[lingua] };
}
