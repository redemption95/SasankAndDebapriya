/* Instagram-style story player, shared by "Our story" (chapters) and the people photos (couple, family, helpers).
   window.sdPlayer.open({ groups, group, item, chapters })
     groups:  [{ key, title, when, avatar, text, soon, guess, items: [{ src, thumb, caption, year, video }] }]
     chapters: true  -> opener card per group, guess at the end, reactions, swipe/box-turn between groups
               false -> just the photos of one group (people), closes at the end
   Tap left/right edge = back/next, tap middle or hold = whole photo, swipe down or Back = close. */
(() => {
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const PHOTO_MS = 5000, PEOPLE_MS = 4000, GUESS_MS = 12000, AFTER_MS = 4500;
  const EMO = ['❤️', '😂', '🥹', '🔥'];
  let el, $q, toastT = 0, memo = {}, groups = [], opts = {}, g = 0, i = 0, dur = PHOTO_MS, t0 = 0, elapsed = 0, paused = false, raf = 0, isOpen = false;

  function build() {
    el = document.createElement('div');
    el.className = 'sp'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.hidden = true;
    el.innerHTML = `
      <div class="sp-bg"></div><img class="sp-img" alt="" draggable="false">
      <video class="sp-vid" playsinline preload="none" hidden></video>
      <div class="sp-intro"><div class="sp-num"></div><h3></h3><div class="sp-when"></div><p></p><div class="sp-go"></div></div>
      <div class="sp-card"><div class="sp-card-in"></div></div>
      <div class="sp-top"><div class="sp-bars"></div>
        <div class="sp-head"><img class="sp-av" alt="" draggable="false"><b class="sp-title"></b><small class="sp-date"></small>
          <button type="button" class="sp-snd" aria-label="Mute music"><svg class="on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9.2a4 4 0 010 5.6M18.3 6.6a8 8 0 010 10.8"/></svg><svg class="off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg></button>
          <button type="button" class="sp-x" aria-label="Close">✕</button></div></div>
      <div class="sp-toast"></div>
      <div class="sp-cap"><p></p><div class="sp-rx"></div></div>`;
    document.body.appendChild(el);
    $q = s => el.querySelector(s);
    $q('.sp-x').onclick = () => close();
    $q('.sp-snd').onclick = () => { window.sdMusic?.toggle(); setTimeout(paintSnd, 50); };
    bindInput();
    $q('.sp-rx').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const key = photoKey(cur().item), k = +b.dataset.k, was = myRx(key), now = was === k ? null : k;
      // update the screen straight away, then tell the server
      const c = (counts[key] ||= [0, 0, 0, 0]); if (was != null) c[was] = Math.max(0, c[was] - 1); if (now != null) c[now]++;
      try { now == null ? localStorage.removeItem('sd-rx:' + key) : localStorage.setItem('sd-rx:' + key, String(now)); } catch {}
      paintRx(); if (now != null) floatUp(EMO[k]);
      fetch('/api/reactions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ d: deviceId(), k: key, e: now }) })
        .then(r => r.ok ? r.json() : null).then(j => { if (j?.counts) { counts[key] = j.counts; if (photoKey(cur().item) === key) paintRx(); } }).catch(() => {});
    });
    addEventListener('popstate', () => { if (isOpen) close(true); });
    document.addEventListener('visibilitychange', () => { if (!isOpen) return; const v = $q('.sp-vid'); if (document.hidden) { if (!v.hidden) v.pause(); } });
  }

  // slides of a group: [opener] + photos (or a coming-soon page) + [guess]
  function slides(grp) {
    const s = [];
    if (opts.chapters) s.push({ type: 'intro' });
    if (grp.items.length) grp.items.forEach(item => s.push(item.note ? { type: 'note', note: item.note } : { type: 'photo', item }));
    else if (opts.chapters) s.push({ type: 'soon' });
    if (opts.chapters) s.push({ type: 'guess' });
    return s;
  }
  const cur = () => slides(groups[g])[i] || {};
  const loaded = new Set(), warming = new Set();
  function warm(src) { if (!src || loaded.has(src) || warming.has(src)) return; warming.add(src); const im = new Image(); im.onload = () => { loaded.add(src); warming.delete(src); }; im.onerror = () => warming.delete(src); im.src = src; }

  function open(o) {
    if (!el) build();
    opts = o; groups = o.groups; g = o.group || 0; i = o.item || 0; memo = {};
    clearTimeout(toastT); $q('.sp-toast').classList.remove('on'); $q('.sp-toast').textContent = '';
    el.classList.toggle('sp-people', !o.chapters);
    el.hidden = false; isOpen = true; document.documentElement.classList.add('menu-open');
    history.pushState({ sdPlayer: 1 }, '');
    window.sdMusic?.duck(false); paintSnd();
    if (o.chapters) loadCounts();
    show();
  }
  function close(fromBack) {
    if (!isOpen) return;
    isOpen = false; cancelAnimationFrame(raf); stopVid(); el.hidden = true; el.classList.remove('sp-clean', 'sp-paused');
    clearTimeout(toastT); $q('.sp-toast').classList.remove('on');
    document.documentElement.classList.remove('menu-open');
    if (!fromBack && history.state?.sdPlayer) history.back();
  }

  function show() {
    const grp = groups[g], all = slides(grp), s = all[i], v = $q('.sp-vid');
    memo[g] = i;
    stopVid();
    el.dataset.type = s.type; el.classList.remove('sp-clean', 'sp-paused');
    $q('.sp-bars').innerHTML = all.map((_, k) => `<div class="sp-bar"><i style="width:${k < i ? 100 : 0}%"></i></div>`).join('');
    $q('.sp-av').src = grp.avatar || '/img/logo-badge.webp';
    $q('.sp-title').textContent = grp.title; $q('.sp-date').textContent = s.type === 'photo' ? (s.item.year || grp.when || '') : (grp.when || '');
    $q('.sp-intro').className = `sp-intro k-${grp.key || ''}`;
    dur = opts.chapters ? PHOTO_MS : PEOPLE_MS;
    if (s.type === 'intro' || s.type === 'soon') {
      const soonPage = s.type === 'soon';
      $q('.sp-num').textContent = `Chapter ${g + 1} of ${groups.length}`;
      $q('.sp-intro h3').textContent = grp.title; $q('.sp-when').textContent = grp.when || '';
      $q('.sp-intro p').innerHTML = soonPage
        ? `${esc(grp.soon || 'These moments are still being made. Check back soon.')}<span class="sp-soon">📷 Photos coming soon</span>`
        : esc(grp.text || 'This chapter is still being written.');
      $q('.sp-go').textContent = soonPage ? 'Tap to continue →' : (grp.items.length ? 'Tap to see the photos →' : 'Tap to continue →');
      if (!soonPage) dur = Math.min(16000, Math.max(7000, (grp.text || '').split(/\s+/).length * 260));
    }
    if (s.type === 'note') {
      $q('.sp-num').textContent = ''; $q('.sp-intro h3').textContent = ''; $q('.sp-when').textContent = '';
      $q('.sp-intro p').innerHTML = esc(s.note).replace(/\n/g, '<br>'); $q('.sp-go').textContent = '';
      dur = Math.min(14000, Math.max(6000, s.note.split(/\s+/).length * 330));
    }
    if (s.type === 'photo') {
      const p = s.item, img = $q('.sp-img');
      img.alt = p.caption || ''; img.style.opacity = 1;
      if (loaded.has(p.src) || !p.thumb) { img.src = p.src; }
      else {
        img.src = p.thumb; // instant, blurry-but-right picture while the sharp one arrives
        const hi = new Image(); hi.onload = () => { loaded.add(p.src); if (cur().item === p) img.src = p.src; }; hi.src = p.src;
      }
      $q('.sp-bg').style.backgroundImage = `url("${p.thumb || p.src}")`;
      $q('.sp-cap p').textContent = (p.video ? '▶ ' : '') + (p.caption || '');
      if (p.video) {
        v.hidden = false; v.poster = p.src; v.src = p.video; window.sdMusic?.duck(true);
        v.onloadedmetadata = () => { dur = Math.max(3000, v.duration * 1000); };
        v.onended = () => next(); v.play().catch(() => {}); dur = 120000;
      } else window.sdMusic?.duck(false);
      paintRx();
    } else window.sdMusic?.duck(false);
    if (s.type === 'guess') { guessCard(); dur = GUESS_MS; }
    // get ahead: the next two photos (sharp) and every small copy in this chapter
    for (const nx of all.slice(i + 1, i + 3)) if (nx?.type === 'photo' && !nx.item.video) warm(nx.item.src);
    grp.items.forEach(it => it.thumb && warm(it.thumb));
    elapsed = 0; t0 = performance.now(); paused = false;
    cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
  }
  function tick(now) {
    if (!isOpen) return;
    if (!paused) {
      const pct = Math.min(1, (elapsed + now - t0) / dur);
      const bar = $q('.sp-bars').children[i]?.firstElementChild; if (bar) bar.style.width = pct * 100 + '%';
      if (pct >= 1) { next(); return; }
    }
    raf = requestAnimationFrame(tick);
  }
  function next() {
    if (i < slides(groups[g]).length - 1) { i++; show(); return; }
    if (opts.chapters && g < groups.length - 1) turn(1); else close();
  }
  function prev() {
    if (i > 0) { i--; show(); return; }
    if (opts.chapters && g > 0) turn(-1, true);
  }
  function setPaused(v) {
    if (v === paused) return; const now = performance.now();
    if (v) elapsed += now - t0; else t0 = now; paused = v; el.classList.toggle('sp-paused', v);
    const vid = $q('.sp-vid'); if (!vid.hidden) v ? vid.pause() : vid.play().catch(() => {});
  }
  function stopVid() { const v = $q('.sp-vid'); if (!v.hidden) { v.pause(); v.removeAttribute('src'); v.load(); v.hidden = true; } }

  // box turn between chapters: the old face swings away and is gone halfway, the new face swings in
  function turn(dir, toLast) {
    const old = el.cloneNode(true); old.classList.add('sp-old', dir > 0 ? 'sp-out-next' : 'sp-out-prev'); old.querySelectorAll('video').forEach(v => v.remove());
    document.body.appendChild(old); document.body.classList.add('sp-cubing');
    g += dir;
    if (dir > 0) i = 0;
    else { // going back: resume where you were in that chapter (or its last photo), like Instagram
      const all = slides(groups[g]), lastReal = all.length - (opts.chapters ? 2 : 1);
      i = Math.min(memo[g] ?? lastReal, lastReal);
    }
    show();
    el.classList.remove('sp-in-next', 'sp-in-prev'); void el.offsetWidth; el.classList.add(dir > 0 ? 'sp-in-next' : 'sp-in-prev');
    setTimeout(() => old.remove(), 430);
    setTimeout(() => { el.classList.remove('sp-in-next', 'sp-in-prev'); document.body.classList.remove('sp-cubing'); }, 720);
    const t = $q('.sp-toast'); t.innerHTML = `Chapter ${g + 1}<b>${esc(groups[g].label || groups[g].title)}</b>`;
    t.classList.remove('on'); void t.offsetWidth; clearTimeout(toastT); toastT = setTimeout(() => { if (isOpen) t.classList.add('on'); }, 450);
  }

  function guessCard() {
    const grp = groups[g], q = grp.guess, nx = groups[g + 1];
    const foot = `<div class="sp-auto">${nx ? `Next: ${esc(nx.label || nx.title)} · swipe or wait →` : 'The end, for now ♥'}</div>`;
    $q('.sp-card-in').innerHTML = q
      ? `<div class="sp-eyebrow">Guess before you go</div><h3>${esc(q.q)}</h3><div class="sp-opts">${q.opts.map((o, k) => `<button type="button" data-k="${k}">${esc(o)}</button>`).join('')}</div><div class="sp-reveal"></div>${foot}`
      : `<div class="sp-eyebrow">End of chapter</div><h3>${esc(grp.title)}</h3>${foot}`;
    $q('.sp-card-in').querySelectorAll('.sp-opts button').forEach(b => b.onclick = () => {
      const k = +b.dataset.k;
      $q('.sp-card-in').querySelectorAll('.sp-opts button').forEach((x, j) => { x.disabled = true; if (j === q.a) x.classList.add('right'); else if (j === k) x.classList.add('wrong'); });
      $q('.sp-reveal').textContent = (k === q.a ? 'You got it! ' : 'Not quite. ') + (q.why || '');
      const done = paused ? elapsed : elapsed + performance.now() - t0; dur = done + AFTER_MS;
    });
  }

  // shared reaction counts (from the server) + this guest's own choice (remembered on the phone)
  let counts = {}, countsAt = 0;
  const photoKey = p => String(p?.src || '').replace(/\?.*$/, '');
  const myRx = key => { try { const v = localStorage.getItem('sd-rx:' + key); return v == null ? null : +v; } catch { return null; } };
  function deviceId() {
    let id; try { id = localStorage.getItem('sd-dev'); } catch {}
    if (!id) { id = (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)); try { localStorage.setItem('sd-dev', id); } catch {} }
    return id;
  }
  function loadCounts() {
    if (Date.now() - countsAt < 20000) return;
    countsAt = Date.now();
    fetch('/api/reactions', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => { if (j?.counts) { counts = j.counts; if (isOpen) paintRx(); } }).catch(() => {});
  }
  function paintRx() {
    const rx = $q('.sp-rx'); if (!opts.chapters) { rx.innerHTML = ''; return; }
    const key = photoKey(cur().item), mine = myRx(key), c = counts[key] || [0, 0, 0, 0];
    rx.innerHTML = EMO.map((e, k) => `<button type="button" data-k="${k}" class="${mine === k ? 'mine' : ''}" aria-label="React ${e}${c[k] ? ', ' + c[k] : ''}"><span>${e}</span>${c[k] ? `<b>${c[k]}</b>` : ''}</button>`).join('');
  }
  function floatUp(e) { const f = document.createElement('div'); f.className = 'sp-float'; f.textContent = e; f.style.left = (20 + Math.random() * 60) + '%'; el.appendChild(f); setTimeout(() => f.remove(), 1400); }
  function paintSnd() { const on = window.sdMusic?.isOn() ?? false; const b = $q('.sp-snd'); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Mute music' : 'Play music'); }

  // whole screen is live: left 30% back, right 30% next, middle = whole photo. Hold = whole photo while held.
  function bindInput() {
    let sx = 0, sy = 0, down = false, holdT = 0, held = false, pid = null;
    const CLEAN_MS = 3500; let cleanT = 0;
    const unclean = () => { clearTimeout(cleanT); if (el.classList.contains('sp-clean')) { el.classList.remove('sp-clean'); setPaused(false); } };
    el.addEventListener('pointerdown', e => {
      if (e.target.closest('button') || down) return;
      clearTimeout(cleanT);
      down = true; held = false; pid = e.pointerId; sx = e.clientX; sy = e.clientY;
      try { el.setPointerCapture(pid); } catch {}
      holdT = setTimeout(() => { held = true; setPaused(true); el.classList.add('sp-clean'); }, 300);
    });
    el.addEventListener('pointermove', e => { if (down && !held && e.pointerId === pid && (Math.abs(e.clientX - sx) > 12 || Math.abs(e.clientY - sy) > 12)) clearTimeout(holdT); });
    const end = (e, cancelled) => {
      if (!down || e.pointerId !== pid) return;
      down = false; clearTimeout(holdT); try { el.releasePointerCapture(pid); } catch {}
      if (held) { held = false; el.classList.remove('sp-clean'); setPaused(false); return; }
      if (cancelled) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (opts.chapters && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { if (dx < 0) { if (g < groups.length - 1) turn(1); else close(); } else if (g > 0) turn(-1); return; }
      if (!opts.chapters && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { dx < 0 ? next() : prev(); return; }
      if (dy > 90 && dy > Math.abs(dx)) { close(); return; }
      if (Math.abs(dx) > 12 || Math.abs(dy) > 12) return;
      if (el.classList.contains('sp-clean')) { unclean(); return; }
      const x = sx / innerWidth;
      if (x < .3) prev(); else if (x > .7) next();
      else if (cur().type === 'photo') { el.classList.add('sp-clean'); setPaused(true); cleanT = setTimeout(unclean, CLEAN_MS); } // a quick look, then the story carries on
    };
    el.addEventListener('pointerup', e => end(e, false));
    el.addEventListener('pointercancel', e => end(e, true));
    // no long-press menu (Save image / Download / Share), no drag, no Android long-press buzz
    el.addEventListener('contextmenu', e => e.preventDefault());
    el.addEventListener('dragstart', e => e.preventDefault());
    el.addEventListener('touchstart', e => { if (!e.target.closest('button')) e.preventDefault(); }, { passive: false });
    addEventListener('keydown', e => { if (!isOpen) return; if (e.key === 'ArrowRight') next(); else if (e.key === 'ArrowLeft') prev(); else if (e.key === 'Escape') close(); });
  }

  window.sdPlayer = { open, close };
})();
