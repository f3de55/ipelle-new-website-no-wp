document.querySelectorAll<HTMLElement>('[data-scorrevole]').forEach((scorrevole) => {
  const lista = scorrevole.firstElementChild as HTMLElement;
  const comandi = scorrevole.querySelector<HTMLElement>('[data-comandi]')!;
  const barra = comandi.querySelector<HTMLElement>('[data-barra]')!;
  const prec = comandi.querySelector<HTMLButtonElement>('[data-prec]')!;
  const succ = comandi.querySelector<HTMLButtonElement>('[data-succ]')!;

  const aggiorna = () => {
    const { scrollLeft, clientWidth, scrollWidth } = lista;
    comandi.hidden = scrollWidth <= clientWidth + 1;
    prec.disabled = scrollLeft <= 1;
    succ.disabled = scrollLeft + clientWidth >= scrollWidth - 1;
    barra.style.setProperty('--quota', String((scrollLeft + clientWidth) / scrollWidth));
  };

  const scorri = (verso: 1 | -1) => {
    const [prima, seconda] = ([...lista.children] as HTMLElement[]).filter((c) => !c.hidden);
    lista.scrollBy({ left: verso * (seconda.offsetLeft - prima.offsetLeft) });
  };

  prec.addEventListener('click', () => scorri(-1));
  succ.addEventListener('click', () => scorri(1));
  lista.addEventListener('scroll', aggiorna, { passive: true });
  window.addEventListener('resize', aggiorna);
  aggiorna();
});
