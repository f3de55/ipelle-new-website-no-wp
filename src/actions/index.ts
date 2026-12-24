import { ActionError, defineAction, type ActionAPIContext } from 'astro:actions';
import { z } from 'astro/zod';
import { autenticato, entra, esci, verificaPassword } from '../lib/admin/accesso';
import {
  duplicaVoce,
  eliminaPerSempre,
  eliminaVoce,
  mostraVoce,
  ordinaPerData,
  ordinaVoce,
  ripristinaVoce,
  spostaVoce,
  svuotaCestino,
} from '../lib/admin/azioni';
import { collezioni } from '../lib/admin/schema';
import { salvaVoce } from '../lib/admin/salva';

const nomi = Object.keys(collezioni) as [keyof typeof collezioni, ...(keyof typeof collezioni)[]];
const collezione = z.enum(nomi);
const voce = z.object({ collezione, id: z.string() });
const nelCestino = z.object({ codice: z.string() });

async function richiediAccesso(contesto: ActionAPIContext) {
  if (!(await autenticato(contesto.session))) throw new ActionError({ code: 'UNAUTHORIZED', message: 'Sessione scaduta: accedi di nuovo.' });
}

export const server = {
  admin: {
    accedi: defineAction({
      accept: 'form',
      input: z.object({ password: z.string().max(200) }),
      handler: async ({ password }, contesto) => {
        const esito = verificaPassword(password, contesto);
        if (esito === 'bloccato') throw new ActionError({ code: 'TOO_MANY_REQUESTS', message: 'Troppi tentativi: riprova tra 15 minuti.' });
        if (esito === 'errata') throw new ActionError({ code: 'UNAUTHORIZED', message: 'Password errata.' });
        await entra(contesto.session);
      },
    }),
    esci: defineAction({
      accept: 'form',
      handler: (_, contesto) => esci(contesto.session),
    }),
    salva: defineAction({
      accept: 'form',
      handler: async (dati: FormData, contesto) => {
        await richiediAccesso(contesto);
        return { id: await salvaVoce(collezione.parse(dati.get('collezione')), dati) };
      },
    }),
    elimina: defineAction({
      accept: 'form',
      input: voce,
      handler: async ({ collezione, id }, contesto) => {
        await richiediAccesso(contesto);
        return { codice: await eliminaVoce(collezione, id) };
      },
    }),
    ripristina: defineAction({
      accept: 'form',
      input: nelCestino,
      handler: async ({ codice }, contesto) => {
        await richiediAccesso(contesto);
        return ripristinaVoce(codice);
      },
    }),
    eliminaPerSempre: defineAction({
      accept: 'form',
      input: nelCestino,
      handler: async ({ codice }, contesto) => {
        await richiediAccesso(contesto);
        await eliminaPerSempre(codice);
        return { fatto: true };
      },
    }),
    svuotaCestino: defineAction({
      accept: 'form',
      handler: async (_, contesto) => {
        await richiediAccesso(contesto);
        await svuotaCestino();
        return { fatto: true };
      },
    }),
    duplica: defineAction({
      accept: 'form',
      input: voce,
      handler: async ({ collezione, id }, contesto) => {
        await richiediAccesso(contesto);
        return { collezione, id: await duplicaVoce(collezione, id) };
      },
    }),
    mostra: defineAction({
      accept: 'form',
      input: voce.extend({ pubblicato: z.enum(['0', '1']) }),
      handler: async ({ collezione, id, pubblicato }, contesto) => {
        await richiediAccesso(contesto);
        await mostraVoce(collezione, id, pubblicato === '1');
        return { collezione, id, visibile: pubblicato === '1' };
      },
    }),
    sposta: defineAction({
      accept: 'form',
      input: voce.extend({ verso: z.enum(['su', 'giu']) }),
      handler: async ({ collezione, id, verso }, contesto) => {
        await richiediAccesso(contesto);
        await spostaVoce(collezione, id, verso, contesto.url.searchParams.get('stato') ?? '');
        return { collezione, id, verso };
      },
    }),
    perData: defineAction({
      accept: 'form',
      handler: async (_, contesto) => {
        await richiediAccesso(contesto);
        await ordinaPerData();
        return { fatto: true };
      },
    }),
    ordina: defineAction({
      input: voce.extend({ dopo: z.string().optional(), prima: z.string().optional(), categoria: z.string().optional() }),
      handler: async ({ collezione, id, dopo, prima, categoria }, contesto) => {
        await richiediAccesso(contesto);
        await ordinaVoce(collezione, id, { dopo, prima }, categoria);
      },
    }),
  },
};
