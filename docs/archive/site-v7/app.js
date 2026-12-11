{
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem('sd7-' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('sd7-' + k, JSON.stringify(v)); } catch (e) { /* storage off */ } }
};
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const WA = '918763701119';
const waLink = (text) => 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text);
const RED = '#b8142c', MAROON = '#5e0b16', GOLD = '#d99a1e', GOLDL = '#f3cf72';
let toastT;
const toast = (m) => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2200); };
const A = window.ART;
const ICON = {
  pin: '<svg viewBox="0 0 24 24"><path d="M12 22s7-7.5 7-13a7 7 0 1 0-14 0c0 5.5 7 13 7 13z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="9" r="2.5" fill="currentColor"/></svg>',
  cal: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" stroke-width="2"/></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l3 3" fill="none" stroke="currentColor" stroke-width="2"/></svg>'
};

/* ---------- shared artwork ---------- */
$('#chakra-red').innerHTML = A.chakra('red');
$('#chakra-gold').innerHTML = A.chakra('gold');
$('#wall').innerHTML = A.gateWall();
$('#door-l').innerHTML = A.door('l');
$('#door-r').innerHTML = A.door('r');

/* ---------- personal greeting: ?g=Mishra-family ---------- */
let guest = '';
try { guest = new URLSearchParams(location.search).get('g') || ''; } catch (e) { guest = ''; }
guest = guest.replace(/[-_]+/g, ' ').replace(/[^\p{L}\p{N} .&']/gu, '').trim().slice(0, 40).replace(/\b\p{L}/gu, (c) => c.toUpperCase());
if (guest) { $('#guest').textContent = guest; $('#w-name').value = guest; }

/* ---------- bell, music, petals ---------- */
let actx = null;
const bell = () => {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const t = actx.currentTime;
    [[523.25, 1], [1046.5, 0.5], [1568, 0.25], [2637, 0.12]].forEach(([f, g]) => {
      const o = actx.createOscillator(), v = actx.createGain();
      o.type = 'sine'; o.frequency.value = f; v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(0.18 * g, t + 0.02); v.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
      o.connect(v).connect(actx.destination); o.start(t); o.stop(t + 3.3);
    });
  } catch (e) { /* audio unavailable */ }
};
const bgm = $('#bgm'), mbtn = $('#music');
const setMusic = (on) => { mbtn.classList.toggle('on', on); mbtn.setAttribute('aria-label', on ? 'Pause music' : 'Play music'); };
bgm.addEventListener('canplay', () => { mbtn.hidden = false; }, { once: true });
bgm.addEventListener('error', () => { mbtn.hidden = true; });
mbtn.addEventListener('click', () => { if (bgm.paused) bgm.play().then(() => setMusic(true)).catch(() => {}); else { bgm.pause(); setMusic(false); } });
const pc = $('#petals'), px = pc.getContext('2d');
let petalRAF = 0;
const startPetals = () => {
  if (reduced) return;
  const d = devicePixelRatio || 1;
  const sizeP = () => { pc.width = innerWidth * d; pc.height = innerHeight * d; };
  sizeP(); addEventListener('resize', sizeP);
  const cols = ['#f29a1c', '#e8761c', '#f3cf72', RED, '#ffb03a'];
  const petals = Array.from({ length: innerWidth > 900 ? 16 : 10 }, () => ({ x: Math.random() * pc.width, y: Math.random() * -pc.height, s: (5 + Math.random() * 6) * d, vy: (0.4 + Math.random() * 0.6) * d, ph: Math.random() * 6, r: Math.random() * 6, col: cols[Math.floor(Math.random() * cols.length)] }));
  const step = () => {
    px.clearRect(0, 0, pc.width, pc.height);
    for (const p of petals) {
      p.y += p.vy; p.ph += 0.02; p.x += Math.sin(p.ph) * 0.6 * d; p.r += 0.015;
      if (p.y > pc.height + 20) { p.y = -20; p.x = Math.random() * pc.width; }
      px.save(); px.translate(p.x, p.y); px.rotate(p.r); px.scale(1, Math.abs(Math.cos(p.ph)) * 0.6 + 0.4);
      px.globalAlpha = 0.8; px.fillStyle = p.col; px.beginPath(); px.ellipse(0, 0, p.s, p.s * 0.55, 0, 0, Math.PI * 2); px.fill(); px.restore();
    }
    petalRAF = requestAnimationFrame(step);
  };
  step();
  document.addEventListener('visibilitychange', () => { cancelAnimationFrame(petalRAF); if (!document.hidden) step(); });
};
const burst = () => {
  if (reduced) return;
  const c = document.createElement('canvas'), x = c.getContext('2d'), d = devicePixelRatio || 1;
  Object.assign(c.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: 110 });
  c.width = innerWidth * d; c.height = innerHeight * d; document.body.appendChild(c);
  const cols = ['#f29a1c', '#e8761c', GOLDL, RED, '#ffffff'];
  const ps = Array.from({ length: 130 }, () => ({ x: c.width / 2, y: c.height * 0.55, vx: (Math.random() - 0.5) * 22 * d, vy: (-Math.random() * 16 - 6) * d, s: (4 + Math.random() * 5) * d, a: Math.random() * 6, col: cols[Math.floor(Math.random() * cols.length)] }));
  const t0 = performance.now();
  const step = (t) => {
    x.clearRect(0, 0, c.width, c.height);
    for (const p of ps) { p.vy += 0.5 * d; p.x += p.vx; p.y += p.vy; p.vx *= 0.985; p.a += 0.15; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.col; x.beginPath(); x.ellipse(0, 0, p.s, p.s * 0.55, 0, 0, 7); x.fill(); x.restore(); }
    if (t - t0 < 2400) requestAnimationFrame(step); else c.remove();
  };
  requestAnimationFrame(step);
};

