// The bar at the top: marks the section being read, and folds into a menu button on small screens.
{
  const nav = document.getElementById('menu'), button = document.querySelector('.menu');
  const links = [...nav.querySelectorAll('a')];
  const parts = [...document.querySelectorAll('main > section[id], footer[id]')];
  const open = (yes) => {
    nav.classList.toggle('open', yes);
    button.setAttribute('aria-expanded', yes);
  };
  button.hidden = false;
  open(false);
  button.addEventListener('click', () => open(!nav.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) open(false); });
  document.addEventListener('pointerdown', (e) => { if (!e.target.closest('header')) open(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !nav.classList.contains('open')) return;
    open(false);
    button.focus();
  });

  let frame = 0;
  const mark = () => {
    frame = 0;
    const end = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    const now = end ? parts.at(-1) : parts.findLast((el) => el.getBoundingClientRect().top <= innerHeight * 0.35);
    for (const a of links) {
      if (now && a.hash === `#${now.id}`) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    }
  };
  const queue = () => { frame ||= requestAnimationFrame(mark); };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  mark();
}
