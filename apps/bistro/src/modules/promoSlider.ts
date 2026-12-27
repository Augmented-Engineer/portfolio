import { PROMOS, type PromoItem } from '../data/promos';

const THEME_CLASSES: Record<PromoItem['theme'], string> = {
  dark: 'bg-[#2a211d] text-[#faf6f0] border-[#2a211d] dark:bg-[#2a211d] dark:border-white/15',
  warm: 'bg-amber-50 text-[#2a211d] border-terracotta/25 dark:bg-[#2c221d] dark:text-[#f4ece2] dark:border-terracotta/30',
  wine: 'bg-[#6e1f2a] text-[#faf6f0] border-[#6e1f2a] dark:border-white/15',
};

const BADGE_CLASSES: Record<PromoItem['theme'], string> = {
  dark: 'bg-white/15 text-amber-200',
  warm: 'bg-terracotta/15 text-terracotta-dark dark:bg-terracotta/20 dark:text-amber-200',
  wine: 'bg-white/15 text-amber-100',
};

export function initPromoSlider(): void {
  const track = document.getElementById('promo-track');
  const prevBtn = document.getElementById('promo-prev');
  const nextBtn = document.getElementById('promo-next');

  if (!track || PROMOS.length === 0) return;

  let offset = 0;

  const render = () => {
    const ordered = PROMOS.map((_, idx) => PROMOS[(idx + offset) % PROMOS.length]);

    track.innerHTML = ordered
      .map(
        (promo) => `
          <article class="flex flex-col justify-between rounded-3xl border p-6 sm:p-8 ${THEME_CLASSES[promo.theme]}">
            <div>
              <span class="inline-block rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${BADGE_CLASSES[promo.theme]}">
                ${promo.badge}
              </span>
              <h3 class="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
                ${promo.title} <span class="text-terracotta">${promo.highlight}</span>
              </h3>
            </div>
            <p class="mt-4 text-sm opacity-80">${promo.subtitle}</p>
          </article>
        `,
      )
      .join('');
  };

  prevBtn?.addEventListener('click', () => {
    offset = (offset - 1 + PROMOS.length) % PROMOS.length;
    render();
  });

  nextBtn?.addEventListener('click', () => {
    offset = (offset + 1) % PROMOS.length;
    render();
  });

  render();
}
