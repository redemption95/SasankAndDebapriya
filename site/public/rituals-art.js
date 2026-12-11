/* Animated illustrations for "The rituals of a typical Odia wedding" (viewBox 0 0 120 120).
   Classes a-* are animated in styles.css. Only one is in the page at a time. */
window.RIT_ART = (() => {
  const fl = (x, y, s = 1, cls = 'a-flick') => `<g transform="translate(${x} ${y}) scale(${s})"><path class="${cls}" d="M0 0c-9-3-10-15-2-24 0 7 5 8 5 2 6 6 8 19-3 22z" fill="#f29d12"/><path class="${cls} d2" d="M0 0c-5-2-5-9 0-13 0 4 3 4 3 1 3 4 3 10-3 12z" fill="#ffd36b"/></g>`;
  const star = (x, y, d, c = '#f3c66b') => `<path class="a-twinkle" style="animation-delay:${d}s" d="M${x} ${y - 5}l1.4 3.6 3.6 1.4-3.6 1.4-1.4 3.6-1.4-3.6-3.6-1.4 3.6-1.4z" fill="${c}"/>`;
  const marigold = (x, y, r = 5) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#f29d12"/><circle r="${r * .62}" fill="#f7b733"/><circle r="${r * .28}" fill="#c96a05"/></g>`;
  const bangles = (x, y, n, rot) => Array.from({ length: n }, (_, i) => `<rect x="${x + i * 4.2}" y="${y}" width="3.4" height="17" rx="1.7" fill="${['#b8142c', '#d99a1e', '#b8142c', '#2f8f5b'][i % 4]}" transform="rotate(${rot} ${x} ${y})"/>`).join('');
  return {
    /* Nirbandha: the match is fixed over a brass plate of betel, coconut and two rings */
    rings: `
      ${star(60, 22, 0)}${star(28, 30, .4, '#e0334b')}${star(94, 30, .8)}
      <g class="a-ringL"><circle cx="46" cy="46" r="12" fill="none" stroke="#d99a1e" stroke-width="5"/><circle cx="46" cy="46" r="12" fill="none" stroke="#f8dc8c" stroke-width="1.6"/><path d="M46 29l4.5 5-4.5 4.5-4.5-4.5z" fill="#e0334b"/></g>
      <g class="a-ringR"><circle cx="74" cy="46" r="12" fill="none" stroke="#d99a1e" stroke-width="5"/><circle cx="74" cy="46" r="12" fill="none" stroke="#f8dc8c" stroke-width="1.6"/><path d="M74 29l4.5 5-4.5 4.5-4.5-4.5z" fill="#2f8fbf"/></g>
      <ellipse cx="60" cy="96" rx="44" ry="11" fill="#a8701a"/><ellipse cx="60" cy="93" rx="44" ry="11" fill="#f3c66b"/><ellipse cx="60" cy="93" rx="35" ry="7.5" fill="#e3ab42"/>
      <path d="M30 92c-5-11 4-20 16-17-2 9-7 15-16 17z" fill="#5f8f3a"/><path d="M90 92c5-11-4-20-16-17 2 9 7 15 16 17z" fill="#6f9f45"/>
      <ellipse cx="60" cy="82" rx="12" ry="13" fill="#8a5a2b"/><path d="M52 74c4-3 12-3 16 0" stroke="#6b4423" stroke-width="2" fill="none"/><circle cx="60" cy="81" r="2.6" fill="#b8142c"/>
      ${marigold(42, 90, 4)}${marigold(78, 90, 4)}`,

    /* Jayee Anukula: the invitation rises out of its envelope */
    card: `
      ${star(24, 26, .2, '#e0334b')}${star(98, 22, .7)}${star(90, 52, 1.1, '#e0334b')}
      <rect x="20" y="56" width="80" height="48" rx="5" fill="#8f0f22"/>
      <g class="a-rise"><rect x="30" y="28" width="60" height="56" rx="3" fill="#fffaf0" stroke="#d99a1e" stroke-width="2"/>
        <rect x="34" y="32" width="52" height="48" rx="2" fill="none" stroke="#f3c66b" stroke-width="1" stroke-dasharray="2 2"/>
        ${marigold(60, 43, 5)}<path d="M44 56h32M48 63h24M52 70h16" stroke="#b8142c" stroke-width="2.4" stroke-linecap="round"/></g>
      <path d="M20 62l40 24 40-24v42H20z" fill="#d0203a"/><path d="M20 104l40-24 40 24z" fill="#b8142c"/>
      <circle cx="60" cy="86" r="7" fill="#f3c66b"/><circle cx="60" cy="86" r="4" fill="#d99a1e"/>`,

    /* Diya Mangula: the bride's bangles, sindoor and saree offered at the Goddess's temple */
    diya: `
      <path d="M60 20V6" stroke="#5e0b16" stroke-width="1.6"/><path class="a-wave" d="M60 6l16 4-16 5z" fill="#e0334b"/>
      <path d="M44 66c0-18 7-32 16-42 9 10 16 24 16 42z" fill="#f0a53a"/><path d="M50 66c0-14 4-26 10-34 6 8 10 20 10 34" fill="none" stroke="#fff3d0" stroke-width="1.4"/><path d="M47 50h26M45 58h30" stroke="#c97a17" stroke-width="1.4"/>
      <circle cx="60" cy="22" r="3" fill="#d99a1e"/>
      <rect x="40" y="66" width="40" height="28" fill="#fbe1cf"/><path d="M53 94V80a7 7 0 0 1 14 0v14z" fill="#5e0b16"/><path class="a-glow" d="M55 94V81a5 5 0 0 1 10 0v13z" fill="#f7b733"/>
      <ellipse cx="60" cy="104" rx="40" ry="7" fill="#d99a1e"/><ellipse cx="60" cy="102" rx="40" ry="7" fill="#f3c66b"/>
      <ellipse cx="34" cy="99" rx="8" ry="3.4" fill="none" stroke="#b8142c" stroke-width="2.4"/><ellipse cx="34" cy="96.6" rx="8" ry="3.4" fill="none" stroke="#2f8f5b" stroke-width="2.4"/><ellipse cx="34" cy="94.2" rx="8" ry="3.4" fill="none" stroke="#d99a1e" stroke-width="2.4"/>
      <path d="M46 96h14v6H46z" fill="#c41a33"/><path d="M46 98h14" stroke="#f3c66b" stroke-width="1.2"/>
      <rect x="63" y="94" width="8" height="7" rx="2" fill="#b8142c"/><circle cx="67" cy="94" r="2.4" fill="#e0334b"/>
      <path d="M78 100c2 5 16 5 18 0z" fill="#b5562b"/>${fl(87, 99, .45)}`,

    /* Mangana: turmeric paste for the bride */
    haldi: `
      ${[[36, 50, 0], [50, 40, .6], [70, 46, 1.2], [84, 36, 1.8], [60, 30, 2.4]].map(([x, y, d]) => `<circle class="a-float" style="animation-delay:${d}s" cx="${x}" cy="${y}" r="3.2" fill="#f5c400"/>`).join('')}
      <path d="M22 72h76c0 19-17 32-38 32S22 91 22 72z" fill="#c98a1a"/><path d="M26 76c4 14 18 24 34 24" stroke="#f3c66b" stroke-width="2" fill="none" opacity=".6"/>
      <ellipse cx="60" cy="72" rx="38" ry="9" fill="#f3c66b"/><ellipse cx="60" cy="72" rx="32" ry="6.5" fill="#f5c400"/><ellipse cx="54" cy="71" rx="10" ry="2" fill="#ffe36b"/>
      <g class="a-dip"><path d="M92 16L70 66" stroke="#6b4423" stroke-width="3" stroke-linecap="round"/><path d="M70 68c-9-3-11-14-4-20 8 3 10 13 4 20z" fill="#5f8f3a"/><path d="M70 68l-3-18" stroke="#3f6b25" stroke-width="1"/></g>
      <path d="M18 108c6-5 14-5 20 0" stroke="#e08a00" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M84 110c6-4 12-3 18 1" stroke="#e8950c" stroke-width="5" stroke-linecap="round" fill="none"/>
      ${marigold(100, 96, 4.4)}`,

    /* Baranugaman: the groom arrives under a ceremonial umbrella, with drums and music */
    baraat: `
      ${[[96, 40, 0, '#b8142c'], [104, 60, .9, '#d99a1e'], [90, 24, 1.8, '#e0334b']].map(([x, y, d, c]) => `<g class="a-float" style="animation-delay:${d}s"><path d="M${x} ${y}v-9l7-2v9" stroke="${c}" stroke-width="2" fill="none"/><circle cx="${x - 2}" cy="${y}" r="2.6" fill="${c}"/><circle cx="${x + 5}" cy="${y - 2}" r="2.6" fill="${c}"/></g>`).join('')}
      <g class="a-sway"><path d="M66 22v80" stroke="#a8701a" stroke-width="2.4"/>
        <path d="M36 42c0-14 13-24 30-24s30 10 30 24z" fill="#b8142c"/><path d="M50 42c2-10 8-18 16-24 8 6 14 14 16 24" fill="none" stroke="#f3c66b" stroke-width="1.6"/>
        ${[38, 45, 52, 59, 66, 73, 80, 87, 94].map(x => `<circle cx="${x}" cy="44" r="2.4" fill="#f3c66b"/>`).join('')}<circle cx="66" cy="16" r="3" fill="#d99a1e"/></g>
      <path d="M50 104c0-22 4-36 12-36s12 14 12 36z" fill="#fffaf0"/><path d="M62 68v36" stroke="#d99a1e" stroke-width="1.6"/><path d="M50 104h24" stroke="#d99a1e" stroke-width="3"/>
      <circle cx="62" cy="59" r="7.5" fill="#f0c8a8"/><path d="M54.5 55l2-9 5.5 4 5.5-4 2 9z" fill="#d99a1e"/><circle cx="62" cy="49" r="1.6" fill="#e0334b"/>
      <path d="M55 70c3 9 11 9 14 0" stroke="#f29d12" stroke-width="3.4" fill="none" stroke-dasharray=".1 4.2" stroke-linecap="round"/>
      <g class="a-beat"><ellipse cx="24" cy="92" rx="13" ry="10" fill="#b5562b"/><ellipse cx="13" cy="92" rx="3" ry="10" fill="#f3d9b0"/><ellipse cx="35" cy="92" rx="3" ry="10" fill="#f3d9b0"/><path d="M14 86l20 12M14 98l20-12" stroke="#f3c66b" stroke-width="1.2"/></g>`,

    /* Kanyadana: the father gives the bride's hand into the groom's, with sacred water */
    give: `
      <g transform="rotate(-38 84 24)"><path d="M72 18c0-9 24-9 24 0 0 12-5 18-12 18s-12-6-12-18z" fill="#d99a1e"/><rect x="77" y="7" width="14" height="6" rx="2" fill="#f3c66b"/><path d="M73 22c7 3 15 3 22 0" stroke="#b8142c" stroke-width="2" fill="none"/></g>
      ${[0, .4, .8].map(d => `<ellipse class="a-drop" style="animation-delay:${d}s" cx="70" cy="30" rx="2" ry="3" fill="#5fb4dc"/>`).join('')}
      <path d="M120 82C98 82 82 84 68 87c-10 2-14 9-6 12 14 4 38 3 58 3z" fill="#e8b993"/><path d="M104 79h16v26h-16z" fill="#fffaf0"/><path d="M104 79v26" stroke="#d99a1e" stroke-width="3"/>
      <g class="a-lower"><path d="M0 50c20 6 40 13 56 23 8 5 9 11 3 13-12 1-27-5-42-11C9 72 4 70 0 68z" fill="#f6d2b8"/><path d="M56 73c6 3 9 8 4 11-3 1-6 1-9 0 1-4 3-8 5-11z" fill="#b8142c"/>${bangles(8, 50, 4, 20)}
        <path d="M0 44l14 5-6 20-8-1z" fill="#c41a33"/></g>
      ${star(30, 24, .3, '#e0334b')}${star(44, 104, 1)}`,

    /* Hata Ganthi: the sacred thread wraps their joined hands */
    knot: `
      ${star(30, 26, 0)}${star(92, 22, .6, '#e0334b')}${star(98, 98, 1.2)}
      <path d="M120 66C98 68 76 72 56 75c-8 1-10 8-2 10 20 4 44 4 66 4z" fill="#e8b993"/><path d="M104 62h16v30h-16z" fill="#fffaf0"/><path d="M104 62v30" stroke="#d99a1e" stroke-width="3"/>
      <path d="M0 50c28 4 50 9 66 16 8 3 8 10 0 11-18 1-40-2-66-6z" fill="#f6d2b8"/><path d="M64 66c6 2 8 8 3 10-3 0-5 0-8-1 1-3 3-6 5-9z" fill="#b8142c"/>${bangles(10, 46, 4, 8)}
      <path d="M0 44l12 2-3 26-9-1z" fill="#c41a33"/>
      ${[0, 1, 2].map(i => `<path class="a-draw" style="animation-delay:${i * .35}s" d="M${46 + i * 8} 56c12 4 12 30 1 34" pathLength="1" fill="none" stroke="#d99a1e" stroke-width="3.4" stroke-linecap="round"/><path class="a-draw" style="animation-delay:${i * .35}s" d="M${46 + i * 8} 56c12 4 12 30 1 34" pathLength="1" fill="none" stroke="#fffdf6" stroke-width="1.4" stroke-linecap="round"/>`).join('')}
      <path d="M54 54c-2-12-8-18-10-28M60 54c3-12 9-18 10-28" stroke="#d99a1e" stroke-width="1.4" fill="none"/>
      <g class="a-bloom">${marigold(56, 52, 7)}</g>`,

    /* Saptapadi: seven steps around the sacred fire, over seven mounds of rice */
    steps: `
      <ellipse cx="60" cy="80" rx="46" ry="22" fill="none" stroke="#d99a1e" stroke-width="1.4" stroke-dasharray="2 4"/>
      <path d="M46 70h28l-5 12H51z" fill="#b5562b"/><path d="M46 70h28" stroke="#f3c66b" stroke-width="2"/>
      <ellipse class="a-glow" cx="60" cy="58" rx="22" ry="18" fill="#ffcf73" opacity=".45"/>${fl(60, 70, 1.05)}${fl(52, 70, .6)}${fl(68, 70, .65)}
      ${[[14.7, 81.8], [23.1, 91.1], [39.3, 97.6], [60, 100], [80.7, 97.6], [96.9, 91.1], [105.3, 81.8]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y + 2}" rx="7" ry="3.6" fill="#fffaf0" stroke="#e7d7c4" stroke-width=".8"/><circle cx="${x}" cy="${y}" r="1.2" fill="#d99a1e"/><g class="a-step" style="animation-delay:${i * .45}s"><ellipse cx="${x}" cy="${y - 2}" rx="2.6" ry="4.2" fill="#b8142c"/><circle cx="${x - 1.6}" cy="${y - 7.6}" r="1" fill="#b8142c"/><circle cx="${x + .4}" cy="${y - 8.2}" r="1" fill="#b8142c"/><circle cx="${x + 2.2}" cy="${y - 7.6}" r="1" fill="#b8142c"/></g>`).join('')}
      ${star(20, 30, .2)}${star(100, 28, .9, '#e0334b')}`,

    /* Khai Pora: puffed rice offered into the sacred fire */
    khai: `
      <g transform="rotate(-18 52 34)"><path d="M26 26c18-8 40-8 56 2l-8 18c-14-6-28-6-40-2z" fill="#d9b26a"/><path d="M30 30c16-6 34-6 48 2M32 36c14-5 30-5 42 2M34 42c12-4 26-4 38 1" stroke="#a8803a" stroke-width="1.2" fill="none"/>
        <ellipse cx="54" cy="26" rx="22" ry="5" fill="#fffaf0"/><circle cx="46" cy="25" r="2" fill="#fff"/><circle cx="58" cy="24" r="2" fill="#fff"/></g>
      ${[[-4, 0], [4, .25], [0, .5], [-8, .75], [6, 1], [-2, 1.25]].map(([dx, d]) => `<ellipse class="a-fall" style="--dx:${dx}px;animation-delay:${d}s" cx="66" cy="44" rx="2.2" ry="1.6" fill="#fffaf0" stroke="#e6d3b5" stroke-width=".5"/>`).join('')}
      <ellipse class="a-glow" cx="62" cy="86" rx="30" ry="18" fill="#ffcf73" opacity=".45"/>
      ${fl(62, 96, 1.3)}${fl(50, 96, .8)}${fl(74, 96, .85)}
      <path d="M36 96h52l-6 14H42z" fill="#b5562b"/><path d="M36 96h52" stroke="#f3c66b" stroke-width="2.4"/><path d="M40 103h44" stroke="#d07a45" stroke-width="1.4"/>`,

    /* Chauthi: on the fourth day, a puja at the groom's home completes the rituals */
    home: `
      ${[0, 1.1].map(d => `<path class="a-smoke" style="animation-delay:${d}s" d="M96 84c-4-6 4-10 0-16s4-10 0-16" stroke="#cdb8aa" stroke-width="2.4" fill="none" stroke-linecap="round"/>`).join('')}
      <path d="M14 56L60 22l46 34z" fill="#b8142c"/><path d="M24 54L60 28l36 26" fill="none" stroke="#f3c66b" stroke-width="1.6"/>
      <rect x="24" y="54" width="72" height="50" fill="#fbe1cf"/><rect x="24" y="100" width="72" height="4" fill="#e8c4ad"/>
      <path class="a-glow" d="M50 104V80a10 10 0 0 1 20 0v24z" fill="#f7b733"/><path d="M50 104V80a10 10 0 0 1 20 0v24" fill="none" stroke="#5e0b16" stroke-width="2"/>
      <g class="a-sway2"><path d="M26 58h68" stroke="#6b4423" stroke-width="1.2"/>${[30, 38, 46, 54, 62, 70, 78, 86].map((x, i) => i % 2 ? marigold(x, 62, 3) : `<path d="M${x} 58c-3 4-2 9 0 11 2-2 3-7 0-11z" fill="#5f8f3a"/>`).join('')}</g>
      <rect x="30" y="72" width="12" height="12" rx="2" fill="#f3c66b"/><path d="M36 72v12M30 78h12" stroke="#a8701a" stroke-width="1"/>
      ${[0, 1, 2, 3, 4].map(i => `<circle cx="${46 + i * 7}" cy="110" r="1.8" fill="#fff"/>`).join('')}
      <path d="M86 98c2 5 16 5 18 0z" fill="#b5562b"/>${fl(95, 98, .5)}<ellipse cx="95" cy="90" rx="5.5" ry="6" fill="#8a5a2b"/>`,

    /* Mangalakrutya: kalasha with mango leaves and coconut, lamps lit for blessings */
    mangal: `
      ${star(22, 26, 0)}${star(98, 24, .6, '#e0334b')}${star(102, 70, 1.1)}
      <ellipse class="a-glow" cx="60" cy="58" rx="34" ry="30" fill="#ffe2a6" opacity=".6"/>
      ${[-58, -30, -6, 18, 42, 66].map((r, i) => `<ellipse cx="60" cy="30" rx="5.6" ry="17" fill="${['#5f8f3a', '#6f9f45', '#4f7f30'][i % 3]}" transform="rotate(${r} 60 48)"/>`).join('')}
      <ellipse cx="60" cy="38" rx="12" ry="14" fill="#8a5a2b"/><path d="M60 24c-2-5 1-8 4-9" stroke="#6b4423" stroke-width="2" fill="none"/><circle cx="60" cy="40" r="2.4" fill="#b8142c"/>
      <rect x="48" y="50" width="24" height="9" rx="2" fill="#f3c66b"/><ellipse cx="60" cy="51" rx="16" ry="3.6" fill="#f8dc8c" stroke="#a8701a" stroke-width=".8"/>
      <path d="M36 92c-8-20 2-36 24-36s32 16 24 36c-4 10-44 10-48 0z" fill="#d99a1e"/><path d="M40 72c12 6 28 6 40 0" stroke="#b8142c" stroke-width="3" fill="none"/><path d="M42 78c12 5 24 5 36 0" stroke="#fffaf0" stroke-width="1.2" stroke-dasharray="2 3" fill="none"/>
      <circle cx="60" cy="86" r="4.6" fill="#b8142c"/><path d="M44 66c3-4 7-6 11-6" stroke="#fff3c4" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".7"/>
      <ellipse cx="60" cy="104" rx="42" ry="6" fill="#f6d2c4"/>
      ${[[20, 104], [100, 104]].map(([x, y]) => `<path d="M${x - 9} ${y - 3}c2 5 16 5 18 0z" fill="#b5562b"/>${fl(x, y - 3, .5)}`).join('')}`,

    /* Dinner: an Odia feast served on a banana leaf */
    feast: `
      ${[0, .9, 1.8].map((d, i) => `<path class="a-smoke" style="animation-delay:${d}s" d="M${48 + i * 12} 54c-4-6 4-10 0-16s4-10 0-16" stroke="#e6d3c6" stroke-width="2.4" fill="none" stroke-linecap="round"/>`).join('')}
      <path d="M8 84C20 62 60 56 112 66c-6 24-46 38-104 18z" fill="#3f8f3a"/><path d="M10 84C40 74 80 70 110 68" stroke="#7cbf5a" stroke-width="1.6" fill="none"/>
      ${[[22, 78], [36, 74], [52, 72], [70, 71], [88, 70]].map(([x, y]) => `<path d="M${x} ${y}l-4 10" stroke="#6aa84f" stroke-width=".8"/>`).join('')}
      <ellipse cx="58" cy="76" rx="18" ry="8" fill="#fffaf0"/><ellipse cx="56" cy="73" rx="12" ry="5" fill="#fff"/>
      <ellipse cx="32" cy="80" rx="8" ry="4" fill="#f2b705"/><ellipse cx="84" cy="74" rx="9" ry="4.4" fill="#c96a05"/><ellipse cx="96" cy="80" rx="6" ry="3" fill="#e0334b"/>
      <circle cx="42" cy="70" r="5" fill="#d9a35a"/><circle cx="76" cy="84" r="4.4" fill="#e8c27a"/><circle cx="72" cy="66" r="3.6" fill="#f3c66b"/>
      <path d="M20 96h80" stroke="#d99a1e" stroke-width="1" stroke-dasharray="1 4" opacity=".6"/>
      ${star(24, 30, .3)}${star(96, 32, 1, '#e0334b')}`,

    /* Mehendi & Sangeet: a hennaed hand, a dholak and music */
    mehendi: `
      ${[[86, 30, 0, '#b8142c'], [100, 50, .8, '#d99a1e'], [78, 14, 1.6, '#e0334b']].map(([x, y, d, c]) => `<g class="a-float" style="animation-delay:${d}s"><path d="M${x} ${y}v-9l7-2v9" stroke="${c}" stroke-width="2" fill="none"/><circle cx="${x - 2}" cy="${y}" r="2.6" fill="${c}"/><circle cx="${x + 5}" cy="${y - 2}" r="2.6" fill="${c}"/></g>`).join('')}
      <g class="a-wave2"><path d="M30 104V62c0-4 6-4 6 0v-22c0-4 6-4 6 0v-4c0-4 6-4 6 0v4c0-4 6-4 6 0v8c0-4 6-4 6 0v22c0 18-8 34-24 34z" fill="#f6d2b8"/>
        <g fill="none" stroke="#9b3b1f" stroke-width="1.1" stroke-linecap="round">
          <circle cx="45" cy="80" r="7"/><circle cx="45" cy="80" r="3"/><circle cx="45" cy="80" r="10.5" stroke-dasharray="1.4 2.6"/>
          <path d="M33 44h4M33 50h4M39 38h4M39 44h4M45 36h4M45 42h4M51 44h4M51 50h4M33 66c4 2 8 2 12 0M36 96c6 3 12 3 18 0M40 100l4 4 4-4"/></g>
        <path d="M33 40c0-3 4-3 4 0M39 36c0-3 4-3 4 0M45 34c0-3 4-3 4 0M51 42c0-3 4-3 4 0" fill="#9b3b1f"/></g>
      <g class="a-beat"><path d="M68 84c0-8 10-12 22-12s22 4 22 12-10 12-22 12-22-4-22-12z" fill="#b5562b"/>
        <ellipse cx="70" cy="84" rx="3.6" ry="11" fill="#f3d9b0"/><ellipse cx="110" cy="84" rx="3.6" ry="11" fill="#f3d9b0"/>
        <path d="M72 76l36 16M72 92l36-16" stroke="#f3c66b" stroke-width="1.2"/><path d="M78 74v20M90 72v24M102 74v20" stroke="#d99a1e" stroke-width="1.6"/></g>
      ${marigold(18, 30, 4)}${marigold(62, 108, 4)}${star(60, 20, .4)}`,

    /* Pool party, DJ & dinner: a lit pool, a DJ deck and party lights */
    party: `
      ${[[16, '#e0334b'], [36, '#f7b733'], [56, '#2f8fbf'], [76, '#e0334b'], [96, '#f7b733']].map(([x, c], i) => `<path class="a-beam" style="animation-delay:${i * .25}s" d="M${x + 4} 6l-10 58h20z" fill="${c}" opacity=".22"/><circle class="a-twinkle" style="animation-delay:${i * .25}s" cx="${x + 4}" cy="8" r="3" fill="${c}"/>`).join('')}
      <path d="M6 70h108v36c0 4-4 8-8 8H14c-4 0-8-4-8-8z" fill="#5fb4dc"/><path d="M6 70h108v6H6z" fill="#fffaf0"/>
      ${[0, 1, 2].map(i => `<path class="m-wave" style="animation-delay:${-i * .8}s" d="M${14 + i * 30} ${88 + i * 7}q8-4 16 0t16 0t16 0" stroke="#e8f7fc" stroke-width="2" fill="none" stroke-linecap="round"/>`).join('')}
      <circle class="a-bob" cx="92" cy="96" r="7" fill="none" stroke="#e0334b" stroke-width="4"/>
      <rect x="34" y="44" width="52" height="20" rx="3" fill="#2a1216"/><rect x="34" y="44" width="52" height="3" fill="#d99a1e"/>
      <g class="a-spin"><circle cx="48" cy="54" r="7" fill="#4a2a2e"/><path d="M48 47v14" stroke="#d99a1e" stroke-width="1.4"/></g>
      <g class="a-spin" style="animation-direction:reverse"><circle cx="72" cy="54" r="7" fill="#4a2a2e"/><path d="M72 47v14" stroke="#d99a1e" stroke-width="1.4"/></g>
      <circle cx="60" cy="52" r="1.6" fill="#7cf07a"/><circle cx="60" cy="57" r="1.6" fill="#e0334b"/>
      <rect x="92" y="50" width="16" height="14" rx="2" fill="#fffaf0"/><ellipse cx="100" cy="52" rx="7" ry="2.6" fill="#f3c66b"/><path d="M96 48c-2-4 2-6 0-10M102 48c-2-4 2-6 0-10" class="a-smoke" stroke="#e6d3c6" stroke-width="1.6" fill="none"/>`,

    /* Reception: a lit stage with the couple's chairs and festoon lights */
    stage: `
      ${Array.from({ length: 11 }, (_, i) => { const x = 14 + i * 9.2, y = 22 + Math.sin(i / 10 * Math.PI) * 10; return `<circle class="a-twinkle" style="animation-delay:${(i % 4) * .3}s" cx="${x}" cy="${y}" r="2.4" fill="${['#ffd36b', '#e0334b', '#f7b733'][i % 3]}"/>`; }).join('')}
      <path d="M14 22c30 14 62 14 92 0" stroke="#5e0b16" stroke-width="1" fill="none"/>
      <path d="M24 98V52c0-18 16-26 36-26s36 8 36 26v46" fill="none" stroke="#d99a1e" stroke-width="5"/>
      <path d="M30 98V54c0-14 13-22 30-22s30 8 30 22v44" fill="#fbe1cf"/>
      ${[36, 44, 52, 60, 68, 76, 84].map((x, i) => `<circle cx="${x}" cy="${38 + Math.abs(i - 3) * 2.6}" r="2.6" fill="${i % 2 ? '#f29d12' : '#e0334b'}"/>`).join('')}
      <ellipse class="a-glow" cx="60" cy="72" rx="26" ry="18" fill="#ffd98a" opacity=".55"/>
      <path d="M40 90V66c0-6 4-9 8-9s8 3 8 9v24z" fill="#b8142c"/><path d="M64 90V66c0-6 4-9 8-9s8 3 8 9v24z" fill="#b8142c"/>
      <path d="M38 80h20v10H38zM62 80h20v10H62z" fill="#8f0f22"/><path d="M44 66c0-3 2-5 4-5s4 2 4 5" stroke="#f3c66b" stroke-width="1.4" fill="none"/><path d="M68 66c0-3 2-5 4-5s4 2 4 5" stroke="#f3c66b" stroke-width="1.4" fill="none"/>
      <rect x="18" y="98" width="84" height="8" rx="2" fill="#5e0b16"/><rect x="18" y="98" width="84" height="2" fill="#d99a1e"/>
      ${[[22, 92], [98, 92]].map(([x, y]) => `<g>${marigold(x, y, 5)}${marigold(x, y - 9, 4)}</g>`).join('')}`,
  };
})();