/* ---------- gate ---------- */
const gate = $('#gate');
const openGate = () => {
  if (gate.classList.contains('open')) return;
  gate.classList.add('open'); bell();
  bgm.load(); bgm.play().then(() => { mbtn.hidden = false; setMusic(true); }).catch(() => {});
  setTimeout(() => { document.body.classList.remove('locked'); startPetals(); $('#sunrise').classList.add('go'); }, reduced ? 50 : 1300);
  setTimeout(() => gate.remove(), reduced ? 400 : 2800);
};
$('#open').addEventListener('click', openGate);
gate.addEventListener('click', (e) => { if (!e.target.closest('#open')) openGate(); });
document.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && document.body.classList.contains('locked')) { e.preventDefault(); openGate(); } });

/* ---------- 1 hero: sunrise behind Konark ---------- */
(() => {
  let s = `<defs><radialGradient id="sunG" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6d6"/><stop offset=".55" stop-color="${GOLDL}"/><stop offset="1" stop-color="${GOLD}" stop-opacity="0"/></radialGradient></defs>`;
  s += '<g class="sun">';
  s += '<g class="rays">';
  for (let i = 0; i < 32; i++) { const a = i * Math.PI / 16; s += `<path d="M${600 + 130 * Math.cos(a - 0.03)} ${190 + 130 * Math.sin(a - 0.03)} L${600 + 260 * Math.cos(a)} ${190 + 260 * Math.sin(a)} L${600 + 130 * Math.cos(a + 0.03)} ${190 + 130 * Math.sin(a + 0.03)}Z" fill="${GOLD}" opacity="${i % 2 ? 0.12 : 0.22}"/>`; }
  s += '</g>';
  s += `<circle cx="600" cy="190" r="170" fill="url(#sunG)"/><circle cx="600" cy="190" r="92" fill="#ffe7a6"/></g>`;
  s += `<path d="M0 404 H1200 V420 H0Z" fill="#fde6d2"/>`;
  for (let i = 0; i < 3; i++) s += `<path d="M0 ${404 + i * 5} ${'q25 -5 50 0 t50 0 '.repeat(12)}" fill="none" stroke="${GOLD}" stroke-width="1.2" opacity="${0.5 - i * 0.12}"/>`;
  s += A.temple(600, 402, 0.95, 'ivory');
  $('#sunrise').innerHTML = s;
})();
const TARGET = Date.UTC(2027, 0, 29, 10, 30); // 4:00 PM IST, 29 Jan 2027
const pad = (n) => String(n).padStart(2, '0');
const tick = () => {
  let ms = Math.max(0, TARGET - Date.now());
  const d = Math.floor(ms / 864e5); ms -= d * 864e5;
  const h = Math.floor(ms / 36e5); ms -= h * 36e5;
  const m = Math.floor(ms / 6e4); ms -= m * 6e4;
  $('#cd-d').textContent = d; $('#cd-h').textContent = pad(h); $('#cd-m').textContent = pad(m); $('#cd-s').textContent = pad(Math.floor(ms / 1e3));
};
tick();
const clock = setInterval(tick, 1000);

/* ---------- 2 folded invitation + scratch date ---------- */
const fold = $('#fold');
const openFold = () => { fold.classList.add('open'); setTimeout(paintFoil, 50); };
$('#cover').addEventListener('click', openFold);
const ioF = new IntersectionObserver((en) => { if (en[0].isIntersecting) { setTimeout(openFold, 1400); ioF.disconnect(); } }, { threshold: 0.55 });
ioF.observe(fold);
const sbox = $('#scratch'), sc = $('#scratch-c'), sx = sc.getContext('2d');
let scratched = store.get('scratched', false);
function paintFoil() {
  if (sbox.classList.contains('done')) return;
  const r = sc.getBoundingClientRect(), d = devicePixelRatio || 1;
  if (!r.width) return;
  sc.width = r.width * d; sc.height = r.height * d;
  const g = sx.createLinearGradient(0, 0, sc.width, sc.height);
  g.addColorStop(0, MAROON); g.addColorStop(0.55, RED); g.addColorStop(1, '#d97a1e');
  sx.globalCompositeOperation = 'source-over'; sx.fillStyle = g; sx.fillRect(0, 0, sc.width, sc.height);
  sx.fillStyle = 'rgba(243,207,114,.3)';
  for (let y = 10 * d; y < sc.height; y += 18 * d) for (let x = 10 * d; x < sc.width; x += 18 * d) { sx.beginPath(); sx.arc(x, y, 1.6 * d, 0, 7); sx.fill(); }
  sx.fillStyle = '#fff3d6'; sx.font = `800 ${13 * d}px Manrope, sans-serif`; sx.textAlign = 'center';
  sx.fillText('SCRATCH TO REVEAL OUR DATE', sc.width / 2, sc.height / 2 + 5 * d);
}
const doneScratch = () => { sbox.classList.add('done'); if (!scratched) { scratched = true; store.set('scratched', true); burst(); } };
let scratching = false, lastCheck = 0;
const scratchAt = (e) => {
  const r = sc.getBoundingClientRect(), d = devicePixelRatio || 1;
  sx.globalCompositeOperation = 'destination-out'; sx.beginPath(); sx.arc((e.clientX - r.left) * d, (e.clientY - r.top) * d, 26 * d, 0, 7); sx.fill();
  const now = performance.now();
  if (now - lastCheck > 250) {
    lastCheck = now;
    const data = sx.getImageData(0, 0, sc.width, sc.height).data; let clear = 0;
    for (let i = 3; i < data.length; i += 64) if (data[i] === 0) clear++;
    if (clear / (data.length / 64) > 0.45) doneScratch();
  }
};
sc.addEventListener('pointerdown', (e) => { scratching = true; sc.setPointerCapture(e.pointerId); scratchAt(e); });
sc.addEventListener('pointermove', (e) => { if (scratching) scratchAt(e); });
sc.addEventListener('pointerup', () => { scratching = false; });
$('#reveal').addEventListener('click', doneScratch);
if (scratched) sbox.classList.add('done');
const roSc = new ResizeObserver(paintFoil); roSc.observe(sc);
if (document.fonts) document.fonts.ready.then(paintFoil);

