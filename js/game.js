// Mini-game: dodge the hallucinations, catch the real sources.
{
  const BAD = ['fake citation', '100% sure', 'source: trust me', 'seven fingers', '2 + 2 = 5', 'as an AI model…', 'Paris is in Rome', 'invented DOI', 'lorem ipsum', '3 r’s in “bery”'];
  const GOOD = ['real source', 'evidence', 'human review'];
  const END = [[0, 'The model has been sent back to pre-training.'], [150, 'Not bad. Reviewer 2 still wants more experiments.'], [500, 'State of the art! Please don’t check the test set.']];

  const arena = document.querySelector('.arena'), canvas = arena.querySelector('canvas'), over = arena.querySelector('.over');
  const g = canvas.getContext('2d'), $ = (id) => document.getElementById(id);
  const robot = new Image();
  const symbol = document.getElementById('bot');
  robot.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="160" height="200" viewBox="0 0 40 50">${symbol.innerHTML}</svg>`)}`;
  robot.onload = () => draw();
  let w = 0, h = 0, x = 0, aim = 0, items = [], score = 0, level = 1, lives = 3, wait = 0, hurt = 0, last = 0, frame = 0;
  let best = 0;
  try { best = +localStorage.getItem('best') || 0; } catch { /* storage can be blocked */ }
  const keys = new Set();

  const size = () => {
    const ratio = devicePixelRatio || 1;
    w = arena.clientWidth; h = arena.clientHeight;
    canvas.width = w * ratio; canvas.height = h * ratio;
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    x = aim = frame ? Math.min(Math.max(x, 24), w - 24) : w / 2;
    draw();
  };
  const draw = () => {
    g.clearRect(0, 0, w, h);
    g.font = '700 16px "Schibsted Grotesk", system-ui, sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (const i of items) {
      g.fillStyle = i.good ? '#ff9270' : '#ffffff';
      g.beginPath();
      g.roundRect(i.x - i.w / 2, i.y - 17, i.w, 34, i.good ? 17 : 6);
      g.fill();
      g.fillStyle = '#0c2a31';
      g.fillText(i.text, i.x, i.y + 1);
    }
    if (!robot.complete) return;
    g.globalAlpha = hurt > 0 && Math.floor(hurt * 12) % 2 ? 0.25 : 1;
    g.drawImage(robot, x - 24, h - 68, 48, 60);
    g.globalAlpha = 1;
  };
  const numbers = () => {
    best = Math.max(best, score);
    $('g-score').textContent = score; $('g-level').textContent = level; $('g-lives').textContent = lives; $('g-best').textContent = best;
  };
  const add = () => {
    const good = Math.random() < 0.22, texts = good ? GOOD : BAD, text = (good ? '✓ ' : '') + texts[Math.floor(Math.random() * texts.length)];
    g.font = '700 16px "Schibsted Grotesk", system-ui, sans-serif';
    const width = g.measureText(text).width + 24;
    items.push({ text, good, w: width, x: width / 2 + 6 + Math.random() * (w - width - 12), y: -20 });
  };
  const finish = () => {
    frame = 0;
    try { localStorage.setItem('best', best); } catch { /* storage can be blocked */ }
    over.querySelector('p').textContent = END.filter(([from]) => score >= from).at(-1)[1];
    over.querySelector('button').textContent = 'Play again';
    over.hidden = false;
    over.querySelector('button').focus({ preventScroll: true });
  };
  const tick = (now) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const dir = keys.has('ArrowRight') - keys.has('ArrowLeft');
    if (dir) aim = x + dir * 420 * dt; // keys move at a fixed speed, a pointer is followed
    x += dir ? aim - x : (aim - x) * Math.min(1, dt * 14);
    x = Math.min(Math.max(x, 24), w - 24);
    hurt -= dt;
    wait -= dt;
    if (wait <= 0) { add(); wait = 1.05 - level * 0.12; }
    for (const i of items) {
      i.y += (90 + level * 45) * dt;
      const hit = i.y + 14 > h - 62 && i.y - 14 < h - 10 && Math.abs(i.x - x) < i.w / 2 + 14;
      if (hit && i.good) { score += 25; i.gone = true; }
      else if (hit && hurt <= 0) { lives--; hurt = 1.2; i.gone = true; }
      else if (i.y > h + 20) { if (!i.good) score += 5; i.gone = true; }
    }
    items = items.filter((i) => !i.gone);
    level = Math.min(5, Math.floor(score / 100) + 1);
    numbers();
    draw();
    if (lives > 0) frame = requestAnimationFrame(tick); else finish();
  };
  over.querySelector('button').addEventListener('click', () => {
    items = []; score = 0; level = 1; lives = 3; wait = 0; hurt = 0; x = aim = w / 2;
    keys.clear();
    over.hidden = true;
    last = performance.now();
    if (!frame) frame = requestAnimationFrame(tick);
  });
  const follow = (e) => { if (frame) aim = Math.min(Math.max(e.clientX - canvas.getBoundingClientRect().left, 24), w - 24); };
  canvas.addEventListener('pointermove', follow);
  canvas.addEventListener('pointerdown', follow);
  addEventListener('keydown', (e) => {
    if (!frame || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    keys.add(e.key);
  });
  addEventListener('keyup', (e) => keys.delete(e.key));
  addEventListener('blur', () => keys.clear());
  new IntersectionObserver(([e]) => { // scrolled away: pause, and carry on when it is back
    if (!e.isIntersecting && frame) { cancelAnimationFrame(frame); frame = -1; }
    else if (e.isIntersecting && frame === -1) { last = performance.now(); frame = requestAnimationFrame(tick); }
  }).observe(arena);
  numbers();
  new ResizeObserver(size).observe(arena);
}
