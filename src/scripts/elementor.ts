import './carosello';

const sfondi = document.querySelectorAll<HTMLElement>('.e-con.e-parent:not(.e-lazyloaded)');
if ('IntersectionObserver' in window) {
  const osservatore = new IntersectionObserver(
    (voci) => {
      for (const v of voci) {
        if (!v.isIntersecting) continue;
        v.target.classList.add('e-lazyloaded');
        osservatore.unobserve(v.target);
      }
    },
    { rootMargin: '200px 0px 200px 0px' },
  );
  sfondi.forEach((e) => osservatore.observe(e));
} else sfondi.forEach((e) => e.classList.add('e-lazyloaded'));

const apriSotto = (voce: HTMLElement, mobile: boolean) => {
  const link = voce.querySelector<HTMLElement>(':scope > a');
  const sotto = voce.querySelector<HTMLElement>(':scope > ul');
  if (!link || !sotto) return;
  link.classList.add('highlighted');
  link.setAttribute('aria-expanded', 'true');
  sotto.setAttribute('aria-hidden', 'false');
  sotto.setAttribute('aria-expanded', 'true');
  sotto.setAttribute(
    'style',
    mobile ? 'width: auto; display: block;' : 'z-index: 3; width: auto; min-width: 10em; display: block; max-width: 1000px; top: auto; left: 0px; margin-left: 0px; margin-top: 0px;',
  );
};

const chiudiSotto = (voce: HTMLElement) => {
  const link = voce.querySelector<HTMLElement>(':scope > a');
  const sotto = voce.querySelector<HTMLElement>(':scope > ul');
  if (!link || !sotto) return;
  link.classList.remove('highlighted');
  link.setAttribute('aria-expanded', 'false');
  sotto.setAttribute('aria-hidden', 'true');
  sotto.setAttribute('aria-expanded', 'false');
  sotto.removeAttribute('style');
};

document.querySelectorAll<HTMLElement>('.elementor-nav-menu--main .menu-item-has-children').forEach((voce) => {
  let timer = 0;
  voce.addEventListener('mouseenter', () => {
    clearTimeout(timer);
    apriSotto(voce, false);
  });
  voce.addEventListener('mouseleave', () => {
    timer = window.setTimeout(() => chiudiSotto(voce), 500);
  });
  voce.addEventListener('focusin', () => apriSotto(voce, false));
  voce.addEventListener('focusout', (e) => {
    if (!voce.contains(e.relatedTarget as Node)) chiudiSotto(voce);
  });
});

document.querySelectorAll<HTMLElement>('.elementor-nav-menu--dropdown .menu-item-has-children').forEach((voce) => {
  voce.querySelector(':scope > a')?.addEventListener('click', (e) => {
    const link = e.currentTarget as HTMLElement;
    if (link.classList.contains('highlighted') && !(e.target as HTMLElement).closest('.sub-arrow')) return;
    e.preventDefault();
    if (link.classList.contains('highlighted')) chiudiSotto(voce);
    else apriSotto(voce, true);
  });
});

document.querySelectorAll<HTMLElement>('.elementor-widget-nav-menu').forEach((widget) => {
  const pulsante = widget.querySelector<HTMLElement>('.elementor-menu-toggle');
  const tendina = widget.querySelector<HTMLElement>('nav.elementor-nav-menu--dropdown');
  if (!pulsante || !tendina) return;
  const estendi = () => {
    if (!widget.classList.contains('elementor-nav-menu--stretch')) return;
    const larghezza = document.documentElement.clientWidth;
    const sinistra = widget.getBoundingClientRect().left;
    tendina.style.top = `${pulsante.offsetHeight}px`;
    tendina.style.width = `${larghezza}px`;
    tendina.style.left = `${-sinistra}px`;
    tendina.style.setProperty('--menu-height', `${window.innerHeight - tendina.getBoundingClientRect().top}px`);
  };
  const imposta = (aperto: boolean) => {
    pulsante.classList.toggle('elementor-active', aperto);
    pulsante.setAttribute('aria-expanded', String(aperto));
    tendina.setAttribute('aria-hidden', String(!aperto));
    tendina.querySelectorAll('a').forEach((a) => a.setAttribute('tabindex', aperto ? '0' : '-1'));
    if (aperto) estendi();
  };
  pulsante.addEventListener('click', () => imposta(!pulsante.classList.contains('elementor-active')));
  pulsante.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      pulsante.click();
    }
  });
  window.addEventListener('resize', () => pulsante.classList.contains('elementor-active') && estendi());
});
