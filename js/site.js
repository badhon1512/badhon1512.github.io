// News viewer, AI summaries and copy buttons.
{
  const items = [...document.querySelectorAll('.news')];
  const viewer = document.getElementById('viewer');
  const $ = (q) => viewer.querySelector(q);
  let current = 0;

  const copy = async (text, button, failed) => {
    const label = button.dataset.label || (button.dataset.label = button.textContent);
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = 'Copied';
      setTimeout(() => { button.textContent = label; }, 1600);
    } catch { failed?.(); }
  };

  /* News */
  const open = (n) => {
    current = (n + items.length) % items.length;
    const item = items[current];
    $('.when').textContent = item.querySelector('.when').textContent;
    $('#viewer-title').textContent = item.querySelector('h3').textContent;
    const content = item.querySelector('template').content.cloneNode(true);
    for (const img of content.querySelectorAll('img')) { // load now, and keep its space free until it is there
      const w = img.getAttribute('width'), h = img.getAttribute('height');
      img.loading = 'eager';
      img.style.width = `min(${w}px, ${(44 * w / h).toFixed(1)}vh)`;
    }
    $('.body').replaceChildren(content);
    history.replaceState(null, '', `#${item.id}`);
    if (!viewer.open) viewer.showModal();
    viewer.scrollTop = 0;
  };
  items.forEach((item, i) => item.querySelector('h3 a').addEventListener('click', (e) => {
    e.preventDefault();
    open(i);
  }));
  viewer.addEventListener('close', () => {
    if (location.hash.startsWith('#news-')) history.replaceState(null, '', location.pathname + location.search);
  });
  viewer.addEventListener('click', (e) => {
    if (e.target === viewer || e.target.closest('a[href^="#"]')) viewer.close(); // backdrop, or a link within the page
  });
  viewer.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') open(current + 1);
    if (e.key === 'ArrowLeft') open(current - 1);
  });
  $('#close').addEventListener('click', () => viewer.close());
  $('#prev').addEventListener('click', () => open(current - 1));
  $('#next').addEventListener('click', () => open(current + 1));
  $('#share').addEventListener('click', (e) => copy(location.href, e.currentTarget));

  /* Videos: title and the same story in words, for people who cannot watch it */
  const FILMS = {
    'xray-report': ['Structured reports, better models', 'Radiologists write in very different styles. An AI sorts the reports under fixed headings, and a second AI learns from them to describe X-rays. With MedGemma, RadGraph F1 rises from 0.27 to 0.38 and GREEN from 0.50 to 0.53.'],
    judge: ['RadStructAgent', 'A small model puts “Enlarged heart” under “Bones”. A judge says “Again!”, and the model moves it to “Heart”. With Qwen3-8B, GREEN rises from 0.863 to 0.881 and RadFAA from 0.889 to 0.902.'],
    'fake-news': ['Fake news detection, side by side', 'A newspaper’s nose grows until the word “TRUE” falls over. A magnifying glass finds the fake one, and the paper then groups and compares the ways to detect it.'],
  };
  const film = document.getElementById('film'), video = film.querySelector('video');
  const watch = (key) => {
    if (viewer.open) viewer.close();
    [document.getElementById('film-title').textContent, document.getElementById('film-text').textContent] = FILMS[key];
    video.poster = `assets/video/${key}.jpg`;
    video.src = `assets/video/${key}.mp4`;
    film.showModal();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) video.play().catch(() => {}); // otherwise the play button is there
  };
  film.addEventListener('close', () => { video.pause(); video.removeAttribute('src'); video.load(); });
  film.addEventListener('click', (e) => { if (e.target === film) film.close(); });
  document.getElementById('film-close').addEventListener('click', () => film.close());

  /* AI summaries and citations */
  const summary = (key, show) => {
    const panel = document.getElementById(`ai-${key}`), button = document.querySelector(`[aria-controls="ai-${key}"]`);
    panel.hidden = !show;
    button.setAttribute('aria-expanded', show);
    button.textContent = show ? 'Hide AI summary' : 'AI summary';
    return button;
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.news) open(items.findIndex((item) => item.id === `news-${b.dataset.news}`));
    if (b.dataset.film) watch(b.dataset.film);
    if (b.dataset.cite) {
      const bib = document.getElementById(b.dataset.cite);
      copy(bib.textContent, b, () => { bib.hidden = false; });
    }
    if (b.dataset.ai && !b.hasAttribute('aria-expanded')) { // from a news item or an agent: go to the paper and open its summary
      viewer.close();
      const button = summary(b.dataset.ai, true);
      button.focus({ preventScroll: true });
      button.closest('li').scrollIntoView();
    } else if (b.dataset.ai) summary(b.dataset.ai, b.getAttribute('aria-expanded') !== 'true');
  });
  for (const tabs of document.querySelectorAll('.ai .tabs')) {
    const buttons = [...tabs.children], pages = [...tabs.parentElement.children].slice(1, 4);
    buttons.forEach((button, i) => button.addEventListener('click', () => {
      buttons.forEach((el, k) => el.setAttribute('aria-pressed', k === i));
      pages.forEach((el, k) => { el.hidden = k !== i; });
    }));
  }

  const linked = items.findIndex((item) => `#${item.id}` === location.hash);
  if (linked >= 0) open(linked);
}
