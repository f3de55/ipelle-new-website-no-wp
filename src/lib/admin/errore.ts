import { ActionError } from 'astro:actions';

/** Errore da mostrare così com'è a chi usa la dashboard. */
export const errore = (message: string) => new ActionError({ code: 'BAD_REQUEST', message });
