const INTERVALLO = 5000;

document.querySelectorAll<HTMLElement>('[data-carosello]').forEach((carosello) => {
  const binario = carosello.querySelector<HTMLElement>('.carosello-binario')!;
  const voci = [...binario.children] as HTMLElement[];
  let indice = 0;
  let timer = 0;

  const perVista = () => Number(getComputedStyle(carosello).getPropertyValue('--per-vista')) || 1;
  const ultimo = () => Math.max(0, voci.length - perVista());
  const vai = (nuovo: number) => {
    indice = nuovo < 0 ? ultimo() : nuovo > ultimo() ? 0 : nuovo;
    binario.style.transform = `translateX(${-(voci[indice]?.offsetLeft ?? 0)}px)`;
  };
  const ferma = () => clearInterval(timer);
  const avvia = () => {
    ferma();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    timer = window.setInterval(() => (indice >= ultimo() ? ferma() : vai(indice + 1)), INTERVALLO);
  };

  carosello.querySelector('[data-prec]')?.addEventListener('click', () => (ferma(), vai(indice - 1)));
  carosello.querySelector('[data-succ]')?.addEventListener('click', () => (ferma(), vai(indice + 1)));
  carosello.addEventListener('mouseenter', ferma);
  carosello.addEventListener('mouseleave', avvia);
  window.addEventListener('resize', () => vai(Math.min(indice, ultimo())));
  avvia();
});
