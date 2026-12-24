const osservatore = new IntersectionObserver(
  (voci) => {
    voci
      .filter((voce) => voce.isIntersecting)
      .forEach(({ target }, indice) => {
        osservatore.unobserve(target);
        setTimeout(() => target.classList.add('anima'), 200 + indice * 180);
      });
  },
  { threshold: 0.6 },
);

document.querySelectorAll('[data-anima]').forEach((blocco) => {
  const avvia = () => blocco.classList.add('anima');
  osservatore.observe(blocco);
  blocco.addEventListener('pointerenter', avvia);
  blocco.addEventListener('focus', avvia);
  blocco.addEventListener('animationend', () => blocco.classList.remove('anima'));
});
