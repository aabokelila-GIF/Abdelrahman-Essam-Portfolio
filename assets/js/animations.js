/* Scroll animations: reveal on scroll (in both directions), progress bar, parallax, typing, active nav. */
(function () {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  function mark(nodes, variant, step) {
    nodes.forEach((n, i) => {
      if (!n || n.classList.contains('reveal')) return;
      n.classList.add('reveal');
      if (variant) n.classList.add(variant);
      if (step) n.style.setProperty('--d', Math.min(i * step, 600) + 'ms');
      if (io) io.observe(n); else n.classList.add('in');
    });
  }

  const io = (!reduced && 'IntersectionObserver' in window) ? new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) e.target.classList.add('in');
      else if (e.boundingClientRect.top > 0) e.target.classList.remove('in');
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }) : null;

  function scan() {
    mark($$('.hero-text > *'), null, 110);
    mark([$('.game-wrap')], 'zoom');
    mark($$('.section-title'), 'from-left');
    mark($$('.filter'), null, 50);
    mark($$('#grid .card'), null, 90);
    mark([$('.photo-frame')], 'from-left');
    mark([$('.about-text')], 'from-right');
    mark($$('.skill-group'), 'from-right', 120);
    mark($$('.chip', $('#skills')), 'zoom', 25);
    mark($$('.sub-title'), null);
    mark($$('#experience li'), 'from-left', 90);
    mark($$('#education li'), 'from-right', 90);
    mark([$('.contact-lead')], null);
    mark($$('.contact-actions .btn'), 'zoom', 100);
    mark($$('.social'), null, 80);
  }

  /* Re-scan when projects / about are rendered or filtered */
  const targets = ['#grid', '#filters', '#skills', '#experience', '#education', '#socials'].map((s) => $(s)).filter(Boolean);
  const mo = new MutationObserver(() => requestAnimationFrame(scan));
  targets.forEach((t) => mo.observe(t, { childList: true }));
  scan();

  /* Typing effect on the role line */
  const role = $('.role');
  if (role && !reduced) {
    let typed = false;
    const type = () => {
      const full = role.textContent.trim();
      if (!full || typed) return;
      typed = true;
      role.textContent = '';
      const text = document.createElement('span');
      const caret = document.createElement('span');
      caret.className = 'caret'; caret.textContent = '_';
      role.append(text, caret);
      let i = 0;
      const tick = () => { text.textContent = full.slice(0, ++i); if (i < full.length) setTimeout(tick, 55); };
      setTimeout(tick, 500);
    };
    setTimeout(type, 250);
  }

  /* Progress bar, parallax, active nav */
  const bar = $('#progress');
  const heroText = $('.hero-text');
  const game = $('.game-wrap');
  const links = $$('.nav nav a');
  const sections = links.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  let ticking = false;

  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    if (!reduced && y < innerHeight * 1.2 && innerWidth > 900) {
      if (heroText) heroText.style.transform = 'translate3d(0,' + (y * 0.25) + 'px,0)';
      if (game) game.style.transform = 'translate3d(0,' + (y * 0.1) + 'px,0)';
    }
    let current = null;
    sections.forEach((s) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) current = s.id; });
    links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + current));
    ticking = false;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();
})();
