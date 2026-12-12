'use strict';
/*
 * Sasank & Debapriya wedding site: static files + RSVP/wishes API + admin page.
 * No dependencies; needs Node 18+. Data is stored as JSON files in DATA_DIR.
 *
 *   PORT=8080 ADMIN_KEY=some-long-secret node server.js
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');

const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.HOST || '0.0.0.0';
const ROOT = path.join(__dirname, 'public');
const DATA = path.resolve(process.env.DATA_DIR || path.join(__dirname, 'data'));
const ADMIN_KEY = process.env.ADMIN_KEY || '';

fs.mkdirSync(DATA, { recursive: true });

/* ---------- tiny JSON store (atomic writes) ---------- */
function store(name) {
  const file = path.join(DATA, name + '.json');
  let rows = [];
  try { rows = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { if (e.code !== 'ENOENT') throw e; }
  let timer = null;
  const flush = () => {
    timer = null;
    const tmp = file + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(rows, null, 1));
    fs.renameSync(tmp, file);
  };
  return {
    get rows() { return rows; },
    save() { if (!timer) timer = setTimeout(flush, 200); },
    flushNow() { if (timer) { clearTimeout(timer); flush(); } },
  };
}
const rsvps = store('rsvps');
const wishes = store('wishes');
const travels = store('travel');
const scores = store('scores');
const reactions = store('reactions'); // one row per device per photo: { d, k, e }
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { rsvps.flushNow(); wishes.flushNow(); travels.flushNow(); scores.flushNow(); reactions.flushNow(); process.exit(0); });

/* ---------- helpers ---------- */
const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src https://fonts.gstatic.com",
    "img-src 'self' data: blob:",
    "connect-src 'self'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; '),
};
function send(res, status, body, headers = {}) {
  res.writeHead(status, { ...SECURITY_HEADERS, ...headers });
  res.end(body);
}
const json = (res, status, obj) => send(res, status, JSON.stringify(obj), { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });

