/* NEON DODGE - a tiny hero mini-game. No libraries. */
(function () {
  'use strict';

  const canvas = document.getElementById('game');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const overlay = document.getElementById('gameOverlay');
  const overlayTitle = document.getElementById('overlayTitle');
  const overlaySub = document.getElementById('overlaySub');
  const playBtn = document.getElementById('playBtn');
  const scoreEl = document.getElementById('score');
  const bestEl = document.getElementById('best');

  const C = { cyan: '#00f0ff', pink: '#ff2bd6', violet: '#7b5cff', yellow: '#ffd23f' };

  let best = 0;
  try { best = Number(localStorage.getItem('neonDodgeBest')) || 0; } catch (e) {}
  bestEl.textContent = best;

  const state = {
    running: false, over: false, visible: true,
    player: { x: W / 2, y: H - 34, w: 34, h: 22, vx: 0 },
    blocks: [], orbs: [], particles: [], stars: [],
    score: 0, time: 0, spawn: 0, orbSpawn: 0, speed: 1,
    keys: { left: false, right: false }, pointerX: null, last: 0
  };

  for (let i = 0; i < 60; i++) {
    state.stars.push({ x: Math.random() * W, y: Math.random() * H, s: Math.random() * 1.6 + .3, v: Math.random() * 30 + 15 });
  }

  function reset() {
    state.player.x = W / 2; state.player.vx = 0;
    state.blocks = []; state.orbs = []; state.particles = [];
    state.score = 0; state.time = 0; state.spawn = 0; state.orbSpawn = 1.5; state.speed = 1;
    scoreEl.textContent = '0';
  }

  function start() {
    reset();
    state.running = true; state.over = false;
    overlay.classList.add('hidden');
    canvas.focus({ preventScroll: true });
    kick();
  }

  function gameOver() {
    state.running = false; state.over = true;
    const s = Math.floor(state.score);
    if (s > best) {
      best = s; bestEl.textContent = best;
      try { localStorage.setItem('neonDodgeBest', String(best)); } catch (e) {}
    }
    overlayTitle.textContent = 'GAME OVER';
    overlaySub.textContent = 'Score: ' + s + '. Not bad! Want to see the real games I build?';
    playBtn.textContent = 'Play again';
    overlay.classList.remove('hidden');
  }

  function burst(x, y, color, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = Math.random() * 160 + 40;
      state.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: .6, color });
    }
  }

  function update(dt) {
    const p = state.player;
    state.time += dt;
    state.speed = 1 + state.time / 18;
    state.score += dt * 10;

    const accel = 1800, maxV = 420;
    if (state.pointerX != null) {
      p.x += (state.pointerX - p.x) * Math.min(1, dt * 12);
      p.vx = 0;
    } else {
      if (state.keys.left) p.vx -= accel * dt;
      if (state.keys.right) p.vx += accel * dt;
      if (!state.keys.left && !state.keys.right) p.vx *= Math.pow(0.0008, dt);
      p.vx = Math.max(-maxV, Math.min(maxV, p.vx));
      p.x += p.vx * dt;
    }
    p.x = Math.max(p.w / 2 + 4, Math.min(W - p.w / 2 - 4, p.x));

    state.spawn -= dt;
    if (state.spawn <= 0) {
      const w = 22 + Math.random() * 46;
      state.blocks.push({ x: Math.random() * (W - w), y: -30, w, h: 14 + Math.random() * 14, v: (130 + Math.random() * 90) * state.speed, color: Math.random() < .5 ? C.pink : C.violet });
      state.spawn = Math.max(.18, .65 - state.time / 60);
    }
    state.orbSpawn -= dt;
    if (state.orbSpawn <= 0) {
      state.orbs.push({ x: 20 + Math.random() * (W - 40), y: -20, r: 7, v: 120 * state.speed, t: 0 });
      state.orbSpawn = 1.6 + Math.random() * 1.6;
    }

    const px = p.x - p.w / 2, py = p.y - p.h / 2;
    for (let i = state.blocks.length - 1; i >= 0; i--) {
      const b = state.blocks[i];
      b.y += b.v * dt;
      if (b.y > H + 40) { state.blocks.splice(i, 1); continue; }
      if (px + 6 < b.x + b.w && px + p.w - 6 > b.x && py + 6 < b.y + b.h && py + p.h > b.y) {
        burst(p.x, p.y, C.cyan, 40); burst(p.x, p.y, C.pink, 20);
        gameOver(); return;
      }
    }
    for (let i = state.orbs.length - 1; i >= 0; i--) {
      const o = state.orbs[i];
      o.y += o.v * dt; o.t += dt;
      if (o.y > H + 20) { state.orbs.splice(i, 1); continue; }
      if (Math.hypot(o.x - p.x, o.y - p.y) < o.r + 16) {
        state.score += 25; burst(o.x, o.y, C.yellow, 16); state.orbs.splice(i, 1);
      }
    }
    scoreEl.textContent = Math.floor(state.score);
  }

  function draw(dt) {
    ctx.fillStyle = '#05050a';
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(123,92,255,.12)'; ctx.lineWidth = 1;
    const off = (state.time * 60) % 32;
    ctx.beginPath();
    for (let y = off; y < H; y += 32) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
    for (let x = 0; x < W; x += 32) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
    ctx.stroke();

    for (const s of state.stars) {
      s.y += s.v * dt * (state.running ? state.speed : .4);
      if (s.y > H) { s.y = 0; s.x = Math.random() * W; }
      ctx.fillStyle = 'rgba(232,232,245,' + (s.s / 2.2) + ')';
      ctx.fillRect(s.x, s.y, s.s, s.s);
    }

    ctx.shadowBlur = 14;
    for (const b of state.blocks) {
      ctx.shadowColor = b.color; ctx.strokeStyle = b.color; ctx.lineWidth = 2;
      ctx.strokeRect(b.x, b.y, b.w, b.h);
      ctx.fillStyle = b.color + '33'; ctx.fillRect(b.x, b.y, b.w, b.h);
    }
    for (const o of state.orbs) {
      ctx.shadowColor = C.yellow; ctx.fillStyle = C.yellow;
      ctx.beginPath(); ctx.arc(o.x, o.y, o.r + Math.sin(o.t * 8) * 1.5, 0, Math.PI * 2); ctx.fill();
    }
    if (!state.over) {
      const p = state.player;
      ctx.shadowColor = C.cyan; ctx.strokeStyle = C.cyan; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - p.h / 2);
      ctx.lineTo(p.x + p.w / 2, p.y + p.h / 2);
      ctx.lineTo(p.x, p.y + p.h / 4);
      ctx.lineTo(p.x - p.w / 2, p.y + p.h / 2);
      ctx.closePath(); ctx.stroke();
      ctx.fillStyle = 'rgba(0,240,255,.15)'; ctx.fill();
      if (state.running) {
        ctx.shadowColor = C.pink; ctx.fillStyle = C.pink;
        ctx.fillRect(p.x - 3, p.y + p.h / 2 - 2, 6, 6 + Math.random() * 8);
      }
    }
    for (const q of state.particles) {
      ctx.shadowColor = q.color; ctx.fillStyle = q.color;
      ctx.globalAlpha = Math.max(0, q.life / .6);
      ctx.fillRect(q.x, q.y, 3, 3);
    }
    ctx.globalAlpha = 1; ctx.shadowBlur = 0;
  }

  let looping = false;
  function frame(now) {
    if (!state.visible || document.hidden) { looping = false; return; }
    const dt = Math.min(.033, (now - state.last) / 1000);
    state.last = now;
    if (state.running) update(dt);
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const q = state.particles[i];
      q.x += q.vx * dt; q.y += q.vy * dt; q.life -= dt;
      if (q.life <= 0) state.particles.splice(i, 1);
    }
    draw(dt);
    requestAnimationFrame(frame);
  }
  function kick() {
    if (looping) return;
    looping = true;
    state.last = performance.now();
    requestAnimationFrame(frame);
  }

  /* Input */
  playBtn.addEventListener('click', start);
  canvas.tabIndex = 0;
  canvas.addEventListener('keydown', (e) => {
    if (!state.running) {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); start(); }
      return;
    }
    if (['ArrowLeft', 'a', 'A'].includes(e.key)) { state.keys.left = true; state.pointerX = null; e.preventDefault(); }
    if (['ArrowRight', 'd', 'D'].includes(e.key)) { state.keys.right = true; state.pointerX = null; e.preventDefault(); }
    if (e.key === ' ') e.preventDefault();
  });
  canvas.addEventListener('keyup', (e) => {
    if (['ArrowLeft', 'a', 'A'].includes(e.key)) state.keys.left = false;
    if (['ArrowRight', 'd', 'D'].includes(e.key)) state.keys.right = false;
  });
  function toCanvasX(clientX) {
    const r = canvas.getBoundingClientRect();
    return (clientX - r.left) * (W / r.width);
  }
  canvas.addEventListener('pointermove', (e) => { if (state.running) state.pointerX = toCanvasX(e.clientX); });
  canvas.addEventListener('pointerdown', (e) => { if (state.running) state.pointerX = toCanvasX(e.clientX); });
  canvas.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') state.pointerX = null; });

  function pause() {
    if (!state.running) return;
    state.running = false;
    overlayTitle.textContent = 'PAUSED';
    overlaySub.textContent = 'Score: ' + Math.floor(state.score);
    playBtn.textContent = 'Restart';
    overlay.classList.remove('hidden');
  }

  /* Only animate when visible, to keep the page light */
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      state.visible = entries[0].isIntersecting;
      if (!state.visible) pause();
      else kick();
    }, { threshold: .15 }).observe(canvas);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
    else if (state.visible) kick();
  });

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) draw(0); else kick();

  window.NeonGame = { pause };
})();
