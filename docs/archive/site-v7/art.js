/* Hand-built SVG artwork: Konark chakra, temple doors, Puri sunrise with the Konark temple, postcards. */
window.ART = (() => {
  const RED = '#9c1c24', GOLD = '#e0a526', MAROON = '#6e0f1a';
  const pt = (r, deg) => { const a = (deg - 90) * Math.PI / 180; return [+(r * Math.cos(a)).toFixed(2), +(r * Math.sin(a)).toFixed(2)]; };

  /* Konark chakra, centred at 0,0, radius ~116. tone: 'stone' | 'gold' | 'red' */
  const chakra = (tone = 'red') => {
    const T = {
      red: { rim: RED, fill: '#fff', soft: '#fff1dc', acc: GOLD },
      gold: { rim: '#8a5a12', fill: '#f3cf72', soft: '#ffe7a8', acc: '#b9781a' },
      stone: { rim: '#5e3b26', fill: '#c48a5c', soft: '#d9a679', acc: '#7e4e31' }
    }[tone];
    let s = `<circle r="116" fill="${T.fill}"/><circle r="114" fill="none" stroke="${T.rim}" stroke-width="5"/><circle r="103" fill="none" stroke="${T.rim}" stroke-width="2"/>`;
    for (let i = 0; i < 48; i++) { const [x, y] = pt(108.5, i * 7.5); s += `<circle cx="${x}" cy="${y}" r="2.4" fill="${T.rim}"/>`; }
    s += `<circle r="96" fill="none" stroke="${T.rim}" stroke-width="2.5"/>`;
    for (let i = 0; i < 16; i++) {
      const a0 = i * 22.5 + 3.5, a1 = i * 22.5 + 19, [x0, y0] = pt(94, a0), [x1, y1] = pt(94, a1), [cx, cy] = pt(78, (a0 + a1) / 2);
      s += `<path d="M${x0} ${y0} Q${cx} ${cy} ${x1} ${y1}" fill="${T.soft}" stroke="${T.rim}" stroke-width="1.4"/>`;
      const [dx, dy] = pt(88, (a0 + a1) / 2); s += `<circle cx="${dx}" cy="${dy}" r="2" fill="${T.acc}"/>`;
    }
    for (let i = 0; i < 8; i++) {
      s += `<g transform="rotate(${i * 45 + 22.5})"><rect x="-2.2" y="-94" width="4.4" height="66" rx="2" fill="${T.rim}"/>`;
      for (const r of [44, 62, 80]) s += `<circle cy="-${r}" r="3.4" fill="${T.fill}" stroke="${T.rim}" stroke-width="1.6"/>`;
      s += '</g>';
    }
    for (let i = 0; i < 8; i++) {
      s += `<g transform="rotate(${i * 45})"><path d="M-7 -26 L-5.5 -94 L5.5 -94 L7 -26Z" fill="${T.fill}" stroke="${T.rim}" stroke-width="2"/><circle cy="-60" r="14" fill="${T.soft}" stroke="${T.rim}" stroke-width="2"/>`;
      for (let k = 0; k < 8; k++) { const [px, py] = pt(8, k * 45); s += `<circle cx="${px}" cy="${-60 + py}" r="3" fill="${T.acc}"/>`; }
      s += `<circle cy="-60" r="3.4" fill="${T.rim}"/></g>`;
    }
    s += `<circle r="28" fill="${T.soft}" stroke="${T.rim}" stroke-width="2.5"/>`;
    for (let k = 0; k < 12; k++) s += `<ellipse cy="-18" rx="4" ry="8" transform="rotate(${k * 30})" fill="${T.acc}" stroke="${T.rim}" stroke-width="1"/>`;
    s += `<circle r="8" fill="${T.rim}"/><circle r="3" fill="${T.fill}"/>`;
    return s;
  };

  /* Konark Sun Temple, base centred on (cx, by), width ~ 560*k. filled = sandstone with shading */
  const temple = (cx, by, k, filled) => {
    const P = (x, y) => `${(cx + x * k).toFixed(1)} ${(by + y * k).toFixed(1)}`;
    const iv = filled === 'ivory';
    const st = iv ? 'fill="#fff7ee" stroke="#b8142c" stroke-width="1.5"' : filled ? 'fill="url(#sand)" stroke="#6b3a22" stroke-width="1.2"' : 'fill="none" stroke="#9c1c24" stroke-width="1.4"';
    const sh = iv ? 'fill="#fbe7d6" stroke="#b8142c" stroke-width="1.3"' : filled ? 'fill="url(#sandShade)" stroke="#6b3a22" stroke-width="1"' : 'fill="none" stroke="#9c1c24" stroke-width="1.2"';
    const ln = iv ? 'fill="none" stroke="#b8142c" stroke-width="1" opacity=".6"' : filled ? 'fill="none" stroke="#6b3a22" stroke-width="1" opacity=".7"' : 'fill="none" stroke="#9c1c24" stroke-width="1"';
    let s = '';
    // ruined deula (right)
    s += `<path d="M${P(250, 0)} V${(by - 46 * k).toFixed(1)} H${(cx + 450 * k).toFixed(1)} V${by} Z" ${sh}/>`;
    s += `<path d="M${P(270, -46)} L${P(270, -112)} Q${P(276, -146)} ${P(296, -160)} L${P(310, -172)} L${P(330, -162)} L${P(350, -178)} L${P(372, -164)} L${P(392, -176)} L${P(408, -160)} Q${P(424, -146)} ${P(430, -112)} L${P(430, -46)} Z" ${sh}/>`;
    for (let y = -60; y > -150; y -= 14) s += `<path d="M${P(274, y)} H${P(426, y).split(' ')[0]}" ${ln}/>`;
    // nata mandira (left)
    s += `<path d="M${P(-450, 0)} V${(by - 30 * k).toFixed(1)} H${(cx - 250 * k).toFixed(1)} V${by} Z" ${sh}/>`;
    s += `<path d="M${P(-440, -30)} V${(by - 60 * k).toFixed(1)} H${(cx - 260 * k).toFixed(1)} V${(by - 30 * k).toFixed(1)} Z" ${st}/>`;
    for (let x = -425; x <= -275; x += 30) s += `<path d="M${P(x, -30)} V${(by - 60 * k).toFixed(1)}" ${ln}/>`;
    let y = -60; [[200, 150], [140, 100], [92, 60]].forEach(([w0, w1], t) => {
      for (let i = 0; i < 3; i++) { const w = w0 - (w0 - w1) * i / 2; s += `<path d="M${P(-350 - w / 2 - 5, y)} L${P(-350 + w / 2 + 5, y)} L${P(-350 + w / 2, y - 8)} L${P(-350 - w / 2, y - 8)} Z" ${st}/>`; y -= 8; }
      if (t < 2) y -= 4;
    });
    s += `<path d="M${P(-372, y)} Q${P(-350, y - 22)} ${P(-328, y)}" ${st}/>`;
    // main plinth with wheels
    s += `<path d="M${P(-230, 0)} V${(by - 66 * k).toFixed(1)} H${(cx + 230 * k).toFixed(1)} V${by} Z" ${st}/>`;
    s += `<path d="M${P(-230, -54)} H${(cx + 230 * k).toFixed(1)}" ${ln}/>`;
    for (let x = -196; x <= 196; x += 65.3) {
      s += `<circle cx="${(cx + x * k).toFixed(1)}" cy="${(by - 27 * k).toFixed(1)}" r="${(21 * k).toFixed(1)}" ${iv ? 'fill="#fff7ee" stroke="#b8142c" stroke-width="1.5"' : filled ? 'fill="#a5623b" stroke="#5a2f1a" stroke-width="1.4"' : 'fill="none" stroke="#9c1c24" stroke-width="1.2"'}/>`;
      for (let a = 0; a < 8; a++) { const c = Math.cos(a * Math.PI / 4), d = Math.sin(a * Math.PI / 4); s += `<path d="M${P(x + 4 * c, -27 + 4 * d)} L${P(x + 21 * c, -27 + 21 * d)}" ${iv ? 'stroke="#b8142c" stroke-width="1"' : filled ? 'stroke="#5a2f1a" stroke-width="1"' : 'stroke="#9c1c24" stroke-width="1"'}/>`; }
    }
    // jagamohana walls and door
    s += `<path d="M${P(-180, -66)} V${(by - 112 * k).toFixed(1)} H${(cx + 180 * k).toFixed(1)} V${(by - 66 * k).toFixed(1)} Z" ${st}/>`;
    s += `<path d="M${P(-24, -66)} V${(by - 92 * k).toFixed(1)} Q${P(0, -112)} ${P(24, -92)} V${(by - 66 * k).toFixed(1)} Z" ${iv ? 'fill="#b8142c"' : filled ? 'fill="#5a2f1a"' : ln}/>`;
    // pyramidal roof (pidha), three tiers
    y = -112;
    [[5, 380, 316], [4, 290, 236], [3, 206, 164]].forEach(([n, w0, w1], t) => {
      for (let i = 0; i < n; i++) {
        const w = w0 - (w0 - w1) * i / (n - 1);
        s += `<path d="M${P(-w / 2 - 7, y)} L${P(w / 2 + 7, y)} L${P(w / 2, y - 9)} L${P(-w / 2, y - 9)} Z" ${i % 2 ? sh : st}/>`;
        y -= 9;
      }
      if (t < 2) { const w = w1 - 30; s += `<path d="M${P(-w / 2, y)} V${(by + (y - 7) * k).toFixed(1)} H${(cx + w / 2 * k).toFixed(1)} V${(by + y * k).toFixed(1)} Z" ${sh}/>`; y -= 7; }
    });
    s += `<path d="M${P(-52, y)} Q${P(-44, y - 30)} ${P(0, y - 34)} Q${P(44, y - 30)} ${P(52, y)} Z" ${st}/>`;
    y -= 34;
    s += `<ellipse cx="${cx}" cy="${(by + (y - 4) * k).toFixed(1)}" rx="${(30 * k).toFixed(1)}" ry="${(6 * k).toFixed(1)}" ${st}/>`;
    s += `<path d="M${P(-6, y - 10)} Q${P(0, y - 28)} ${P(6, y - 10)} Z M${P(0, y - 28)} V${(by + (y - 36) * k).toFixed(1)}" ${st}/>`;
    return s;
  };

  const defs = () => `<defs>
    <linearGradient id="sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3a56f"/><stop offset="1" stop-color="#b8693f"/></linearGradient>
    <linearGradient id="sandShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c98455"/><stop offset="1" stop-color="#965232"/></linearGradient>
    <linearGradient id="wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5a2c17"/><stop offset=".5" stop-color="#7a4224"/><stop offset="1" stop-color="#4f2614"/></linearGradient>
    <linearGradient id="stone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d7a274"/><stop offset="1" stop-color="#b47a4e"/></linearGradient>
    <radialGradient id="brass" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#ffe9a3"/><stop offset=".6" stop-color="#d79b25"/><stop offset="1" stop-color="#8a5a12"/></radialGradient>
    <pattern id="rosette" width="40" height="40" patternUnits="userSpaceOnUse"><circle cx="20" cy="20" r="6" fill="none" stroke="#9a6440" stroke-width="1" opacity=".55"/><path d="M20 10v-4M20 30v4M10 20h-4M30 20h4" stroke="#9a6440" stroke-width="1" opacity=".5"/><circle cx="0" cy="0" r="2" fill="#9a6440" opacity=".45"/><circle cx="40" cy="40" r="2" fill="#9a6440" opacity=".45"/><circle cx="40" cy="0" r="2" fill="#9a6440" opacity=".45"/><circle cx="0" cy="40" r="2" fill="#9a6440" opacity=".45"/></pattern>
  </defs>`;

  /* Gate wall in a 400 x 800 box, with the arch opening cut out (doors sit behind it) */
  const ARCH = 'M95 712 V370 Q95 252 200 228 Q305 252 305 370 V712 Z';
  const gateWall = () => {
    let s = defs();
    s += `<path d="M0 0 H400 V800 H0 Z ${ARCH}" fill="url(#stone)" fill-rule="evenodd"/><path d="M0 0 H400 V800 H0 Z ${ARCH}" fill="url(#rosette)" fill-rule="evenodd"/>`;
    // carved arch borders
    s += `<path d="M75 720 V366 Q75 236 200 206 Q325 236 325 366 V720" fill="none" stroke="#7e4e31" stroke-width="16"/>`;
    s += `<path d="M75 720 V366 Q75 236 200 206 Q325 236 325 366 V720" fill="none" stroke="#e7b989" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round"/>`;
    s += `<path d="M88 716 V368 Q88 246 200 220 Q312 246 312 368 V716" fill="none" stroke="#5e3b26" stroke-width="3"/>`;
    for (let i = 0; i < 9; i++) { const y = 400 + i * 36; s += `<circle cx="75" cy="${y}" r="5" fill="url(#brass)"/><circle cx="325" cy="${y}" r="5" fill="url(#brass)"/>`; }
    // temple crown above: stepped pidha
    for (let i = 0; i < 6; i++) { const w = 330 - i * 40, y = 40 + i * 0; s += `<rect x="${200 - w / 2}" y="${118 - i * 14}" width="${w}" height="12" rx="2" fill="${i % 2 ? '#b47a4e' : '#c48a5c'}" stroke="#6b432b" stroke-width="1"/>`; void y; }
    s += `<path d="M150 48 Q160 22 200 18 Q240 22 250 48 Z" fill="#c48a5c" stroke="#6b432b"/><ellipse cx="200" cy="16" rx="26" ry="5" fill="#b47a4e" stroke="#6b432b"/><path d="M196 12 Q200 -2 204 12 Z" fill="url(#brass)"/>`;
    // chakra medallion over the arch
    s += `<g transform="translate(200 170) scale(.3)"><circle r="130" fill="#7e4e31"/>${chakra('stone')}</g>`;
    // pillars + lamps
    for (const x of [30, 370]) {
      s += `<rect x="${x - 16}" y="250" width="32" height="470" fill="#b47a4e" stroke="#6b432b"/>`;
      for (let y = 270; y < 720; y += 40) s += `<path d="M${x - 16} ${y} H${x + 16}" stroke="#6b432b" stroke-width="1"/><circle cx="${x}" cy="${y + 20}" r="4" fill="none" stroke="#6b432b"/>`;
      s += `<path d="M${x - 22} 720 h44 l-6 -16 h-32 z" fill="#8a5a12"/><g class="flame"><path d="M${x} 664 q10 18 0 38 q-10 -20 0 -38z" fill="#ffb627"/><path d="M${x} 678 q5 10 0 22 q-5 -12 0 -22z" fill="#fff3b0"/></g><path d="M${x - 14} 702 q14 10 28 0 z" fill="url(#brass)"/>`;
    }
    s += `<rect x="0" y="720" width="400" height="80" fill="#a86f45"/><path d="M0 720 H400" stroke="#6b432b" stroke-width="3"/>`;
    return s;
  };

  /* One door leaf, 105 x 484 (arch top included). side: 'l' | 'r'. Half a chakra sits on the inner edge. */
  const door = (side) => {
    const W = 105, H = 484;
    const leaf = side === 'l' ? `M0 ${H} V142 Q0 24 ${W} 0 V${H} Z` : `M${W} ${H} V142 Q${W} 24 0 0 V${H} Z`;
    let s = defs() + `<clipPath id="leaf-${side}"><path d="${leaf}"/></clipPath><g clip-path="url(#leaf-${side})"><rect width="${W}" height="${H}" fill="url(#wood)"/>`;
    for (let i = 0; i < 9; i++) s += `<path d="M0 ${60 + i * 50} H${W}" stroke="#3c1b0c" stroke-width="1" opacity=".5"/>`;
    const px = side === 'l' ? 14 : 12;
    for (const [y, h] of [[130, 90], [370, 90]]) s += `<rect x="${px}" y="${y}" width="${W - 26}" height="${h}" rx="6" fill="none" stroke="#d79b25" stroke-width="2.5"/><rect x="${px + 6}" y="${y + 6}" width="${W - 38}" height="${h - 12}" rx="4" fill="none" stroke="#3c1b0c" stroke-width="1.5"/>`;
    for (let r = 0; r < 10; r++) for (let c = 0; c < 3; c++) { const x = 22 + c * 30, y = 120 + r * 36; if (y > 225 && y < 365) continue; s += `<circle cx="${x}" cy="${y}" r="3.4" fill="url(#brass)"/>`; }
    const cxh = side === 'l' ? W : 0;
    s += `<g transform="translate(${cxh} 296) scale(.62)">${chakra('gold')}</g>`;
    const rx = side === 'l' ? W - 18 : 18;
    s += `<circle cx="${rx}" cy="420" r="11" fill="none" stroke="url(#brass)" stroke-width="4"/></g>`;
    s += `<path d="${leaf}" fill="none" stroke="#2f1508" stroke-width="3"/>`;
    return s;
  };

  /* Puri sunrise with the Konark temple, 400 x 800 */
  const hero = () => {
    let s = defs() + `<defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7aa6dc"/><stop offset=".38" stop-color="#c9b6d8"/><stop offset=".62" stop-color="#ffc59a"/><stop offset=".78" stop-color="#ff9e5e"/></linearGradient>
      <radialGradient id="sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbe0"/><stop offset=".55" stop-color="#ffe08a"/><stop offset="1" stop-color="#ffb04a" stop-opacity="0"/></radialGradient>
      <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e88a5a"/><stop offset=".25" stop-color="#5a8fb5"/><stop offset="1" stop-color="#2f6c94"/></linearGradient>
      <linearGradient id="beach" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6dcae"/><stop offset="1" stop-color="#e9be86"/></linearGradient>
      <radialGradient id="cloud" cx=".5" cy=".7" r=".7"><stop offset="0" stop-color="#ffe2c9"/><stop offset="1" stop-color="#ffffff"/></radialGradient>
    </defs>`;
    s += '<rect width="400" height="800" fill="url(#sky)"/>';
    s += '<g class="rays" style="transform-origin:200px 560px">';
    for (let i = 0; i < 36; i++) { const a = i * 10; s += `<path d="M200 560 L${200 + 700 * Math.cos((a - 2) * Math.PI / 180)} ${560 + 700 * Math.sin((a - 2) * Math.PI / 180)} L${200 + 700 * Math.cos((a + 2) * Math.PI / 180)} ${560 + 700 * Math.sin((a + 2) * Math.PI / 180)} Z" fill="#fff6d8" opacity="${i % 2 ? .1 : .18}"/>`; }
    s += '</g><circle cx="200" cy="560" r="150" fill="url(#sun)"/><circle cx="200" cy="560" r="46" fill="#fff5cf"/>';
    const clouds = [[60, 330, 1], [320, 300, 1.2], [110, 440, .8], [300, 430, .9], [40, 500, .7], [360, 510, .7], [200, 380, .6]];
    clouds.forEach(([x, y, k], i) => { s += `<g class="cloud c${i % 3}" transform="translate(${x} ${y}) scale(${k})" opacity=".9"><ellipse cx="0" cy="0" rx="60" ry="18" fill="url(#cloud)"/><circle cx="-24" cy="-10" r="22" fill="url(#cloud)"/><circle cx="8" cy="-18" r="28" fill="url(#cloud)"/><circle cx="36" cy="-6" r="18" fill="url(#cloud)"/></g>`; });
    s += '<g fill="none" stroke="#5b3a4a" stroke-width="1.6" stroke-linecap="round" opacity=".6"><path d="M120 250 q6 -6 12 0 q6 -6 12 0"/><path d="M150 230 q5 -5 10 0 q5 -5 10 0"/><path d="M270 270 q5 -5 10 0 q5 -5 10 0"/></g>';
    s += '<rect y="600" width="400" height="90" fill="url(#sea)"/>';
    for (let i = 0; i < 9; i++) s += `<rect x="${170 + (i % 3) * 8 - i * 2}" y="${606 + i * 8}" width="${60 - i * 5}" height="2" rx="1" fill="#ffe9b8" opacity="${0.8 - i * 0.08}"/>`;
    for (let i = 0; i < 6; i++) s += `<path d="M0 ${620 + i * 12} q25 -5 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0" fill="none" stroke="#bfe0ef" stroke-width="1" opacity=".5"/>`;
    s += '<path d="M0 676 q40 -10 80 -4 t80 2 t80 -2 t80 4 t80 -2 V800 H0Z" fill="#fff" opacity=".7"/><path d="M0 684 q50 -10 100 -4 t100 2 t100 -2 t100 2 V800 H0Z" fill="url(#beach)"/>';
    s += temple(200, 700, 0.42, true);
    s += '<g fill="#d9a46c" opacity=".7"><ellipse cx="60" cy="760" rx="5" ry="2.5"/><ellipse cx="74" cy="748" rx="5" ry="2.5"/><ellipse cx="88" cy="764" rx="5" ry="2.5"/><ellipse cx="330" cy="770" rx="5" ry="2.5"/></g>';
    return s;
  };

  /* Postcards for the gallery, 320 x 220 */
  const sky = (a, b, id) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="320" height="220" fill="url(#${id})"/>`;
  const posts = [
    ['Shree Jagannath Temple, Puri', sky('#f7b267', '#f4845f', 'pg1') + '<circle cx="250" cy="60" r="24" fill="#ffe3a3"/><path d="M0 170h320v50H0z" fill="#7e0d12"/><path d="M120 170V100c0-30 20-55 40-62 20 7 40 32 40 62v70z" fill="#fff6ee"/><path d="M160 38v-18" stroke="#7e0d12" stroke-width="3"/><path d="M160 20l16 6-16 6z" fill="#a3161c"/><path d="M70 170v-40c0-14 12-28 22-30 10 2 22 16 22 30v40zM206 170v-40c0-14 12-28 22-30 10 2 22 16 22 30v40z" fill="#f3dcc4"/><path d="M140 170v-30h40v30" fill="#a3161c"/>'],
    ['Golden Beach, Puri', sky('#9fd3e6', '#d9eef3', 'pg2') + '<path d="M0 120c40-10 80 10 120 0s80-10 120 0 60 8 80 4v96H0z" fill="#3c8db5"/><path d="M0 150c50-12 110 8 160 0s110-8 160 2v68H0z" fill="#ecd9b0"/><path d="M60 180c10-20 30-20 40 0z" fill="#c9a660"/><circle cx="250" cy="50" r="20" fill="#fff6c4"/>'],
    ['Konark Sun Temple', sky('#ffd27a', '#f2b01e', 'pg3') + `<g>${temple(160, 200, 0.26, false).replace(/#9c1c24/g, '#6b3a22')}</g>`],
    ['Pattachitra, Raghurajpur', '<rect width="320" height="220" fill="#a3161c"/><rect x="14" y="14" width="292" height="192" fill="none" stroke="#f2b01e" stroke-width="4"/><rect x="24" y="24" width="272" height="172" fill="#f3dcc4"/><circle cx="160" cy="100" r="44" fill="#1d1d1b"/><circle cx="144" cy="94" r="12" fill="#fff"/><circle cx="176" cy="94" r="12" fill="#fff"/><circle cx="144" cy="94" r="5" fill="#1d1d1b"/><circle cx="176" cy="94" r="5" fill="#1d1d1b"/><path d="M140 120q20 12 40 0" stroke="#a3161c" stroke-width="5" fill="none"/><path d="M50 180c30-30 60-30 90 0M180 180c30-30 60-30 90 0" stroke="#3c8db5" stroke-width="5" fill="none"/>'],
    ['Rasagola, Pahala', sky('#fff1dc', '#f3dcc4', 'pg5') + '<ellipse cx="160" cy="170" rx="110" ry="26" fill="#c9a660"/><ellipse cx="160" cy="160" rx="100" ry="22" fill="#e6cc92"/><circle cx="125" cy="140" r="26" fill="#fffaf0" stroke="#e6cc92" stroke-width="2"/><circle cx="185" cy="138" r="28" fill="#fffaf0" stroke="#e6cc92" stroke-width="2"/><circle cx="155" cy="118" r="22" fill="#fff" stroke="#e6cc92" stroke-width="2"/>']
  ];
  return { chakra, temple, defs, gateWall, door, hero, posts, MAROON };
})();
