'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const P = new URLSearchParams(location.search);
/* real visible height: some mobile browsers (Edge) count their bottom address bar as screen space */
{ const setH = () => document.documentElement.style.setProperty('--appH', Math.round((window.visualViewport?.height || innerHeight)) + 'px');
  setH(); addEventListener('resize', () => { if (scrollY < 40) setH(); }); }
if (P.has('static')) document.documentElement.classList.add('static');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(t._); t._ = setTimeout(() => t.classList.remove('show'), 2400); };
async function api(path, body) {
  const r = await fetch(path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {});
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Something went wrong');
  return j;
}

/* personal greeting: ?to=Rohit */
const guest = (P.get('to') || '').trim().slice(0, 40);
if (guest) $('#rn').value = guest;

/* greeting: Hello ↔ ନମସ୍କାର, message switches language with it */
const GREET = [
  { w: 'Hello', m: guest ? `${guest}, you’re invited` : 'Dear friends and family', od: false },
  { w: 'ନମସ୍କାର', m: guest ? `${guest}, ଆପଣଙ୍କୁ ସାଦର ନିମନ୍ତ୍ରଣ` : 'ପ୍ରିୟ ପରିଜନ ଓ ବନ୍ଧୁଗଣ', od: true },
];
const hello = $('#hello'), helloW = $('#helloW'), guestEl = $('#guest');
function setGreet(g) { helloW.textContent = g.w; guestEl.textContent = g.m; helloW.classList.toggle('odia', g.od); guestEl.classList.toggle('odia', g.od); }
setGreet(GREET[0]);
if (!P.has('static') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let gi = 0;
  setInterval(() => {
    hello.classList.add('out');
    setTimeout(() => {
      gi = (gi + 1) % GREET.length; setGreet(GREET[gi]);
      hello.classList.remove('out'); hello.classList.add('pre');
      void hello.offsetWidth; hello.classList.remove('pre');
    }, 500);
  }, 3800);
}

/* names: letters rise in one by one, then a gold glint keeps passing through */
let delay = .25, li = 0;
$$('.names [data-split]').forEach((el, k) => {
  const txt = el.textContent; el.textContent = '';
  [...txt].forEach(c => {
    const s = document.createElement('span'); s.className = 'ch'; s.textContent = c;
    s.style.setProperty('--d', delay.toFixed(2) + 's'); s.style.setProperty('--i', li++);
    s.style.animationDelay = delay.toFixed(2) + 's'; delay += .07; el.appendChild(s);
  });
  if (k === 0) delay += .5;
});
setTimeout(() => $('.names').classList.add('wave'), (delay + 1) * 1000);

/* centre the italic "&" by its ink, not its letter box */
function centreAmp() {
  const amp = $('.names .amp'), cs = getComputedStyle(amp), cx = document.createElement('canvas').getContext('2d');
  cx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  const m = cx.measureText('&');
  const inkCentre = (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2;
  amp.style.setProperty('--ax', (m.width / 2 - inkCentre).toFixed(1) + 'px');
}
document.fonts.ready.then(centreAmp); addEventListener('resize', centreAmp);

/* varmala: start after the names have arrived */
setTimeout(() => $('.vm').classList.add('go'), 2600);

/* marigold garland across the top of the hero */
const SVGNS = 'http://www.w3.org/2000/svg';
function drawGarland() {
  const svg = $('#garland'); svg.innerHTML = '';
  const W = svg.clientWidth || innerWidth, n = W < 600 ? 2 : W < 1100 ? 3 : 4, seg = W / n, sag = W < 600 ? 34 : 60, beads = W < 600 ? 3 : 4;
  const cols = ['#f29d12', '#f7b733', '#e8850c', '#f7b733'];
  for (let k = 0; k < n; k++) {
    const g = document.createElementNS(SVGNS, 'g'); g.setAttribute('class', 'swag'); g.style.animationDelay = (-k * 1.3) + 's';
    const x0 = k * seg, x1 = x0 + seg, steps = Math.round(seg / 13);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, x = x0 + t * seg, y = 4 + 4 * sag * t * (1 - t);
      if (i % 6 === 3) {
        const l = document.createElementNS(SVGNS, 'ellipse');
        l.setAttribute('cx', x); l.setAttribute('cy', y + 7); l.setAttribute('rx', 3.5); l.setAttribute('ry', 8);
        l.setAttribute('fill', '#5f8f3a'); l.setAttribute('transform', `rotate(${t < .5 ? 30 : -30} ${x} ${y + 7})`); g.appendChild(l);
      }
      const c = document.createElementNS(SVGNS, 'circle');
      c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', 7.5 + (i % 2));
      c.setAttribute('fill', cols[i % 4]); g.appendChild(c);
      const d = document.createElementNS(SVGNS, 'circle');
      d.setAttribute('cx', x - 2); d.setAttribute('cy', y - 2); d.setAttribute('r', 2.4); d.setAttribute('fill', '#ffd77a'); d.setAttribute('opacity', '.8'); g.appendChild(d);
    }
    svg.appendChild(g);
    // tassel hanging at each joint
    const tx = x1, ty = 6;
    if (k < n - 1) {
      const t = document.createElementNS(SVGNS, 'g'); t.setAttribute('class', 'swag'); t.style.animationDelay = (-k * .8) + 's';
      for (let j = 0; j < beads; j++) { const c = document.createElementNS(SVGNS, 'circle'); c.setAttribute('cx', tx); c.setAttribute('cy', ty + 10 + j * 13); c.setAttribute('r', 6 - j * .6); c.setAttribute('fill', j % 2 ? '#f7b733' : '#b8142c'); t.appendChild(c); }
      svg.appendChild(t);
    }
  }
}
drawGarland(); let gT; addEventListener('resize', () => { clearTimeout(gT); gT = setTimeout(drawGarland, 200); });

