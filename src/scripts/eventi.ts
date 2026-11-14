const parti = ['h3', '.info-evento', '.card-evento-estratto'];

function allinea(griglia: HTMLElement) {
  const card = [...griglia.querySelectorAll<HTMLElement>('.card-evento:not([hidden])')];
  const colonne = getComputedStyle(griglia).gridTemplateColumns.split(' ').filter(Boolean).length || 1;
  for (const selettore of parti) {
    const elementi = card.map((c) => c.querySelector<HTMLElement>(selettore));
    elementi.forEach((e) => e && (e.style.height = ''));
    for (let i = 0; i < elementi.length; i += colonne) {
      const riga = elementi.slice(i, i + colonne).filter((e): e is HTMLElement => !!e);
      const massimo = Math.max(...riga.map((e) => e.offsetHeight));
      riga.forEach((e) => (e.style.height = `${massimo}px`));
    }
  }
}

document.querySelectorAll<HTMLElement>('[data-elenco-eventi]').forEach((elenco) => {
  const griglia = elenco.querySelector<HTMLElement>('.griglia-eventi')!;
  const card = [...griglia.querySelectorAll<HTMLElement>('.card-evento')];
  const filtri = [...elenco.querySelectorAll<HTMLButtonElement>('[data-filtro]')];
  const altro = elenco.querySelector<HTMLElement>('.elenco-eventi-altro')!;
  const fine = elenco.querySelector<HTMLElement>('.elenco-eventi-fine');
  const perPagina = Number(elenco.dataset.perPagina);
  let filtro = '';
  let visibili = perPagina;
  let caricato = false;

  const aggiorna = () => {
    const valide = card.filter((c) => !filtro || c.dataset.categoria === filtro);
    card.forEach((c) => (c.hidden = !valide.slice(0, visibili).includes(c)));
    const finite = valide.length <= visibili;
    altro.hidden = finite;
    if (fine) fine.hidden = !(finite && caricato);
    allinea(griglia);
  };

  altro.querySelector('[data-carica]')?.addEventListener('click', () => {
    visibili += perPagina;
    caricato = true;
    aggiorna();
  });

  filtri.forEach((pulsante) =>
    pulsante.addEventListener('click', () => {
      const attivo = pulsante.getAttribute('aria-pressed') === 'true';
      filtri.forEach((f) => f.setAttribute('aria-pressed', 'false'));
      pulsante.setAttribute('aria-pressed', String(!attivo));
      filtro = attivo ? '' : (pulsante.dataset.filtro ?? '');
      visibili = perPagina;
      caricato = false;
      aggiorna();
    }),
  );

  let attesa = 0;
  window.addEventListener('resize', () => {
    clearTimeout(attesa);
    attesa = window.setTimeout(() => allinea(griglia), 200);
  });
  if (document.readyState === 'complete') allinea(griglia);
  else window.addEventListener('load', () => allinea(griglia));
});
