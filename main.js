(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  $('#year').textContent = new Date().getFullYear();

  // Mobile menu
  const burger = $('#burger'), menu = $('#menu');
  const setMenu = o => { menu.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  menu.addEventListener('click', e => e.target.tagName === 'A' && setMenu(false));

  // Typewriter
  const words = ['Exploring Technology', 'Thinking Mathematically', 'Discovering New Ideas', 'Enjoying Digital Worlds'];
  const out = $('#typed'); let w = 0, c = 0, del = false;
  if (reduce) out.textContent = words[0];
  else (function tick() {
    const t = words[w];
    out.textContent = t.slice(0, c += del ? -1 : 1);
    let d = del ? 35 : 75;
    if (!del && c === t.length) { del = true; d = 1400; }
    else if (del && c === 0) { del = false; w = (w + 1) % words.length; d = 350; }
    setTimeout(tick, d);
  })();

  // Scroll reveal + active nav link
  const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))), { threshold: .15 });
  $$('.reveal').forEach(el => io.observe(el));
  const links = $$('nav a'), spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('section[id]').forEach(s => spy.observe(s));

  // Flip cards
  $$('.flip').forEach(b => b.addEventListener('click', () => b.classList.toggle('on')));

  // Social placeholders
  $$('[data-soc]').forEach(a => a.addEventListener('click', e => {
    if (a.getAttribute('href') === '#') { e.preventDefault(); $('#socNote').textContent = a.textContent + ' link is a placeholder. Add your profile URL in index.html.'; }
  }));

  // Particles
  const cv = $('#bg'), cx = cv.getContext('2d'); let W, H, P = [];
  const mouse = { x: -999, y: -999 };
  addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
  function size() {
    W = cv.width = innerWidth; H = cv.height = innerHeight;
    const n = Math.min(70, Math.floor(W * H / 20000));
    P = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3, r: Math.random() * 1.6 + .6, h: Math.random() < .5 ? 185 : 265 }));
  }
  addEventListener('resize', size); size();
  (function draw() {
    cx.clearRect(0, 0, W, H);
    for (const p of P) {
      p.x = (p.x + p.vx + W) % W; p.y = (p.y + p.vy + H) % H;
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
      if (d < 120) { p.x += dx / d * 1.2; p.y += dy / d * 1.2; }
      cx.fillStyle = `hsla(${p.h},90%,70%,.7)`; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 6.283); cx.fill();
    }
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      const d = Math.hypot(P[i].x - P[j].x, P[i].y - P[j].y);
      if (d < 110) { cx.strokeStyle = `rgba(139,92,246,${.18 * (1 - d / 110)})`; cx.beginPath(); cx.moveTo(P[i].x, P[i].y); cx.lineTo(P[j].x, P[j].y); cx.stroke(); }
    }
    if (!reduce) requestAnimationFrame(draw);
  })();
})();