/* ---------- 3 couple: frames tilt toward the pointer ---------- */
if (!reduced) $$('.tilt').forEach((f) => {
  f.addEventListener('pointermove', (e) => { const r = f.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; f.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`; });
  f.addEventListener('pointerleave', () => { f.style.transform = ''; });
});

/* ---------- 4 story cards (sample) ---------- */
const STORY = [
  ['2019', 'First hello', 'A friend’s dinner in Bhubaneswar, and a long argument about the best chhena poda in town.', `linear-gradient(160deg,${RED},${MAROON})`],
  ['2021', 'The long-distance years', 'Two cities, one time zone, and video calls that ran well past midnight.', `linear-gradient(160deg,${MAROON},#2e0509)`],
  ['2024', 'A walk on Puri beach', 'Sunset, sand art all around, and a question that took a while to ask.', `linear-gradient(160deg,#d97a1e,${RED})`],
  ['2026', 'The families meet', 'The Pandas and the Panigrahis over tea, and a date fixed for January.', `linear-gradient(160deg,${RED},#7a0f1f)`],
  ['2027', 'Puri, 29 January', 'The next chapter starts by the sea, with all of you there.', `linear-gradient(160deg,${GOLD},${RED})`]
];
const box = $('#stories');
let si = 0, sTimer = null, sVisible = false;
$('#bars').innerHTML = STORY.map(() => '<span><i></i></span>').join('');
const showStory = (i) => {
  si = (i + STORY.length) % STORY.length;
  const [y, t, d, bg] = STORY[si];
  const card = $('#st-card');
  card.style.background = bg;
  card.innerHTML = `<svg class="motif" viewBox="-120 -120 240 240" aria-hidden="true"><use href="#chakra-gold"/></svg><span class="yr">${y}</span><h3>${t}</h3><p>${d}</p>`;
  $$('#bars span').forEach((b, k) => { b.className = k < si ? 'done' : ''; });
  const on = $$('#bars span')[si]; void on.offsetWidth; on.className = 'on';
  clearTimeout(sTimer);
  if (!reduced && sVisible) sTimer = setTimeout(() => showStory(si + 1), 6000);
};
$('#st-next').addEventListener('click', () => showStory(si + 1));
$('#st-prev').addEventListener('click', () => showStory(si - 1));
const ioS = new IntersectionObserver((en) => { sVisible = en[0].isIntersecting; showStory(si); }, { threshold: 0.5 });
ioS.observe(box);

/* ---------- 5 ceremonies on the Konark sundial ---------- */
const PURI = 'Hotel Golden Palace Rivera, Puri';
const RITES = [
  { d: 28, day: 'Thursday, 28 January', name: 'Mangalakrutya', t: null, time: 'Time to be shared', place: 'At home, with family', text: 'The day-before rites. Prayers to Lord Ganesha for a smooth wedding and the blessings of the elders.', why: 'Family only, unless you’ve been told otherwise.' },
  { d: 29, day: 'Friday, 29 January', name: 'Baranugaman', t: 14, time: '2:00 PM onwards', place: PURI, text: 'The groom’s party arrives with music and is welcomed by the bride’s family.', why: 'The liveliest moment of the day. Come early and dance in.' },
  { d: 29, day: 'Friday, 29 January', name: 'Marriage & Panigrahan', t: 16, time: '4:00 PM onwards', place: PURI, text: 'Panigrahan, “taking the hand”: the groom takes the bride’s hand, and they walk seven steps around the sacred fire.', why: 'The heart of the wedding.' },
  { d: 29, day: 'Friday, 29 January', name: 'Dinner', t: 19, time: '7:00 PM onwards', place: PURI, text: 'Dinner by the sea after the ceremony.', why: 'Marine Drive is right on the beach: bring a shawl for the breeze.' },
  { d: 31, day: 'Sunday, 31 January', name: 'Reception', t: 19.5, time: '7:30 PM onwards', place: 'RC Convention, Bhubaneswar', text: 'An evening to celebrate the newlyweds back in Bhubaneswar.', why: 'Dinner and greetings with both families.' }
];
(() => {
  let s = `<circle r="146" fill="#fff" stroke="${GOLD}" stroke-width="1.5"/><circle r="124" fill="none" stroke="${GOLD}" stroke-width="1" opacity=".6"/>`;
  for (let h = 0; h < 24; h++) {
    const a = (h / 24 * 360 + 180) * Math.PI / 180, big = h % 3 === 0;
    const x1 = Math.sin(a) * (big ? 128 : 132), y1 = -Math.cos(a) * (big ? 128 : 132), x2 = Math.sin(a) * 138, y2 = -Math.cos(a) * 138;
    s += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${big ? RED : GOLD}" stroke-width="${big ? 2.4 : 1.2}"/>`;
  }
  const lab = { 6: '6 AM', 12: 'Noon', 18: '6 PM', 0: 'Midnight' };
  Object.entries(lab).forEach(([h, t]) => { const a = (h / 24 * 360 + 180) * Math.PI / 180; s += `<text x="${(Math.sin(a) * 112).toFixed(1)}" y="${(-Math.cos(a) * 112 + 4).toFixed(1)}" text-anchor="middle" font-family="Manrope" font-weight="700" font-size="9" fill="${MAROON}" opacity=".7">${t}</text>`; });
  s += '<g transform="scale(.82)"><use href="#chakra-red"/></g>';
  s += `<g id="hand"><path d="M-2.4 8 L-1.4 -126 L1.4 -126 L2.4 8Z" fill="${MAROON}"/><circle cy="-128" r="9" fill="${GOLD}" stroke="${MAROON}" stroke-width="2"/><circle r="7" fill="${MAROON}"/></g>`;
  $('#dial').innerHTML = s;
})();
$('#rites').innerHTML = RITES.map((r, i) => `<li class="rite" data-i="${i}"><span class="no">Ceremony ${i + 1} of ${RITES.length}</span><h3>${r.name}</h3><div class="meta"><span>${ICON.cal}${r.day}</span><span>${ICON.clock}${r.time}</span><span>${ICON.pin}${esc(r.place)}</span></div><p>${r.text}</p><p class="why">${r.why}</p></li>`).join('');
let handDeg = 180;
const setRite = (i) => {
  const r = RITES[i];
  $$('.rite').forEach((el) => el.classList.toggle('on', +el.dataset.i === i));
  $$('#dayline span').forEach((el) => el.classList.toggle('on', +el.dataset.d === r.d));
  $('#dc-time').textContent = r.t == null ? 'To be shared' : r.time.replace(' onwards', '');
  $('#dc-name').textContent = r.name;
  const hand = $('#hand');
  if (r.t == null) { hand.style.opacity = '.2'; return; }
  hand.style.opacity = '1';
  let target = (r.t / 24 * 360 + 180) % 360;
  while (target - handDeg > 180) target -= 360;
  while (handDeg - target > 180) target += 360;
  handDeg = target; hand.style.transform = `rotate(${handDeg}deg)`;
};
const ioRite = new IntersectionObserver((en) => en.forEach((e) => { if (e.isIntersecting) setRite(+e.target.dataset.i); }), { rootMargin: '-45% 0px -45% 0px' });
$$('.rite').forEach((el) => ioRite.observe(el));
setRite(1);

/* ---------- 6 route from Bhubaneswar to the sea ---------- */
const MAPS = {
  puri: 'https://www.google.com/maps/search/?api=1&query=Hotel+Golden+Palace+Rivera+Marine+Drive+Road+Puri',
  bbsr: 'https://www.google.com/maps/search/?api=1&query=RC+Convention+Cuttack+Puri+Bypass+Road+Bhubaneswar'
};
const deul = (x, y, k, flag) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-16 0 V-22 Q-18 -52 0 -64 Q18 -52 16 -22 V0Z" fill="#fff7ee" stroke="${RED}" stroke-width="1.6"/><path d="M-12 -30 H12 M-13 -40 H13 M-10 -50 H10" stroke="${RED}" stroke-width="1"/><ellipse cy="-66" rx="7" ry="2.5" fill="#fff7ee" stroke="${RED}"/>${flag ? `<path d="M0 -68 V-84" stroke="${MAROON}" stroke-width="1.5"/><path d="M0 -84 L12 -80 L0 -76Z" fill="${RED}"/>` : `<circle cy="-71" r="3" fill="${GOLD}"/>`}<path d="M-26 0 H26" stroke="${RED}" stroke-width="1.6"/></g>`;
const drawRoute = () => {
  const svg = $('#route'), vert = svg.parentElement.clientWidth < 640;
  let s, B, P, K, path, mid;
  if (!vert) {
    svg.setAttribute('viewBox', '0 0 1000 380');
    s = `<rect width="1000" height="380" fill="#fffaf4"/><path d="M560 380 C640 330 760 320 830 250 C880 200 940 170 1000 150 V380Z" fill="#fbe2bf"/>`;
    for (let i = 0; i < 5; i++) s += `<path d="M${640 + i * 40} ${380 - i * 6} q20 -6 40 0 t40 0 t40 0" fill="none" stroke="${GOLD}" stroke-width="1.2" opacity=".6" transform="translate(${i * 30} ${-i * 34})"/>`;
    s += `<path d="M560 380 C640 330 760 320 830 250 C880 200 940 170 1000 150" fill="none" stroke="${GOLD}" stroke-width="2"/>`;
    B = [190, 120]; P = [790, 286]; K = [915, 182];
    path = `M${B[0]} ${B[1]} C330 120 380 250 520 250 S700 300 ${P[0]} ${P[1]}`; mid = [470, 220];
    s += `<path class="route-line" d="${path}" fill="none" stroke="${RED}" stroke-width="5" stroke-linecap="round"/><path d="${path}" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="2 10" stroke-linecap="round" opacity=".8"/>`;
    s += deul(B[0] - 60, B[1] + 10, 1, false) + deul(P[0] - 52, P[1] - 4, 1.05, true);
    s += `<g transform="translate(${K[0]} ${K[1]}) scale(.16)"><use href="#chakra-red"/></g><text x="${K[0]}" y="${K[1] + 34}" text-anchor="middle" font-family="Manrope" font-size="14" fill="${MAROON}">Konark</text>`;
    s += `<circle cx="${B[0]}" cy="${B[1]}" r="10" fill="${RED}" stroke="#fff" stroke-width="3"/><circle cx="${P[0]}" cy="${P[1]}" r="12" fill="${GOLD}" stroke="${MAROON}" stroke-width="3"/>`;
    s += `<text x="${B[0] + 20}" y="${B[1] - 30}" font-family="Instrument Serif" font-size="34" fill="${MAROON}">Bhubaneswar</text><text x="${B[0] + 20}" y="${B[1] - 8}" font-family="Manrope" font-weight="700" font-size="14" fill="${RED}">Reception · RC Convention · Sun 31 Jan</text>`;
    s += `<text x="${P[0] - 96}" y="${P[1] - 34}" text-anchor="end" font-family="Instrument Serif" font-size="34" fill="${MAROON}">Puri</text><text x="${P[0] - 96}" y="${P[1] - 12}" text-anchor="end" font-family="Manrope" font-weight="700" font-size="14" fill="${RED}">Wedding · Hotel Golden Palace Rivera · Fri 29 Jan</text>`;
    s += `<g transform="translate(${mid[0]} ${mid[1]})"><rect x="-74" y="-46" width="148" height="30" rx="15" fill="#fff" stroke="${GOLD}"/><text y="-26" text-anchor="middle" font-family="Manrope" font-weight="700" font-size="14" fill="${MAROON}">≈ 60 km · 1½ h</text></g>`;
    s += `<text x="960" y="360" text-anchor="end" font-family="Instrument Serif" font-style="italic" font-size="20" fill="${GOLD}">Bay of Bengal</text>`;
  } else {
    svg.setAttribute('viewBox', '0 0 400 560');
    s = `<rect width="400" height="560" fill="#fffaf4"/><path d="M0 560 V470 C120 450 240 430 400 360 V560Z" fill="#fbe2bf"/><path d="M0 470 C120 450 240 430 400 360" fill="none" stroke="${GOLD}" stroke-width="2"/>`;
    B = [110, 120]; P = [250, 420]; K = [355, 330];
    path = `M${B[0]} ${B[1]} C110 240 260 230 230 330 S240 400 ${P[0]} ${P[1]}`; mid = [190, 260];
    s += `<path class="route-line" d="${path}" fill="none" stroke="${RED}" stroke-width="5" stroke-linecap="round"/>`;
    s += deul(B[0] - 50, B[1] + 6, 0.8, false) + deul(P[0] - 46, P[1] - 2, 0.85, true);
    s += `<g transform="translate(${K[0]} ${K[1]}) scale(.12)"><use href="#chakra-red"/></g><text x="${K[0]}" y="${K[1] + 26}" text-anchor="middle" font-family="Manrope" font-size="12" fill="${MAROON}">Konark</text>`;
    s += `<circle cx="${B[0]}" cy="${B[1]}" r="9" fill="${RED}" stroke="#fff" stroke-width="3"/><circle cx="${P[0]}" cy="${P[1]}" r="11" fill="${GOLD}" stroke="${MAROON}" stroke-width="3"/>`;
    s += `<text x="${B[0] + 18}" y="${B[1] - 30}" font-family="Instrument Serif" font-size="30" fill="${MAROON}">Bhubaneswar</text><text x="${B[0] + 18}" y="${B[1] - 10}" font-family="Manrope" font-weight="700" font-size="13" fill="${RED}">Reception · Sun 31 Jan</text>`;
    s += `<text x="${P[0] - 74}" y="${P[1] - 14}" text-anchor="end" font-family="Instrument Serif" font-size="30" fill="${MAROON}">Puri</text><text x="${P[0] - 74}" y="${P[1] + 6}" text-anchor="end" font-family="Manrope" font-weight="700" font-size="13" fill="${RED}">Wedding · Fri 29 Jan</text>`;
    s += `<g transform="translate(${mid[0] + 70} ${mid[1] - 40})"><rect x="-62" y="-20" width="124" height="28" rx="14" fill="#fff" stroke="${GOLD}"/><text y="-1" text-anchor="middle" font-family="Manrope" font-weight="700" font-size="13" fill="${MAROON}">≈ 60 km · 1½ h</text></g>`;
  }
  svg.innerHTML = s;
  const line = svg.querySelector('.route-line'); line.style.setProperty('--len', line.getTotalLength());
};
drawRoute();
let routeW = 0;
const roR = new ResizeObserver((en) => { const w = en[0].contentRect.width; if ((w < 640) !== (routeW < 640)) drawRoute(); routeW = w; }); roR.observe($('.route-map'));
const VENUES = [
  ['Wedding · Friday 29 January', 'Hotel Golden Palace Rivera', 'Marine Drive Road, Puri', 'Baranugaman 2:00 PM · Panigrahan 4:00 PM · Dinner 7:00 PM', MAPS.puri, 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=Sasank+%26+Debapriya+%C2%B7+Wedding&dates=20270129T083000Z/20270129T163000Z&location=Hotel+Golden+Palace+Rivera,+Marine+Drive+Road,+Puri'],
  ['Reception · Sunday 31 January', 'RC Convention', 'Cuttack–Puri Bypass Road, Bhubaneswar', 'Dinner from 7:30 PM', MAPS.bbsr, 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=Sasank+%26+Debapriya+%C2%B7+Reception&dates=20270131T140000Z/20270131T173000Z&location=RC+Convention,+Cuttack+Puri+Bypass+Road,+Bhubaneswar']
];
$('#venues-list').innerHTML = VENUES.map(([tag, n, addr, when, url, cal]) => `<article class="velvet reveal"><span class="tagl">${tag}</span><h3>${n}</h3><p>${addr}</p><p class="when">${when}</p><div class="vacts"><a class="gold-btn" href="${url}">${ICON.pin} Get directions</a><a class="gold-btn ghost" href="${cal}">${ICON.cal} Add to calendar</a></div></article>`).join('');

/* ---------- 7 gallery coverflow ---------- */
const flow = $('#flow');
flow.innerHTML = A.posts.map(([t, svg], i) => `<div class="fl" data-i="${i}" role="group" aria-label="${esc(t)}"><div class="gilt"><div><svg viewBox="40 0 240 220" preserveAspectRatio="xMidYMid slice">${svg}</svg></div></div></div>`).join('');
let fi = 2;
const layoutFlow = () => {
  const wide = flow.clientWidth > 700;
  $$('.fl').forEach((el, i) => {
    const o = i - fi, a = Math.abs(o);
    el.style.transform = `translateX(${o * (wide ? 78 : 58)}%) translateZ(${-a * 150}px) rotateY(${-Math.sign(o) * Math.min(a, 2) * 26}deg)`;
    el.style.zIndex = 10 - a; el.style.opacity = a > 2 ? 0 : 1; el.style.filter = a ? 'brightness(.88)' : 'none';
    el.setAttribute('aria-hidden', a ? 'true' : 'false');
  });
  $('#f-cap').textContent = A.posts[fi][0];
};
const goFlow = (n) => { fi = Math.max(0, Math.min(A.posts.length - 1, n)); layoutFlow(); };
$('#f-prev').addEventListener('click', () => goFlow(fi - 1));
$('#f-next').addEventListener('click', () => goFlow(fi + 1));
flow.addEventListener('click', (e) => { const f = e.target.closest('.fl'); if (f) goFlow(+f.dataset.i); });
flow.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') goFlow(fi - 1); if (e.key === 'ArrowRight') goFlow(fi + 1); });
let fx0 = null;
flow.addEventListener('pointerdown', (e) => { fx0 = e.clientX; });
flow.addEventListener('pointerup', (e) => { if (fx0 == null) return; const dx = e.clientX - fx0; if (Math.abs(dx) > 40) goFlow(fi + (dx < 0 ? 1 : -1)); fx0 = null; });
const roF = new ResizeObserver(layoutFlow); roF.observe(flow);

/* ---------- 8 games ---------- */
const QUIZ = [
  ['Where did Sasank and Debapriya first meet?', ['At a friend’s dinner', 'At college', 'On Puri beach'], 0],
  ['Whose favourite sweet is chhena poda?', ['Sasank', 'Debapriya', 'Both of them'], 2],
  ['Who is always late?', ['Sasank', 'Debapriya', 'Neither, ever'], 0],
  ['Where is the honeymoon?', ['Chilika', 'The mountains', 'Still a secret'], 2]
];
const quiz = store.get('quiz', { team: '', i: 0, right: 0, pts: { panda: 42, panigrahi: 47 } });
const renderScore = () => {
  const max = Math.max(quiz.pts.panda, quiz.pts.panigrahi, 1);
  $('#score').innerHTML = [['Team Panda', 'panda', ''], ['Team Panigrahi', 'panigrahi', 'alt']].map(([n, k, c]) => `<div class="bar ${c}"><span>${n}</span><i style="width:${(quiz.pts[k] / max * 100).toFixed(1)}%"></i><b>${quiz.pts[k]}</b></div>`).join('');
  $$('.team').forEach((b) => b.setAttribute('aria-pressed', b.dataset.team === quiz.team));
};
const renderQuiz = () => {
  if (quiz.i >= QUIZ.length) {
    $('#quiz').innerHTML = `<p class="q">You got ${quiz.right} of ${QUIZ.length}.</p><button type="button" class="opt" id="q-again">Play again</button>`;
    $('#q-again').addEventListener('click', () => { quiz.i = 0; quiz.right = 0; store.set('quiz', quiz); renderQuiz(); });
    return;
  }
  const [q, opts] = QUIZ[quiz.i];
  $('#quiz').innerHTML = `<p class="q">${q}</p><div class="opts">${opts.map((o, j) => `<button type="button" class="opt" data-j="${j}">${o}</button>`).join('')}</div><div class="qmeta"><span>Question ${quiz.i + 1} of ${QUIZ.length}</span><span>${quiz.team ? 'Playing for Team ' + (quiz.team === 'panda' ? 'Panda' : 'Panigrahi') : 'Pick a side to score'}</span></div>`;
};
$('#quiz').addEventListener('click', (e) => {
  const b = e.target.closest('.opt[data-j]'); if (!b || b.disabled) return;
  const ans = QUIZ[quiz.i][2], j = +b.dataset.j;
  $$('#quiz .opt').forEach((o) => { o.disabled = true; if (+o.dataset.j === ans) o.classList.add('ok'); });
  if (j === ans) { quiz.right++; if (quiz.team) quiz.pts[quiz.team] += 1; } else b.classList.add('no');
  quiz.i++; store.set('quiz', quiz); renderScore();
  if (quiz.i === QUIZ.length && quiz.right === QUIZ.length) burst();
  setTimeout(renderQuiz, 1000);
});
$$('.team').forEach((b) => b.addEventListener('click', () => { quiz.team = b.dataset.team; store.set('quiz', quiz); renderScore(); renderQuiz(); }));
renderScore(); renderQuiz();
const POLL = [['Odisha, of course', 58], ['Bengal', 21], ['Don’t care, pass the plate', 34]];
let vote = store.get('vote', -1);
const renderPoll = () => {
  const counts = POLL.map(([, n], i) => n + (vote === i ? 1 : 0));
  const total = counts.reduce((a, b) => a + b, 0);
  $('#poll').innerHTML = POLL.map(([t], i) => {
    const pct = Math.round(counts[i] / total * 100);
    return `<button type="button" class="opt pollopt" data-v="${i}" aria-pressed="${vote === i}"><i class="fill" style="width:${vote >= 0 ? pct : 0}%"></i><span><span>${t}${vote === i ? ' · your vote' : ''}</span>${vote >= 0 ? `<b>${pct}%</b>` : ''}</span></button>`;
  }).join('') + `<p class="sample" style="margin:4px 0 0">${total} votes, sample numbers.</p>`;
};
$('#poll').addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (!b) return; vote = +b.dataset.v; store.set('vote', vote); renderPoll(); });
renderPoll();
const dc = $('#doodle'), dx = dc.getContext('2d');
const INKS = ['#fff4dc', GOLDL, '#ff8a6b'];
let strokes = [], cur = null;
const drawD = () => {
  const W = dc.width, H = dc.height, k = W / 400;
  dx.fillStyle = MAROON; dx.fillRect(0, 0, W, H);
  dx.lineCap = 'round'; dx.lineJoin = 'round';
  strokes.forEach((s, n) => {
    if (s.length < 2) return;
    dx.strokeStyle = INKS[n % INKS.length];
    for (let r = 0; r < 8; r++) for (const m of [1, -1]) {
      dx.save(); dx.translate(W / 2, H / 2); dx.rotate(r * Math.PI / 4); dx.scale(m * k, k);
      dx.lineWidth = 3.5; dx.beginPath(); dx.moveTo(s[0][0], s[0][1]);
      for (const p of s) dx.lineTo(p[0], p[1]);
      dx.stroke(); dx.restore();
    }
  });
};
const sizeD = () => { const r = dc.getBoundingClientRect(), d = devicePixelRatio || 1; dc.width = r.width * d; dc.height = r.height * d; drawD(); };
const ptD = (e) => { const r = dc.getBoundingClientRect(); return [((e.clientX - r.left) / r.width - 0.5) * 400, ((e.clientY - r.top) / r.height - 0.5) * 400]; };
dc.addEventListener('pointerdown', (e) => { dc.setPointerCapture(e.pointerId); cur = [ptD(e)]; strokes.push(cur); });
dc.addEventListener('pointermove', (e) => { if (!cur) return; cur.push(ptD(e)); drawD(); });
const endD = () => { if (cur) { cur = null; store.set('doodle', strokes.slice(-60)); } };
dc.addEventListener('pointerup', endD); dc.addEventListener('pointercancel', endD);
const demo = () => {
  const petal = [], vine = [], ring = [];
  for (let t = 0; t <= 1.001; t += 0.05) { petal.push([Math.sin(t * Math.PI) * 26, -40 - t * 110]); vine.push([Math.sin(t * 6) * 14 + 40, -60 - t * 80]); }
  for (let a = -0.4; a <= 0.401; a += 0.05) ring.push([Math.sin(a) * 175, -Math.cos(a) * 175]);
  return [petal, vine, ring, [[0, -20], [8, -32], [0, -38], [-2, -30]]];
};
$('#d-undo').addEventListener('click', () => { strokes.pop(); store.set('doodle', strokes); drawD(); });
$('#d-clear').addEventListener('click', () => { strokes = []; store.set('doodle', strokes); drawD(); });
$('#d-demo').addEventListener('click', () => { strokes = strokes.concat(demo()); store.set('doodle', strokes); drawD(); });
strokes = store.get('doodle', null) || demo();
const roD = new ResizeObserver(sizeD); roD.observe(dc);

/* ---------- 9 RSVP: one question at a time ---------- */
const DAY_NAMES = { 28: 'Thu 28 · Mangalakrutya', 29: 'Fri 29 · Wedding, Puri', 31: 'Sun 31 · Reception, Bhubaneswar' };
let rs = store.get('rsvp', { step: 0, name: guest, yn: '', count: 2, days: [29, 31], note: '' });
const DONE = 5;
const save = () => store.set('rsvp', rs);
const first = () => esc((rs.name || '').trim().split(' ')[0]);
const message = () => {
  if (rs.yn === 'no') return `${rs.name} regretfully can't attend Sasank & Debapriya's wedding, but sends love and blessings.` + (rs.note ? `\nBlessings: ${rs.note}` : '');
  return `RSVP for Sasank & Debapriya's wedding\nName: ${rs.name}\nJoyfully accepting\nGuests: ${rs.count}\nDays: ${rs.days.map((d) => DAY_NAMES[d]).join(', ') || '-'}` + (rs.note ? `\nBlessings: ${rs.note}` : '');
};
const renderPass = () => {
  $('#tk-name').textContent = rs.name || 'Your name';
  $('#tk-yn').textContent = rs.yn === 'yes' ? 'Attending' : rs.yn === 'no' ? 'With love' : '–';
  $('#tk-count').textContent = rs.yn === 'yes' && rs.step > 2 ? rs.count : '–';
  $('#tk-days').textContent = rs.yn === 'yes' && rs.step > 3 ? (rs.days.join(' · ') || '–') : '–';
  $('#prog').style.width = Math.min(100, rs.step / DONE * 100) + '%';
};
const back = '<button type="button" class="back" data-act="back">‹ Back</button>';
const renderStep = () => {
  const el = $('#step');
  let h = '';
  if (rs.step === 0) h = `<p class="qn">First things first, what's your name?</p><label class="vh" for="r-name">Your name</label><input id="r-name" maxlength="60" autocomplete="name" value="${esc(rs.name)}" placeholder="Your name or family"><div class="nav-row"><button class="btn" type="button" data-act="next" ${rs.name.trim() ? '' : 'disabled'}>Continue</button></div>`;
  else if (rs.step === 1) h = `<p class="qn">Will you be joining us, ${first()}?</p><div class="choices"><button type="button" class="choice" data-yn="yes" aria-pressed="${rs.yn === 'yes'}">Joyfully accept<small>We will be there</small></button><button type="button" class="choice" data-yn="no" aria-pressed="${rs.yn === 'no'}">Regretfully decline<small>With you in spirit</small></button></div><div class="nav-row">${back}</div>`;
  else if (rs.step === 2) h = `<p class="qn">How many of you are coming?</p><p class="hint">Including you.</p><div class="stepper"><button type="button" data-act="minus" aria-label="One fewer">−</button><output id="r-count" aria-live="polite">${rs.count}</output><button type="button" data-act="plus" aria-label="One more">+</button></div><div class="nav-row">${back}<button class="btn" type="button" data-act="next">Continue</button></div>`;
  else if (rs.step === 3) h = `<p class="qn">Which days will you be there?</p><div class="choices">${[28, 29, 31].map((d) => `<button type="button" class="choice" data-day="${d}" aria-pressed="${rs.days.includes(d)}">${DAY_NAMES[d].split(' · ')[0]}<small>${DAY_NAMES[d].split(' · ')[1]}</small></button>`).join('')}</div><div class="nav-row">${back}<button class="btn" type="button" data-act="next" ${rs.days.length ? '' : 'disabled'}>Continue</button></div>`;
  else if (rs.step === 4) h = `<p class="qn">Blessings for the couple</p><p class="hint">Food preferences, travel plans, or just love. Optional.</p><label class="vh" for="r-note">Your message</label><textarea id="r-note" rows="3" maxlength="200">${esc(rs.note)}</textarea><div class="nav-row">${back}<button class="btn" type="button" data-act="next">Create my pass</button></div>`;
  else h = `<p class="qn">${rs.yn === 'yes' ? `You're on the list, ${first()}!` : `We'll miss you, ${first()}.`}</p><p class="hint">One last tap: send your reply to the family on WhatsApp.</p><div class="nav-row"><a class="btn" href="${esc(waLink(message()))}">Send on WhatsApp</a><button class="btn ghost" type="button" data-act="edit">Edit answers</button></div>`;
  el.innerHTML = h; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
  renderPass();
};
const go = (n) => {
  const was = rs.step;
  rs.step = Math.max(0, Math.min(DONE, n)); save(); renderStep();
  if (rs.step === DONE && was < DONE && rs.yn === 'yes') burst();
  const f = $('#step input, #step textarea, #step .choice, #step .btn'); if (f && was !== rs.step) f.focus({ preventScroll: true });
};
$('#step').addEventListener('input', (e) => {
  if (e.target.id === 'r-name') { rs.name = e.target.value.slice(0, 60); save(); $('[data-act=next]').disabled = !rs.name.trim(); renderPass(); }
  if (e.target.id === 'r-note') { rs.note = e.target.value.slice(0, 200); save(); }
});
$('#step').addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'r-name' && rs.name.trim()) go(1); });
$('#step').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.yn) { rs.yn = b.dataset.yn; save(); $$('[data-yn]').forEach((x) => x.setAttribute('aria-pressed', x === b)); renderPass(); setTimeout(() => go(rs.yn === 'yes' ? 2 : 4), 200); return; }
  if (b.dataset.day) {
    const d = +b.dataset.day; rs.days = rs.days.includes(d) ? rs.days.filter((x) => x !== d) : [...rs.days, d].sort(); save();
    $$('[data-day]').forEach((x) => x.setAttribute('aria-pressed', rs.days.includes(+x.dataset.day))); $('[data-act=next]').disabled = !rs.days.length; return;
  }
  const act = b.dataset.act;
  if (act === 'next') go(rs.step + 1);
  else if (act === 'back') go(rs.step === 4 && rs.yn === 'no' ? 1 : rs.step - 1);
  else if (act === 'edit') go(0);
  else if (act === 'minus' || act === 'plus') { rs.count = Math.max(1, Math.min(12, rs.count + (act === 'plus' ? 1 : -1))); save(); $('#r-count').textContent = rs.count; }
});
renderStep();

