import { ActionError } from 'astro:actions';

export const errore = (message: string) => new ActionError({ code: 'BAD_REQUEST', message });
