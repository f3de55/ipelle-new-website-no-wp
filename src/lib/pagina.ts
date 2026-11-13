import type { Lingua } from '../i18n/lingue';
import { rotte, type ChiaveRotta } from '../i18n/rotte';
import { seo } from '../i18n/seo';

export function datiPagina(chiave: ChiaveRotta, lingua: Lingua) {
  return { seo: seo[chiave][lingua], percorsi: rotte[chiave] };
}
