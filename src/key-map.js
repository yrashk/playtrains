// A picture of the keyboard for someone who cannot read yet: every key the game knows has a colour and a drawing.
// While it is open nothing happens in the game. A pressed key lights up, so all of them can be tried.

// --- Drawings, each about 64 wide and 44 high ---------------------------------
const train = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><rect x="4" y="25" width="45" height="5" rx="2" fill="#7a1626"/><rect x="24" y="12" width="26" height="14" rx="6" fill="#e33b4e"/><rect x="40" y="3" width="7" height="11" fill="#2b2d5e"/><rect x="38" y="1" width="11" height="4" rx="2" fill="#fff6e3"/><rect x="6" y="6" width="19" height="20" rx="2" fill="#c81f33"/><rect x="10" y="10" width="11" height="8" rx="2" fill="#cdeaff"/><rect x="3" y="2" width="25" height="5" rx="2.500" fill="#fff6e3"/><circle cx="51" cy="19" r="3.500" fill="#ffd34d"/>${[13, 28, 42].map(c => `<circle cx="${c}" cy="31" r="5.500" fill="#ffd34d" stroke="#7a4a12" stroke-width="2"/>`).join('')}</g>`;
const arrow = (x, y, a, c = '#fff') => `<path transform="translate(${x} ${y}) rotate(${a})" d="M0-9L9 1H4V9H-4V1H-9z" fill="${c}" stroke="#1b1d45" stroke-width="1.500" stroke-linejoin="round"/>`;
const scene = body => `<g clip-path="url(#keyscene)"><rect width="64" height="44" fill="#8fd0ff"/>${body}</g><rect x="1" y="1" width="62" height="42" rx="7" fill="none" stroke="#fff6e3" stroke-width="2.500"/>`;
const rails = '<path d="M31 17L16 46M33 17L48 46" stroke="#5b4636" stroke-width="2.500"/><path d="M28 23H36M25 29H39M21 37H43" stroke="#8a6a4d" stroke-width="2.500"/>', snow = '<rect y="17" width="64" height="30" fill="#eef4ff"/><path d="M7 21l5-13 5 13zM48 21l5-13 5 13z" fill="#2f8a5b"/>';
const fork = m => `<g ${m ? 'transform="matrix(-1 0 0 1 64 0)"' : ''}><path d="M32 45V34C32 22 46 20 48 5" fill="none" stroke="#fff6e3" stroke-opacity=".4" stroke-width="7"/><path d="M32 45V34C32 21 19 24 17 14" fill="none" stroke="#ffd34d" stroke-width="8"/><path d="M4 15L17 0l13 15z" fill="#ffd34d" stroke="#ffd34d" stroke-width="2" stroke-linejoin="round"/></g>`;
const PICTURE = {
  up: `<g transform="translate(-1 4)"><ellipse cx="27" cy="28" rx="16" ry="10" fill="#fff"/><circle cx="10" cy="27" r="4.500" fill="#ffe1ea"/><circle cx="43" cy="20" r="8.500" fill="#fff"/><ellipse cx="38" cy="7" rx="3.200" ry="9" fill="#fff" transform="rotate(-24 38 7)"/><ellipse cx="44" cy="6" rx="3.200" ry="9" fill="#fff" transform="rotate(-8 44 6)"/><ellipse cx="44" cy="6.500" rx="1.300" ry="6" fill="#ff9db5" transform="rotate(-8 44 6)"/><circle cx="46" cy="18.500" r="1.700" fill="#1b1d45"/><circle cx="51" cy="21.500" r="1.500" fill="#ff7b9c"/><path d="M18 36l-6 4M36 36l7 3" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g>${arrow(56, 34, 0, '#ffd34d')}`,
  down: `<g transform="translate(-2 4)"><path d="M42 30q6-1 7-7" stroke="#b6f08f" stroke-width="7" fill="none"/><path d="M7 30a19 21 0 0138 0z" fill="#b9803c" stroke="#fff6e3" stroke-width="2"/><path d="M18 29l3-11h10l4 11M21 18l-6-3M31 18l6-3" fill="none" stroke="#ffe1a6" stroke-width="2.200"/><circle cx="50" cy="22" r="7.500" fill="#b6f08f"/><circle cx="52" cy="21.500" r="1.600" fill="#1b1d45"/><path d="M14 34v4M37 34v4" stroke="#b6f08f" stroke-width="7" stroke-linecap="round"/></g>${arrow(56, 6, 180, '#ffd34d')}`,
  left: fork(false), right: fork(true),
  stop: `${train(-1, 4, 0.85)}<path d="M46 2h13l9 9v13l-9 9H46l-9-9V11z" transform="translate(6 2)" fill="#fff" /><path d="M47 4.500h11l7.500 7.500v11L58 30.500H47L39.500 23V12z" transform="translate(6 2)" fill="#e33b4e"/><path transform="translate(58.500 21)" d="M-6-1v-5m3.700 4v-7m3.700 7v-7m3.700 7v-4.500M-6-1l0 4q2 6 7 5.500 5-1 4.500-7V-1L7 1" fill="#fff" stroke="#fff" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/>`,
  whistle: '<g transform="translate(-2 -4) scale(.86)"><path d="M8 24h30a14 14 0 11-13 20L8 36z" fill="#ffd34d" stroke="#7a4a12" stroke-width="3" stroke-linejoin="round"/><circle cx="38" cy="38" r="5" fill="#7a4a12"/><path d="M50 18l7-7M56 27l10-2M43 14l3-9" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>',
  fly: `<path d="M4 38a5 5 0 015-7 8 8 0 0114-2 6 6 0 019 9z" fill="#fff" opacity=".75"/><path d="M41 42a4 4 0 014-6 6 6 0 0111-1 4 4 0 014 7z" fill="#fff" opacity=".75"/>${train(8, 8, 0.85)}<path d="M28 21C22 7 12 1 1 2c1 5 3 7 6 9-2 0-3 0-4-.5 2 4 5 6 9 6-1 1-3 1-4 1 5 5 13 6 20 3.500z" fill="#fff6e3" stroke="#3a4a8c" stroke-width="1.500" stroke-linejoin="round"/>`,
  center: `${train(13, 10, 0.72)}<circle cx="32" cy="22" r="20.500" fill="none" stroke="#ffd34d" stroke-width="3" stroke-dasharray="20 12.200" stroke-dashoffset="10"/>${[[7, 90], [57, -90]].map(([x, a]) => arrow(x, 22, a, '#ffd34d')).join('')}`,
  pause: '<circle cx="32" cy="22" r="21" fill="#e33b4e" stroke="#fff6e3" stroke-width="2.500"/><path d="M25 13v18M39 13v18" stroke="#fff" stroke-width="7" stroke-linecap="round"/>',
  head: '<circle cx="32" cy="22" r="16" fill="#ffd9a8"/><path d="M15.500 21C14 4 28 2 33 3c9 0 17 6 15.500 18-4-3-6-6-7-10-7 5-17 5-26 10z" fill="#8a4b2a"/><circle cx="26" cy="23" r="2.200" fill="#1b1d45"/><circle cx="38" cy="23" r="2.200" fill="#1b1d45"/><path d="M26 30q6 5 12 0" fill="none" stroke="#c0455a" stroke-width="2.500" stroke-linecap="round"/><path d="M8 13L1 22l7 9M56 13l7 9-7 9" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/>',
  cam: '<path d="M4 22s10-15 28-15 28 15 28 15-10 15-28 15S4 22 4 22z" fill="#fff"/><circle cx="32" cy="22" r="11" fill="#3f7de0"/><circle cx="32" cy="22" r="5.500" fill="#1b1d45"/><circle cx="35.500" cy="18" r="2.600" fill="#fff"/>',
  follow: scene(`${snow}${rails}<rect x="24" y="35" width="16" height="4" fill="#2b2d5e"/><rect x="23" y="18" width="18" height="18" rx="2" fill="#c81f33"/><rect x="27" y="22" width="10" height="7" rx="1.500" fill="#cdeaff"/><path d="M21 19q11-8 22 0z" fill="#fff6e3"/><circle cx="26" cy="38" r="3" fill="#ffd34d"/><circle cx="38" cy="38" r="3" fill="#ffd34d"/>`),
  roof: scene(`${snow}${rails}<rect x="28" y="21" width="8" height="10" fill="#2b2d5e"/><rect x="26.500" y="18" width="11" height="4" rx="2" fill="#fff6e3"/><path d="M8 46l6-15h36l6 15z" fill="#c81f33"/><path d="M8 46l6-15h36l6 15" fill="none" stroke="#fff6e3" stroke-width="3"/>`),
  cabin: scene(`${snow}${rails}<path d="M0 0H64V44H0zM8 7V28H29V7zM35 7V28H56V7z" fill="#a3202f" fill-rule="evenodd"/><rect y="30" width="64" height="16" fill="#7a4a12"/><circle cx="16" cy="37" r="5" fill="#fff6e3"/><path d="M16 37l2.500-3" stroke="#e33b4e" stroke-width="1.800"/><circle cx="48" cy="37" r="5" fill="#fff6e3"/><path d="M48 37l-3-2" stroke="#e33b4e" stroke-width="1.800"/><path d="M32 42V34" stroke="#d5d8e6" stroke-width="2.500"/><circle cx="32" cy="33" r="3" fill="#ffd34d"/>`),
  above: scene(`<rect width="64" height="44" fill="#eef4ff"/><path d="M28 0V44M36 0V44" stroke="#5b4636" stroke-width="2"/><path d="M25 4H39M25 40H39" stroke="#8a6a4d" stroke-width="2.500"/><rect x="26" y="7" width="12" height="17" rx="4" fill="#e33b4e"/><circle cx="32" cy="11" r="2.500" fill="#2b2d5e"/><rect x="25" y="17" width="14" height="8" rx="1.500" fill="#fff6e3"/><rect x="26" y="27" width="12" height="10" rx="1.500" fill="#2f8a5b"/><rect x="28.500" y="29.500" width="7" height="5" fill="#ffd34d"/>${[[10, 11], [53, 14], [13, 34], [54, 35]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6.500" fill="#2f8a5b"/><circle cx="${x}" cy="${y}" r="3" fill="#57b583"/>`).join('')}`),
  map: '<rect x="3" y="8" width="58" height="29" rx="5" fill="#fff6e3"/>' + [0, 1].map(r => [0, 1, 2, 3, 4].map(c => `<rect x="${8 + c * 10}" y="${13 + r * 8}" width="7.500" height="5.500" rx="1.500" fill="${['#2fa36b', '#7a5bd0', '#e33b4e', '#3f7de0', '#e29a1f'][(c + r * 2) % 5]}"/>`).join('')).join('') + '<rect x="18" y="29" width="28" height="4.500" rx="1.500" fill="#e29a1f"/>',
};
// What a key does: [drawing, colour, words for whoever reads them aloud]
const GO = '#238454', WAY = '#3a55b4', VIEW = '#7250c4', MEANS = {
  up: [GO, 'Faster'], down: [GO, 'Slower, and stop. Press again to go back'], left: [WAY, 'Take the left track'], right: [WAY, 'Take the right track'], stop: ['#a92c40', 'Roll gently to a stop'], whistle: ['#a8660c', 'Whistle!'],
  fly: ['#2f6fcc', 'Fly! Press again to land'], center: ['#0e7c86', 'Look straight ahead again'], pause: ['#5a5f8e', 'Pause'], head: ['#b0467f', 'Look around and drive with your head'], cam: [VIEW, 'The next view'],
  follow: [VIEW, 'From behind the train'], roof: [VIEW, 'From the roof'], cabin: [VIEW, 'From inside the cabin'], above: [VIEW, 'From high above'], map: ['#5a5f8e', 'This picture. Press again to close it'],
};
const USED = { Digit1: 'follow', Digit2: 'roof', Digit3: 'cabin', Digit4: 'above', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right', KeyR: 'center', KeyP: 'pause', KeyF: 'fly', KeyH: 'head', KeyC: 'cam', Slash: 'map', Enter: 'stop', Space: 'whistle', ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };

const apple = /Mac|iPhone|iPad/.test(navigator.userAgentData?.platform || navigator.platform || navigator.userAgent);
/** The rows: [code, what is printed on it, width]. Fifteen keys wide, with the arrows in the corner. */
const letters = s => [...s].map(c => ['Key' + c, c]);
const ROWS = mac => [
  [['Backquote', '`'], ...[...'1234567890'].map(c => ['Digit' + c, c]), ['Minus', '-'], ['Equal', '='], ['Backspace', mac ? 'delete' : '⌫', 2]],
  [['Tab', mac ? 'tab' : 'Tab', 1.5], ...letters('QWERTYUIOP'), ['BracketLeft', '['], ['BracketRight', ']'], ['Backslash', '\\', 1.5]],
  [['CapsLock', mac ? 'caps' : 'Caps', 1.75], ...letters('ASDFGHJKL'), ['Semicolon', ';'], ['Quote', '’'], ['Enter', mac ? 'return ⏎' : 'Enter ⏎', 2.25]],
  [['ShiftLeft', mac ? 'shift' : 'Shift', 2], ...letters('ZXCVBNM'), ['Comma', ','], ['Period', '.'], ['Slash', '?'], ['ShiftRight', mac ? 'shift' : 'Shift', 1], ['ArrowUp', '↑'], [null, '', 1]],
  [...(mac ? [['Fn', 'fn', 1], ['ControlLeft', 'control', 1], ['AltLeft', '⌥', 1], ['MetaLeft', '⌘', 1.25]] : [['ControlLeft', 'Ctrl', 1.5], ['MetaLeft', 'win', 1.25], ['AltLeft', 'Alt', 1.5]]), ['Space', '', 5.5], ...(mac ? [['MetaRight', '⌘', 1.25], ['AltRight', '⌥', 1]] : [['AltRight', 'Alt', 1.25], ['ControlRight', 'Ctrl', 1]]), ['ArrowLeft', '←'], ['ArrowDown', '↓'], ['ArrowRight', '→']],
];
const U = 100, GAP = 7, WINDOWS = '<path d="M0 0h9v9H0zM11 0h9v9h-9zM0 11h9v9H0zM11 11h9v9h-9z" fill="#fff6e3"/>';
function draw(mac) {
  let out = '';
  ROWS(mac).forEach((row, r) => { let x = 0; for (const [code, label, w = 1] of row) {
    const X = x * U + GAP / 2, Y = r * U + GAP / 2, W = w * U - GAP, H = U - GAP; x += w; if (!code) continue; const does = USED[code];
    if (!does) { out += `<g class="key" data-code="${code}"><rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="16"/>${label === 'win' ? `<g transform="translate(${X + W / 2 - 13} ${Y + H / 2 - 13}) scale(1.300)" opacity=".6">${WINDOWS}</g>` : `<text x="${X + W / 2}" y="${Y + H / 2 + 8}" font-size="${label.length > 1 ? 19 : 28}" text-anchor="middle">${label.replace('<', '&lt;')}</text>`}</g>`; continue; }
    const wide = w > 1.5, k = code === 'Space' ? 1.75 : wide ? 1.4 : 1.24, name = code === 'Enter' ? 1 : 0, px = X + W / 2 - 32 * k + (name ? 38 : 0), py = wide && !name ? Y + H / 2 - 21 * k : Y + H - 44 * k - (wide ? 3 : 7);
    out += `<g class="key on" data-code="${code}" data-does="${does}" style="--c:${MEANS[does][0]}"><rect class="edge" x="${X}" y="${Y}" width="${W}" height="${H}" rx="16"/><rect class="cap" x="${X}" y="${Y}" width="${W}" height="${H - 7}" rx="16"/><g transform="translate(${px} ${py - 6}) scale(${k})">${PICTURE[does]}</g>${label ? `<text x="${X + 10}" y="${Y + 25}" font-size="${label.length > 2 ? 22 : 27}">${label}${label === '?' ? '<tspan dx="46" font-size="22" opacity=".7">/</tspan>' : ''}</text>` : ''}</g>`;
  } });
  return `<svg viewBox="0 0 ${15 * U} ${5 * U}" role="img" aria-label="The keyboard"><defs><clipPath id="keyscene"><rect width="64" height="44" rx="8"/></clipPath></defs>${out}</svg>`;
}

const PRINTED = { ' ': 'Space', '/': 'Slash', '?': 'Slash' };
/** The page with the picture. toggle() opens and closes it. */
export function keyMap(box, { onOpen, onClose }) {
  const $ = s => box.querySelector(s), show = $('.shows'); let mac = apple, lit = null, off = 0;
  /** A key by what is printed on it, so that other layouts light up the right one. */
  const codeOf = e => PRINTED[e.key] ?? (/^[a-z]$/i.test(e.key) ? 'Key' + e.key.toUpperCase() : /^\d$/.test(e.key) ? 'Digit' + e.key : e.code);
  function light(code) {
    lit?.classList.remove('lit'); lit = box.querySelector(`[data-code="${code}"]`); clearTimeout(off); if (!lit) return; lit.classList.add('lit'); const does = lit.dataset.does; off = setTimeout(() => lit?.classList.remove('lit'), 1600);
    if (does) { show.innerHTML = `<svg viewBox="-2 -2 68 48" aria-hidden="true" style="--c:${MEANS[does][0]}">${PICTURE[does]}</svg><span></span>`; $('.shows span').textContent = MEANS[does][1]; }
  }
  const paint = () => { $('.board').innerHTML = draw(mac); show.innerHTML = '<span>Press a key and see what it does</span>'; };
  $('.board').onclick = e => { const k = e.target.closest('.key'); if (k) light(k.dataset.code); };
  $('.shut').onclick = () => box.close(); box.onclick = e => { if (e.target === box) box.close(); }; box.onclose = () => onClose();
  addEventListener('keydown', e => {
    if (!box.open || e.key === 'Escape' || e.key === 'Tab' || e.metaKey || e.ctrlKey || e.altKey) return; e.stopPropagation(); const code = codeOf(e); if (e.repeat) return e.preventDefault();
    if (code === 'Slash') { e.preventDefault(); return box.close(); } if ((code === 'Enter' || code === 'Space') && e.target.closest('button') && e.target.matches(':focus-visible') && box.dataset.tabbed) return; e.preventDefault(); light(code);
  }, true);
  box.addEventListener('keydown', e => { if (e.key === 'Tab') box.dataset.tabbed = 1; });
  return { box, isKey: e => codeOf(e) === 'Slash', get open() { return box.open; }, toggle() { if (box.open) return box.close(); delete box.dataset.tabbed; paint(); onOpen(); box.showModal(); $('.board').focus(); }, as(m) { mac = m; paint(); } };
}
