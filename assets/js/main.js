(function () {
  'use strict';

  const CATEGORY_ORDER = ['3D', '2D', 'VR', 'AR'];
  const $ = (sel) => document.querySelector(sel);

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (k === 'text') node.textContent = v;
        else if (k === 'class') node.className = v;
        else node.setAttribute(k, v);
      }
    }
    (children || []).forEach((c) => c && node.appendChild(c));
    return node;
  }

  function youtubeId(url) {
    if (!url) return '';
    const m = String(url).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
    return m ? m[1] : '';
  }

  function safeUrl(url) {
    try {
      const u = new URL(url, location.href);
      return ['http:', 'https:', 'mailto:'].includes(u.protocol) ? u.href : '#';
    } catch (e) { return '#'; }
  }

  async function load(path) {
    const res = await fetch(path, { cache: 'no-cache' });
    if (!res.ok) throw new Error('Could not load ' + path);
    return res.json();
  }

  /* ---------- Site info ---------- */
  function renderSite(site) {
    document.querySelectorAll('[data-bind]').forEach((node) => {
      const key = node.dataset.bind;
      if (key === 'firstName') node.textContent = (site.name || '').split(' ')[0];
      else if (site[key] != null) node.textContent = site[key];
    });
    document.querySelectorAll('[data-bind-src]').forEach((node) => {
      const v = site[node.dataset.bindSrc];
      if (v) node.src = v;
    });
    if (site.name) document.title = site.name + (site.title ? ' | ' + site.title : '');

    document.querySelectorAll('[data-cv]').forEach((a) => {
      if (site.cv) a.href = site.cv; else a.remove();
    });

    const wa = $('#waBtn');
    const waNum = String(site.whatsapp || '').replace(/\D/g, '');
    if (waNum) wa.href = 'https://wa.me/' + waNum; else wa.remove();

    const mail = $('#mailBtn');
    if (site.email) mail.href = 'mailto:' + site.email; else mail.remove();

    const socials = $('#socials');
    socials.replaceChildren(...(site.socials || []).filter((s) => s.url).map((s) =>
      el('a', { class: 'social', href: safeUrl(s.url), target: '_blank', rel: 'noopener', text: s.label || s.url })
    ));

    $('#skills').replaceChildren(...(site.skills || []).map((g) =>
      el('div', { class: 'skill-group' }, [
        el('h4', { text: g.group || '' }),
        el('div', { class: 'chips' }, (g.items || []).map((i) => el('span', { class: 'chip', text: i })))
      ])
    ));

    $('#experience').replaceChildren(...(site.experience || []).map((x) =>
      el('li', null, [
        el('span', { class: 'period', text: x.period || '' }),
        el('strong', { text: x.role || '' }),
        el('span', { text: x.company || '' })
      ])
    ));

    $('#education').replaceChildren(...(site.education || []).map((x) =>
      el('li', null, [
        el('span', { class: 'period', text: x.period || '' }),
        el('strong', { text: x.title || '' }),
        el('span', { text: x.place || '' })
      ])
    ));
  }

  /* ---------- Projects ---------- */
  let projects = [];
  let current = 'All';

  function thumbFor(p) {
    if (p.thumbnail) return p.thumbnail;
    const id = youtubeId(p.video);
    return id ? 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg' : '';
  }

  function renderFilters() {
    const counts = {};
    projects.forEach((p) => { counts[p.category] = (counts[p.category] || 0) + 1; });
    const cats = CATEGORY_ORDER.filter((c) => counts[c])
      .concat(Object.keys(counts).filter((c) => !CATEGORY_ORDER.includes(c)));
    const all = ['All'].concat(cats);
    $('#filters').replaceChildren(...all.map((c) => {
      const b = el('button', { class: 'filter' + (c === current ? ' active' : ''), role: 'tab', 'aria-selected': String(c === current) }, [
        document.createTextNode(c),
        el('span', { class: 'count', text: String(c === 'All' ? projects.length : counts[c]) })
      ]);
      b.addEventListener('click', () => { current = c; renderFilters(); renderGrid(); });
      return b;
    }));
  }

  function renderGrid() {
    const list = current === 'All' ? projects : projects.filter((p) => p.category === current);
    const grid = $('#grid');
    if (!list.length) { grid.replaceChildren(el('p', { class: 'empty', text: 'No projects here yet.' })); return; }
    grid.replaceChildren(...list.map((p, i) => {
      const img = el('img', { src: thumbFor(p), alt: p.title + ' preview', loading: 'lazy' });
      const card = el('button', { class: 'card', type: 'button', style: 'animation-delay:' + (i * 60) + 'ms' }, [
        el('div', { class: 'thumb' }, [img, el('div', { class: 'play' }, [el('span', { text: '▶' })])]),
        el('div', { class: 'card-body' }, [
          el('span', { class: 'tag', 'data-cat': p.category, text: p.category }),
          el('h3', { text: p.title }),
          el('p', { text: p.summary || '' })
        ])
      ]);
      card.addEventListener('click', () => openModal(p));
      return card;
    }));
  }

  /* ---------- Modal ---------- */
  const modal = $('#modal');
  function openModal(p) {
    const id = youtubeId(p.video);
    const video = $('#modalVideo');
    if (id) {
      video.style.display = '';
      video.replaceChildren(el('iframe', {
        src: 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0',
        title: p.title + ' video',
        allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture',
        allowfullscreen: ''
      }));
    } else if (thumbFor(p)) {
      video.style.display = '';
      video.replaceChildren(el('img', { src: thumbFor(p), alt: p.title, style: 'width:100%;height:100%;object-fit:cover' }));
    } else {
      video.style.display = 'none';
    }
    const cat = $('#modalCat'); cat.textContent = p.category; cat.dataset.cat = p.category;
    $('#modalTitle').textContent = p.title;
    $('#modalDesc').textContent = p.description || p.summary || '';
    $('#modalRole').textContent = p.role ? 'Role: ' + p.role : '';
    $('#modalTools').replaceChildren(...(p.tools || []).map((t) => el('span', { class: 'chip', text: t })));
    const links = (p.links || []).filter((l) => l.url).map((l) =>
      el('a', { class: 'btn', href: safeUrl(l.url), target: '_blank', rel: 'noopener', text: l.label || 'Open link' }));
    if (p.video) links.unshift(el('a', { class: 'btn', href: safeUrl(p.video), target: '_blank', rel: 'noopener', text: 'Watch on YouTube' }));
    $('#modalLinks').replaceChildren(...links);
    window.NeonGame && window.NeonGame.pause();
    modal.showModal();
  }
  function closeModal() { modal.close(); }
  modal.addEventListener('close', () => $('#modalVideo').replaceChildren());
  $('#modalClose').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

  /* ---------- Boot ---------- */
  $('#year').textContent = new Date().getFullYear();

  load('content/site.json').then(renderSite).catch((e) => console.error(e));
  load('content/projects.json').then((data) => {
    projects = (Array.isArray(data) ? data : []).filter((p) => p && p.title && !p.hidden);
    renderFilters();
    renderGrid();
  }).catch((e) => {
    console.error(e);
    const msg = location.protocol === 'file:'
      ? 'Projects only load when the site is served (online, or with a local server like "npx serve" / VS Code Live Server). Opening index.html by double-click is not enough.'
      : 'Projects could not be loaded.';
    $('#grid').replaceChildren(el('p', { class: 'empty', text: msg }));
  });
})();
