declare const Swiper: new (el: Element, opzioni: Record<string, unknown>) => {
  autoplay: { start(): void; stop(): void };
  activeIndex: number;
  slides: unknown[];
  params: { slidesPerView: number };
  on(evento: string, f: () => void): void;
};

const caroselli = document.querySelectorAll<HTMLElement>('.elementor-widget-image-carousel');

function avvia() {
  caroselli.forEach((widget) => {
    const contenitore = widget.querySelector('.elementor-image-carousel-wrapper');
    if (!contenitore) return;
    const swiper = new Swiper(contenitore, {
      slidesPerView: 1,
      spaceBetween: 20,
      loop: true,
      speed: 500,
      breakpoints: { 551: { slidesPerView: 2, slidesPerGroup: 1, spaceBetween: 20 }, 1025: { slidesPerView: 3, slidesPerGroup: 1, spaceBetween: 20 } },
      autoplay: { delay: 5000, disableOnInteraction: true },
      navigation: { prevEl: widget.querySelector('.elementor-swiper-button-prev'), nextEl: widget.querySelector('.elementor-swiper-button-next') },
      lazy: { loadPrevNext: true, loadPrevNextAmount: 1 },
    });
    widget.addEventListener('mouseenter', () => swiper.autoplay.stop());
    widget.addEventListener('mouseleave', () => swiper.autoplay.start());
    swiper.on('slideChange', () => {
      if (swiper.activeIndex === swiper.slides.length - swiper.params.slidesPerView) swiper.autoplay.stop();
    });
  });
}

if (caroselli.length) {
  const script = document.createElement('script');
  script.src = '/vendor/swiper/swiper.min.js';
  script.onload = avvia;
  document.head.append(script);
}
