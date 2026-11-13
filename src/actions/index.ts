import { ActionError, defineAction } from 'astro:actions';
import { z } from 'astro/zod';
import { inviaPosta, postaConfigurata } from '../lib/posta';

const invii = new Map<string, number[]>();
const ORA = 60 * 60 * 1000;

function troppiInvii(ip: string) {
  const adesso = Date.now();
  const recenti = (invii.get(ip) ?? []).filter((t) => adesso - t < ORA);
  recenti.push(adesso);
  invii.set(ip, recenti);
  if (invii.size > 5000) invii.delete(invii.keys().next().value!);
  return recenti.length > 5;
}

export const server = {
  contatti: {
    invia: defineAction({
      accept: 'form',
      input: z.object({
        'your-name': z.string().trim().min(1).max(400),
        'your-email': z.email().trim().max(400),
        'your-message': z.string().trim().min(1).max(2000),
        'acceptance-1': z.literal('1'),
        lingua: z.enum(['it', 'en']).default('it'),
        sito: z.string().max(0).optional(),
        inizio: z.coerce.number().optional(),
      }),
      handler: async (dati, contesto) => {
        if (dati.inizio && Date.now() - dati.inizio < 2500) throw new ActionError({ code: 'BAD_REQUEST', message: 'spam' });
        if (troppiInvii(contesto.clientAddress)) throw new ActionError({ code: 'TOO_MANY_REQUESTS', message: 'troppi invii' });
        if (!postaConfigurata()) {
          console.error('Modulo contatti: SMTP non configurato, messaggio non inviato');
          throw new ActionError({ code: 'INTERNAL_SERVER_ERROR', message: 'posta non configurata' });
        }
        await inviaPosta({
          oggetto: `Nuovo messaggio dal sito (${dati.lingua.toUpperCase()}): ${dati['your-name']}`,
          rispondiA: dati['your-email'],
          testo: `Nome: ${dati['your-name']}\nEmail: ${dati['your-email']}\nLingua: ${dati.lingua}\n\n${dati['your-message']}\n\n--\nInviato dal modulo contatti di ipelle.eu`,
        });
        return { inviato: true };
      },
    }),
  },
};
