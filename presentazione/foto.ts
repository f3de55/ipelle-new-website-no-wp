const file = import.meta.glob<string>('./immagini/*.webp', { eager: true, query: '?url', import: 'default' });

export const foto = (nome: string) => file[`./immagini/${nome}.webp`];
