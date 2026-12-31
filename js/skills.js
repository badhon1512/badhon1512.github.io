// Skills graph: which skill was used in which work. Edit these two lists.
{
  const SKILLS = ['Large language models', 'Multilingual NLP', 'Fine-tuning', 'LoRA and QLoRA', 'PyTorch', 'Federated learning', 'Vision-language', 'vLLM', 'Evaluation', 'AI agents', 'LangGraph', 'RAG', 'MCP', 'FastAPI', 'PostgreSQL', 'Next.js', 'Docker'];
  const WORK = [
    ['SOOFI', ['Large language models', 'Multilingual NLP', 'Fine-tuning', 'LoRA and QLoRA', 'PyTorch', 'Evaluation', 'AI agents']],
    ['SoundHound AI', ['Large language models', 'Multilingual NLP', 'Evaluation', 'AI agents']],
    ['Penalize Where It Matters', ['Large language models', 'Multilingual NLP', 'Fine-tuning', 'LoRA and QLoRA', 'PyTorch', 'Evaluation']],
    ['FedXMRG', ['Large language models', 'Fine-tuning', 'LoRA and QLoRA', 'PyTorch', 'Federated learning', 'Vision-language', 'Evaluation']],
    ['BVM 2026 paper', ['Large language models', 'Fine-tuning', 'Vision-language', 'Evaluation']],
    ['SideWalkGPT', ['Fine-tuning', 'LoRA and QLoRA', 'PyTorch', 'Vision-language', 'Evaluation', 'FastAPI']],
    ['RadStructAgent', ['Large language models', 'PyTorch', 'Vision-language', 'vLLM', 'Evaluation', 'AI agents']],
    ['ProductAI', ['Large language models', 'Evaluation', 'AI agents', 'LangGraph', 'RAG', 'MCP', 'FastAPI', 'PostgreSQL', 'Next.js', 'Docker']],
    ['Ticket2Patch', ['Large language models', 'AI agents', 'LangGraph', 'MCP', 'FastAPI', 'PostgreSQL', 'Next.js', 'Docker']],
    ['ConvoWeave', ['Large language models', 'AI agents', 'LangGraph', 'FastAPI', 'PostgreSQL', 'Next.js', 'Docker']],
    ['CareerAgent Pro', ['Large language models', 'AI agents', 'LangGraph', 'FastAPI', 'Next.js']],
  ];

  const graph = document.getElementById('graph'), web = graph.querySelector('.web'), svg = web.querySelector('svg');
  const [left, right] = web.querySelectorAll('.col'), found = graph.querySelector('.found');
  const list = new Intl.ListFormat('en');
  graph.hidden = false;
  const make = (name, col) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = name;
    col.append(button);
    return { name, button, near: [] };
  };
  const skills = SKILLS.map((s) => make(s, left)), work = WORK.map(([name]) => make(name, right));
  const links = WORK.flatMap(([, used], w) => used.map((name) => {
    const a = skills[SKILLS.indexOf(name)], b = work[w];
    a.near.push(b);
    b.near.push(a);
    return { a, b, path: svg.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'path')) };
  }));
  const nodes = [...skills, ...work];
  let chosen = skills[SKILLS.indexOf('Large language models')];

  const show = (n) => {
    graph.classList.add('busy');
    for (const k of nodes) {
      k.button.className = k === n ? 'on' : n.near.includes(k) ? 'near' : '';
      k.button.setAttribute('aria-pressed', k === chosen);
    }
    for (const l of links) {
      const on = l.a === n || l.b === n;
      l.path.classList.toggle('on', on);
      if (on) svg.append(l.path); // draw the highlighted lines on top
    }
    const names = list.format(n.near.map((k) => k.name));
    found.textContent = skills.includes(n) ? `${n.name}: used in ${names}.` : `${n.name}: built with ${names}.`;
  };
  const draw = () => {
    const box = web.getBoundingClientRect();
    for (const { a, b, path } of links) {
      const p = a.button.getBoundingClientRect(), q = b.button.getBoundingClientRect();
      const x1 = p.right - box.left, x2 = q.left - box.left, y1 = (p.top + p.bottom) / 2 - box.top, y2 = (q.top + q.bottom) / 2 - box.top, m = (x1 + x2) / 2;
      path.setAttribute('d', `M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`);
    }
  };
  for (const n of nodes) {
    n.button.addEventListener('click', () => { chosen = n; show(n); });
    n.button.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') show(n); });
  }
  web.addEventListener('pointerleave', () => show(chosen));
  show(chosen);
  draw();
  new ResizeObserver(draw).observe(web);
  document.fonts.ready.then(draw);
}
