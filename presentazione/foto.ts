const file = import.meta.glob<string>('./immagini/*.webp', { eager: true, query: '?url', import: 'default' });

export const foto = (nome = '') => (nome.startsWith('/') ? nome : (file[`./immagini/${nome}.webp`] ?? ''));
export const conFoto = (nome?: string) => (foto(nome) ? { style: `--foto: url('${foto(nome)}')`, 'data-vera': true } : {});
export const ePdf = (nome = '') => nome.endsWith('.pdf');
