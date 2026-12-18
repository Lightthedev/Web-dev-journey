(() => {
  const cv = document.getElementById('game'), g = cv.getContext('2d');
  const W = 400, H = 600, GRAV = .42, JUMP = -7.2, PW = 64, GAP = 160, SPEED = 2.6, GROUND = 70;
  const startS = document.getElementById('startScreen'), overS = document.getElementById('overScreen');
  let state = 'ready', bird, pipes, score, frame, best = 0, stars;
  try { best = +localStorage.getItem('sp-flappy-best') || 0; } catch (e) {}
  stars = Array.from({ length: 50 }, () => ({ x: Math.random() * W, y: Math.random() * (H - GROUND), r: Math.random() * 1.4 + .3, s: Math.random() * .4 + .1 }));

  function reset() { bird = { x: 100, y: H / 2 - 20, v: 0, rot: 0 }; pipes = []; score = 0; frame = 0; }
  function start() { reset(); state = 'play'; startS.classList.add('hidden'); overS.classList.add('hidden'); flap(); }
  function flap() { if (state === 'play') bird.v = JUMP; }
  function act() { if (state === 'ready' || state === 'over') start(); else flap(); }
  function end() {
    state = 'over';
    if (score > best) { best = score; try { localStorage.setItem('sp-flappy-best', best); } catch (e) {} }
    document.getElementById('finalScore').textContent = score;
    document.getElementById('finalBest').textContent = best;
    overS.classList.remove('hidden');
  }

  // Controls
  let inView = false;
  new IntersectionObserver(e => inView = e[0].isIntersecting, { threshold: .3 }).observe(cv);
  addEventListener('keydown', e => {
    if (e.code === 'Space' && inView) { e.preventDefault(); if (!e.repeat) act(); }
  });
  cv.addEventListener('pointerdown', e => { e.preventDefault(); if (state === 'play') flap(); });
  document.getElementById('startBtn').addEventListener('click', start);
  document.getElementById('restartBtn').addEventListener('click', start);

  function update() {
    frame++;
    bird.v += GRAV; bird.y += bird.v;
    bird.rot = Math.max(-.5, Math.min(1.2, bird.v / 10));
    if (frame % 90 === 1) pipes.push({ x: W, top: 70 + Math.random() * (H - GROUND - GAP - 140), done: false });
    for (const p of pipes) {
      p.x -= SPEED;
      if (!p.done && p.x + PW < bird.x) { p.done = true; score++; }
      const r = 13;
      if (bird.x + r > p.x && bird.x - r < p.x + PW && (bird.y - r < p.top || bird.y + r > p.top + GAP)) end();
    }
    pipes = pipes.filter(p => p.x > -PW);
    if (bird.y + 13 > H - GROUND || bird.y - 13 < 0) end();
  }

  function pipe(x, y, h, flip) {
    const gr = g.createLinearGradient(x, 0, x + PW, 0);
    gr.addColorStop(0, '#0e7490'); gr.addColorStop(.5, '#22d3ee'); gr.addColorStop(1, '#0e7490');
    g.shadowColor = '#22d3ee'; g.shadowBlur = 14; g.fillStyle = gr;
    g.fillRect(x + 6, y, PW - 12, h);
    g.fillRect(x, flip ? y + h - 24 : y, PW, 24);
    g.shadowBlur = 0;
  }

  function drawBird() {
    g.save(); g.translate(bird.x, bird.y); g.rotate(bird.rot);
    g.shadowColor = '#8b5cf6'; g.shadowBlur = 20;
    const gr = g.createRadialGradient(-4, -4, 2, 0, 0, 16); gr.addColorStop(0, '#c4b5fd'); gr.addColorStop(1, '#7c3aed');
    g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, 17, 13, 0, 0, 7); g.fill(); g.shadowBlur = 0;
    const wy = Math.sin(frame * .35) * 6;
    g.fillStyle = '#22d3ee'; g.beginPath(); g.ellipse(-4, 2 + wy / 2, 9, 5 + Math.abs(wy) / 2, -.3, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(8, -4, 4.5, 0, 7); g.fill();
    g.fillStyle = '#05060f'; g.beginPath(); g.arc(9.5, -4, 2, 0, 7); g.fill();
    g.fillStyle = '#f59e0b'; g.beginPath(); g.moveTo(14, 0); g.lineTo(23, 3); g.lineTo(14, 6); g.fill();
    g.restore();
  }

  function draw() {
    const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#05060f'); sky.addColorStop(1, '#1a1150');
    g.fillStyle = sky; g.fillRect(0, 0, W, H);
    g.fillStyle = '#fff';
    for (const s of stars) { if (state === 'play') s.x = (s.x - s.s + W) % W; g.globalAlpha = .3 + s.r / 2.4; g.fillRect(s.x, s.y, s.r, s.r); }
    g.globalAlpha = 1;
    for (const p of pipes) { pipe(p.x, 0, p.top, true); pipe(p.x, p.top + GAP, H - GROUND - p.top - GAP, false); }
    g.fillStyle = '#0b1030'; g.fillRect(0, H - GROUND, W, GROUND);
    g.fillStyle = '#8b5cf6'; g.shadowColor = '#8b5cf6'; g.shadowBlur = 12; g.fillRect(0, H - GROUND, W, 3); g.shadowBlur = 0;
    if (state === 'ready') { bird.y = H / 2 - 20 + Math.sin(Date.now() / 250) * 8; frame++; }
    drawBird();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '700 44px Unbounded, sans-serif';
    g.fillText(score, W / 2, 80);
    g.font = '500 13px Manrope, sans-serif'; g.fillStyle = '#9aa3c7'; g.fillText('BEST ' + best, W / 2, 104);
  }

  function loop() { if (state === 'play') update(); draw(); requestAnimationFrame(loop); }
  reset(); loop();
})();
