const INTERVALLO = 5000;
/* Trascinamento minimo (px) per passare alla voce successiva anche senza superare metà voce. */
const SOGLIA = 40;
/* Oltre i bordi il binario segue il puntatore con questa resistenza, poi torna indietro. */
const RESISTENZA = 0.3;

document.querySelectorAll<HTMLElement>('[data-carosello]').forEach((carosello) => {
  const finestra = carosello.querySelector<HTMLElement>('.carosello-finestra')!;
  const binario = carosello.querySelector<HTMLElement>('.carosello-binario')!;
  const voci = [...binario.children] as HTMLElement[];
  const prec = carosello.querySelector<HTMLButtonElement>('[data-prec]')!;
  const succ = carosello.querySelector<HTMLButtonElement>('[data-succ]')!;
  let indice = 0;
  let timer = 0;
  let trascinamento: { id: number; x: number; base: number; dx: number } | null = null;

  const perVista = () => Number(getComputedStyle(carosello).getPropertyValue('--per-vista')) || 1;
  const ultimo = () => Math.max(0, voci.length - perVista());
  const posizione = (i: number) => -(voci[i]?.offsetLeft ?? 0);
  const passo = () => (voci[1] ? voci[1].offsetLeft - voci[0].offsetLeft : finestra.clientWidth);
  const sposta = (px: number) => (binario.style.transform = `translateX(${px}px)`);
  /* Si scorre solo se qualche voce resta fuori vista. */
  const scorrevole = () => voci.length > perVista();

  const aggiornaFrecce = () => {
    prec.disabled = indice <= 0;
    succ.disabled = indice >= ultimo();
  };

  const aggiornaStato = () => {
    const attivo = scorrevole();
    carosello.classList.toggle('carosello--scorrevole', attivo);
    finestra.tabIndex = attivo ? 0 : -1;
    aggiornaFrecce();
  };

  const vai = (nuovo: number, ciclico = true) => {
    const max = ultimo();
    indice = ciclico ? (nuovo < 0 ? max : nuovo > max ? 0 : nuovo) : Math.min(Math.max(nuovo, 0), max);
    sposta(posizione(indice));
    aggiornaFrecce();
  };
  const ferma = () => clearInterval(timer);
  const avvia = () => {
    ferma();
    if (!scorrevole() || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    timer = window.setInterval(() => (indice >= ultimo() ? ferma() : vai(indice + 1)), INTERVALLO);
  };

  finestra.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || trascinamento || !scorrevole()) return;
    trascinamento = { id: e.pointerId, x: e.clientX, base: posizione(indice), dx: 0 };
    finestra.setPointerCapture(e.pointerId);
    carosello.classList.add('carosello--trascinato');
    ferma();
  });

  finestra.addEventListener('pointermove', (e) => {
    if (trascinamento?.id !== e.pointerId) return;
    trascinamento.dx = e.clientX - trascinamento.x;
    const min = posizione(ultimo());
    let px = trascinamento.base + trascinamento.dx;
    if (px > 0) px *= RESISTENZA;
    else if (px < min) px = min + (px - min) * RESISTENZA;
    sposta(px);
  });

  const rilascia = (e: PointerEvent) => {
    if (trascinamento?.id !== e.pointerId) return;
    const { dx } = trascinamento;
    trascinamento = null;
    carosello.classList.remove('carosello--trascinato');
    let salto = Math.round(-dx / passo());
    if (salto === 0 && Math.abs(dx) > SOGLIA) salto = dx < 0 ? 1 : -1;
    vai(indice + salto, false);
    if (e.pointerType !== 'mouse') avvia();
  };
  finestra.addEventListener('pointerup', rilascia);
  finestra.addEventListener('pointercancel', rilascia);
  finestra.addEventListener('dragstart', (e) => e.preventDefault());

  finestra.addEventListener('keydown', (e) => {
    if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || !scorrevole()) return;
    e.preventDefault();
    ferma();
    vai(indice + (e.key === 'ArrowRight' ? 1 : -1), false);
  });

  for (const [freccia, passo] of [
    [prec, -1],
    [succ, 1],
  ] as const)
    freccia.addEventListener('click', () => {
      ferma();
      vai(indice + passo, false);
    });

  carosello.addEventListener('mouseenter', ferma);
  carosello.addEventListener('mouseleave', avvia);
  window.addEventListener('resize', () => {
    aggiornaStato();
    vai(Math.min(indice, ultimo()), false);
  });
  aggiornaStato();
  avvia();
});
