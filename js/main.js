// Chest X-ray figure: picking a finding highlights its anatomy and its sentence.
{
  const demo = document.getElementById('demo');
  const show = (part) => {
    for (const el of demo.querySelectorAll('[data-part]')) {
      const on = el.dataset.part === part;
      if (el.tagName === 'BUTTON') el.setAttribute('aria-pressed', on);
      else el.classList.toggle('on', on);
    }
  };
  demo.addEventListener('click', (e) => {
    const hit = e.target.closest('[data-part]');
    if (hit) show(hit.dataset.part);
  });
  show(demo.dataset.on);
}
