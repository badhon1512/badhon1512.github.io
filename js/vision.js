// Looks for the photos. "Cartoon": the photo redrawn as a comic (flat colours and ink lines, computed from the
// photo itself), saved as <photo>-cartoon.webp. It spreads out from the pointer.
// "AI view": image patches, a scan, and what a vision model found.
// SEEN is real output of DETR ResNet-50 (8-bit, Apache-2.0), run once on the photos in assets/news/.
// Shown are the most telling finds: label, confidence, and the box as left, top, right, bottom in photo pixels.
{
  const SEEN = {
    'bvm-talk': [['tv', 0.846, 50, 6, 583, 489], ['person', 0.998, 638, 370, 693, 547], ['potted plant', 0.916, 205, 430, 268, 538]],
    'bvm-award': [['person', 1, 4, 133, 432, 628], ['book', 0.985, 131, 399, 302, 620]],
    'thesis-talk': [['person', 0.982, -3, 287, 360, 738], ['tv', 0.999, 241, 245, 675, 601], ['laptop', 1, 170, 579, 517, 810]],
    'bvm-group': [['person', 0.999, 151, 79, 212, 266], ['person', 0.998, 204, 84, 261, 270], ['person', 0.998, 280, 98, 339, 283], ['person', 0.998, 329, 97, 390, 298], ['person', 0.997, 374, 99, 444, 310], ['person', 0.997, -2, 67, 43, 271], ['person', 0.997, 29, 69, 96, 268], ['person', 0.995, 423, 90, 483, 297], ['person', 0.995, 247, 78, 297, 273], ['person', 0.992, 74, 83, 130, 268], ['person', 0.973, 139, 67, 176, 254], ['person', 0.968, 106, 71, 151, 258], ['person', 0.952, 326, 82, 361, 152], ['person', 0.949, 198, 80, 226, 261], ['person', 0.94, 369, 71, 412, 281], ['remote', 0.878, 395, 159, 408, 184]],
  };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const add = (parent, tag, cls, text = '') => {
    const e = parent.appendChild(document.createElement(tag));
    e.className = cls;
    e.textContent = text;
    return e;
  };

  // Lays the cartoon over a photo. show(true, event) opens it from where the pointer is.
  const toon = (img, frame, area) => {
    const art = document.createElement('img');
    art.className = 'cartoon';
    art.alt = '';
    const load = () => { if (!art.src) art.src = img.src.replace('.jpg', '-cartoon.webp'); };
    img.after(art);
    const show = (on, e) => {
      load();
      if (e?.clientX) {
        const r = frame.getBoundingClientRect();
        art.style.setProperty('--x', `${Math.min(Math.max(e.clientX - r.left, 0), r.width)}px`);
        art.style.setProperty('--y', `${Math.min(Math.max(e.clientY - r.top, 0), r.height)}px`);
      }
      frame.classList.toggle('drawn', on);
    };
    area.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') show(true, e); });
    return { load, show };
  };

  const portrait = document.querySelector('.orbit');
  const me = toon(portrait.querySelector('img'), portrait.querySelector('.photo'), portrait);
  const kept = () => portrait.getAttribute('aria-pressed') === 'true';
  portrait.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') me.show(kept(), e); });
  portrait.addEventListener('click', (e) => {
    portrait.setAttribute('aria-pressed', !kept());
    me.show(kept(), e);
  });

  let look = 'plain';
  const photos = Object.entries(SEEN).map(([name, found]) => {
    const img = document.querySelector(`.photos img[src="assets/news/${name}.jpg"]`);
    const frame = document.createElement('div');
    frame.className = 'vision plain';
    img.replaceWith(frame);
    frame.append(img);
    const card = frame.closest('.news'), art = toon(img, frame, card);
    card.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') art.show(look === 'cartoon', e); });
    const patches = add(frame, 'canvas', 'patches'), beam = add(frame, 'div', 'beam'), layer = add(frame, 'div', 'boxes');
    for (const e of [patches, beam, layer]) e.setAttribute('aria-hidden', 'true');
    const people = found.filter(([label]) => label === 'person').length;
    const boxes = found.map(([label, score, ...edges], i) => {
      const box = add(layer, 'div', 'box');
      box.style.setProperty('--wait', `${1.1 + Math.min(i, 8) * 0.12}s`);
      const crowd = people > 3 && label === 'person'; // in a group photo, one label counts everybody
      const tag = crowd && i ? null : add(layer, 'span', 'tag', crowd ? `${people} × person` : `${label} ${+(score * 100).toFixed(1)}%`);
      tag?.style.setProperty('--wait', `${1.3 + Math.min(i, 8) * 0.12}s`);
      return { box, tag, edges, crowd };
    });

    const draw = () => {
      const w = frame.clientWidth, h = frame.clientHeight, nw = img.naturalWidth, nh = img.naturalHeight;
      if (!w || !h || !nw) return;
      // The photo is cropped to fill its frame, so follow the same crop.
      const s = Math.max(w / nw, h / nh), [px, py] = getComputedStyle(img).objectPosition.split(' ').map((v) => parseFloat(v) / 100);
      const x0 = (w - nw * s) * px, y0 = (h - nh * s) * py;
      const inside = (v, max) => Math.min(Math.max(v, 3), max - 3);
      const taken = [];
      for (const { box, tag, edges: [l, t, r, b], crowd } of boxes) {
        const x = inside(x0 + l * s, w), y = inside(y0 + t * s, h), x2 = inside(x0 + r * s, w), y2 = inside(y0 + b * s, h);
        Object.assign(box.style, { left: `${x}px`, top: `${y}px`, width: `${x2 - x}px`, height: `${y2 - y}px` });
        if (!tag) continue;
        const tw = tag.offsetWidth, th = tag.offsetHeight, edge = x + tw * 1.15 > w - 3, tx = edge ? w - tw - 3 : x;
        let ty = crowd ? Math.max(3, y - th - 14) : people > 3 ? y2 + 2 : y - th >= 3 ? y - th : y; // in a group, keep labels off the faces
        while (taken.some((k) => tx < k[2] && k[0] < tx + tw && ty < k[3] && k[1] < ty + th)) ty += th + 2;
        taken.push([tx, ty, tx + tw, ty + th]);
        Object.assign(tag.style, { left: edge ? 'auto' : `${tx}px`, right: edge ? '3px' : 'auto', top: `${ty}px` });
      }
      // Patches: the photo in few pixels, tinted, with thin gaps in between.
      const size = 24, cols = Math.ceil(w / size), rows = Math.ceil(h / size), tiny = document.createElement('canvas');
      tiny.width = cols; tiny.height = rows;
      tiny.getContext('2d').drawImage(img, -x0 / s, -y0 / s, (cols * size) / s, (rows * size) / s, 0, 0, cols, rows);
      patches.width = w; patches.height = h;
      const g = patches.getContext('2d');
      g.imageSmoothingEnabled = false;
      g.drawImage(tiny, 0, 0, cols * size, rows * size);
      g.globalCompositeOperation = 'color';
      g.fillStyle = '#1f7a8c';
      g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = '#07303a';
      for (let i = 1; i < cols; i++) g.fillRect(i * size - 1, 0, 2, h);
      for (let i = 1; i < rows; i++) g.fillRect(0, i * size - 1, w, 2);
    };
    if (img.complete) draw(); else img.addEventListener('load', draw);
    new ResizeObserver(draw).observe(frame);
    document.fonts.ready.then(draw);
    frame.classList.add(still ? 'scanned' : 'waiting');
    return Object.assign(frame, { art });
  });

  const scan = (frame) => { frame.classList.remove('waiting'); frame.classList.add('scanned'); };
  const eye = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { eye.unobserve(e.target); e.target.art.load(); if (look === 'boxes') scan(e.target); }
  }, { threshold: 0.45 });
  photos.forEach((p) => eye.observe(p));

  const looks = [...document.querySelectorAll('[data-look]')];
  document.querySelector('.seen').hidden = false;
  for (const button of looks) button.addEventListener('click', () => {
    look = button.dataset.look;
    for (const b of looks) b.setAttribute('aria-pressed', b === button);
    for (const p of photos) {
      p.classList.toggle('plain', look !== 'boxes');
      p.art.show(look === 'cartoon');
      if (look !== 'boxes' || still) continue;
      p.classList.remove('scanned');
      p.classList.add('waiting');
      eye.unobserve(p);
      p.offsetWidth; // start the scan again from the beginning
      eye.observe(p);
    }
  });
}
