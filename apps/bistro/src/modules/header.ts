export function initHeader(): void {
  const header = document.getElementById('site-header');
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  if (!header || !menuBtn || !mobileMenu) return;

  const icon = menuBtn.querySelector('span');

  const onScroll = () => {
    header.classList.toggle('shadow-sm', window.scrollY > 10);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const setMenuOpen = (open: boolean) => {
    mobileMenu.classList.toggle('grid-rows-[1fr]', open);
    mobileMenu.classList.toggle('grid-rows-[0fr]', !open);
    mobileMenu.classList.toggle('opacity-100', open);
    mobileMenu.classList.toggle('opacity-0', !open);
    mobileMenu.classList.toggle('pointer-events-none', !open);

    mobileMenu.setAttribute('aria-hidden', String(!open));
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    if (icon) icon.textContent = open ? '✕' : '☰';
  };

  const closeMenu = () => setMenuOpen(false);

  menuBtn.addEventListener('click', () => {
    const isExpanded = menuBtn.getAttribute('aria-expanded') === 'true';
    setMenuOpen(!isExpanded);
  });

  mobileMenu.querySelectorAll('a, button').forEach((el) => {
    el.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
      closeMenu();
    }
  });
}