/* ---------- 10 wishes float as boitas ---------- */
const SAMPLE = [['Rina mausi', 'May your home always smell of ghee and laughter.'], ['College gang', 'Finally! We’re coming to Puri with dancing shoes.'], ['Bapi', 'Jai Jagannath. Lots of love to both of you.'], ['Lipsa', 'To a lifetime of chhena poda and long walks on the beach.'], ['Office team', 'Congratulations! Save us a seat near the dessert counter.'], ['Nani', 'Stay happy, stay together. Blessings always.']];
let wishes = store.get('wishes', []);
const boatSVG = (k) => `<svg viewBox="0 0 120 80" aria-hidden="true"><path d="M60 8 V52" stroke="${MAROON}" stroke-width="2"/><path d="M62 12 L96 46 H62Z" fill="#fff7ee" stroke="${RED}" stroke-width="1.6"/><path d="M58 18 L34 46 H58Z" fill="${k % 2 ? GOLDL : '#fde3dc'}" stroke="${RED}" stroke-width="1.4"/><path d="M8 52 H112 L96 70 H24Z" fill="${k % 3 ? RED : MAROON}" stroke="${MAROON}" stroke-width="1.5"/><path d="M14 56 H106" stroke="${GOLDL}" stroke-width="2"/><path d="M60 50 q-5 -8 0 -14 q5 6 0 14z" fill="#ffb627"/><ellipse cx="60" cy="74" rx="44" ry="3" fill="#b9783d" opacity=".25"/></svg>`;
const river = $('#river');
const showWish = ([n, t]) => { $('#wish-read').innerHTML = `<div class="bub">“${esc(t)}”<cite>— ${esc(n)}</cite></div>`; };
const renderRiver = () => {
  const all = wishes.map((w) => [...w, true]).concat(SAMPLE.map((w) => [...w, false])).slice(0, 12);
  river.innerHTML = all.map(([n, t, mine], i) => {
    const lane = [12, 40, 66][i % 3], dur = 34 + (i * 7) % 18, delay = -(i * 9.5) % dur;
    return `<button type="button" class="boat${mine ? ' mine' : ''}" data-i="${i}" style="top:${lane}%;animation-duration:${dur}s;animation-delay:${delay}s" aria-label="Wish from ${esc(n)}">${boatSVG(i)}</button>`;
  }).join('');
  river.onclick = (e) => { const b = e.target.closest('.boat'); if (b) showWish(all[+b.dataset.i]); };
  showWish(all[0]);
};
$('#wish-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const t = $('#w-text').value.trim(), n = $('#w-name').value.trim() || guest || 'A guest';
  if (!t) { $('#w-text').focus(); return; }
  wishes.unshift([n, t]); wishes = wishes.slice(0, 20); store.set('wishes', wishes);
  $('#w-text').value = ''; renderRiver(); toast('Your wish is sailing');
});
renderRiver();

/* ---------- 11 hashtag + reveals ---------- */
$('#tag').addEventListener('click', async () => { try { await navigator.clipboard.writeText('#SasankWedsDebapriya'); toast('Hashtag copied'); } catch (e) { toast('#SasankWedsDebapriya'); } });
const ioR = new IntersectionObserver((en) => en.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); ioR.unobserve(e.target); } }), { threshold: 0.12 });
$$('.reveal').forEach((el) => ioR.observe(el));
const ioM = new IntersectionObserver((en) => { if (en[0].isIntersecting) { $('.route-map').classList.add('in'); ioM.disconnect(); } }, { threshold: 0.35 });
ioM.observe($('.route-map'));
}