function clientIp(req) {
  return String(req.headers['cf-connecting-ip'] || req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
}

function readBody(req, limit = 16 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => {
      size += c.length;
      if (size > limit) { reject(Object.assign(new Error('Too large'), { status: 413 })); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

// simple per-IP rate limit: `max` hits per `windowMs` per bucket
const hits = new Map();
function limited(key, max, windowMs) {
  const now = Date.now();
  const arr = (hits.get(key) || []).filter(t => now - t < windowMs);
  arr.push(now); hits.set(key, arr);
  return arr.length > max;
}
setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (!v.some(t => now - t < 3600e3)) hits.delete(k); }, 600e3).unref();

const clean = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max);

/* ---------- API ---------- */
const DAYS = ['mangalakrutya', 'wedding', 'reception'];
const POINT_NAMES = { bbi: 'BBI airport', bbs: 'Bhubaneswar stn', 'puri-stn': 'Puri stn', road: 'By road' };

async function apiRsvp(req, res) {
  if (limited('rsvp:' + clientIp(req), 20, 3600e3)) return json(res, 429, { error: 'Too many tries, please wait a bit' });
  let b; try { b = JSON.parse(await readBody(req)); } catch (e) { return json(res, e.status || 400, { error: 'Bad request' }); }
  const r = {
    name: clean(b.name, 80),
    phone: clean(b.phone, 20).replace(/[^\d+\-\s()]/g, ''),
    attending: b.attending === 'no' ? 'no' : 'yes',
    days: Array.isArray(b.days) ? DAYS.filter(d => b.days.includes(d)) : [],
    guests: Math.min(10, Math.max(1, parseInt(b.guests, 10) || 1)),
    stay: b.stay === 'yes' ? 'yes' : 'no',
    note: clean(b.note, 500),
    invitedAs: clean(b.invitedAs, 40),
  };
  if (!r.name) return json(res, 400, { error: 'Please tell us your name' });
  if (r.attending === 'no') { r.days = []; r.guests = 0; r.stay = 'no'; }
  const now = new Date().toISOString();
  const id = typeof b.id === 'string' && /^[a-f0-9-]{36}$/.test(b.id) ? b.id : null;
  const existing = id && rsvps.rows.find(x => x.id === id);
  if (existing) { Object.assign(existing, r, { updatedAt: now }); rsvps.save(); return json(res, 200, { ok: true, id }); }
  const row = { id: crypto.randomUUID(), createdAt: now, updatedAt: now, ...r };
  rsvps.rows.push(row); rsvps.save();
  console.log(`[rsvp] ${row.name} · ${row.attending} · ${row.guests}`);
  json(res, 201, { ok: true, id: row.id });
}

/* arrivals & departures: guests share travel plans so the family can arrange pickups and drops */
const T_MODES = ['flight', 'train', 'road'];
const T_POINTS = ['bbi', 'bbs', 'puri-stn', 'road'];
const T_ADATES = ['2027-01-26', '2027-01-27', '2027-01-28', '2027-01-29', '2027-01-30', '2027-01-31'];
const T_DDATES = ['2027-01-29', '2027-01-30', '2027-01-31', '2027-02-01', '2027-02-02', '2027-02-03'];
const leg = (l, dates) => {
  l = l && typeof l === 'object' ? l : {};
  return {
    date: dates.includes(l.date) ? l.date : '',
    time: /^([01]\d|2[0-3]):[0-5]\d$/.test(l.time) ? l.time : '',
    mode: T_MODES.includes(l.mode) ? l.mode : '',
    point: T_POINTS.includes(l.point) ? l.point : '',
    ref: clean(l.ref, 40),
    help: l.help === 'yes' ? 'yes' : 'no',
  };
};
async function apiTravel(req, res) {
  if (limited('travel:' + clientIp(req), 20, 3600e3)) return json(res, 429, { error: 'Too many tries, please wait a bit' });
  let b; try { b = JSON.parse(await readBody(req)); } catch (e) { return json(res, e.status || 400, { error: 'Bad request' }); }
  const r = {
    name: clean(b.name, 80),
    phone: clean(b.phone, 20).replace(/[^\d+\-\s()]/g, ''),
    people: Math.min(20, Math.max(1, parseInt(b.people, 10) || 1)),
    arrive: leg(b.arrive, T_ADATES),
    depart: leg(b.depart, T_DDATES),
    note: clean(b.note, 500),
  };
  if (!r.name) return json(res, 400, { error: 'Please tell us your name' });
  if (!r.arrive.date && !r.depart.date) return json(res, 400, { error: 'Please pick an arrival or departure date' });
  const now = new Date().toISOString();
  const id = typeof b.id === 'string' && /^[a-f0-9-]{36}$/.test(b.id) ? b.id : null;
  const existing = id && travels.rows.find(x => x.id === id);
  if (existing) { Object.assign(existing, r, { updatedAt: now }); travels.save(); return json(res, 200, { ok: true, id }); }
  const row = { id: crypto.randomUUID(), createdAt: now, updatedAt: now, ...r };
  travels.rows.push(row); travels.save();
  console.log(`[travel] ${row.name} · ${row.people} · in ${row.arrive.date} ${row.arrive.time} · out ${row.depart.date} ${row.depart.time}`);
  json(res, 201, { ok: true, id: row.id });
}

/* ---------- game: Team Bride vs Team Groom ----------
   Questions live in quiz.json (outside public/), so answers never reach the browser.
   The server hands out a signed set of question ids, checks the answers and keeps each player's best score. */
const QUIZ_FILE = path.join(__dirname, 'quiz.json');
const SECRET_FILE = path.join(DATA, 'game-secret.txt');
let GAME_SECRET; try { GAME_SECRET = fs.readFileSync(SECRET_FILE, 'utf8').trim(); } catch { GAME_SECRET = crypto.randomBytes(32).toString('hex'); fs.writeFileSync(SECRET_FILE, GAME_SECRET); }
const TEAMS = ['bride', 'groom'];
const loadQuiz = () => JSON.parse(fs.readFileSync(QUIZ_FILE, 'utf8'));
const sign = s => crypto.createHmac('sha256', GAME_SECRET).update(s).digest('base64url');
function apiQuiz(req, res) {
  if (limited('quiz:' + clientIp(req), 60, 3600e3)) return json(res, 429, { error: 'Lots of games! Take a short break' });
  let quiz; try { quiz = loadQuiz(); } catch { return json(res, 500, { error: 'Quiz unavailable' }); }
  // the curated set is the real game once every answer is filled in; until then use the general bank
  const cur = Array.isArray(quiz.curated) ? quiz.curated : [];
  const ready = cur.length && cur.every(q => Number.isInteger(q.answer));
  const live = (ready ? cur : quiz.live).filter(q => Number.isInteger(q.answer));
  const n = Math.min(quiz.per_game || 8, live.length);
  const pick = live.map(q => [Math.random(), q]).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]);
  const payload = `${pick.map(q => q.id).join(',')}.${Date.now()}`;
  json(res, 200, { token: payload + '.' + sign(payload), seconds: quiz.seconds || 20,
    questions: pick.map(q => ({ id: q.id, cat: q.cat, q: q.q, options: q.options })) });
}
async function apiQuizSubmit(req, res) {
  if (limited('quizsub:' + clientIp(req), 40, 3600e3)) return json(res, 429, { error: 'Lots of games! Take a short break' });
  let b; try { b = JSON.parse(await readBody(req)); } catch (e) { return json(res, e.status || 400, { error: 'Bad request' }); }
  const parts = String(b.token || '').split('.');
  if (parts.length !== 3 || sign(parts[0] + '.' + parts[1]) !== parts[2]) return json(res, 400, { error: 'This game expired, please play again' });
  if (Date.now() - Number(parts[1]) > 30 * 60e3) return json(res, 400, { error: 'This game expired, please play again' });
  const name = clean(b.name, 30), team = TEAMS.includes(b.team) ? b.team : null;
  const pid = typeof b.player === 'string' && /^[a-f0-9-]{36}$/.test(b.player) ? b.player : null;
  if (!name || !team || !pid) return json(res, 400, { error: 'Please add your name and pick a team' });
  let quiz; try { quiz = loadQuiz(); } catch { return json(res, 500, { error: 'Quiz unavailable' }); }
  const byId = Object.fromEntries([...(quiz.curated || []), ...quiz.live].map(q => [q.id, q]));
  const secs = quiz.seconds || 20, ids = parts[0].split(','), answers = Array.isArray(b.answers) ? b.answers : [];
  let score = 0, correct = 0;
  const review = ids.map(id => {
    const q = byId[id]; if (!q) return null;
    const a = answers.find(x => x && x.id === id) || {};
    const ok = Number.isInteger(a.choice) && a.choice === q.answer;
    const ms = Math.max(0, Math.min(secs * 1000, Number(a.ms) || secs * 1000));
    if (ok) { correct++; score += 100 + Math.round(50 * (1 - ms / (secs * 1000))); }
    return { id, answer: q.answer, ok, note: q.note || '' };
  }).filter(Boolean);
  const now = new Date().toISOString();
  let row = scores.rows.find(r => r.player === pid);
  let best = false;
  if (!row) { row = { id: crypto.randomUUID(), player: pid, name, team, score, correct, total: ids.length, plays: 1, createdAt: now, updatedAt: now }; scores.rows.push(row); best = true; }
  else { row.name = name; row.team = team; row.plays = (row.plays || 1) + 1; row.updatedAt = now; if (score > row.score) { Object.assign(row, { score, correct, total: ids.length }); best = true; } }
  scores.save();
  const ranked = scores.rows.filter(r => !r.hidden).sort((a, b) => b.score - a.score);
  console.log(`[game] ${name} (${team}) ${score} pts, ${correct}/${ids.length}`);
  json(res, 200, { ok: true, score, correct, total: ids.length, best, bestScore: row.score, rank: ranked.indexOf(row) + 1, players: ranked.length, review });
}
function apiLeaderboard(req, res) {
  const rows = scores.rows.filter(r => !r.hidden);
  const teams = Object.fromEntries(TEAMS.map(t => { const r = rows.filter(x => x.team === t); return [t, { players: r.length, score: r.reduce((s, x) => s + x.score, 0) }]; }));
  const top = rows.slice().sort((a, b) => b.score - a.score).slice(0, 200).map(r => ({ name: r.name, team: r.team, score: r.score, correct: r.correct, total: r.total }));
  json(res, 200, { teams, top, players: rows.length });
}

