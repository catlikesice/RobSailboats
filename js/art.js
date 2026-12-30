// Illustrated scenes, drawn as SVG so each yacht keeps a consistent look.

const themes = {
  dawn: { sky: ['#f7b58a', '#fbd9b0', '#fdeedd'], sun: '#ff7a59', sea: ['#3f8f9a', '#1d5f73', '#123f55'], land: '#d99a86', foam: '#fdeedd' },
  noon: { sky: ['#4fb3c8', '#9fd8dc', '#e6f4ea'], sun: '#fff4d6', sea: ['#1f9aa6', '#127585', '#0b4f66'], land: '#7fb9b8', foam: '#e6f4ea' },
  dusk: { sky: ['#1b2347', '#7a3f6b', '#f08a5d'], sun: '#ffc56e', sea: ['#3b3f6e', '#232c55', '#141b3a'], land: '#4a3360', foam: '#ffc56e' },
  hero: { sky: ['#0a1628', '#16304d', '#7b4a68', '#f2905f'], sun: '#ffc56e', sea: ['#2b4a68', '#173553', '#0c1f35'], land: '#2a2c4a', foam: '#ffc56e' },
};

let uid = 0;

function wave(y, amp, len, width, height, fill, opacity = 1, cls = '') {
  const x0 = -len * 8;
  let d = `M${x0} ${y}`;
  for (let x = x0; x < width + len * 8; x += len) d += ` q${len / 4} ${-amp} ${len / 2} 0 t${len / 2} 0`;
  d += ` V${height} H${x0} Z`;
  return `<path class="${cls}" style="--len:${len}px" d="${d}" fill="${fill}" opacity="${opacity}"/>`;
}

// Each boat is drawn around x=0 with the waterline at y=0, roughly 300 wide.
const boats = {
  sail: `
    <g>
      <line x1="10" y1="-270" x2="10" y2="-30" stroke="#3a2a2a" stroke-width="5"/>
      <path d="M2 -262 C -30 -170 -70 -100 -105 -58 L2 -58 Z" fill="#fff8ec"/>
      <path d="M2 -262 C -10 -170 -30 -100 -50 -58 L2 -58 Z" fill="#ecdcc4"/>
      <path d="M18 -245 C 60 -170 95 -100 128 -46 L18 -62 Z" fill="#ff7a59"/>
      <path d="M18 -245 C 40 -170 55 -110 62 -55 L18 -62 Z" fill="#e85d43"/>
      <path d="M10 -270 l-26 7 26 7z" fill="#ffc56e"/>
      <line x1="-112" y1="-55" x2="10" y2="-55" stroke="#3a2a2a" stroke-width="4"/>
      <path d="M-50 -34 L-38 -48 H40 L58 -34Z" fill="#f1e4cf"/>
      <rect x="-28" y="-44" width="60" height="5" rx="2.5" fill="#123f55"/>
      <path d="M-140 -36 H160 C 145 -15 125 -2 105 4 H-118 C -130 -8 -136 -22 -140 -36Z" fill="#fff8ec"/>
      <path d="M-136 -28 H154 L150 -22 H-133Z" fill="#123f55"/>
      <path d="M-126 -8 H128 L105 4 H-118Z" fill="#ff7a59"/>
    </g>`,
  cat: `
    <g>
      <line x1="20" y1="-280" x2="20" y2="-70" stroke="#2c3e4a" stroke-width="5"/>
      <path d="M12 -276 C -30 -270 -50 -250 -58 -225 C -75 -170 -85 -130 -92 -92 L12 -92Z" fill="#fffdf6"/>
      <path d="M-62 -210 L12 -200 V-178 L-70 -186Z" fill="#f2b65a"/>
      <path d="M-74 -170 L12 -162 V-146 L-79 -152Z" fill="#ff7a59"/>
      <path d="M28 -240 C 70 -180 110 -110 140 -52 L28 -92Z" fill="#0b4f66"/>
      <path d="M28 -240 C 50 -190 68 -130 76 -76 L28 -92Z" fill="#083c50"/>
      <line x1="-98" y1="-88" x2="20" y2="-88" stroke="#2c3e4a" stroke-width="4"/>
      <path d="M-120 -62 H190 C 186 -42 176 -26 166 -14 H-110Z" fill="#c9d3d2"/>
      <path d="M90 -50 H170 M100 -56 H176" stroke="#2c3e4a" stroke-width="2"/>
      <path d="M-110 -44 L-96 -76 H50 C 70 -76 85 -58 96 -44Z" fill="#f4efe4"/>
      <path d="M-86 -68 H48 C 60 -68 70 -60 76 -52 H-94Z" fill="#17303f"/>
      <path d="M-120 -80 H-10" stroke="#2c3e4a" stroke-width="5" stroke-linecap="round"/>
      <path d="M-112 -80 V-44" stroke="#2c3e4a" stroke-width="3"/>
      <path d="M-155 -44 H160 C 156 -24 148 -8 140 4 H-148 C -154 -10 -156 -28 -155 -44Z" fill="#fffdf6"/>
      <path d="M-155 -28 H156 L153 -20 H-154Z" fill="#127585"/>
      <g fill="#17303f"><rect x="-80" y="-40" width="34" height="6" rx="3"/><rect x="-30" y="-40" width="34" height="6" rx="3"/><rect x="20" y="-40" width="34" height="6" rx="3"/></g>
    </g>`,
  motor: `
    <g>
      <path d="M-70 -128 L-50 -165 H-20 L-10 -128Z" fill="#e9e1d6"/>
      <path d="M-110 -132 H50 C 60 -132 62 -124 52 -124 H-110Z" fill="#fff8ec"/>
      <line x1="30" y1="-126" x2="44" y2="-100" stroke="#e9e1d6" stroke-width="4"/>
      <path d="M-100 -100 L-80 -112 H40 L70 -100Z" fill="#fff8ec"/>
      <path d="M-130 -58 L-100 -100 H60 C 90 -96 115 -75 130 -58Z" fill="#fff8ec"/>
      <path d="M-112 -68 L-92 -92 H58 C 80 -89 98 -78 108 -68Z" fill="#1a2240"/>
      <path d="M-60 -92 l-8 24 M-10 -92 l-8 24 M40 -92 l-8 24" stroke="#fff8ec" stroke-width="4"/>
      <path d="M-180 -64 H120 L200 -74 C 180 -40 150 -12 120 4 H-170Z" fill="#fff8ec"/>
      <path d="M-178 -52 H130 L188 -62" fill="none" stroke="#f2b65a" stroke-width="4"/>
      <path d="M-120 -40 H90 L70 -26 H-110Z" fill="#1a2240"/>
      <path d="M-173 -14 H150 L120 4 H-170Z" fill="#1a2240"/>
      <path d="M-200 -12 H-172 V-4 H-200Z" fill="#c9a27a"/>
    </g>`,
};