/* flowing petals over the whole page: marigold, rose and jasmine */
const petals = (() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return { burst() {} };
  const cv = document.createElement('canvas'); cv.className = 'fx'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv);
  const ctx = cv.getContext('2d'); let W, H;
  const size = () => { const r = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * r; cv.height = H * r; ctx.setTransform(r, 0, 0, r, 0, 0); };
  size(); addEventListener('resize', size);
  const ROSE = ['#b8142c', '#cf2a44', '#e2576f'], GOLD = ['#e8850c', '#f29d12', '#f7b733'];
  const steady = () => innerWidth < 900 ? 12 : 22;
  const P = [];
  const rnd = (a, b) => a + Math.random() * (b - a);
  function make(x, y, vx, vy) {
    const r = Math.random(), kind = r < .45 ? 'rose' : r < .8 ? 'gold' : r < .92 ? 'marigold' : 'jasmine';
    return { x, y, vx, vy, kind, c: kind === 'rose' ? ROSE[~~(Math.random() * 3)] : GOLD[~~(Math.random() * 3)],
      s: kind === 'marigold' ? rnd(7, 11) : kind === 'jasmine' ? rnd(5, 7) : rnd(5, 9), rot: rnd(0, 6.3), vr: rnd(-.03, .03),
      flip: rnd(0, 6.3), vf: rnd(.02, .06), sw: rnd(.4, 1.2), sp: rnd(.008, .02), ph: rnd(0, 6.3), g: 0 };
  }
  const spawnTop = () => make(rnd(-40, W), rnd(-60, -10), rnd(.15, .5), rnd(.5, 1.1));
  function burst(n = 40, x = W / 2, y = H / 3) {
    for (let i = 0; i < n; i++) { const a = rnd(-Math.PI * .9, -Math.PI * .1), v = rnd(3, 8), p = make(x, y, Math.cos(a) * v, Math.sin(a) * v); p.g = .12; P.push(p); }
  }
  // opening shower
  for (let i = 0; i < (innerWidth < 900 ? 30 : 55); i++) { const p = spawnTop(); p.y = rnd(-H, -10); p.vy = rnd(1.2, 2.2); P.push(p); }
  function draw(p) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    const fx = Math.cos(p.flip); ctx.scale(Math.max(.25, Math.abs(fx)), 1);
    if (p.kind === 'marigold') {
      for (let i = 0; i < 10; i++) { ctx.rotate(Math.PI / 5); ctx.fillStyle = i % 2 ? '#f29d12' : '#f7b733'; ctx.beginPath(); ctx.ellipse(0, -p.s * .5, p.s * .28, p.s * .55, 0, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#c96a05'; ctx.beginPath(); ctx.arc(0, 0, p.s * .3, 0, 7); ctx.fill();
    } else if (p.kind === 'jasmine') {
      ctx.fillStyle = '#fffaf0';
      for (let i = 0; i < 5; i++) { ctx.rotate(Math.PI * .4); ctx.beginPath(); ctx.ellipse(0, -p.s * .55, p.s * .3, p.s * .6, 0, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#f3c66b'; ctx.beginPath(); ctx.arc(0, 0, p.s * .18, 0, 7); ctx.fill();
    } else {
      ctx.fillStyle = p.c; ctx.globalAlpha = .55 + .4 * Math.abs(fx);
      ctx.beginPath(); ctx.moveTo(0, -p.s); ctx.bezierCurveTo(p.s * .8, -p.s * .6, p.s * .6, p.s * .7, 0, p.s); ctx.bezierCurveTo(-p.s * .6, p.s * .7, -p.s * .8, -p.s * .6, 0, -p.s); ctx.fill();
    }
    ctx.restore();
  }
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(3, (now - last) / 16.7); last = now;
    if (!document.hidden) {
      ctx.clearRect(0, 0, W, H);
      if (P.filter(p => !p.g).length < steady() && Math.random() < .08 * dt) P.push(spawnTop());
      for (let i = P.length - 1; i >= 0; i--) {
        const p = P[i];
        if (p.g) { p.vy += p.g * dt; p.vx *= .985; if (p.vy > 1.4) { p.g = 0; p.vy = rnd(.6, 1.2); } }
        else if (p.vy > 1.2) p.vy -= .005 * dt;
        p.ph += p.sp * dt;
        p.x += (p.vx + Math.sin(p.ph) * p.sw) * dt; p.y += p.vy * dt;
        p.rot += p.vr * dt; p.flip += p.vf * dt;
        if (p.y > H + 30 || p.x > W + 60 || p.x < -80) { P.splice(i, 1); continue; }
        draw(p);
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return { burst };
})();

/* top bar + dock active (dock is always visible on phones) */

const bar = $('#top');
const secs = ['home', 'invite', 'tl', 'venues', 'moments', 'travel', 'games', 'wishes', 'rsvp'].map(id => document.getElementById(id));
addEventListener('scroll', () => {
  bar.classList.toggle('solid', scrollY > 30);
  let cur = 'home'; secs.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .45) cur = s.id; });
  $$('.dock a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + cur));
}, { passive: true });

/* reveal on scroll */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
$$('.rv').forEach(el => io.observe(el));

/* Hata Ganthi — nothing moves until the guest taps.
   1 Welcome: bride & groom walk in before the crowd · 2 Panigrahan: zoom in, hands join
   3 Hata Ganthi: thread comes down and wraps their hands · 4 One bond: knot blooms */
const hg = $('#hg'), steps = $$('#hgSteps li'), hgHint = $('#hgHint'), hgDesc = $('#hgDesc');
const HG_TIME = { 1: 2900, 2: 3500, 3: 2700, 4: 1200 };
const HG_TEXT = [
  ['Tap to welcome the couple', 'Family and friends have gathered. Tap 1 to welcome the bride and groom.'],
  ['Tap for Panigrahan', 'The bride and groom stand before the sacred fire. Tap 2 for Panigrahan.'],
  ['Tap to tie the Hata Ganthi', 'The groom takes the bride’s hand in his. Tap 3 to tie the sacred thread.'],
  ['Tap to seal the bond', 'Their hands are tied with the sacred thread. Tap 4 to seal the bond.'],
  ['', 'Tied before the sacred fire, two families become one.'],
];
let hgCur = 0, hgBusy = false;
function hgPaint() {
  for (let i = 1; i <= 4; i++) hg.classList.toggle('s' + i, hgCur >= i);
  hg.style.setProperty('--p', Math.max(0, hgCur - 1) / 3);
  steps.forEach((li, i) => {
    const n = i + 1, isNext = n === hgCur + 1;
    li.classList.toggle('on', n <= hgCur); li.classList.toggle('next', isNext && !hgBusy);
    li.querySelector('button').disabled = !isNext;
  });
  const [hint, desc] = HG_TEXT[hgCur];
  hgHint.textContent = hgBusy ? '' : hint; hgDesc.textContent = desc;
}
function hgNext() {
  if (hgBusy || hgCur >= 4) return;
  hgCur++; hgBusy = true; hgPaint();
  if (hgCur === 3) setTimeout(() => navigator.vibrate?.(30), 1300);
  if (hgCur === 4) setTimeout(() => { const r = $('.hg-flower').getBoundingClientRect(); petals.burst(32, r.left + r.width / 2, r.top + r.height / 2); }, 300);
  setTimeout(() => { hgBusy = false; hgPaint(); }, HG_TIME[hgCur]);
}
function hgReset() {
  hgCur = 0; hgBusy = false;
  hg.classList.add('reset'); hgPaint(); void hg.offsetWidth; hg.classList.remove('reset'); hgPaint();
}
$$('#hgSteps button').forEach(b => b.onclick = () => { if (+b.dataset.step === hgCur + 1) hgNext(); });
$('.hg-stage').addEventListener('click', e => { if (!e.target.closest('.hg-replay')) hgNext(); });
$('#hgReplay').onclick = e => { e.stopPropagation(); hgReset(); };
if (P.has('static')) hgCur = 4;
hgPaint();

/* An Odia wedding: tap through the rituals (nothing auto-advances) */
const RIT = [
  [0, 'ନିର୍ବନ୍ଧ', 'Nirbandha (Engagement)', 'rings', 'The two families formally fix the match and the date, and exchange gifts and blessings.', 'Ours · 29 Nov ’26 ✓'],
  [0, 'ଜାଇ ଅନୁକୂଳ', 'Jayee Anukula (Wedding announcement)', 'card', 'Preparations formally begin: the wedding is announced and the invitations go out.'],
  [0, 'ଦିଆ ମଙ୍ଗୁଳା', 'Diya Mangula (Temple offering)', 'diya', 'The bride’s bangles, sindoor and saree are offered at the Goddess’s temple for her blessings.'],
  [0, 'ମଙ୍ଗନ', 'Mangana (Turmeric ceremony)', 'haldi', 'A day before the wedding, the women of the family bathe the bride in turmeric paste.', 'Ours · Haldi, 28 Jan 11 AM'],
  [1, 'ବରାନୁଗମନ', 'Baranugaman (Groom’s arrival)', 'baraat', 'The groom arrives with music and his family, and the bride’s family welcomes them.', 'Ours · 29 Jan, 2 PM'],
  [1, 'କନ୍ୟାଦାନ', 'Kanyadana (Giving away the bride)', 'give', 'The bride’s father places her hand in the groom’s, trusting him to care for her always.', 'Ours · 29 Jan, 4 PM'],
  [1, 'ହାତଗଣ୍ଠି', 'Hata Ganthi (Tying of hands)', 'knot', 'Also called Panigrahan. Their hands are tied with a sacred thread, and two families become one.', 'Ours · 29 Jan, 4 PM', 1],
  [1, 'ସପ୍ତପଦୀ', 'Saptapadi (Seven steps)', 'steps', 'Seven steps around the sacred fire, over seven small mounds of rice, with seven promises.'],
  [1, 'ଖଇ ପୋଡ଼ା', 'Khai Pora (Puffed-rice offering)', 'khai', 'Puffed rice (khai), a sign of plenty, is offered to the sacred fire. Also called Laja Homa.'],
  [2, 'ଚଉଠି', 'Chauthi (Fourth-day puja)', 'home', 'On the fourth day, a puja at the groom’s home completes the wedding rituals.'],
];
const RIT_PH = ['Before the wedding', 'The wedding day', 'After the wedding'];
const ritLine = $('#ritLine');
RIT.forEach((r, i) => ritLine.insertAdjacentHTML('beforeend', `<li><button type="button" aria-label="${r[2]}"><i>${i + 1}</i></button></li>`));
const ritDots = $$('#ritLine li');
let ritCur = 0;
function ritShow(i, dir = 1) {
  ritCur = Math.max(0, Math.min(RIT.length - 1, i));
  const [ph, od, en, ico, desc, when, play] = RIT[ritCur], body = $('#ritBody');
  ritDots.forEach((li, k) => { li.classList.toggle('on', k === ritCur); li.classList.toggle('done', k < ritCur); });
  $('#rit').style.setProperty('--p', ritCur / (RIT.length - 1));
  $$('.rit-phases span').forEach((el, k) => el.classList.toggle('on', k === ph));
  body.classList.remove('swap'); body.style.setProperty('--dir', dir); void body.offsetWidth; body.classList.add('swap');
  $('#ritIco').innerHTML = `<svg viewBox="0 0 120 120">${window.RIT_ART[ico]}</svg>`; $('#ritIco').dataset.art = ico;
  $('#ritPh').textContent = when || (innerWidth < 600 ? ['Before', 'Wedding day', 'After'][ph] : RIT_PH[ph]); $('#ritPh').classList.toggle('ours', !!when);
  $('#ritPh').classList.toggle('done', /✓/.test(when || ''));
  { const [nm, gl] = en.split(' ('); $('#ritOd').textContent = od; $('#ritEn').innerHTML = gl ? `${nm} <small class="gl">(${gl}</small>` : nm; }
  $('#ritDesc').innerHTML = desc + (play ? ' <a class="rit-play" href="#play">Perform it below ↓</a>' : '');
  $('#ritCount').textContent = `${ritCur + 1} / ${RIT.length}`;
  $('#ritPrev').disabled = ritCur === 0; $('#ritNext').disabled = ritCur === RIT.length - 1;
}
ritDots.forEach((li, k) => li.querySelector('button').onclick = () => ritShow(k, k >= ritCur ? 1 : -1));
$('#ritPrev').onclick = () => ritShow(ritCur - 1, -1);
$('#ritNext').onclick = () => ritShow(ritCur + 1, 1);
/* swipe the ritual card: it follows your finger, then moves to the next / previous ritual */
{ const card = $('#rit'), b = $('#ritBody'); let x0 = null, y0 = 0, dx = 0, horiz = null;
  card.addEventListener('touchstart', e => { if (e.target.closest('#ritLine')) return; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = 0; horiz = null; b.style.transition = 'none'; }, { passive: true });
  card.addEventListener('touchmove', e => {
    if (x0 === null) return;
    const mx = e.touches[0].clientX - x0, my = e.touches[0].clientY - y0;
    if (horiz === null && (Math.abs(mx) > 8 || Math.abs(my) > 8)) horiz = Math.abs(mx) > Math.abs(my);
    if (!horiz) return;
    const edge = (ritCur === 0 && mx > 0) || (ritCur === RIT.length - 1 && mx < 0);
    dx = edge ? mx * .25 : mx; b.style.transform = `translateX(${dx}px)`; b.style.opacity = String(1 - Math.min(.5, Math.abs(dx) / 500));
  }, { passive: true });
  card.addEventListener('touchend', () => {
    if (x0 === null) return; x0 = null;
    b.style.transition = 'transform .25s ease, opacity .25s ease'; b.style.transform = ''; b.style.opacity = '';
    if (horiz && Math.abs(dx) > 50) { const d = dx < 0 ? 1 : -1, n = ritCur + d; if (n >= 0 && n < RIT.length) { ritShow(n, d); card.classList.add('swiped'); } }
  });
}
/* hold the card at its tallest ritual so the screen never jumps */
function ritFit() {
  const body = $('#ritBody'), keep = ritCur; body.style.minHeight = '';
  let m = 0; for (let i = 0; i < RIT.length; i++) { ritShow(i); m = Math.max(m, body.offsetHeight); }
  body.style.minHeight = m + 'px'; ritShow(keep);
}
ritFit(); document.fonts?.ready.then(ritFit);
{ let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(ritFit, 200); }); }

