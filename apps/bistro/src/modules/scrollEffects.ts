export function initImageFade(root: ParentNode = document): void {
  const images = root.querySelectorAll<HTMLImageElement>('img.lazy-fade');

  images.forEach((img) => {
    const markLoaded = () => {
      img.classList.add('is-loaded');
      img.parentElement?.classList.remove('img-skeleton');
    };

    if (img.complete && img.naturalWidth > 0) {
      markLoaded();
      return;
    }

    img.addEventListener('load', markLoaded, { once: true });
    img.addEventListener(
      'error',
      () => {
        img.style.display = 'none';
        img.parentElement?.classList.remove('img-skeleton');
      },
      { once: true },
    );
  });
}

export function initScrollReveal(): void {
  const targets = document.querySelectorAll<HTMLElement>('main section, [data-reveal]');
  if (targets.length === 0) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target as HTMLElement;
        el.classList.add('is-visible');
        observer.unobserve(el);
      });
    },
    {
      threshold: 0.08,
      rootMargin: '0px 0px -40px 0px',
    },
  );

  targets.forEach((el) => {
    // Первый экран (hero) не прячем, чтобы не было пустой вспышки при загрузке
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.9) {
      el.classList.add('reveal', 'is-visible');
    } else {
      el.classList.add('reveal');
      observer.observe(el);
    }
  });
}
