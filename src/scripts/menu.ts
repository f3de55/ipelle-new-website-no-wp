const menu = document.querySelector<HTMLElement>('[data-menu]');
const pulsante = menu?.querySelector<HTMLButtonElement>('.menu-pulsante');

if (menu && pulsante) {
  const misura = () => {
    const sinistra = menu.getBoundingClientRect().left;
    const voci = menu.querySelector<HTMLElement>('.menu-voci')!;
    menu.style.setProperty('--menu-sinistra', `${-sinistra}px`);
    menu.style.setProperty('--larghezza-menu', `${document.documentElement.clientWidth}px`);
    menu.style.setProperty('--altezza-menu', `${window.innerHeight - voci.getBoundingClientRect().top}px`);
  };
  const imposta = (aperto: boolean) => {
    menu.toggleAttribute('data-aperto', aperto);
    pulsante.setAttribute('aria-expanded', String(aperto));
    if (aperto) misura();
  };
  pulsante.addEventListener('click', () => imposta(!menu.hasAttribute('data-aperto')));
  document.addEventListener('keydown', (e) => e.key === 'Escape' && imposta(false));
  window.addEventListener('resize', () => menu.hasAttribute('data-aperto') && misura());

  menu.querySelectorAll<HTMLElement>('[data-apri-sottomenu]').forEach((freccia) =>
    freccia.addEventListener('click', (e) => {
      if (!matchMedia('(max-width: 1024px)').matches) return;
      e.preventDefault();
      freccia.closest('[data-sottomenu]')?.classList.toggle('aperto');
    }),
  );
}
