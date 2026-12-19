// Menu sotto i 1024px: pannello a tutto schermo sotto la testata. Aperto, la pagina dietro non scorre
// e non si raggiunge con il Tab (inert); si chiude con la X, con Esc, scegliendo una voce o allargando la finestra.
const menu = document.querySelector<HTMLElement>('[data-menu]');
const pulsante = menu?.querySelector<HTMLButtonElement>('.menu-pulsante');
const testata = menu?.closest<HTMLElement>('.testata');

if (menu && pulsante && testata) {
  const mobile = matchMedia('(max-width: 1024px)');
  let resto: HTMLElement[] = [];

  // Il pannello parte dal fondo della testata.
  const misura = () => menu.style.setProperty('--menu-alto', `${testata.getBoundingClientRect().bottom}px`);

  // Il pannello si anima solo quando lo apre o chiude l'utente: passando la soglia dei 1024px
  // cambia senza transizione, altrimenti comparirebbe e sparirebbe da solo.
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
  // Tornando indietro con la cache del browser la pagina riappare com'era: col menu chiuso.
  window.addEventListener('pageshow', () => imposta(false, false));
}
