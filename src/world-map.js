// The map of the whole world: every country with its real rails, and the journeys between them.
const PLACES = { // [column, row] on a wide screen and on a tall one
  china: ['China', '🐉', '#7fb38a', [0, 0], [0, 0]], thai: ['Thailand', '🏮', '#6fbf73', [1, 0], [0, 1]], snow: ['Christmas', '🎄', '#cfdcff', [1, 1], [1, 1]], canada: ['Canada', '🐋', '#4f9f7a', [2, 0], [0, 2]],
  ukraine: ['Ukraine', '🌻', '#a9c35a', [2, 1], [1, 2]], california: ['California', '🎡', '#e0b56a', [3, 0], [0, 3]], norway: ['Norway', '🏔️', '#6fae8c', [3, 1], [1, 3]], japan: ['Japan', '🗻', '#f0a8c0', [0, 1], [1, 0]], moon: ['Moon', '🌙', '#aeb4cc', null, null], garden: ['Garden', '🌸', '#a5d86a', null, null], core: ['Dinosaurs', '🦕', '#ff8a3c', null, null],
};
const WAYS = [['japan', 'canada', '🕊️'], ['china', 'japan', '⛩️'], ['snow', 'thai', '🚇'], ['thai', 'china', '☁️'], ['thai', 'canada', '⛴️'], ['canada', 'california', '🛤️'], ['canada', 'ukraine', '✨'], ['ukraine', 'norway', '🚇'], ['norway', 'snow', '🦌'], ['snow', 'moon', '🚀'], ['moon', 'garden', '🌀'], ['snow', 'core', '🌋']];
const W = 210, H = 158, BALL = 136, round = k => k === 'moon' || k === 'garden' || k === 'core'; // the Moon and the Garden Planet are balls that hang above everything else
const size = k => (round(k) ? [BALL, BALL] : [W, H]);
/** el: where to draw. boxes: the part of the world each country covers. rails: [{ d, pts }]. pics: faces of the friends. haltPins: draws the stations where trains are changed. */
export function worldMap(el, { boxes, rails, pics, lands, haltPins, faceOf, now, onOpen, onClose }) {
  let tall = null, UP = 92, svg, me, near = null; const at = {};
  const seen = (r, b) => r.pts.some(p => p.x > b[0] && p.x < b[0] + b[2] && p.z > b[1] && p.z < b[1] + b[3]);
  const whole = () => (tall ? '0 0 610 1462' : '0 0 1010 872');
  function draw() {
    tall = innerHeight > innerWidth; UP = tall ? 238 : 92;
    for (const k in PLACES) { if (round(k)) continue; const [c, r] = PLACES[k][tall ? 4 : 3]; at[k] = tall ? [140 + c * 268, 157 + UP + r * 246] : [128 + c * 251, 172 + UP + r * 270]; } at.moon = tall ? [424, 224] : [504, 78]; at.garden = tall ? [150, 224] : [772, 78]; at.core = [at.snow[0], tall ? 1368 : 784]; /* the middle of the Earth lies under everything */
    const ways = WAYS.map(([a, b, icon]) => { const [x, y] = at[a], [u, v] = at[b]; let d = `M${x} ${y}L${u} ${v}`, m = [(x + u) / 2, (y + v) / 2 + (x === u ? 15 : 0)];
      if (a === 'norway') [d, m] = tall ? [`M${x + 60} ${y}C625 ${y - 90} 625 ${v + 90} ${u + 60} ${v}`, [575, (y + v) / 2]] : [`M${x} ${y + 50}C${x - 90} ${642 + UP} ${u + 90} ${642 + UP} ${u} ${v + 50}`, [(x + u) / 2, 576 + UP]];
      if (b === 'core' && tall) [d, m] = [`M${x - 50} ${y + 70}C${x - 70} ${y + 130} 286 ${y + 120} 286 ${y + 220}V${v - 150}C286 ${v - 70} 320 ${v - 30} ${u} ${v}`, [286, 1133]]; // down between the two rows
      if (b === 'moon') [d, m] = tall ? [`M${x + 80} ${y - 40}C625 ${y - 90} 600 356 ${u + 50} ${v + 50}`, [574, 432]] : [`M${x + 70} ${y - 60}C504 ${y - 110} 504 ${y - 160} 504 ${y - 210}L${u} ${v}`, [504, 354]];
      if (b === 'canada' && a === 'japan') [d, m] = tall ? [`M${x - 60} ${y + 40}C265 ${270 + UP} 274 ${330 + UP} 274 ${430 + UP}S250 ${610 + UP} ${u + 70} ${v - 40}`, [272, 526 + UP]] : [`M${x + 70} ${y - 45}C290 ${335 + UP} 330 ${354 + UP} 410 ${352 + UP}S560 ${330 + UP} ${u - 60} ${v + 50}`, [305, 344 + UP]];
      return `<path class="link" data-w="${a} ${b}" d="${d}"/><circle cx="${m[0]}" cy="${m[1]}" r="21"/><text x="${m[0]}" y="${m[1] + 9}" font-size="25">${icon}</text>`; }).join('');
    const land = k => { const [name, icon, color] = PLACES[k], [x, y] = at[k], b = boxes[k], l = lands[k], [W, H] = size(k), f = round(k) ? 26 : 34;
      return `<g class="land" data-k="${k}" role="button" tabindex="0" aria-label="${name}"><rect x="${x - W / 2}" y="${y - H / 2}" width="${W}" height="${H}" rx="${round(k) ? H / 2 : 46}" fill="${color}"/>
        <svg x="${x - W / 2 + 12}" y="${y - H / 2 + 10}" width="${W - 24}" height="${H - 44}" viewBox="${b.join(' ')}">${rails.filter(r => seen(r, b)).map(r => `<path class="track" d="${r.d}"/>`).join('')}${haltPins(l, b)}</svg>
        <text class="name" x="${x}" y="${y + H / 2 - 13}">${icon} ${name}</text>
        ${l.names.map((n, i) => `<image data-f="${n}" href="${pics[n]}" x="${x - f * 2.5 + i * f}" y="${y + H / 2 - 3}" width="${f - 1}" height="${f - 1}"/>`).join('')}<text class="star" x="${x + W / 2 - 16}" y="${y - H / 2 + 24}" font-size="34">⭐</text></g>`; };
    const [tx, ty] = tall ? [215, 78] : [215, 78];
    el.innerHTML = `<svg viewBox="${whole()}">${ways}<text class="big" x="${tx}" y="${ty}">Our whole world</text>${Object.keys(PLACES).map(land).join('')}<g class="me"><circle r="25"/><image x="-23" y="-23" width="46" height="46"/></g></svg><button class="shut" aria-label="Close the map"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
    svg = el.querySelector('svg'); me = el.querySelector('.me'); near = null; el.querySelector('.shut').onclick = shut;
    el.querySelectorAll('.land').forEach(g => { g.onclick = () => zoom(g.dataset.k); g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); zoom(g.dataset.k); } }; });
  }
  /** Look closer at one country, and back again. */
  function zoom(k) {
    near = near === k ? null : k; const [W, H] = size(k), from = svg.getAttribute('viewBox').split(' ').map(Number), to = near ? [at[k][0] - W / 2 - 14, at[k][1] - H / 2 - 14, W + 28, H + 62] : whole().split(' ').map(Number), t0 = performance.now(), mine = svg;
    (function step() { if (svg !== mine || el.hidden) return; const t = Math.min(1, (performance.now() - t0) / 450), e = 1 - (1 - t) ** 3; svg.setAttribute('viewBox', from.map((v, i) => v + (to[i] - v) * e).join(' ')); if (t < 1) requestAnimationFrame(step); })();
  }
  /** Where the train is right now, and who has been found. */
  function tick() {
    if (el.hidden) return; if (tall !== innerHeight > innerWidth) draw(); const n = now(); let p;
    if (n.to) { const out = el.querySelector(`[data-w="${n.land} ${n.to}"]`), way = out ?? el.querySelector(`[data-w="${n.to} ${n.land}"]`), e = way.getPointAtLength(way.getTotalLength() * (out ? n.q : 1 - n.q)); p = [e.x, e.y]; }
    else { const b = boxes[n.land], [W, H] = size(n.land), w = W - 24, h = H - 44, s = Math.min(w / b[2], h / b[3]), c = at[n.land], f = (v, o, d) => Math.max(-0.5, Math.min(0.5, (v - o) / d - 0.5)) * d * s; p = [c[0] + f(n.x, b[0], b[2]), c[1] - 12 + f(n.z, b[1], b[3])]; }
    me.setAttribute('transform', `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) scale(${near ? 0.55 : 1})`); const face = faceOf(n.who), im = me.querySelector('image'); if (face && im.getAttribute('href') !== face) im.setAttribute('href', face);
    el.querySelectorAll('.land').forEach(g => { const pr = lands[g.dataset.k].prog; g.classList.toggle('here', g.dataset.k === n.land && !n.to); g.querySelectorAll('image').forEach(i => i.classList.toggle('on', pr.riders.includes(i.dataset.f))); g.querySelector('.star').style.display = pr.done ? '' : 'none'; });
  }
  let was; const open = () => { if (!el.hidden) return; was = document.activeElement; el.hidden = false; draw(); tick(); el.querySelector('.shut').focus({ preventScroll: true }); onOpen?.(); }, shut = () => { if (el.hidden) return; el.hidden = true; el.innerHTML = ''; was?.focus?.({ preventScroll: true }); onClose?.(); };
  el.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); shut(); } });
  return { open, shut, tick, zoom, toggle: () => (el.hidden ? open() : shut()) };
}
