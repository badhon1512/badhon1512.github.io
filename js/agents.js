// Agentic AI section: a robot walks along the steps of the chosen project.
// The projects and their steps are written in index.html; a step name that appears twice is visited twice.
{
  const run = document.querySelector('.run'), pick = document.querySelector('.pick');
  const articles = [...run.querySelectorAll('.agent')];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (tag, cls, text = '') => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (tag === 'button') e.type = 'button';
    e.textContent = text;
    return e;
  };
  const stage = el('div', 'stage'), track = el('div', 'track'), says = el('div', 'says'), line = el('p'), again = el('button', '', 'Replay'), bot = el('div', 'bot');
  bot.innerHTML = '<svg aria-hidden="true"><use href="#bot"/></svg>';
  says.append(line, again);
  stage.append(track, says);
  pick.hidden = false;
  run.classList.add('live');

  let steps = [], nodes = [], at = 0, timer = 0, seen = false;

  const move = () => {
    const { node, name, text } = steps[at], visited = new Set(steps.slice(0, at).map((s) => s.node));
    track.style.setProperty('--row', node < 3 ? 0 : 1);
    track.style.setProperty('--col', node < 3 ? node : 5 - node);
    nodes.forEach((b, i) => { b.className = i === node ? 'on' : visited.has(i) ? 'done' : ''; });
    line.replaceChildren(el('b', '', `${name}. `), text);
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
  const choose = (n) => {
    stop();
    articles.forEach((a, i) => { a.hidden = i !== n; pick.children[i].setAttribute('aria-pressed', i === n); });
    const names = [];
    steps = [...articles[n].querySelectorAll('.flow li')].map((li) => {
      const { name } = li.dataset;
      if (!names.includes(name)) names.push(name);
      return { node: names.indexOf(name), name, text: li.textContent };
    });
    nodes = names.map((name, i) => {
      const b = el('button');
      b.append(el('i', '', i + 1), name);
      b.addEventListener('click', () => { stop(); at = steps.findIndex((s) => s.node === i); move(); });
      return b;
    });
    track.replaceChildren(...nodes, bot);
    articles[n].prepend(stage);
    at = 0;
    move();
  };

  articles.forEach((a, i) => {
    const b = el('button', '', a.querySelector('h3').textContent);
    b.append(el('small', '', a.querySelector('.tag').textContent));
    b.addEventListener('click', () => { choose(i); play(); });
    pick.append(b);
  });
  again.addEventListener('click', play);
  choose(0);
  new IntersectionObserver(([e]) => { // start once, when the steps are on screen
    if (e.isIntersecting && !seen) { seen = true; if (!timer && at === 0) play(); }
  }, { threshold: 0.6 }).observe(track);
}
