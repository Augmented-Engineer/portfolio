import { RESTAURANT } from '../data/restaurant';

export function initMap(): void {
  const container = document.getElementById('map-container');
  const loadBtn = document.getElementById('load-map-btn');

  if (!container || !loadBtn) return;

  loadBtn.addEventListener('click', () => {
    const { lat, lng, zoom } = RESTAURANT.map;
    const src = `https://yandex.ru/map-widget/v1/?ll=${lng}%2C${lat}&z=${zoom}&pt=${lng}%2C${lat},pm2rdm`;

    container.className = 'overflow-hidden rounded-2xl border border-white/15 bg-stone-800';
    container.innerHTML = `
      <iframe
        src="${src}"
        title="Карта проезда: ${RESTAURANT.address}"
        class="h-[280px] w-full border-0"
        loading="lazy"
        referrerpolicy="no-referrer-when-downgrade"
      ></iframe>
    `;
  });
}
