const PER_PAGINA = 6;

const colonne = (contenitore: HTMLElement) => getComputedStyle(contenitore).gridTemplateColumns.split(' ').filter(Boolean).length || 1;

const gruppi: ((card: HTMLElement) => HTMLElement | null | undefined)[] = [
  (card) => card.querySelector<HTMLElement>('.elementor-widget-theme-post-title'),
  (card) => card.querySelector<HTMLElement>('.elementor-widget-icon-list')?.parentElement,
  (card) => card.querySelector<HTMLElement>('.elementor-widget-theme-post-excerpt'),
];

function allinea() {
  document.querySelectorAll<HTMLElement>('.elementor-loop-container').forEach((contenitore) => {
    const card = [...contenitore.querySelectorAll<HTMLElement>(':scope > [data-elementor-type="loop-item"]:not([hidden])')];
    if (!card.length || !card[0].querySelector('.elementor-widget-icon-list')) return;
    const n = colonne(contenitore);
    for (const prendi of gruppi) {
      const elementi = card.map(prendi);
      elementi.forEach((e) => e && (e.style.height = 'auto'));
      for (let i = 0; i < card.length; i += n) {
        const riga = elementi.slice(i, i + n).filter((e): e is HTMLElement => !!e);
        const massimo = Math.max(...riga.map((e) => e.offsetHeight));
        riga.forEach((e) => (e.style.height = `${massimo}px`));
      }
    }
  });
}

document.querySelectorAll<HTMLElement>('.elementor-widget-loop-grid').forEach((widget) => {
  const contenitore = widget.querySelector<HTMLElement>('.elementor-loop-container');
  if (!contenitore) return;
  const card = [...contenitore.querySelectorAll<HTMLElement>(':scope > [data-categoria]')];
  if (!card.length) return;
  const pulsante = widget.querySelector<HTMLElement>('.e-loop__load-more .elementor-button');
  const filtri = [...(widget.closest('.e-con-inner')?.querySelectorAll<HTMLButtonElement>('.e-filter-item') ?? [])];
  let filtro = '';
  let visibili = PER_PAGINA;

  const aggiorna = () => {
    const valide = card.filter((c) => !filtro || c.dataset.categoria === filtro);
    card.forEach((c) => (c.hidden = true));
    valide.slice(0, visibili).forEach((c) => (c.hidden = false));
    widget.classList.toggle('e-load-more-pagination-end', valide.length <= visibili);
    allinea();
  };

  pulsante?.addEventListener('click', (e) => {
    e.preventDefault();
    visibili += PER_PAGINA;
    aggiorna();
  });

  filtri.forEach((b) =>
    b.addEventListener('click', () => {
      const attivo = b.getAttribute('aria-pressed') === 'true';
      filtri.forEach((x) => x.setAttribute('aria-pressed', 'false'));
      b.setAttribute('aria-pressed', String(!attivo));
      filtro = attivo ? '' : (b.dataset.filter ?? '');
      visibili = PER_PAGINA;
      aggiorna();
    }),
  );
});

window.addEventListener('load', allinea);
let attesa = 0;
window.addEventListener('resize', () => {
  clearTimeout(attesa);
  attesa = window.setTimeout(allinea, 200);
});
