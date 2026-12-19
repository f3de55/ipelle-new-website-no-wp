// Le card sono allineate dal CSS (subgrid): qui solo filtro e «Carica altro».
document.querySelectorAll<HTMLElement>('[data-elenco-eventi]').forEach((elenco) => {
  const card = [...elenco.querySelectorAll<HTMLElement>('.card-evento')];
  const filtri = [...elenco.querySelectorAll<HTMLButtonElement>('[data-filtro]')];
  const altro = elenco.querySelector<HTMLElement>('.elenco-eventi-altro')!;
  const vuoto = elenco.querySelector<HTMLElement>('.elenco-eventi-vuoto')!;
  const perPagina = Number(elenco.dataset.perPagina);
  let filtro = '';
  let visibili = perPagina;

  const aggiorna = () => {
    // Gli eventi senza data (categoria vuota) compaiono con ogni filtro.
    const valide = card.filter((c) => !filtro || !c.dataset.categoria || c.dataset.categoria === filtro);
    card.forEach((c) => (c.hidden = !valide.slice(0, visibili).includes(c)));
    const viste = Math.min(visibili, valide.length);
    altro.hidden = valide.length <= visibili;
    altro.querySelector('[data-visti]')!.textContent = String(viste);
    altro.querySelector('[data-totale]')!.textContent = String(valide.length);
    altro.querySelector<HTMLElement>('[data-barra]')!.style.setProperty('--quota', String(viste / Math.max(1, valide.length)));
    vuoto.hidden = !filtro || valide.length > 0;
    if (filtro) vuoto.textContent = filtro === 'next' ? elenco.dataset.vuotoNext! : elenco.dataset.vuotoArchivio!;
    return valide;
  };

  // Il fuoco va sul primo evento comparso, così con la tastiera si prosegue da lì.
  altro.querySelector('[data-carica]')?.addEventListener('click', () => {
    const primo = visibili;
    visibili += perPagina;
    aggiorna()[primo]?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });
  });

  filtri.forEach((pulsante) =>
    pulsante.addEventListener('click', () => {
      const attivo = pulsante.getAttribute('aria-pressed') === 'true';
      filtri.forEach((f) => f.setAttribute('aria-pressed', 'false'));
      pulsante.setAttribute('aria-pressed', String(!attivo));
      filtro = attivo ? '' : (pulsante.dataset.filtro ?? '');
      visibili = perPagina;
      aggiorna();
    }),
  );
});
