// Agentic AI section: a robot walks through the workflow of the chosen project.
// The projects and their steps are written in index.html; a step name that appears twice is visited twice.
{
  const run = document.querySelector('.run'), stage = run.querySelector('.stage'), pick = document.querySelector('.pick');
  const articles = [...run.querySelectorAll('.agent')];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (tag, cls, text = '') => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    e.textContent = text;
    return e;
  };
  const map = el('div', 'map'), says = el('div', 'says'), line = el('p'), again = el('button', 'chip', 'Run again'), bot = el('div', 'bot');
  bot.innerHTML = '<svg aria-hidden="true"><use href="#bot"/></svg>';
  again.type = 'button';
  says.append(line, again);
  stage.append(map, says);
  stage.hidden = false;
  run.classList.add('live');

  let steps = [], nodes = [], at = 0, timer = 0, seen = false;

  // Three stops per row; the second row runs back from right to left.
  const place = () => {
    const w = map.clientWidth, x = (i) => w * [1, 3, 5][i < 3 ? i : 5 - i] / 6, y = (i) => (i < 3 ? 66 : 226);
    nodes.forEach((n, i) => {
      n.x = x(i); n.y = y(i);
      n.button.style.left = `${n.x}px`;
      n.button.style.top = `${n.y}px`;
    });
    let d = '', back = '';
    nodes.slice(1).forEach((B, i) => {
      const A = nodes[i], dir = Math.sign(B.x - A.x);
      d += A.y === B.y ? `M${A.x + dir * 34} ${A.y}H${B.x - dir * 34}` : `M${A.x} ${A.y + 62}V${B.y - 58}`;
    });
    steps.slice(1).forEach((s, i) => { // a step back to an earlier stop
      const A = nodes[steps[i].node], B = nodes[s.node];
      if (s.node < steps[i].node) back += `M${A.x + 14} ${A.y - 32}Q${(A.x + B.x) / 2} ${B.y + 26} ${B.x - 32} ${B.y + 13}`;
    });
    map.querySelector('.path').innerHTML = `<path d="${d}"/><path class="back" d="${back}"/>`;
    move();
  };
  const move = () => {
    const n = nodes[steps[at].node];
    bot.style.transform = `translate(${n.x}px, ${n.y}px)`;
    const visited = new Set(steps.slice(0, at).map((s) => s.node));
    nodes.forEach((k, i) => { k.button.className = i === steps[at].node ? 'on' : visited.has(i) ? 'done' : ''; });
    line.textContent = steps[at].text;
  };
  const stop = () => { clearTimeout(timer); timer = 0; };
  const next = () => {
    timer = setTimeout(() => {
      at++;
      move();
      if (at < steps.length - 1) next(); else stop();
    }, 1500 + steps[at].text.length * 28);
  };
  const play = () => {
    stop();
    at = 0;
    move();
    if (!still) next();
  };
  const choose = (n, start) => {
    stop();
    articles.forEach((a, i) => { a.hidden = i !== n; pick.children[i].setAttribute('aria-pressed', i === n); });
    const names = [];
    steps = [...articles[n].querySelectorAll('li')].map((li) => {
      if (!names.includes(li.dataset.name)) names.push(li.dataset.name);
      return { node: names.indexOf(li.dataset.name), text: li.textContent };
    });
    nodes = names.map((name, i) => {
      const button = el('button');
      button.type = 'button';
      button.append(el('i', '', i + 1), name);
      button.addEventListener('click', () => { stop(); at = steps.findIndex((s) => s.node === i); move(); });
      return { button };
    });
    map.innerHTML = '<svg class="path" aria-hidden="true"></svg>';
    map.append(...nodes.map((k) => k.button), bot);
    at = 0;
    place();
    if (start) play();
  };

  articles.forEach((a, i) => {
    const b = el('button', '', a.querySelector('h3').textContent);
    b.type = 'button';
    b.append(el('small', '', a.dataset.tag));
    b.addEventListener('click', () => choose(i, true));
    pick.append(b);
  });
  again.addEventListener('click', play);
  choose(0, false);
  new ResizeObserver(place).observe(map);
  new IntersectionObserver(([e]) => { // start once, when the map is on screen
    if (e.isIntersecting && !seen) { seen = true; if (!timer && at === 0) play(); }
  }, { threshold: 0.6 }).observe(map);
}