/* ---------- story reactions: ❤️ 😂 🥹 🔥, one per guest (device) per photo, counts shared by everyone ---------- */
let storyKeys = { mtime: 0, set: new Set() };
function validPhoto(key) { // only real photos from story.json can be reacted to
  const f = path.join(ROOT, 'story', 'story.json');
  try {
    const m = fs.statSync(f).mtimeMs;
    if (m !== storyKeys.mtime) {
      const set = new Set();
      for (const ch of JSON.parse(fs.readFileSync(f, 'utf8')).chapters || []) for (const ph of ch.photos || []) if (ph.src) set.add(String(ph.src).replace(/\?.*$/, ''));
      storyKeys = { mtime: m, set };
    }
  } catch { return false; }
  return storyKeys.set.has(key);
}
function reactionCounts() {
  const out = {};
  for (const r of reactions.rows) { (out[r.k] ||= [0, 0, 0, 0])[r.e]++; }
  return out;
}
function apiReactionsGet(req, res) {
  json(res, 200, { counts: reactionCounts() }, { 'Cache-Control': 'no-store' });
}
async function apiReactionsPost(req, res) {
  if (limited('react:' + clientIp(req), 400, 3600e3)) return json(res, 429, { error: 'Too many reactions, take a breath!' });
  let b; try { b = JSON.parse(await readBody(req, 1024)); } catch (e) { return json(res, e.status || 400, { error: 'Bad request' }); }
  const d = String(b.d || '').slice(0, 40), k = String(b.k || '').replace(/\?.*$/, '').slice(0, 200);
  const e = b.e === null ? null : Number(b.e);
  if (!/^[a-z0-9-]{8,40}$/i.test(d) || !validPhoto(k) || !(e === null || [0, 1, 2, 3].includes(e))) return json(res, 400, { error: 'Bad request' });
  const i = reactions.rows.findIndex(r => r.d === d && r.k === k);
  if (e === null) { if (i >= 0) reactions.rows.splice(i, 1); }
  else if (i >= 0) reactions.rows[i].e = e;
  else reactions.rows.push({ d, k, e, at: Date.now() });
  reactions.save();
  json(res, 200, { ok: true, counts: reactionCounts()[k] || [0, 0, 0, 0] });
}

