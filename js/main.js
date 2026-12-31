// Plays back how 48 words move through the layers of a multilingual language model.
// Words sit at their projected hidden states from js/embeddings.js, pushed apart just enough to stay readable.
{
  const { words, match, pos, near, values } = EMBEDDINGS;
  const LANGUAGES = ['English', 'German', 'Bengali', 'Spanish', 'Hindi', 'Chinese', 'Arabic', 'Turkish'];
  const LAST = pos.length - 1;
  const $ = (id) => document.getElementById(id);
  const field = document.querySelector('.field'), svg = field.querySelector('svg'), slider = $('layer');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // One scale for all layers, so distances can be compared between them.
  const all = pos.flat(), low = [0, 1].map((d) => Math.min(...all.map((p) => p[d]))), high = [0, 1].map((d) => Math.max(...all.map((p) => p[d])));
  let layer = 0, chosen = words.findIndex(([text]) => text === 'language'), shown = chosen;
  let w = 0, h = 0, frame = 0, rest = 0, visible = true, timer = 0;

  const svgEl = (tag) => svg.appendChild(document.createElementNS('http://www.w3.org/2000/svg', tag));
  const small = (text) => {
    const el = document.createElement('small');
    el.textContent = text;
    return el;
  };
  for (let i = 0; i < 24; i++) $('s-values').append(document.createElement('i'));

  const labels = words.map(([text], i) => {
    const d = { link: svgEl('line'), el: document.createElement('button') };
    d.el.type = 'button';
    d.el.textContent = text;
    d.el.addEventListener('click', () => select(i, true));
    d.el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !timer) select(i); });
    d.el.addEventListener('pointerleave', () => { if (shown !== chosen) select(chosen); });
    field.append(d.el);
    return d;
  });

  const describe = () => {
    const [text, , language, tokens] = words[shown];
    $('s-word').replaceChildren(text, small(LANGUAGES[language]));
    $('s-token').replaceChildren(tokens.map(([token]) => token).join(' '), small(`ID ${tokens.map(([, id]) => id).join(', ')}`));
    [...$('s-values').children].forEach((el, i) => {
      const v = (values[layer][shown].charCodeAt(i) - 106) / 9;
      el.style.background = v > 0 ? `rgb(255 146 112 / ${0.12 + v * 0.88})` : `rgb(177 181 188 / ${0.12 - v * 0.7})`;
    });
    const [a, b, c] = near[layer][shown].map(([i, s]) => { // <bdi> keeps Arabic words from reordering the numbers
      const el = document.createElement('span'), word = document.createElement('bdi');
      word.textContent = words[i][0];
      el.append(word, ` ${s.toFixed(2)}`);
      return el;
    });
    const others = small('');
    others.append(b, ', ', c);
    $('s-near').replaceChildren(a, others);
    $('layer-name').textContent = layer === 0 ? 'Token embeddings' : layer === LAST ? `Layer ${LAST}: latent representation` : `Layer ${layer}: hidden states`;
    $('layer-match').textContent = `${match[layer]} of ${words.length} words are closest to a translation`;
    slider.setAttribute('aria-valuetext', $('layer-name').textContent);
  };
  const select = (n, pin) => {
    shown = n;
    if (pin) chosen = n;
    labels.forEach((d, i) => {
      const kind = i === n ? 'on' : words[i][1] === words[n][1] ? 'near' : '';
      d.el.className = kind;
      d.el.tabIndex = i === chosen ? 0 : -1;
      d.el.style.zIndex = kind === 'on' ? 2 : kind ? 1 : 0;
      d.link.style.display = kind === 'near' ? '' : 'none';
    });
    describe();
    draw();
  };
  const setLayer = (n) => {
    layer = n;
    slider.value = n;
    describe();
    rest = 0;
    if (still) finish(); else wake();
  };

  const move = (snap) => {
    const px = Math.min(70, w * 0.13), py = 30;
    labels.forEach((d, i) => {
      const [ex, ey] = pos[layer][i], k = snap ? 1 : 0.07;
      const tx = px + ((ex - low[0]) / (high[0] - low[0])) * (w - px * 2), ty = py + ((ey - low[1]) / (high[1] - low[1])) * (h - py * 2);
      if (d.dx === undefined) { d.dx = d.x = d.sx = tx; d.dy = d.y = d.sy = ty; }
      d.dx += (tx - d.dx) * k;
      d.dy += (ty - d.dy) * k;
      d.x += (d.dx - d.x) * 0.1;
      d.y += (d.dy - d.y) * 0.1;
    });
    for (let round = 0; round < 8; round++) {
      for (let i = 0; i < labels.length; i++) {
        const a = labels[i];
        for (let j = i + 1; j < labels.length; j++) {
          const b = labels[j], gx = (a.w + b.w) / 2 + 3, gy = (a.h + b.h) / 2 + 1;
          const x = b.x - a.x || (j % 3) - 1 || 0.5, y = b.y - a.y || (i % 2) - 0.5;
          const ox = gx - Math.abs(x), oy = gy - Math.abs(y);
          if (ox <= 0 || oy <= 0) continue;
          if (ox / gx < oy / gy) { const s = Math.sign(x) * ox * 0.5; a.x -= s; b.x += s; } else { const s = Math.sign(y) * oy * 0.5; a.y -= s; b.y += s; }
        }
        a.x = Math.max(a.w / 2, Math.min(w - a.w / 2, a.x));
        a.y = Math.max(a.h / 2, Math.min(h - a.h / 2, a.y));
      }
    }
    for (const d of labels) {
      d.sx += (d.x - d.sx) * (snap ? 1 : 0.22);
      d.sy += (d.y - d.sy) * (snap ? 1 : 0.22);
    }
  };
  const line = (el, x1, y1, x2, y2) => Object.entries({ x1, y1, x2, y2 }).forEach(([k, v]) => el.setAttribute(k, v.toFixed(1)));
  const draw = () => {
    if (!w || labels[0].dx === undefined) return;
    const me = labels[shown];
    for (const d of labels) {
      d.el.style.transform = `translate(${(d.sx - d.w / 2).toFixed(1)}px, ${(d.sy - d.h / 2).toFixed(1)}px)`;
      line(d.link, me.sx, me.sy, d.sx, d.sy);
    }
  };
  const finish = () => {
    for (let i = 0; i < 200; i++) move(true);
    draw();
  };
  const tick = () => {
    frame = 0;
    rest += 1;
    move();
    draw();
    wake();
  };
  const wake = () => { if (!frame && visible && w && rest < 170) frame = requestAnimationFrame(tick); };

  const stop = () => { clearTimeout(timer); timer = 0; };
  const play = () => {
    stop();
    setLayer(0);
    const next = () => {
      setLayer(layer + 1);
      timer = layer < LAST ? setTimeout(next, 420) : 0;
    };
    timer = setTimeout(next, 1600);
  };

  const measure = () => {
    w = field.clientWidth;
    h = field.clientHeight;
    for (const d of labels) { d.w = d.el.offsetWidth; d.h = d.el.offsetHeight; }
    rest = 0;
    if (still || labels[0].dx === undefined) finish();
    wake();
  };

  slider.addEventListener('input', () => { stop(); setLayer(Number(slider.value)); });
  $('play').addEventListener('click', play);
  field.addEventListener('keydown', (e) => {
    const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    select((chosen + by + words.length) % words.length, true);
    labels[chosen].el.focus();
  });

  select(chosen, true);
  measure();
  const resize = new ResizeObserver(measure);
  resize.observe(field);
  let started = still;
  const seen = new IntersectionObserver(([e]) => { // start once the map is properly in view
    visible = e.isIntersecting;
    if (!started && e.intersectionRatio > 0.5) { started = true; play(); }
    wake();
  }, { threshold: [0, 0.55] });
  seen.observe(field);
  document.fonts?.ready.then(measure);
  if (still) setLayer(LAST);
}