function gull(x, y, s, c) {
  return `<path transform="translate(${x} ${y}) scale(${s})" d="M-14 0 q7 -9 14 0 q7 -9 14 0" fill="none" stroke="${c}" stroke-width="2.5" stroke-linecap="round"/>`;
}

// Silhouette inspired by the Constanța Casino.
function casino(x, y, s, c, lit) {
  return `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}">
    <path d="M-260 40 V-6 H-150 L-130 0 H150 L200 12 L260 40Z"/>
    <rect x="-110" y="-52" width="220" height="56"/>
    <rect x="-120" y="-70" width="34" height="74"/><rect x="86" y="-70" width="34" height="74"/>
    <path d="M-124 -70 q21 -30 42 0Z M82 -70 q21 -30 42 0Z"/>
    <path d="M-50 4 V-70 C -50 -120 50 -120 50 -70 V4Z"/>
    <path d="M-60 -96 q60 -50 120 0Z"/>
    <path d="M-4 -118 h8 v-22 h-8z M-106 -88 h5 v-16 h-5z M101 -88 h5 v-16 h-5z"/>
    <rect x="-200" y="-80" width="10" height="80"/><path d="M-204 -80 h18 l-9 -14z"/>
    ${lit ? `<g fill="${lit}" opacity=".85"><path d="M-28 -30 V-62 C -28 -92 28 -92 28 -62 V-30Z"/>
      ${[-100, -74, 60, 96].map((w) => `<rect x="${w}" y="-40" width="10" height="22" rx="5"/>`).join('')}</g>` : ''}
  </g>`;
}

function sky(id, t, w, h, top = 0) {
  const stops = t.sky.map((c, i) => `<stop offset="${i / (t.sky.length - 1)}" stop-color="${c}"/>`).join('');
  return `<defs><linearGradient id="sky${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${top}" x2="0" y2="${h}">${stops}</linearGradient>
    <radialGradient id="glow${id}"><stop offset="0" stop-color="${t.sun}" stop-opacity=".6"/><stop offset=".3" stop-color="${t.sun}" stop-opacity=".45"/><stop offset="1" stop-color="${t.sun}" stop-opacity="0"/></radialGradient></defs>
    <rect x="-600" y="-900" width="${w + 1200}" height="${h + 900}" fill="url(#sky${id})"/>`;
}

