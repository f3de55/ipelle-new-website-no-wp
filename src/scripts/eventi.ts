document.querySelectorAll<HTMLElement>('[data-elenco-eventi]').forEach((elenco) => {
  const griglia = elenco.querySelector<HTMLElement>('.griglia-eventi')!;
  const card = [...elenco.querySelectorAll<HTMLElement>('.card-evento')];
  const filtri = [...elenco.querySelectorAll<HTMLButtonElement>('[data-filtro]')];
  const altro = elenco.querySelector<HTMLElement>('.elenco-eventi-altro')!;
  const vuoto = elenco.querySelector<HTMLElement>('.elenco-eventi-vuoto')!;
  const telefono = matchMedia('(max-width: 767px)');
  const perPagina = Number(elenco.dataset.perPagina);
  let filtro = '';
  let visibili = perPagina;

  const aggiorna = () => {
    const valide = card.filter((c) => !filtro || !c.dataset.categoria || c.dataset.categoria === filtro);
    const mostrate = telefono.matches ? valide : valide.slice(0, visibili);
    card.forEach((c) => (c.hidden = !mostrate.includes(c)));
    griglia.dispatchEvent(new Event('scroll'));
    const viste = Math.min(visibili, valide.length);
    altro.hidden = valide.length <= visibili;
    altro.querySelector('[data-visti]')!.textContent = String(viste);
    altro.querySelector('[data-totale]')!.textContent = String(valide.length);
    altro.querySelector<HTMLElement>('[data-barra]')!.style.setProperty('--quota', String(viste / Math.max(1, valide.length)));
    vuoto.hidden = !filtro || valide.length > 0;
    if (filtro) vuoto.textContent = filtro === 'next' ? elenco.dataset.vuotoNext! : elenco.dataset.vuotoArchivio!;
    return valide;
  };

  altro.querySelector('[data-carica]')?.addEventListener('click', () => {
    const primo = visibili;
    visibili += perPagina;
    aggiorna()[primo]?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });
  });

  filtri.forEach((pulsante) =>
    pulsante.addEventListener('click', () => {
      const scelto = pulsante.dataset.filtro!;
      filtro = filtro === scelto ? '' : scelto;
      filtri.forEach((f) => f.setAttribute('aria-pressed', String(f.dataset.filtro === filtro)));
      visibili = perPagina;
      griglia.scrollTo({ left: 0, behavior: 'instant' });
      aggiorna();
    }),
  );

  telefono.addEventListener('change', aggiorna);
  aggiorna();
});