/* countdown */
const T = new Date('2027-01-29T16:00:00+05:30').getTime();
const pad = n => String(n).padStart(2, '0');
function setNum(id, v) { const el = $(id); if (el.textContent === v) return; el.textContent = v; el.classList.remove('roll'); void el.offsetWidth; el.classList.add('roll'); }
function tick() {
  const d = Math.max(0, T - Date.now()) / 1000;
  setNum('#cd-d', String(Math.floor(d / 86400))); setNum('#cd-h', pad(Math.floor(d % 86400 / 3600)));
  setNum('#cd-m', pad(Math.floor(d % 3600 / 60))); setNum('#cd-s', pad(Math.floor(d % 60)));
}
tick(); setInterval(tick, 1000);

/* celebrations planner: timeline → event → place on the map (tap-driven) */
const PLACES = {
  puri: { name: 'Hotel Golden Palace Rivera', addr: 'Marine Drive Road, Puri', img: 'img/puri-sunrise.webp', pin: 'pinPuri',
    copy: 'Hotel Golden Palace Rivera, Marine Drive Road, Puri, Odisha', map: 'https://www.google.com/maps/dir/?api=1&destination=Hotel+Golden+Palace+Rivera%2C+Marine+Drive+Road%2C+Puri%2C+Odisha' },
  bbsr: { name: 'RC Convention', addr: 'Bhubaneswar', img: 'img/bhubaneswar.webp', pin: 'pinBbsr',
    copy: 'RC Convention, Bhubaneswar, Odisha', map: 'https://www.google.com/maps/dir/?api=1&destination=RC+Convention%2C+Bhubaneswar%2C+Odisha' },
  home: { name: 'Versa Rivera Apartments', addr: 'Home · with family', img: '', pin: '',
    copy: 'Versa Rivera Apartments', map: 'https://www.google.com/maps/dir/?api=1&destination=Versa+Rivera+Apartments' },
};
const DAYS = [['28', 'Thu', 'Haldi · Sangeet'], ['29', 'Fri', 'Wedding day'], ['31', 'Sun', 'Reception']];
const EVS = [
  { k: 'mangal', day: 0, t: 'All day', ts: 'All day', en: 'Mangalakrutya', od: 'ମଙ୍ଗଳକୃତ୍ୟ', art: 'mangal', place: 'home',
    desc: 'Pre-wedding rituals and blessings at home with family.', s: '2027-01-28T00:00', e: '2027-01-29T00:00' },
  { k: 'haldi', day: 0, t: '11:00 AM onwards', ts: '11 AM', en: 'Haldi', od: 'ହଳଦୀ', art: 'haldi', place: 'puri',
    desc: 'Turmeric, laughter and blessings for the bride and groom. Wear something yellow!', s: '2027-01-28T11:00', e: '2027-01-28T14:00' },
  { k: 'sangeet', day: 0, t: '6:00 PM onwards', ts: '6 PM', en: 'Mehendi & Sangeet', short: 'Mehendi · Sangeet', od: 'ମେହେନ୍ଦି ଓ ସଙ୍ଗୀତ', art: 'mehendi', place: 'puri',
    desc: 'Henna for the bride and an evening of music and dance with both families.', s: '2027-01-28T18:00', e: '2027-01-28T20:30' },
  { k: 'pool', day: 0, t: '8:30 PM onwards', ts: '8:30 PM', en: 'Pool Party, DJ & Dinner', short: 'Pool party', od: '', art: 'party', place: 'puri',
    desc: 'Dance by the pool with a DJ, followed by dinner under the stars.', s: '2027-01-28T20:30', e: '2027-01-29T00:00' },
  { k: 'baran', day: 1, t: '2:00 PM', ts: '2 PM', en: 'Baranugaman', od: 'ବରାନୁଗମନ', art: 'baraat', place: 'puri',
    desc: 'The groom’s procession arrives with music and dancing, and a warm welcome from the bride’s family.', s: '2027-01-29T14:00', e: '2027-01-29T16:00' },
  { k: 'wed', day: 1, t: '4:00 PM', ts: '4 PM', en: 'Marriage & Panigrahan', short: 'Marriage', od: 'ପାଣିଗ୍ରହଣ', art: 'knot', place: 'puri', main: 1,
    desc: 'The sacred vows. Hands are joined, the Hata Ganthi is tied, and two families become one.', s: '2027-01-29T16:00', e: '2027-01-29T19:00' },
  { k: 'dinner', day: 1, t: '7:00 PM onwards', ts: '7 PM', en: 'Dinner', od: 'ଭୋଜି', art: 'feast', place: 'puri',
    desc: 'An evening of food and celebration by the sea.', s: '2027-01-29T19:00', e: '2027-01-29T23:00' },
  { k: 'recep', day: 2, t: '7:30 PM', ts: '7:30 PM', en: 'Reception', od: 'ପ୍ରୀତିଭୋଜ', art: 'stage', place: 'bbsr', main: 1,
    desc: 'Celebrate the newlyweds with dinner and dancing in Bhubaneswar.', s: '2027-01-31T19:30', e: '2027-01-31T23:00' },
];
const evTime = v => new Date(v + ':00+05:30').getTime();
const tl = $('#tl');
tl.innerHTML = DAYS.map(([d, wd, lab], di) => `<div class="tl-day" data-day="${di}"><div class="tl-date" role="button" tabindex="0"><b>${d}</b><span>${wd} · Jan</span><small>${lab}</small></div><div class="tl-evs" data-head="${wd} ${d} Jan · ${EVS.filter(e => e.day === di).length} ${EVS.filter(e => e.day === di).length > 1 ? 'events' : 'event'}">${
  EVS.map((e, i) => e.day !== di ? '' : `<button type="button" role="tab" class="tl-ev${e.main ? ' main' : ''}" data-i="${i}"><i></i><b>${e.ts}</b><span>${e.short || e.en}</span></button>`).join('')}</div></div>`).join('');