function apiWishesList(req, res) {
  const list = wishes.rows.filter(w => !w.hidden).slice(-300).reverse().map(w => ({ name: w.name, text: w.text, at: w.createdAt }));
  json(res, 200, { wishes: list });
}

async function apiWishesAdd(req, res) {
  if (limited('wish:' + clientIp(req), 8, 600e3)) return json(res, 429, { error: 'So many wishes! Please wait a few minutes' });
  let b; try { b = JSON.parse(await readBody(req)); } catch (e) { return json(res, e.status || 400, { error: 'Bad request' }); }
  const w = { name: clean(b.name, 40), text: clean(b.text, 160) };
  if (!w.name || !w.text) return json(res, 400, { error: 'Please write your name and a wish' });
  const row = { id: crypto.randomUUID(), createdAt: new Date().toISOString(), hidden: false, ...w };
  wishes.rows.push(row); wishes.save();
  console.log(`[wish] ${row.name}: ${row.text}`);
  json(res, 201, { ok: true });
}

/* ---------- admin ---------- */
const adminToken = () => crypto.createHmac('sha256', ADMIN_KEY).update('sd-admin-v1').digest('hex');
function cookies(req) {
  const out = {};
  for (const part of String(req.headers.cookie || '').split(';')) { const i = part.indexOf('='); if (i > 0) out[part.slice(0, i).trim()] = part.slice(i + 1).trim(); }
  return out;
}
function safeEqual(a, b) {
  const A = Buffer.from(String(a)), B = Buffer.from(String(b));
  return A.length === B.length && crypto.timingSafeEqual(A, B);
}
const isAdmin = req => ADMIN_KEY && safeEqual(cookies(req).sd_admin || '', adminToken());
const isHttps = req => req.headers['x-forwarded-proto'] === 'https' || /https/.test(String(req.headers['cf-visitor'] || ''));
const h = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = iso => new Date(iso).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

const ADMIN_CSS = `body{font:15px/1.5 system-ui,sans-serif;background:#fbf6ef;color:#2a1216;margin:0;padding:24px}
h1{font-family:Georgia,serif;font-weight:400;margin:0 0 4px}h2{font-family:Georgia,serif;font-weight:400;margin:36px 0 10px}
.stats{display:flex;flex-wrap:wrap;gap:10px;margin:16px 0}.stats div{background:#fff;border:1px solid #eadbd3;border-radius:14px;padding:12px 16px}.stats b{display:block;font-size:26px;color:#b8142c}
.tw{overflow-x:auto;background:#fff;border:1px solid #eadbd3;border-radius:14px}table{border-collapse:collapse;width:100%;min-width:760px}
th,td{text-align:left;padding:10px 12px;border-bottom:1px solid #f1e6df;vertical-align:top}th{font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:#7c6660}
tr.hid td{opacity:.45}button,.b{font:inherit;font-size:13px;padding:6px 12px;border-radius:999px;border:1px solid #eadbd3;background:#fff;cursor:pointer;color:#5e0b16;text-decoration:none;display:inline-block}
button.red{background:#b8142c;color:#fff;border-color:#b8142c}form{display:inline}input{font:inherit;padding:10px 14px;border-radius:12px;border:1px solid #eadbd3;width:260px}
.top{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between}`;

