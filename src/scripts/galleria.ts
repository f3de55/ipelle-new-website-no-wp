declare const PhotoSwipe: new (el: Element, ui: unknown, items: unknown[], opzioni: Record<string, unknown>) => { init(): void };
declare const PhotoSwipeUI_Default: unknown;

document.querySelectorAll<HTMLElement>('.woocommerce-product-gallery').forEach((galleria) => {
  const immagini = [...galleria.querySelectorAll<HTMLElement>('.woocommerce-product-gallery__image')];

  immagini.forEach((contenitore) => {
    const img = contenitore.querySelector<HTMLImageElement>('img');
    if (!img?.dataset.large_image || !matchMedia('(hover: hover)').matches) return;
    const grande = new Image();
    grande.src = img.dataset.large_image;
    grande.alt = '';
    grande.className = 'zoomImg';
    grande.setAttribute('aria-hidden', 'true');
    grande.style.cssText = `position: absolute; top: 0px; left: 0px; opacity: 0; width: ${img.dataset.large_image_width}px; height: ${img.dataset.large_image_height}px; border: none; max-width: none; max-height: none;`;
    contenitore.style.position = 'relative';
    contenitore.style.overflow = 'hidden';
    contenitore.append(grande);
    const muovi = (e: MouseEvent) => {
      const r = contenitore.getBoundingClientRect();
      const x = Math.min(Math.max(e.clientX - r.left, 0), r.width) / r.width;
      const y = Math.min(Math.max(e.clientY - r.top, 0), r.height) / r.height;
      grande.style.left = `${-x * (grande.offsetWidth - r.width)}px`;
      grande.style.top = `${-y * (grande.offsetHeight - r.height)}px`;
    };
    contenitore.addEventListener('mouseenter', (e) => {
      grande.style.transition = 'opacity 0.12s';
      grande.style.opacity = '1';
      muovi(e);
    });
    contenitore.addEventListener('mousemove', muovi);
    contenitore.addEventListener('mouseleave', () => (grande.style.opacity = '0'));
  });

  const apri = (indice: number) => {
    const elemento = document.querySelector('.pswp');
    if (!elemento || typeof PhotoSwipe === 'undefined') return;
    const voci = immagini.map((c) => {
      const img = c.querySelector<HTMLImageElement>('img:not(.zoomImg)')!;
      return { src: img.dataset.large_image, w: Number(img.dataset.large_image_width), h: Number(img.dataset.large_image_height), title: img.dataset.caption ?? img.title };
    });
    new PhotoSwipe(elemento, PhotoSwipeUI_Default, voci, {
      index: indice,
      addCaptionHTMLFn: (voce: { title?: string }, didascalia: { children: HTMLElement[] }) => {
        if (!voce.title) return false;
        didascalia.children[0].textContent = voce.title;
        return true;
      },
      shareEl: false,
      closeOnScroll: false,
      history: false,
      hideAnimationDuration: 0,
      showAnimationDuration: 0,
    }).init();
  };

  galleria.querySelector('.woocommerce-product-gallery__trigger')?.addEventListener('click', (e) => {
    e.preventDefault();
    apri(0);
  });
  immagini.forEach((c, i) =>
    c.querySelector('a')?.addEventListener('click', (e) => {
      e.preventDefault();
      apri(i);
    }),
  );
});