const tlBtns = [...$$('.tl-ev')], pev = $('#pev');
let evCur = -1, noDrive = false, driving = 0;
function evStatus(e) {
  const now = Date.now(), s = evTime(e.s), en = evTime(e.e);
  if (now >= s && now < en) return ['Happening now', 'live'];
  if (now >= en) return ['Celebrated ✓', 'done'];
  const days = Math.ceil((s - now) / 864e5);
  return [days <= 1 ? (new Date(s).toDateString() === new Date().toDateString() ? 'Today' : 'Tomorrow') : `In ${days} days`, 'soon'];
}
function drive(fromPin, toPin) {
  const road = $('#mRoad'), car = $('#mCar'), L = road.getTotalLength();
  const fwd = fromPin === 'pinBbsr'; // road path runs Bhubaneswar → Puri
  const t0 = performance.now(), dur = 1600, run = ++driving;
  car.setAttribute('opacity', 1);
  (function step(t) {
    const k = Math.min(1, (t - t0) / dur), ease = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    const at = (fwd ? ease : 1 - ease) * L, p = road.getPointAtLength(at), q = road.getPointAtLength(Math.min(L, at + 1));
    const ang = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI;
    car.setAttribute('transform', `translate(${p.x} ${p.y - 6}) scale(${fwd ? 1 : -1} 1)`);
    if (run !== driving) return;
    if (k < 1) requestAnimationFrame(step); else setTimeout(() => { if (run === driving) car.setAttribute('opacity', 0); }, 700);
  })(t0);
}
function showEv(i) {
  i = Math.max(0, Math.min(EVS.length - 1, i));
  if (i === evCur) return;
  const prev = EVS[evCur], e = EVS[i], P = e.place && PLACES[e.place];
  $$('.tl-day').forEach(d => d.classList.toggle('on', +d.dataset.day === e.day));
  tlBtns.forEach(b => { const k = +b.dataset.i; b.classList.toggle('on', k === i); b.classList.toggle('past', evStatus(EVS[k])[1] === 'done'); b.setAttribute('aria-selected', k === i); });
  $('#plan').style.setProperty('--p', i / (EVS.length - 1));
  { const tb = tlBtns.find(b => +b.dataset.i === i), r = tb.getBoundingClientRect(), R = tl.getBoundingClientRect();
    if (tl.scrollWidth > tl.clientWidth) tl.scrollBy({ left: r.left + r.width / 2 - (R.left + R.width / 2), behavior: evCur < 0 ? 'auto' : 'smooth' }); }
  pev.classList.remove('swap'); void pev.offsetWidth; pev.classList.add('swap'); pev.classList.toggle('main', !!e.main);
  $('#pevArt').innerHTML = `<svg viewBox="0 0 120 120">${window.RIT_ART[e.art]}</svg>`; $('#pevArt').dataset.art = e.art;
  $('#pevWhen').textContent = `${DAYS[e.day][1]} ${DAYS[e.day][0]} Jan · ${e.t}`;
  const [st, cls] = evStatus(e); $('#pevStatus').textContent = st; $('#pevStatus').className = 'pev-status ' + cls;
  $('#pevEn').textContent = e.en; $('#pevOd').textContent = e.od; $('#pevDesc').textContent = e.desc;
  $('#pevPlace').innerHTML = P
    ? `${P.img ? `<img src="${P.img}" alt="" width="44" height="44" loading="lazy">` : '<span class="pev-home">⌂</span>'}<div><b>${P.name}</b><span>${P.addr}</span></div>`
    : e.note ? `<span class="pev-home">✦</span><div><b>${e.note}</b><span>We’ll update this page with the details</span></div>`
    : `<span class="pev-home">⌂</span><div><b>With family, at home</b><span>Time and place to be shared soon</span></div>`;
  const I = {
    dir: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l18-8-8 18-2-8z"/></svg>',
    copy: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 012-2h10"/></svg>',
    cal: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4M12 13v5M9.5 15.5h5"/></svg>' };
  $('#pevActs').innerHTML = (P ? `<a class="btn btn-red btn-sm pa" target="_blank" rel="noopener" href="${P.map}">${I.dir}<span>Directions</span></a><button type="button" class="btn btn-ghost btn-sm pa" data-copy="${P.copy}">${I.copy}<span>Copy</span></button>` : '')
    + `<button type="button" class="btn btn-ghost btn-sm pa" data-ics="${e.k}">${I.cal}<span>Calendar</span></button>`;
  $('#pevCount').textContent = `${i + 1} / ${EVS.length}`;
  const sc = $('#pevSwipeN'); if (sc) sc.textContent = `${i + 1} / ${EVS.length}`;
  $('#pevPrev').disabled = i === 0; $('#pevNext').disabled = i === EVS.length - 1;
  // map: highlight the venue, draw the route and drive the car when the city changes
  $$('.m-pin').forEach(p => p.classList.toggle('on', !!(P && P.pin) && p.id === P.pin));
  $('#venues').classList.toggle('none', !(P && P.pin));
  const pp = prev && prev.place && PLACES[prev.place];
  const moved = !!(P && pp && P.pin && pp.pin && pp.pin !== P.pin);
  $('#venues').classList.toggle('route', moved || e.place === 'bbsr');
  if (moved && !noDrive) drive(pp.pin, P.pin);
  const dir = p => `<a class="btn btn-red btn-sm map-go" target="_blank" rel="noopener" href="${p.map}"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 11l18-8-8 18-2-8z"/></svg>Get directions</a>`;
  const FOOT = { puri: ['By the sea in Puri', 'Haldi, Sangeet & pool party on 28 Jan, and the wedding on 29 Jan'], bbsr: ['In the temple city, Bhubaneswar', 'about 60 km (1½ h) from Puri, reception on 31 Jan'], home: ['At home, with family', 'Mangalakrutya on 28 Jan'] };
  $('#mapFoot').innerHTML = P
    ? `<div><b>${FOOT[e.place][0]}</b><span>${P.name} · ${FOOT[e.place][1]}</span></div>${dir(P)}`
    : `<div><b>Puri &amp; Bhubaneswar</b><span>Wedding in Puri on 29 Jan · reception in Bhubaneswar on 31 Jan</span></div><div class="map-gos">${dir(PLACES.puri).replace('Get directions', 'Puri')}${dir(PLACES.bbsr).replace('Get directions', 'Bhubaneswar')}</div>`;
  evCur = i;
}
tlBtns.forEach(b => b.onclick = () => showEv(+b.dataset.i));
/* phones: tapping a day tab opens that day's main (or first) event */
$$('.tl-date').forEach(d => { const day = +d.parentNode.dataset.day, go = () => { const ev = EVS.findIndex(e => e.day === day && e.main); showEv(ev >= 0 ? ev : EVS.findIndex(e => e.day === day)); };
  d.addEventListener('click', go); d.addEventListener('keydown', k => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); go(); } }); });
$('#pevPrev').onclick = () => showEv(evCur - 1);
$('#pevNext').onclick = () => showEv(evCur + 1);
// tapping a pin opens that place's main event and always drives the car in from the other city
$$('.m-pin').forEach(p => p.addEventListener('click', () => {
  const i = EVS.findIndex(e => e.place && PLACES[e.place].pin === p.id && (p.id !== 'pinPuri' || e.main));
  noDrive = true; showEv(i); noDrive = false;
  $('#venues').classList.add('route');
  drive(p.id === 'pinPuri' ? 'pinBbsr' : 'pinPuri', p.id);
}));
{ let x0 = null, y0 = 0, dx = 0, horiz = null;
  const parts = () => [pev.querySelector('.pev-art'), pev.querySelector('.pev-txt')];
  pev.addEventListener('touchstart', e => { if (e.target.closest('a,button')) return; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = 0; horiz = null; parts().forEach(n => n.style.transition = 'none'); }, { passive: true });
  pev.addEventListener('touchmove', e => {
    if (x0 === null) return;
    const mx = e.touches[0].clientX - x0, my = e.touches[0].clientY - y0;
    if (horiz === null && (Math.abs(mx) > 8 || Math.abs(my) > 8)) horiz = Math.abs(mx) > Math.abs(my);
    if (!horiz) return;
    const edge = (evCur === 0 && mx > 0) || (evCur === EVS.length - 1 && mx < 0);
    dx = edge ? mx * .25 : mx; parts().forEach(n => { n.style.transform = `translateX(${dx}px)`; n.style.opacity = String(1 - Math.min(.5, Math.abs(dx) / 500)); });
  }, { passive: true });
  pev.addEventListener('touchend', () => {
    if (x0 === null) return; x0 = null;
    parts().forEach(n => { n.style.transition = 'transform .25s ease, opacity .25s ease'; n.style.transform = ''; n.style.opacity = ''; });
    if (horiz && Math.abs(dx) > 50) { const n = evCur + (dx < 0 ? 1 : -1); if (n >= 0 && n < EVS.length) { showEv(n); pev.classList.add('swiped'); } }
  });
}
{ // open the next event still to come; before the wedding week, open the wedding itself
  const now = Date.now(), nxt = EVS.findIndex(e => evTime(e.e) > now);
  showEv(now < evTime('2027-01-28T00:00') ? EVS.findIndex(e => e.k === 'wed') : nxt < 0 ? EVS.length - 1 : nxt); }
/* one fixed size for the event card and the map strip: measured at the tallest event, so browsing never resizes them */
function pevFit() {
  const keep = evCur, foot = $('#mapFoot'), txt = pev.querySelector('.pev-txt');
  pev.style.minHeight = ''; foot.style.minHeight = ''; txt.style.minHeight = ''; tl.style.minHeight = '';
  let h = 0, f = 0, t = 0, d = 0;
  for (let i = 0; i < EVS.length; i++) { evCur = -1; showEv(i); h = Math.max(h, pev.offsetHeight); f = Math.max(f, foot.offsetHeight); t = Math.max(t, txt.offsetHeight); d = Math.max(d, tl.offsetHeight); }
  // the dates + events box keeps the busiest day's height, so a one-event day doesn't pull the card up
  tl.style.minHeight = d + 'px';
  // the text area always takes the longest event's height, so the venue row and buttons never move
  txt.style.minHeight = t + 'px';
  pev.style.minHeight = h + 'px'; foot.style.minHeight = f + 'px';
  evCur = -1; showEv(keep);
}
pevFit(); document.fonts?.ready.then(pevFit);
{ let t, w = innerWidth; addEventListener('resize', () => { if (innerWidth === w) return; w = innerWidth; clearTimeout(t); t = setTimeout(pevFit, 200); }); }

/* add to calendar (.ics) */
const PURI = 'Hotel Golden Palace Rivera, Marine Drive Road, Puri';
const EV = {
  mangal: { t: 'Mangalakrutya · Sasank & Debapriya', s: '20270128', e: '20270129', allday: 1, l: 'Versa Rivera Apartments' },
  haldi: { t: 'Haldi · Sasank & Debapriya', s: '20270128T053000Z', e: '20270128T083000Z', l: PURI },
  sangeet: { t: 'Mehendi & Sangeet · Sasank & Debapriya', s: '20270128T123000Z', e: '20270128T150000Z', l: PURI },
  pool: { t: 'Pool Party, DJ & Dinner · Sasank & Debapriya', s: '20270128T150000Z', e: '20270128T183000Z', l: PURI },
  baran: { t: 'Baranugaman · Sasank & Debapriya', s: '20270129T083000Z', e: '20270129T103000Z', l: PURI },
  wed: { t: 'Marriage & Panigrahan · Sasank & Debapriya', s: '20270129T103000Z', e: '20270129T133000Z', l: PURI },
  dinner: { t: 'Wedding dinner · Sasank & Debapriya', s: '20270129T133000Z', e: '20270129T170000Z', l: PURI },
  recep: { t: 'Reception · Sasank & Debapriya', s: '20270131T140000Z', e: '20270131T173000Z', l: 'RC Convention, Bhubaneswar' }
};
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-ics]'); if (!b) return;
  const k = b.dataset.ics, e = EV[k];
  const when = e.allday ? `DTSTART;VALUE=DATE:${e.s}\r\nDTEND;VALUE=DATE:${e.e}` : `DTSTART:${e.s}\r\nDTEND:${e.e}`;
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SasankDebapriya//Wedding//EN', 'BEGIN:VEVENT',
    `UID:${k}@sasankdebapriya.lyfai.me`, 'DTSTAMP:20261210T000000Z', when, `SUMMARY:${e.t}`,
    `LOCATION:${e.l.replace(/,/g, '\\,')}`, 'URL:https://sasankdebapriya.lyfai.me/', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = k + '.ics';
  document.body.appendChild(a); a.click(); a.remove();
  toast('Opening your calendar…');
});

/* copy address */
document.addEventListener('click', async ev => {
  const b = ev.target.closest('[data-copy]'); if (!b) return;
  try { await navigator.clipboard.writeText(b.dataset.copy); toast('Address copied'); }
  catch { toast(b.dataset.copy); }
});