function glints(x, y, color, n = 7) {
  return Array.from({ length: n }, (_, i) => {
    const w = 120 - i * 12 + (i % 2) * 20;
    return `<rect class="glint" style="animation-delay:${i * 0.3}s" x="${x - w / 2 + ((i % 3) - 1) * 10}" y="${y + i * 13}" width="${w}" height="4" rx="2" fill="${color}" opacity="${0.7 - i * 0.08}"/>`;
  }).join('');
}

export function yachtArt(yacht, label = '', tall = false) {
  const id = ++uid;
  const t = themes[yacht.theme];
  const W = 600, H = 460, hz = 320;
  const scale = yacht.art === 'motor' ? 1.1 : 0.98;
  const dark = yacht.theme === 'dusk';
  return `<svg viewBox="${tall ? '40 -260 520 900' : `0 0 ${W} ${H}`}" preserveAspectRatio="xMidYMid slice" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>
    ${sky(id, t, W, hz + 10, tall ? -300 : 0)}
    <circle cx="420" cy="${dark ? 290 : 150}" r="${tall ? 260 : 170}" fill="url(#glow${id})"/>
    <circle cx="420" cy="${dark ? 290 : 150}" r="62" fill="${t.sun}"/>
    ${gull(110, 90, 1.2, dark ? '#ffc56e' : '#123f55')}${gull(150, 120, 0.8, dark ? '#ffc56e' : '#123f55')}
    ${casino(90, hz, 0.55, t.land, dark ? '#ffc56e' : '')}
    <rect x="-600" y="${hz}" width="${W + 1200}" height="900" fill="${t.sea[0]}"/>
    ${glints(420, hz + 10, t.foam, 5)}
    ${wave(hz + 60, 8, 120, W, 1200, t.sea[1], 1, 'wave')}
    <g transform="translate(290 ${hz + 70}) scale(${scale})"><g class="bob">${boats[yacht.art]}</g></g>
    ${wave(hz + 74, 7, 90, W, 1200, t.sea[1], 1, 'wave')}
    ${wave(hz + 108, 10, 150, W, 1200, t.sea[2], 1, 'wave slow')}
    ${tall ? glints(300, hz + 150, t.foam, 8) : ''}
  </svg>`;
}

export function heroArt() {
  const id = ++uid;
  const t = themes.hero;
  const W = 1600, H = 900, hz = 600;
  const stars = Array.from({ length: 46 }, (_, i) => {
    const r = (k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
    const x = (r(1) * W).toFixed(0), y = (r(2) * 320).toFixed(0);
    return `<circle class="star" style="animation-delay:${(i % 7) * 0.6}s" cx="${x}" cy="${y}" r="${(i % 3) * 0.6 + 0.8}" fill="#fff3dc"/>`;
  }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
    ${sky(id, t, W, hz + 10)}${stars}
    <circle cx="1230" cy="${hz - 40}" r="420" fill="url(#glow${id})"/>
    <circle cx="1230" cy="${hz - 40}" r="130" fill="${t.sun}"/>
    ${gull(980, 300, 1.6, '#ffe2b8')}${gull(1040, 270, 1.1, '#ffe2b8')}${gull(1400, 330, 1.2, '#ffe2b8')}
    ${casino(200, hz, 1.1, t.land, '#ffc56e')}
    <rect x="-600" y="${hz}" width="${W + 1200}" height="900" fill="${t.sea[0]}"/>
    ${glints(1230, hz + 12, t.foam, 9)}
    <g transform="translate(960 ${hz + 50}) scale(.6)"><g class="bob d2">${boats.cat}</g></g>
    ${wave(hz + 52, 5, 100, W, H, t.sea[0], 1, 'wave slow')}
    <g transform="translate(1440 ${hz + 120}) scale(.72)"><g class="bob d1">${boats.motor}</g></g>
    ${wave(hz + 122, 8, 140, W, H, t.sea[1], 1, 'wave')}
    <g transform="translate(1190 ${hz + 190}) scale(1.35)"><g class="bob">${boats.sail}</g></g>
    ${wave(hz + 194, 12, 180, W, H, '#112a44', 1, 'wave')}
    ${wave(hz + 250, 14, 240, W, H, t.sea[2], 1, 'wave slow')}
  </svg>`;
}
