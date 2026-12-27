import { MENU_CATEGORIES, type DishItem } from '../data/menu';
import { fetchDishes } from '../data/menuStore';
import { initImageFade } from './scrollEffects';

const esc = (s: unknown): string =>
  String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

// Временные стоковые фото по категориям (если у конкретного блюда ещё нет своей ссылки)
const FALLBACK_IMAGES: Record<string, string> = {
  khachapuri:
    'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=640&q=75',
  khinkali:
    'https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?auto=format&fit=crop&w=640&q=75',
  mangal:
    'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=640&q=75',
  hot:
    'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=640&q=75',
  salads:
    'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=640&q=75',
  soups:
    'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=640&q=75',
  appetizers:
    'https://images.unsplash.com/photo-1541529086526-db283c563270?auto=format&fit=crop&w=640&q=75',
  desserts:
    'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=640&q=75',
  drinks:
    'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=640&q=75',
  wine:
    'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=640&q=75',
};

const DEFAULT_FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=640&q=75';

function getDishImage(dish: DishItem): string {
  if (dish.image && dish.image.trim()) return dish.image.trim();
  return FALLBACK_IMAGES[dish.categoryId] ?? DEFAULT_FALLBACK_IMAGE;
}

function renderDishCard(dish: DishItem): string {
  const tagHtml = dish.tag
    ? `<span class="absolute top-3 left-3 z-10 rounded-full bg-surface/95 px-2.5 py-0.5 text-[11px] font-semibold text-wine shadow-xs">${esc(dish.tag)}</span>`
    : '';
  const imgSrc = getDishImage(dish);

  return `
    <article class="group animate-card flex flex-col overflow-hidden rounded-2xl border border-ink/10 bg-cream/40 transition hover:border-terracotta/40 hover:shadow-md">
      <div class="img-skeleton relative aspect-[4/3] overflow-hidden bg-cream/60">
        ${tagHtml}
        <img
          src="${esc(imgSrc)}"
          alt="${esc(dish.title)}"
          loading="lazy"
          decoding="async"
          class="lazy-fade h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
      </div>
      <div class="flex flex-1 flex-col p-4">
        <div class="flex items-start justify-between gap-3">
          <h3 class="text-lg font-bold text-ink">${esc(dish.title)}</h3>
          <span class="shrink-0 text-base font-extrabold text-wine">${dish.price} ₽</span>
        </div>
        <p class="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">${esc(dish.description)}</p>
      </div>
    </article>
  `;
}

function renderFeaturedCard(dish: DishItem): string {
  const imgSrc = getDishImage(dish);

  return `
    <article class="group grid overflow-hidden rounded-2xl border border-ink/10 bg-surface transition hover:border-terracotta/40 hover:shadow-md sm:grid-cols-5">
      <div class="img-skeleton relative aspect-[4/3] overflow-hidden bg-cream/60 sm:col-span-2 sm:aspect-auto">
        <img
          src="${esc(imgSrc)}"
          alt="${esc(dish.title)}"
          loading="lazy"
          decoding="async"
          class="lazy-fade h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
      </div>
      <div class="flex flex-col justify-center p-5 sm:col-span-3">
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-xl font-bold text-ink">${esc(dish.title)}</h3>
          <span class="text-sm font-bold text-terracotta">${dish.price} ₽</span>
        </div>
        <p class="mt-2 text-sm leading-relaxed text-muted">${esc(dish.story ?? dish.description)}</p>
      </div>
    </article>
  `;
}

export function initMenuTabs(): void {
  const tabsContainer = document.getElementById('menu-tabs');
  const gridContainer = document.getElementById('menu-grid');
  const featuredContainer = document.getElementById('featured-grid');

  let allDishes: DishItem[] = [];
  let activeCategoryId = MENU_CATEGORIES[0]?.id ?? '';

  const renderFeatured = () => {
    if (!featuredContainer) return;
    const featured = allDishes.filter((d) => d.featured);
    featuredContainer.innerHTML = featured.map(renderFeaturedCard).join('');
    featuredContainer.querySelectorAll(':scope > *').forEach((el, i) => {
      const node = el as HTMLElement;
      node.style.animationDelay = `${Math.min(i * 45, 220)}ms`;
      node.classList.add('menu-card-enter');
    });
    initImageFade(featuredContainer);
  };

  const renderGrid = (categoryId: string) => {
    if (!gridContainer) return;
    const items = allDishes.filter((d) => d.categoryId === categoryId);

    if (items.length === 0) {
      gridContainer.innerHTML = `
        <div class="col-span-full rounded-2xl border border-dashed border-ink/20 bg-cream/40 px-6 py-10 text-center text-sm text-muted">
          В этой категории пока нет добавленных позиций.
        </div>
      `;
      return;
    }

    gridContainer.innerHTML = items.map(renderDishCard).join('');
    gridContainer.querySelectorAll(':scope > *').forEach((el, i) => {
      const node = el as HTMLElement;
      node.style.animationDelay = `${Math.min(i * 35, 240)}ms`;
      node.classList.add('menu-card-enter');
    });
    initImageFade(gridContainer);
  };

  const renderTabs = () => {
    if (!tabsContainer) return;
    tabsContainer.innerHTML = MENU_CATEGORIES.map((cat) => {
      const isActive = cat.id === activeCategoryId;
      const classes = isActive
        ? 'bg-wine text-white border-wine'
        : 'bg-cream text-ink/80 border-ink/15 hover:border-terracotta hover:text-terracotta';

      return `
        <button
          type="button"
          role="tab"
          aria-selected="${isActive}"
          data-category="${cat.id}"
          class="btn-press shrink-0 cursor-pointer rounded-full border px-4 py-2 text-sm font-medium ${classes}"
        >
          ${cat.label}
        </button>
      `;
    }).join('');
  };

  tabsContainer?.addEventListener('click', (event) => {
    const target = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-category]');
    if (!target) return;

    const categoryId = target.dataset.category;
    if (!categoryId || categoryId === activeCategoryId) return;

    activeCategoryId = categoryId;
    renderTabs();
    renderGrid(activeCategoryId);
  });

  renderTabs();
  void fetchDishes().then((dishes) => {
    allDishes = dishes;
    renderFeatured();
    renderGrid(activeCategoryId);
  });
}