/* ===== RSVP ===== */
$$('.opts').forEach(g => g.addEventListener('click', e => {
  const o = e.target.closest('.opt'); if (!o) return;
  if (g.hasAttribute('data-single')) g.querySelectorAll('.opt').forEach(x => x.classList.toggle('on', x === o)); else o.classList.toggle('on');
}));
let gc = 2; const setG = n => { gc = Math.min(10, Math.max(1, n)); $('#gc').textContent = gc; };
$('#minus').onclick = () => setG(gc - 1); $('#plus').onclick = () => setG(gc + 1);

function showDone(r) {
  const name = (r.name || '').split(' ')[0];
  $('#okH').textContent = `See you there, ${name}!`;
  $('#okP').textContent = `We’ve saved your reply for ${r.guests} ${r.guests > 1 ? 'guests' : 'guest'}. You can change it any time.`;
  $('#rsvpCard').classList.add('done');
}
const prev = JSON.parse(localStorage.getItem('sd-rsvp') || 'null');
if (prev) {
  showDone(prev);
  $('#rn').value = prev.name || ''; $('#rp').value = prev.phone || ''; $('#rm').value = prev.note || '';
  setG(prev.guests || 1);
  $$('#days .opt').forEach(o => o.classList.toggle('on', (prev.days || []).includes(o.dataset.v)));
  $$('#stay .opt').forEach(o => o.classList.toggle('on', o.dataset.v === prev.stay));
}
$('#rsvpEdit').onclick = () => $('#rsvpCard').classList.remove('done');

$('#rsvpForm').onsubmit = async e => {
  e.preventDefault();
  const r = {
    id: prev && prev.id || undefined,
    name: $('#rn').value.trim(), phone: $('#rp').value.trim(), note: $('#rm').value.trim(),
    attending: 'yes',
    days: $$('#days .on').map(o => o.dataset.v),
    guests: gc, stay: $('#stay .on').dataset.v, invitedAs: guest || undefined
  };
  if (!r.days.length) { toast('Please pick at least one day'); return; }
  const btn = $('#rsvpBtn'); btn.disabled = true; btn.textContent = 'Sending…';
  try {
    const res = await api('/api/rsvp', r);
    r.id = res.id; localStorage.setItem('sd-rsvp', JSON.stringify(r));
    showDone(r); setTimeout(() => petals.burst(60), 500); $('#rsvpCard').scrollIntoView({ behavior: 'smooth', block: 'center' });
  } catch (err) {
    toast(err.message + ' — please call or WhatsApp us below');
  } finally { btn.disabled = false; btn.textContent = 'I’m coming!'; }
};

/* ===== WISHES ON THE SEA =====
   Every boat carries its wish (name + message), always readable. Boats sail in lanes;
   inside a lane they keep a fixed gap, so they never overlap, and they never stop. */
const BOAT = `<svg class="hull" viewBox="0 12 90 24" aria-hidden="true"><path d="M2 14h86L74 34H16Z" fill="#fffdf9"/><path d="M2 14h86l-2 4H4Z" fill="#e8d6bd"/><path d="M10 21h70" stroke="#b8142c" stroke-width="2.6"/><path d="M14 27h62" stroke="#d99a1e" stroke-width="1.6"/><circle cx="24" cy="21" r="0"/></svg>`;
const sea = $('#sea'), wall = $('#wall'), laneBox = $('#seaLanes');
const PHONE = innerWidth < 600;
const MAX_BOATS = PHONE ? 9 : 15;
const N_LANES = PHONE ? 2 : 3;
const SPEED = PHONE ? [16, 22, 19] : [24, 32, 28];       // px per second, per lane (far → near)
const GAP = PHONE ? 46 : 90;                             // space between boats in a lane
const lanes = Array.from({ length: N_LANES }, () => []);
let seaW = 0;
function laneGeom() {
  const H = sea.clientHeight, top = PHONE ? 40 : 76, bottom = PHONE ? 70 : 92;
  const step = (H - top - bottom) / N_LANES;
  return Array.from({ length: N_LANES }, (_, i) => Math.round(top + step * (i + 1)));   // water line of each lane
}
let laneY = [];
function paintLanes() {
  seaW = sea.clientWidth; laneY = laneGeom();
  laneBox.innerHTML = laneY.map((y, i) => `<div class="lane-water l${i}" style="top:${y - 14}px"></div>`).join('');
  lanes.forEach((L, i) => L.forEach(bt => { bt.el.style.top = laneY[i] + 'px'; bt.w = bt.el.offsetWidth; }));
}
// wishes waiting for a boat: only MAX_BOATS sail at once, so they take turns. A boat that sails off
// one edge comes back carrying the next waiting wish, and its own wish joins the end of the queue.
const waiting = [];
const markLong = el => requestAnimationFrame(() => { const sp = el.querySelector('.tag span'); el.classList.toggle('long', !!sp && sp.scrollHeight > sp.clientHeight + 2); });
function nextWish(b) {
  if (!waiting.length || b.held) return;
  waiting.push(b.wish); b.wish = waiting.shift();
  b.el.querySelector('.tag').innerHTML = `<b>${esc(b.wish.name)}</b><span>${esc(b.wish.text)}</span>`;
  b.el.classList.remove('new', 'long', 'open'); b.open = false;
  b.w = b.el.offsetWidth; markLong(b.el);
}
function makeBoat(w, isNew) {
  const el = document.createElement('div'); el.className = 'boat' + (isNew ? ' new' : '');
  el.innerHTML = `<div class="boat-in"><div class="tag"><b>${esc(w.name)}</b><span>${esc(w.text)}</span></div><i class="mast"></i>${BOAT}</div>`;
  // the lane with the most free room on the left gets the next boat
  let li = 0, best = -Infinity;
  lanes.forEach((L, i) => { const room = L.length ? Math.min(...L.map(b => b.x)) : 1e6; if (room > best) { best = room; li = i; } });
  el.style.top = laneY[li] + 'px'; el.style.zIndex = 2 + li;
  el.classList.add('ln' + li);
  sea.appendChild(el);
  const bt = { el, w: el.offsetWidth, x: 0, lane: li, wish: w };
  // long wishes are cut to a few lines: mark them so a "more" hint shows
  markLong(el);
  const L = lanes[li];
  if (isNew) bt.x = Math.min(seaW * .5 - bt.w / 2, (L.length ? Math.min(...L.map(b => b.x)) : seaW) - bt.w - GAP);
  else bt.x = L.length ? Math.min(...L.map(b => b.x)) - bt.w - GAP : seaW * (.08 + li * .22);
  L.push(bt);
  el.querySelector('.boat-in').style.animationDelay = (-(L.length * 1.3 + li)) + 's';
  el.style.transform = `translate3d(${bt.x}px,-100%,0)`;
  // keep the sea from filling up: drop the oldest boat
  const all = lanes.flat(); if (all.length > MAX_BOATS) { const old = all.find(b => b !== bt); old.el.remove(); lanes[old.lane].splice(lanes[old.lane].indexOf(old), 1); if (old.wish !== WELCOME) waiting.unshift(old.wish); }
}
// on first load, spread each lane across the screen so the sea looks full straight away
function spread() {
  lanes.forEach((L, i) => {
    let x = seaW * (i % 2 ? .62 : .2) + i * 40;
    L.forEach(b => { b.x = x; x -= b.w + GAP; });
    // wrap boats that start too far left back onto the right side, keeping order and gaps
    L.forEach(b => { if (b.x < -b.w) { const maxX = Math.max(...L.map(o => o.x)); const maxB = L.find(o => o.x === maxX); if (maxX + maxB.w + GAP < seaW * 1.6) b.x = maxX + maxB.w + GAP; } });
  });
}
let seaLast = 0, running = false, seaBoost = 0, seaHolding = false;
function wrapBack(L) {
  for (let n = 0; n < L.length; n++) {
    const left = L.reduce((a, b) => (b.x < a.x ? b : a)), right = L.reduce((a, b) => (b.x > a.x ? b : a));
    if (left === right || left.x + left.w > -40) return;
    const room = right.x + right.w + GAP; if (room > seaW + 20) return;
    if (left.open) { left.open = false; left.el.classList.remove('open'); }
    nextWish(left); left.x = Math.max(room, seaW + 20);
  }
}
function seaTick(t) {
  const dt = Math.min(.05, (t - seaLast) / 1000 || 0); seaLast = t;
  lanes.forEach((L, i) => {
    if (seaHolding) { L.forEach(b => { b.el.style.transform = `translate3d(${b.x.toFixed(1)}px,-100%,0)`; }); return; } // finger on the sea: boats wait and follow it
    if (L.some(b => b.held)) return; // a stopped boat holds its lane, so nothing bumps into it
    for (const b of L) {
      b.x += (SPEED[i] + seaBoost) * dt;
      if (b.x > seaW + 30 && b.open) { b.open = false; b.el.classList.remove('open'); } // closes as it sails off
      if (b.x > seaW + 30) { nextWish(b); const minX = Math.min(...L.map(o => o.x)); b.x = Math.min(-b.w - 10, minX - b.w - GAP); }
      b.el.style.transform = `translate3d(${b.x.toFixed(1)}px,-100%,0)`;
    }
    if (SPEED[i] + seaBoost < 0) wrapBack(L);
  });
  seaBoost *= Math.pow(0.25, dt); if (Math.abs(seaBoost) < 1) seaBoost = 0; // the push fades back to a gentle sail
  if (running) requestAnimationFrame(seaTick);
}
const seaIO = new IntersectionObserver(es => es.forEach(e => {
  const go = e.isIntersecting && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (go && !running) { running = true; seaLast = performance.now(); requestAnimationFrame(seaTick); } else if (!go) running = false;
}), { rootMargin: '100px' });
seaIO.observe(sea);
// swipe/drag the sea to push the boats along faster (vertical drags still scroll the page)
{
  let sx = 0, sy = 0, lx = 0, lt = 0, v = 0, dragging = false, decided = false, id = null;
  sea.addEventListener('dragstart', e => e.preventDefault()); // no native image drag stealing the gesture
  sea.addEventListener('pointerdown', e => { try { sea.setPointerCapture(e.pointerId); } catch {} id = e.pointerId; sx = lx = e.clientX; sy = e.clientY; lt = performance.now(); v = 0; dragging = true; decided = false; seaHolding = true; seaBoost = 0; });
  sea.addEventListener('pointermove', e => {
    if (!dragging || e.pointerId !== id) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (!decided) { if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; decided = true; if (Math.abs(dy) > Math.abs(dx)) { dragging = false; seaHolding = false; return; } sea.classList.add('dragging'); }
    const now = performance.now(), step = e.clientX - lx;
    lanes.forEach(L => { if (L.some(b => b.held)) return; L.forEach(b => { b.x += step; }); if (step < 0) wrapBack(L); }); // follow the finger, both ways
    v = step / Math.max(1, now - lt) * 1000; lx = e.clientX; lt = now;
  });
  const end = e => {
    if (e.pointerId === id) seaHolding = false;
    if (!dragging || e.pointerId !== id) return; dragging = false; sea.classList.remove('dragging');
    if (decided) seaBoost = Math.max(-450, Math.min(550, v * 0.7));              // fling: keep gliding, then ease back
    if (decided) sea.dataset.dragged = performance.now();
  };
  sea.addEventListener('pointerup', end); sea.addEventListener('pointercancel', end);
}
// tap a wish to read all of it (its lane pauses); tap it again, or anywhere else on the sea, to close
function closeWish() { lanes.flat().forEach(b => { if (b.open) { b.open = false; b.held = false; b.el.classList.remove('open', 'held'); } }); }
sea.addEventListener('click', e => {
  if (performance.now() - (+sea.dataset.dragged || 0) < 300) return;
  // the sea captures the finger, so find the boat under it directly
  const el = document.elementsFromPoint(e.clientX, e.clientY).map(n => n.closest && n.closest('.boat')).find(Boolean) || null;
  const bt = el && lanes.flat().find(b => b.el === el);
  const wasOpen = bt?.open;
  closeWish();
  if (bt && !wasOpen && el.classList.contains('long')) { bt.open = true; el.classList.add('open'); } // long wish: opens and keeps sailing; only holding stops boats
});
document.addEventListener('click', e => { if (!e.target.closest('#sea')) closeWish(); });
paintLanes();
{ let t, w0 = innerWidth; addEventListener('resize', () => { if (innerWidth === w0) return; w0 = innerWidth; clearTimeout(t); t = setTimeout(paintLanes, 200); }); }
// all wishes also run along a slim ticker under the sea
const tkWishes = [];
function makeNote(w, first) { first ? tkWishes.unshift(w) : tkWishes.push(w); tickerRefresh(); }
function tickerRefresh() {
  const tr = $('#tkTrack'); if (!tr) return;
  const one = tkWishes.map(w => `<span class="tk-item"><b>${esc(w.name)}</b>${esc(w.text)}</span>`).join('<i class="tk-dot">✦</i>') + '<i class="tk-dot">✦</i>';
  tr.innerHTML = one + one;                        // twice, for a seamless loop
  requestAnimationFrame(() => tr.style.animationDuration = Math.max(20, tr.scrollWidth / 2 / 55) + 's');
}
const WELCOME = { name: 'Sasank & Debapriya', text: 'Thank you for being part of our story. Write us a wish and watch it sail!' };
async function loadWishes() {
  let list = [];
  try { list = (await api('/api/wishes')).wishes || []; } catch { /* offline: show the welcome boat only */ }
  if (!list.length) { makeBoat(WELCOME); spread(); wall.style.display = 'none'; return; }
  list.slice(0, MAX_BOATS).reverse().forEach(w => makeBoat(w));
  waiting.push(...list.slice(MAX_BOATS));   // the older wishes wait their turn
  spread();
  list.forEach(w => makeNote(w));
}
document.fonts?.ready.then(loadWishes) ?? loadWishes();
$('#wishForm').onsubmit = async e => {
  e.preventDefault();
  const w = { name: $('#wn').value.trim(), text: $('#wt').value.trim() };
  if (!w.name || !w.text) return;
  const btn = $('#wishBtn'); btn.disabled = true;
  try {
    await api('/api/wishes', w);
    wall.style.display = ''; makeBoat(w, true); makeNote(w, true);
    $('#wt').value = ''; sea.scrollIntoView({ behavior: 'smooth', block: 'center' });
    toast('Your wish has set sail ⛵'); setTimeout(() => petals.burst(35, innerWidth / 2, innerHeight * .6), 600);
  } catch (err) { toast(err.message); }
  finally { btn.disabled = false; }
};


