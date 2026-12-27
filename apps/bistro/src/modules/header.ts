export function initHeader(): void {
  const header = document.getElementById('site-header');
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  if (!header || !menuBtn || !mobileMenu) return;

  const onScroll = () => {
    header.classList.toggle('shadow-sm', window.scrollY > 10);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const closeMenu = () => {
    mobileMenu.classList.add('hidden');
    menuBtn.setAttribute('aria-expanded', 'false');
  };

  menuBtn.addEventListener('click', () => {
    const isExpanded = menuBtn.getAttribute('aria-expanded') === 'true';
    mobileMenu.classList.toggle('hidden', isExpanded);
    menuBtn.setAttribute('aria-expanded', String(!isExpanded));
  });

  mobileMenu.querySelectorAll('a, button').forEach((el) => {
    el.addEventListener('click', closeMenu);
  });
}