function adminPage(res, body) {
  send(res, 200, `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Admin · S&amp;D</title><style>${ADMIN_CSS}</style></head><body>${body}</body></html>`,
    { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
}

function adminDashboard(res) {
  const R = rsvps.rows, yes = R.filter(r => r.attending === 'yes');
  const sum = f => yes.filter(f).reduce((a, r) => a + r.guests, 0);
  const stats = [
    ['Replies', R.length], ['Coming', yes.length], ['Guests total', sum(() => true)],
    ['28 Jan', sum(r => r.days.includes('mangalakrutya'))], ['Wedding', sum(r => r.days.includes('wedding'))],
    ['Reception', sum(r => r.days.includes('reception'))], ['Need stay', sum(r => r.stay === 'yes')], ['Not coming', R.length - yes.length],
  ];
  const rrows = R.slice().reverse().map(r => `<tr><td>${h(fmt(r.updatedAt))}</td><td><b>${h(r.name)}</b>${r.invitedAs ? `<br><small>link: ${h(r.invitedAs)}</small>` : ''}</td><td>${h(r.phone)}</td><td>${r.attending === 'yes' ? '✅' : '❌'}</td><td>${r.guests}</td><td>${h(r.days.join(', '))}</td><td>${r.stay === 'yes' ? 'Yes' : ''}</td><td>${h(r.note)}</td>
    <td><form method="post" action="/admin/rsvp/delete"><input type="hidden" name="id" value="${h(r.id)}"><button>Delete</button></form></td></tr>`).join('');
  const grows = scores.rows.slice().sort((a, b) => b.score - a.score).map(r => `<tr class="${r.hidden ? 'hid' : ''}"><td><b>${h(r.name)}</b></td><td>${r.team === 'bride' ? "Bride's" : "Groom's"}</td><td>${r.score}</td><td>${r.correct}/${r.total}</td><td>${r.plays || 1}</td><td>${h(fmt(r.updatedAt))}</td>
    <td><form method="post" action="/admin/score/${r.hidden ? 'show' : 'hide'}"><input type="hidden" name="id" value="${h(r.id)}"><button>${r.hidden ? 'Show' : 'Hide'}</button></form>
    <form method="post" action="/admin/score/delete"><input type="hidden" name="id" value="${h(r.id)}"><button>Delete</button></form></td></tr>`).join('');
  const legTxt = l => [l.date && l.date.slice(5), l.time, l.mode, POINT_NAMES[l.point], l.ref].filter(Boolean).join(' · ');
  const trows = travels.rows.slice().reverse().map(t => `<tr><td>${h(fmt(t.updatedAt))}</td><td><b>${h(t.name)}</b></td><td>${h(t.phone)}</td><td>${t.people}</td><td>${h(legTxt(t.arrive))}</td><td>${t.arrive.help === 'yes' ? 'Yes' : ''}</td><td>${h(legTxt(t.depart))}</td><td>${t.depart.help === 'yes' ? 'Yes' : ''}</td><td>${h(t.note)}</td>
    <td><form method="post" action="/admin/travel/delete"><input type="hidden" name="id" value="${h(t.id)}"><button>Delete</button></form></td></tr>`).join('');
  const wrows = wishes.rows.slice().reverse().map(w => `<tr class="${w.hidden ? 'hid' : ''}"><td>${h(fmt(w.createdAt))}</td><td><b>${h(w.name)}</b></td><td>${h(w.text)}</td>
    <td><form method="post" action="/admin/wish/${w.hidden ? 'show' : 'hide'}"><input type="hidden" name="id" value="${h(w.id)}"><button>${w.hidden ? 'Show' : 'Hide'}</button></form>
    <form method="post" action="/admin/wish/delete"><input type="hidden" name="id" value="${h(w.id)}"><button>Delete</button></form></td></tr>`).join('');
  adminPage(res, `<div class="top"><div><h1>Sasank &amp; Debapriya</h1>RSVPs, travel and wishes</div><div><a class="b" href="/admin/rsvps.csv">Download RSVPs (CSV)</a> <a class="b" href="/admin/wishes.csv">Download wishes (CSV)</a> <a class="b" href="/admin/travel.csv">Download travel (CSV)</a> <form method="post" action="/admin/logout"><button>Log out</button></form></div></div>
  <div class="stats">${stats.map(([k, v]) => `<div><b>${v}</b>${k}</div>`).join('')}</div>
  <h2>RSVPs</h2><div class="tw"><table><tr><th>When</th><th>Name</th><th>Phone</th><th>Coming</th><th>Guests</th><th>Days</th><th>Stay</th><th>Note</th><th></th></tr>${rrows || '<tr><td colspan="9">No replies yet</td></tr>'}</table></div>
  <h2>Game: Team Bride vs Team Groom</h2><p>Bride's team: <b>${scores.rows.filter(r => r.team === 'bride' && !r.hidden).reduce((a, r) => a + r.score, 0)}</b> pts · Groom's team: <b>${scores.rows.filter(r => r.team === 'groom' && !r.hidden).reduce((a, r) => a + r.score, 0)}</b> pts</p><div class="tw"><table><tr><th>Player</th><th>Team</th><th>Best score</th><th>Correct</th><th>Plays</th><th>Last played</th><th></th></tr>${grows || '<tr><td colspan="7">No players yet</td></tr>'}</table></div>
  <h2>Arrivals &amp; departures</h2><div class="tw"><table><tr><th>When</th><th>Name</th><th>Phone</th><th>People</th><th>Arriving</th><th>Pickup</th><th>Leaving</th><th>Drop</th><th>Note</th><th></th></tr>${trows || '<tr><td colspan="10">No travel details yet</td></tr>'}</table></div>
  <h2>Wishes</h2><div class="tw"><table><tr><th>When</th><th>Name</th><th>Wish</th><th></th></tr>${wrows || '<tr><td colspan="4">No wishes yet</td></tr>'}</table></div>`);
}

const csvCell = v => { let s = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
const csv = (res, name, head, rows) => send(res, 200, '﻿' + [head, ...rows].map(r => r.map(csvCell).join(',')).join('\r\n'),
  { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${name}"`, 'Cache-Control': 'no-store' });

async function admin(req, res, url) {
  if (!ADMIN_KEY) return send(res, 404, 'Admin is disabled (set ADMIN_KEY)', { 'Content-Type': 'text/plain' });
  const p = url.pathname;
  if (req.method === 'POST' && p === '/admin/login') {
    if (limited('login:' + clientIp(req), 10, 900e3)) return send(res, 429, 'Too many attempts', { 'Content-Type': 'text/plain' });
    const key = new URLSearchParams(await readBody(req, 4096)).get('key') || '';
    if (!safeEqual(key, ADMIN_KEY)) return adminPage(res, `<h1>Admin</h1><p>Wrong key.</p><a class="b" href="/admin">Try again</a>`);
    return send(res, 303, '', { Location: '/admin', 'Set-Cookie': `sd_admin=${adminToken()}; Path=/admin; HttpOnly; SameSite=Strict; Max-Age=2592000${isHttps(req) ? '; Secure' : ''}` });
  }
  if (!isAdmin(req)) {
    return adminPage(res, `<h1>Admin</h1><p>Enter the admin key.</p><form method="post" action="/admin/login"><input type="password" name="key" autocomplete="current-password" autofocus> <button class="red">Open</button></form>`);
  }
  if (req.method === 'GET' && p === '/admin') return adminDashboard(res);
  if (req.method === 'GET' && p === '/admin/rsvps.csv')
    return csv(res, 'rsvps.csv', ['Created', 'Updated', 'Name', 'Phone', 'Attending', 'Guests', '28 Jan (Haldi/Sangeet)', 'Wedding 29 Jan', 'Reception 31 Jan', 'Room needed', 'Note', 'Invite link name'],
      rsvps.rows.map(r => [r.createdAt, r.updatedAt, r.name, r.phone, r.attending, r.guests, ...DAYS.map(d => r.days.includes(d) ? 'yes' : ''), r.stay, r.note, r.invitedAs]));
  if (req.method === 'GET' && p === '/admin/travel.csv')
    return csv(res, 'travel.csv', ['Created', 'Updated', 'Name', 'Phone', 'People', 'Arrive date', 'Arrive time', 'Arrive by', 'Arrive at', 'Arrive ref', 'Needs pickup', 'Leave date', 'Leave time', 'Leave by', 'Leave from', 'Leave ref', 'Needs drop', 'Note'],
      travels.rows.map(t => [t.createdAt, t.updatedAt, t.name, t.phone, t.people, t.arrive.date, t.arrive.time, t.arrive.mode, POINT_NAMES[t.arrive.point] || '', t.arrive.ref, t.arrive.help, t.depart.date, t.depart.time, t.depart.mode, POINT_NAMES[t.depart.point] || '', t.depart.ref, t.depart.help, t.note]));
  if (req.method === 'GET' && p === '/admin/wishes.csv')
    return csv(res, 'wishes.csv', ['Created', 'Name', 'Wish', 'Hidden'], wishes.rows.map(w => [w.createdAt, w.name, w.text, w.hidden ? 'yes' : '']));
  if (req.method === 'POST') {
    if (p === '/admin/logout') return send(res, 303, '', { Location: '/admin', 'Set-Cookie': 'sd_admin=; Path=/admin; Max-Age=0' });
    const id = new URLSearchParams(await readBody(req, 4096)).get('id');
    const m = p.match(/^\/admin\/(wish|rsvp|travel|score)\/(hide|show|delete)$/);
    if (m) {
      const s = m[1] === 'wish' ? wishes : m[1] === 'travel' ? travels : m[1] === 'score' ? scores : rsvps;
      const i = s.rows.findIndex(x => x.id === id);
      if (i >= 0) {
        if (m[2] === 'delete') s.rows.splice(i, 1);
        else if (m[1] === 'wish' || m[1] === 'score') s.rows[i].hidden = m[2] === 'hide';
        s.save();
      }
      return send(res, 303, '', { Location: '/admin' });
    }
  }
  send(res, 404, 'Not found', { 'Content-Type': 'text/plain' });
}

/* ---------- static files ---------- */
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png',
  '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif', '.ico': 'image/x-icon', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4',
  '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.pdf': 'application/pdf',
};
const gzCache = new Map();
/* cache-busting: the page links its CSS/JS as /app.js?v=<hash of the file>, so browsers and
   Cloudflare fetch fresh files after every deploy instead of an old cached copy */
const BUSTED = ['/styles.css', '/app.js', '/rituals-art.js', '/boot.js', '/story-player.js'];
const verCache = new Map();
function assetVersion(rel) {
  const f = path.join(ROOT, rel); let st; try { st = fs.statSync(f); } catch { return ''; }
  const key = st.size + ':' + st.mtimeMs, c = verCache.get(rel);
  if (c && c.key === key) return c.v;
  const v = crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex').slice(0, 10);
  verCache.set(rel, { key, v }); return v;
}
function serveIndex(req, res, file) {
  let html; try { html = fs.readFileSync(file, 'utf8'); } catch { return send(res, 404, 'Not found'); }
  for (const a of BUSTED) html = html.split(`"${a}"`).join(`"${a}?v=${assetVersion(a)}"`);
  // photos on the page too, so a replaced photo is fetched again instead of a week-old copy
  html = html.replace(/(src="\/img\/[^"?]+\.(?:webp|jpg|jpeg|png))"/g, (m, u) => { const v = assetVersion(u.slice(5)); return v ? `${u}?v=${v}"` : m; });
  const etag = '"' + crypto.createHash('sha1').update(html).digest('hex').slice(0, 16) + '"';
  const headers = { 'Content-Type': 'text/html; charset=utf-8', ETag: etag, 'Cache-Control': 'no-cache', Vary: 'Accept-Encoding' };
  if (req.headers['if-none-match'] === etag) return send(res, 304, '', headers);
  const ae = String(req.headers['accept-encoding'] || ''), enc = /\bbr\b/.test(ae) ? 'br' : /\bgzip\b/.test(ae) ? 'gzip' : null;
  if (!enc) return send(res, 200, req.method === 'HEAD' ? '' : html, headers);
  const key = enc + ':index:' + etag; let c = gzCache.get(key);
  if (!c) { const raw = Buffer.from(html); c = { buf: enc === 'br' ? zlib.brotliCompressSync(raw, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 } }) : zlib.gzipSync(raw, { level: 9 }) }; gzCache.set(key, c); }
  send(res, 200, req.method === 'HEAD' ? '' : c.buf, { ...headers, 'Content-Encoding': enc, 'Content-Length': c.buf.length });
}

function serveStatic(req, res, url) {
  let rel;
  try { rel = decodeURIComponent(url.pathname); } catch { return send(res, 400, 'Bad request'); }
  if (rel.endsWith('/')) rel += 'index.html';
  const file = path.join(ROOT, path.normalize(rel));
  if (!file.startsWith(ROOT + path.sep)) return send(res, 403, 'Forbidden');
  if (file === path.join(ROOT, 'index.html')) return serveIndex(req, res, file);
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return send(res, 404, 'Not found', { 'Content-Type': 'text/plain' });
    const ext = path.extname(file).toLowerCase();
    const type = MIME[ext] || 'application/octet-stream';
    const etag = `"${st.size.toString(16)}-${st.mtimeMs.toString(16)}"`;
    const headers = {
      'Content-Type': type, ETag: etag, 'Last-Modified': st.mtime.toUTCString(),
      // pages, styles, scripts and content files are re-checked on every visit (cheap 304 when unchanged),
      // so phones always get the latest version; only images are cached for a week
      'Cache-Control': /^image\/|^font\/|^audio\/|^video\//.test(type) ? 'public, max-age=604800, stale-while-revalidate=2592000' : 'no-cache',
    };
    if (req.headers['if-none-match'] === etag) return send(res, 304, '', headers);
    const ae = String(req.headers['accept-encoding'] || '');
    const compressible = /^(text|application\/(json|javascript)|image\/(svg|x-icon))/.test(type);
    const enc = !compressible ? null : /\bbr\b/.test(ae) ? 'br' : /\bgzip\b/.test(ae) ? 'gzip' : null;
    if (compressible) headers.Vary = 'Accept-Encoding';
    if (enc) {
      const key = enc + ':' + file;
      let c = gzCache.get(key);
      if (!c || c.etag !== etag) {
        const raw = fs.readFileSync(file);
        const buf = enc === 'br'
          ? zlib.brotliCompressSync(raw, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: raw.length } })
          : zlib.gzipSync(raw, { level: 9 });
        c = { etag, buf }; gzCache.set(key, c);
      }
      return send(res, 200, req.method === 'HEAD' ? '' : c.buf, { ...headers, 'Content-Encoding': enc, 'Content-Length': c.buf.length });
    }
    // byte ranges, so audio/video stream and start playing at once (iPhones require this for media)
    headers['Accept-Ranges'] = 'bytes';
    const m = /^bytes=(\d*)-(\d*)$/.exec(String(req.headers.range || ''));
    if (m && (m[1] || m[2])) {
      let start = m[1] ? +m[1] : Math.max(0, st.size - +m[2]), end = m[1] && m[2] ? Math.min(+m[2], st.size - 1) : st.size - 1;
      if (start > end || start >= st.size) return send(res, 416, '', { ...headers, 'Content-Range': `bytes */${st.size}` });
      res.writeHead(206, { ...SECURITY_HEADERS, ...headers, 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Content-Length': end - start + 1 });
      if (req.method === 'HEAD') return res.end();
      return fs.createReadStream(file, { start, end }).pipe(res);
    }
    res.writeHead(200, { ...SECURITY_HEADERS, ...headers, 'Content-Length': st.size });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
  });
}

/* ---------- router ---------- */
const server = http.createServer(async (req, res) => {
  let url;
  try { url = new URL(req.url, 'http://localhost'); } catch { return send(res, 400, 'Bad request'); }
  const p = url.pathname;
  try {
    if (p === '/healthz') return json(res, 200, { ok: true });
    if (p === '/api/rsvp' && req.method === 'POST') return await apiRsvp(req, res);
    if (p === '/api/travel' && req.method === 'POST') return await apiTravel(req, res);
    if (p === '/api/quiz' && req.method === 'GET') return apiQuiz(req, res);
    if (p === '/api/quiz' && req.method === 'POST') return await apiQuizSubmit(req, res);
    if (p === '/api/leaderboard' && req.method === 'GET') return apiLeaderboard(req, res);
    if (p === '/api/reactions' && req.method === 'GET') return apiReactionsGet(req, res);
    if (p === '/api/reactions' && req.method === 'POST') return await apiReactionsPost(req, res);
    if (p === '/api/wishes' && req.method === 'GET') return apiWishesList(req, res);
    if (p === '/api/wishes' && req.method === 'POST') return await apiWishesAdd(req, res);
    if (p.startsWith('/api/')) return json(res, 404, { error: 'Not found' });
    if (p === '/admin' || p.startsWith('/admin/')) return await admin(req, res, url);
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Method not allowed');
    return serveStatic(req, res, url);
  } catch (e) {
    console.error(e);
    if (!res.headersSent) json(res, e.status || 500, { error: e.status === 413 ? 'Too large' : 'Server error' });
  }
});
server.listen(PORT, HOST, () => console.log(`Wedding site on http://${HOST}:${PORT}  (data: ${DATA}, admin: ${ADMIN_KEY ? 'on' : 'off'})`));