/* ===== travel: how to get here (tap a mode) ===== */
const DIR = (from, to) => `https://www.google.com/maps/dir/?api=1${from ? '&origin=' + encodeURIComponent(from) : ''}&destination=${encodeURIComponent(to)}`;
const HOTEL = 'Hotel Golden Palace Rivera, Marine Drive Road, Puri, Odisha', RCC = 'RC Convention, Bhubaneswar, Odisha';

/* ===== arrivals, stay & food: WhatsApp notes come pre-written ===== */
{
  const who = (() => { try { return JSON.parse(localStorage.getItem('sd-rsvp'))?.name || ''; } catch { return ''; } })() || P.get('to') || '';
  const me = who ? `This is ${who}.` : 'This is ______ .';
  const NOTES = {
    travel: `Hi! ${me} For Sasank & Debapriya's wedding, I'm arriving on __ Jan at __:__ (flight / train no. ____) at Bhubaneswar airport / railway station. Please arrange a pickup for __ people.`,
    stay: `Hi! ${me} Confirming accommodation for Sasank & Debapriya's wedding: __ people, from __ Jan to __ Jan.`,
    hello: `Hi! ${me} About Sasank & Debapriya's wedding: `,
    depart: `Hi! ${me} For Sasank & Debapriya's wedding, I'm leaving on __ Jan / Feb at __:__ (flight / train no. ____) from Bhubaneswar airport / railway station. Please arrange a drop for __ people.`,
    food: `Hi! ${me} A note on food for Sasank & Debapriya's wedding (e.g. Mahaprasad / pure vegetarian / allergies): ____`,
    drinks: `Hi! ${me} A special beverages request for Sasank & Debapriya's wedding: ____ for __ people.`,
    temple: `Hi! ${me} During Sasank & Debapriya's wedding, we'd love to visit the Jagannath Temple: __ people, on __ Jan.`,
    trip: `Hi! ${me} During Sasank & Debapriya's wedding, we'd love a day trip to Konark / Chilika: __ people, on __ Jan.`,
    city: `Hi! ${me} During Sasank & Debapriya's wedding, we'd love to explore the Temple City, Bhubaneswar: __ people, on __ Jan.`,
  };
  window.fillNotes = () => $$('[data-note]').forEach(a => { if (!a.href.includes('?text=')) a.href += '?text=' + encodeURIComponent(NOTES[a.dataset.note]); });
  fillNotes();
}

