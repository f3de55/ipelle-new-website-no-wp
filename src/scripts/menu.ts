const menu = document.querySelector<HTMLElement>('[data-menu]');
const pulsante = menu?.querySelector<HTMLButtonElement>('.menu-pulsante');
const testata = menu?.closest<HTMLElement>('.testata');
const lingua = menu?.querySelector<HTMLElement>('[data-lingua]');

document.addEventListener('pointerdown', (e) => {
  lingua?.toggleAttribute('data-aperta', e.pointerType !== 'mouse' && lingua.contains(e.target as Node));
});

if (menu && pulsante && testata) {
  const mobile = matchMedia('(max-width: 1024px)');
  let resto: HTMLElement[] = [];

  const misura = () => menu.style.setProperty('--menu-alto', `${testata.getBoundingClientRect().bottom}px`);

  let animazione = 0;
  const anima = () => {
    menu.setAttribute('data-animato', '');
    clearTimeout(animazione);
    animazione = window.setTimeout(() => menu.removeAttribute('data-animato'), 300);
  };

  const imposta = (aperto: boolean, animato = true) => {
    if (aperto === menu.hasAttribute('data-aperto')) return;
    if (animato) anima();
    if (aperto) misura();
    menu.toggleAttribute('data-aperto', aperto);
    document.documentElement.classList.toggle('menu-aperto', aperto);
    pulsante.setAttribute('aria-expanded', String(aperto));
    pulsante.setAttribute('aria-label', (aperto ? pulsante.dataset.chiudi : pulsante.dataset.apri) ?? '');
    if (aperto) resto = [...document.body.children].filter((e): e is HTMLElement => e instanceof HTMLElement && e !== testata && !e.inert);
    resto.forEach((e) => (e.inert = aperto));
    if (!aperto) resto = [];
  };

  pulsante.addEventListener('click', () => imposta(!menu.hasAttribute('data-aperto')));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !menu.hasAttribute('data-aperto')) return;
    imposta(false);
    pulsante.focus();
  });
  menu.querySelector('.menu-voci')!.addEventListener('click', (e) => {
    if ((e.target as Element).closest('a')) imposta(false);
  });
  mobile.addEventListener('change', () => imposta(false, false));
  window.addEventListener('resize', () => menu.hasAttribute('data-aperto') && misura());
  window.addEventListener('pageshow', () => imposta(false, false));
}