/* ===== games: Team Bride vs Team Groom (questions and scoring live on the server) ===== */
{
  const gp = $('#gp'), KEY = 'sd-player';
  let me = (() => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } })() || {};
  if (!me.id) me.id = crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => (Math.random() * 16 | 0).toString(16));
  const rsvpName = (() => { try { return JSON.parse(localStorage.getItem('sd-rsvp'))?.name; } catch { return ''; } })();
  $('#gpName').value = me.name || rsvpName || P.get('to') || '';
  const save = () => localStorage.setItem(KEY, JSON.stringify(me));
  const state = s => { gp.dataset.state = s; };
  function pickTeam(t) { me.team = t; $$('.team').forEach(b => b.classList.toggle('on', b.dataset.team === t)); ready(); }
  function ready() { $('#gpStart').disabled = !($('#gpName').value.trim() && me.team); }
  $$('.team').forEach(b => b.onclick = () => pickTeam(b.dataset.team));
  $('#gpName').addEventListener('input', ready);
  if (me.team) pickTeam(me.team);

  let game = null, qi = 0, answers = [], timer = null, t0 = 0, pts = 0;
  async function start() {
    me.name = $('#gpName').value.trim(); save();
    const btn = $('#gpStart'); btn.disabled = true; btn.textContent = 'Loading…';
    try { game = await api('/api/quiz'); } catch (e) { toast(e.message || 'Could not start the game'); return; }
    finally { btn.textContent = 'Start the game'; ready(); }
    qi = 0; answers = []; pts = 0; $('#gpPts').textContent = '0';
    state('play'); ask();
  }
  function ask() {
    const q = game.questions[qi];
    $('#gpCount').textContent = `Question ${qi + 1} of ${game.questions.length}`;
    $('#gpCat').textContent = q.cat; $('#gpQ').textContent = q.q; $('#gpNote').textContent = '';
    $('#gpOpts').innerHTML = q.options.map((o, k) => `<button type="button" class="gp-opt" data-k="${k}"><i>${'ABCD'[k]}</i>${esc(o)}</button>`).join('');
    $('#gpNext').disabled = true; $('#gpNext').textContent = qi === game.questions.length - 1 ? 'See my score' : 'Next';
    const bar = $('#gpTimer'); bar.style.transition = 'none'; bar.style.transform = 'scaleX(1)'; void bar.offsetWidth;
    bar.style.transition = `transform ${game.seconds}s linear`; bar.style.transform = 'scaleX(0)';
    t0 = performance.now(); clearTimeout(timer); timer = setTimeout(() => choose(-1), game.seconds * 1000);
    gp.querySelector('.gp-play').classList.remove('swap'); void gp.offsetWidth; gp.querySelector('.gp-play').classList.add('swap');
  }
  function choose(k) {
    if (answers[qi]) return;
    clearTimeout(timer);
    const ms = Math.round(performance.now() - t0), q = game.questions[qi];
    answers[qi] = { id: q.id, choice: k, ms };
    const bar = $('#gpTimer'); bar.style.transition = 'none'; bar.style.transform = getComputedStyle(bar).transform;
    $$('#gpOpts .gp-opt').forEach(b => { b.disabled = true; if (+b.dataset.k === k) b.classList.add('picked'); });
    $('#gpNote').textContent = k < 0 ? 'Time’s up!' : 'Answer locked in.';
    $('#gpNext').disabled = false;
  }
  $('#gpOpts').addEventListener('click', e => { const b = e.target.closest('.gp-opt'); if (b) choose(+b.dataset.k); });
  $('#gpNext').onclick = () => { if (qi < game.questions.length - 1) { qi++; ask(); } else finish(); };
  async function finish() {
    const btn = $('#gpNext'); btn.disabled = true; btn.textContent = 'Scoring…';
    let r; try { r = await api('/api/quiz', { token: game.token, player: me.id, name: me.name, team: me.team, answers }); }
    catch (e) { toast(e.message || 'Could not save your score'); btn.disabled = false; btn.textContent = 'See my score'; return; }
    const BADGE = r.correct === r.total ? ['🏆', 'Shubha Champion'] : r.correct >= r.total * .8 ? ['🌟', 'Wedding Expert'] : r.correct >= r.total * .5 ? ['💐', 'True Family'] : ['🌼', 'Welcome to the family!'];
    $('#gpBadge').innerHTML = `<i>${BADGE[0]}</i><b>${BADGE[1]}</b>`;
    $('#gpFinal').textContent = r.score;
    $('#gpSum').innerHTML = `${r.correct} of ${r.total} correct for <b>${me.team === 'bride' ? 'Team Debapriya' : 'Team Sasank'}</b>.<br>${r.best ? 'A new personal best!' : `Your best is still ${r.bestScore}.`} You’re <b>#${r.rank}</b> of ${r.players} players.`;
    $('#gpReview').innerHTML = r.review.map((rv, k) => { const q = game.questions.find(x => x.id === rv.id) || game.questions[k];
      return `<li class="${rv.ok ? 'ok' : 'no'}"><i>${rv.ok ? '✓' : '✗'}</i><div><b>${esc(q.q)}</b><span>${esc(q.options[rv.answer])}</span>${rv.note ? `<em>${esc(rv.note)}</em>` : ''}</div></li>`; }).join('');
    state('result'); loadBoard();
    if (r.correct >= r.total * .8) { const rc = gp.getBoundingClientRect(); petals.burst(45, rc.left + rc.width / 2, rc.top + rc.height / 3); }
  }
  $('#gpStart').onclick = start;
  $('#gpAgain').onclick = start;
  $('#gpSwitch').onclick = () => state('join');

  async function loadBoard() {
    let d; try { d = await api('/api/leaderboard'); } catch { return; }
    const B = d.teams.bride, G = d.teams.groom, tot = B.score + G.score;
    $('#lbBride').textContent = B.score; $('#lbGroom').textContent = G.score;
    $('#lbBrideN').textContent = `${B.players} player${B.players === 1 ? '' : 's'}`; $('#lbGroomN').textContent = `${G.players} player${G.players === 1 ? '' : 's'}`;
    $('#lbPlayers').textContent = `${d.players} playing`;
    const share = tot ? B.score / tot : .5;
    $('#board').style.setProperty('--share', share);
    $('#lbTop').innerHTML = d.top.length ? d.top.map((p, i) => `<li class="${p.team}${i >= 5 ? ' lb-more' : ''}"><span class="rk">${['🥇', '🥈', '🥉'][i] || i + 1}</span><b>${esc(p.name)}</b><em>${p.team === 'bride' ? 'Bride' : 'Groom'}</em><span class="sc">${p.score}</span></li>`).join('') : '<li class="empty">Be the first to play!</li>';
    { const btn = $('#lbAll'), list = $('#lbTop'), extra = Math.max(0, d.top.length - 5);
      btn.hidden = !extra;
      const paint = () => { btn.textContent = list.classList.contains('all') ? 'Show top 5' : `Show all (${d.top.length})`; };
      list.classList.toggle('long', d.top.length > 10);
      btn.onclick = () => { list.classList.toggle('all'); list.scrollTop = 0; paint(); }; paint(); }
  }
  loadBoard();
  const boardIO = new IntersectionObserver(es => { if (es[0].isIntersecting) loadBoard(); });
  boardIO.observe($('#board'));
}


/* all-sections menu */
{
  const menu = $('#menu'), btn = $('#menuBtn');
  const open = v => { menu.hidden = !v; btn.setAttribute('aria-expanded', v); document.documentElement.classList.toggle('menu-open', v); if (v) menu.querySelector('.menu-grid a').focus({ preventScroll: true }); };
  btn.onclick = () => open(menu.hidden);
  menu.addEventListener('click', e => { if (e.target.closest('[data-close]') || e.target.closest('.menu-grid a')) open(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { open(false); btn.focus(); } });
}


/* ===== our story: chapter circles that open the Instagram-style story player ===== */
{
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let groups = [];
  const seen = k => $$('#stRings .st-ring')[k]?.classList.add('seen');
  const play = k => { if (!window.sdPlayer || !groups.length) return; window.sdPlayer.open({ groups, group: k, chapters: true }); seen(k); };
  fetch('/story/story.json', { cache: 'no-cache' }).then(r => r.json()).then(d => {
    groups = (d.chapters || []).map(ch => {
      const items = (ch.photos || []).filter(p => !p.sample).map(p => p.note ? { note: p.note } : ({ src: p.src, thumb: p.thumb, caption: p.caption, year: p.year, video: p.video }));
      const firstPic = items.find(it => it.src);
      return { key: ch.key, title: ch.title, label: ch.label, when: ch.when, text: ch.text, soon: ch.soon, guess: ch.guess, items, avatar: firstPic?.thumb || firstPic?.src };
    });
    const short = w => (w || '').replace(/ 20(\d\d)$/, ' ’$1');
    $('#stRings').innerHTML = groups.map((gr, k) => `<button type="button" class="st-ring" data-k="${k}" aria-label="Watch ${esc(gr.title)}"><span class="av">${gr.items.length
      ? `<img src="${esc(gr.avatar)}" alt="" loading="lazy" decoding="async">` : `<span class="ph k-${esc(gr.key)}">${k + 1}</span>`}</span><b>${esc(gr.label || gr.title)}</b><small>${esc(short(gr.when) || (gr.items.length ? '' : 'Soon')) || '&nbsp;'}</small></button>`).join('');
    $('#stRings').onclick = e => { const b = e.target.closest('.st-ring'); if (b) play(+b.dataset.k); };
    $('#stWatch').onclick = () => play(0);
    // make it obvious the circles scroll: edge fades + arrows that show only when there's more, a hint, and a one-time nudge
    const rings = $('#stRings'), wrap = $('#stWrap'); let nudging = false;
    const WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
    $('#stCount').textContent = `${WORDS[groups.length] || groups.length} chapters`;
    const edges = () => {
      const max = rings.scrollWidth - rings.clientWidth - 2;
      wrap.classList.toggle('more-l', rings.scrollLeft > 2); wrap.classList.toggle('more-r', rings.scrollLeft < max);
      if (rings.scrollLeft > 30 && !nudging) $('#stSwipe').classList.add('done');
    };
    rings.addEventListener('scroll', edges, { passive: true }); addEventListener('resize', edges); edges();
    const nudge = new IntersectionObserver(es => es.forEach(en => {
      if (!en.isIntersecting || rings.scrollLeft > 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      nudge.disconnect();
      setTimeout(() => { nudging = true; rings.scrollTo({ left: 70, behavior: 'smooth' }); setTimeout(() => { rings.scrollTo({ left: 0, behavior: 'smooth' }); setTimeout(() => { nudging = false; }, 700); }, 650); }, 500);
    }), { threshold: .6 });
    nudge.observe(rings);
  }).catch(() => { $('#stRings').innerHTML = '<p class="st-hint">Our story is on its way. Please refresh in a moment.</p>'; });
}


/* people photos (couple, family, helpers): tap a photo to watch that group like Instagram stories
   (the couple, a family's cards, or the helpers). No chapters here: it closes after the last person. */
document.addEventListener('click', e => {
  const im = e.target.closest('.pic img'); if (!im) return;
  const group = im.closest('.pgrid, .fams, .desk-sides') || im.parentElement;
  const imgs = [...group.querySelectorAll('.pic img')];
  const items = imgs.map(x => {
    const card = x.closest('.fam, .pcard, .hcard, article');
    const who = card?.querySelector('h3')?.textContent.trim() || x.alt || '', role = card?.querySelector('small')?.textContent.trim() || '';
    return { src: x.currentSrc || x.src, thumb: x.currentSrc || x.src, caption: role ? `${who} · ${role}` : who };
  });
  const title = group.closest('.fgroup')?.querySelector('.fg-title span')?.textContent.trim() || (group.classList.contains('fams') ? 'The couple' : 'Your people for everything');
  if (window.sdPlayer) window.sdPlayer.open({ groups: [{ title, items, avatar: items[0]?.src }], group: 0, item: Math.max(0, imgs.indexOf(im)), chapters: false });
});


/* first screen: if the countdown would sit under the bottom nav (short screens, Edge's address bar),
   scale the hero content down just enough to keep a 16px gap */
{
  const inner = $('.hero-in'), count = $('#count'), dock = $('#dock');
  function fitHero() {
    if (getComputedStyle(dock).display === 'none' || scrollY > 40) { if (getComputedStyle(dock).display === 'none') inner.style.transform = ''; return; }
    inner.style.transform = '';
    const top = inner.getBoundingClientRect().top, need = count.getBoundingClientRect().bottom - top;
    const room = dock.getBoundingClientRect().top - 16 - top;
    const s = need > room ? Math.max(.72, room / need) : 1;
    inner.style.transformOrigin = '50% 0'; inner.style.transform = s < 1 ? `scale(${s.toFixed(3)})` : '';
  }
  fitHero(); document.fonts?.ready.then(fitHero); setTimeout(fitHero, 900);
  addEventListener('resize', () => setTimeout(fitHero, 60));
}


/* ?debug: shows what the browser reports about the screen (to tune the first screen on Edge etc.) */
if (P.has('debug')) {
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;left:8px;top:72px;z-index:999;background:rgba(0,0,0,.8);color:#fff;font:12px/1.4 monospace;padding:8px 10px;border-radius:10px;white-space:pre;pointer-events:none';
  document.body.appendChild(box);
  const probe = document.createElement('div'); probe.style.cssText = 'position:fixed;top:0;height:100svh;width:0;visibility:hidden'; document.body.appendChild(probe);
  const show = () => { const c = $('#count').getBoundingClientRect(), d = $('#dock').getBoundingClientRect();
    box.textContent = `width ${innerWidth} (zoom ${(devicePixelRatio).toFixed(2)})\ninnerHeight ${innerHeight}\nvisualViewport ${Math.round(visualViewport?.height || 0)}\n100svh ${probe.offsetHeight}\n--appH ${getComputedStyle(document.documentElement).getPropertyValue('--appH')}\ndock top ${Math.round(d.top)}\ntimer bottom ${Math.round(c.bottom)}\ngap ${Math.round(d.top - c.bottom)}\nscale ${$('.hero-in').style.transform || 'none'}\nUA ${/EdgA|Edg\//.test(navigator.userAgent) ? 'Edge' : 'other'}`; };
  show(); setInterval(show, 1000);
}


/* blessing card: live character count, name filled in if we know it */
{
  const wt = $('#wt'), wn = $('#wn'), cnt = $('#wtCount');
  const upd = () => { cnt.textContent = `${wt.value.length} / 160`; cnt.classList.toggle('near', wt.value.length > 140); };
  wt.addEventListener('input', upd); upd();
  if (!wn.value) { try { wn.value = JSON.parse(localStorage.getItem('sd-rsvp'))?.name || P.get('to') || ''; } catch {} }
  // Enter sends from the message box (Shift+Enter for a new line)
  wt.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#wishForm').requestSubmit(); } });
  $('#wishForm').addEventListener('submit', () => setTimeout(upd, 50));
}


/* background music: "Snehithane" on violin (Riya Sebastian's cover). Nothing downloads until the guest
   taps the speaker; then it streams, fades in, loops, is remembered, and pauses when the tab is hidden. */
{
  const btn = $('#sndBtn'), KEY = 'sd-music', SRC = '/sound/snehithane.m4a?v=2', VOL = .7;
  const AC = window.AudioContext || window.webkitAudioContext;
  let audio = null, ctx = null, gain = null, on = false, pauseT = 0;

  function setup() {
    audio = new Audio(); audio.src = SRC; audio.loop = true; audio.preload = 'auto';
    audio.addEventListener('waiting', () => on && btn.classList.add('loading'));
    audio.addEventListener('playing', () => btn.classList.remove('loading'));
    // Web Audio for smooth fades (iPhones ignore audio.volume)
    if (AC) { try { ctx = new AC(); gain = ctx.createGain(); gain.gain.value = 0; ctx.createMediaElementSource(audio).connect(gain).connect(ctx.destination); } catch { ctx = null; } }
  }
  function fade(to, secs) {
    if (!ctx) { audio.volume = to; return; }
    const t = ctx.currentTime, g = gain.gain;
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(to, t + secs);
  }
  // returns true once sound is really coming out
  function start() {
    if (!audio) setup();
    btn.classList.add('loading');
    // give the audio engine a moment to unlock (it only can inside a tap)
    const unlock = ctx ? Promise.race([ctx.resume(), new Promise(r => setTimeout(r, 400))]) : null;
    return audio.play().then(() => unlock).then(() => {
      if (ctx && ctx.state !== 'running') { if (!navigator.userActivation?.isActive) audio.pause(); throw 0; } // blocked until a tap
      btn.classList.remove('loading'); fade(VOL, 2.5); return true;
    }).catch(() => { btn.classList.remove('loading'); return false; });
  }
  // browsers allow sound only after the guest's first tap/key: start then
  const EVS = ['pointerdown', 'touchend', 'click', 'keydown'];
  let armed = false;
  const onGesture = e => {
    if (e.target.closest?.('#sndBtn')) return; // the button handles itself
    if (on) start().then(ok => { if (ok) disarm(); }); // keep listening until sound really starts
  };
  const arm = () => { if (!armed) { armed = true; EVS.forEach(t => addEventListener(t, onGesture, true)); } };
  const disarm = () => { armed = false; EVS.forEach(t => removeEventListener(t, onGesture, true)); };

  // story videos: dip the music while one plays, bring it back after
  // phones may pause the song outright while a video plays, so on the way back restart it if needed
  window.sdMusicDuck = down => {
    if (!on || !audio) return;
    if (down) { if (!audio.paused) fade(0, .4); return; }
    ctx?.resume();
    if (audio.paused) { if (gain) gain.gain.value = 0; audio.play().then(() => fade(VOL, 1.5)).catch(() => {}); }
    else fade(VOL, 1.5);
  };
  function set(v, remember = true) {
    on = v; btn.setAttribute('aria-pressed', v);
    btn.setAttribute('aria-label', v ? 'Mute music' : 'Play music: Snehithane on violin');
    if (remember) try { localStorage.setItem(KEY, v ? '1' : '0'); } catch {}
    clearTimeout(pauseT);
    if (v) start().then(ok => { if (!ok && on) arm(); });
    else { disarm(); if (audio) { btn.classList.remove('loading'); fade(0, .6); pauseT = setTimeout(() => audio.pause(), 700); } }
  }

  // tapping the speaker while it's "on" but still waiting for a first tap starts it instead of muting
  btn.addEventListener('click', () => { if (on && audio && audio.paused && armed) { disarm(); start(); } else set(!on); });
  window.sdMusic = { isOn: () => on, toggle: () => btn.click(), duck: d => window.sdMusicDuck(d) };
  // on by default, unless this guest muted it before; loads after the page so it never slows it down
  let muted = false; try { muted = localStorage.getItem(KEY) === '0'; } catch {}
  if (!muted) {
    // nothing downloads until the guest's first tap (the "Open invitation" cover): the song streams from there
    btn.setAttribute('aria-pressed', 'true'); on = true; arm();
  }
  document.addEventListener('visibilitychange', () => {
    if (!audio || !on) return;
    if (document.hidden) audio.pause(); else { ctx?.resume(); audio.play().catch(() => {}); }
  });
}


/* first-visit cover: tapping "Open invitation" (a real tap, so the music may start) swings the doors open */
{
  const w = $('#welcome'), root = document.documentElement;
  if (w && !root.classList.contains('opened')) {
    const to = P.get('to'); if (to) $('#wcDear').textContent = `Dear ${to.slice(0, 40)},`;
    // countdown to the wedding on the cover too
    const pad = n => String(n).padStart(2, '0');
    const wcTick = () => {
      if (!document.body.contains(w)) return;
      let t = Math.max(0, T - Date.now()) / 1000;
      $('#wcD').textContent = Math.floor(t / 86400); $('#wcH').textContent = pad(Math.floor(t % 86400 / 3600));
      $('#wcM').textContent = pad(Math.floor(t % 3600 / 60)); $('#wcS').textContent = pad(Math.floor(t % 60));
      setTimeout(wcTick, 1000 - Date.now() % 1000);
    };
    wcTick();
    // a tap icon that keeps tapping on "Open invitation" until the guest opens it
    { const tip = document.createElement('span'); tip.className = 'wc-tap'; tip.textContent = '\u{1F448}'; tip.setAttribute('aria-hidden', 'true'); $('#wcOpen').appendChild(tip); }
    // no scrolling or rubber-banding while the cover is up
    const block = e => { if (e.cancelable) e.preventDefault(); };
    ['touchmove', 'wheel'].forEach(t => w.addEventListener(t, block, { passive: false }));
    // every visit starts at the home screen once the cover opens (drop any #section left in the address)
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
    scrollTo(0, 0);
    $('#wcOpen').addEventListener('click', () => {
      w.classList.add('out'); root.classList.add('opened');
      setTimeout(() => w.remove(), 1400);
    }, { once: true });
  } else w?.remove();
}


/* every face (people photos and story circles): the first time it scrolls into view, a small tap icon
   pops on it and fades away straight after, so guests know it opens */
{
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return;
    io.unobserve(en.target);
    const host = en.target, box = host.parentElement;
    if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
    const tip = document.createElement('span'); tip.className = 'tap-hint'; tip.textContent = '\u{1F446}'; tip.setAttribute('aria-hidden', 'true');
    tip.style.left = (host.offsetLeft + host.offsetWidth * 0.72) + 'px'; tip.style.top = (host.offsetTop + host.offsetHeight * 0.72) + 'px';
    box.appendChild(tip);
    tip.addEventListener('animationend', () => tip.remove());
  }), { threshold: 0.8 });
  const watch = () => $$('.pic:has(img), #stRings .st-ring:first-child .av').forEach(el => { if (!el.dataset.tapWatched) { el.dataset.tapWatched = 1; io.observe(el); } });
  watch(); setTimeout(watch, 1500); setTimeout(watch, 4000); // story circles arrive after the story data loads
}
