/*!
 * <escritorio-interactivo> — escena interactiva de escritorio con zoom al monitor al hacer scroll.
 * Uso:
 *   <script type="module" src="/escritorio/escritorio-interactivo.js"></script>
 *   <escritorio-interactivo></escritorio-interactivo>
 * Atributos opcionales:
 *   heading="…"          texto del título bajo la escena
 *   hud="off"            oculta la barra del título y botones
 *   debug                muestra el botón "Ver zonas" (zonas clicables)
 *   assets="/ruta/"      carpeta de los assets si no está junto a este archivo
 *   style="--scroll-length: 300vh"   cuánto scroll dura el zoom (por defecto 400vh)
 */
const DEFAULT_ASSETS = new URL('./assets/', import.meta.url).href;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function ensureFont() {
  if (document.querySelector('link[data-escritorio-font]')) return;
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.escritorioFont = '';
  l.href = 'https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;800&display=swap';
  document.head.append(l);
}

class EscritorioInteractivo extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    ensureFont();
    const host = this, BASE = (this.getAttribute('assets') || DEFAULT_ASSETS).replace(/\/?$/, '/');
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>
:host{display:block;color-scheme:dark;--bg:#0b0714;--ink:#f3ecff;--acc:#b26bff;background:var(--bg);color:var(--ink);font:16px/1.5 Outfit,system-ui,sans-serif;overflow-x:clip}
:host([hud="off"]) #hud{display:none}
*{box-sizing:border-box;min-width:0}
/* El scroll recorre este bloque alto; la escena queda fija (sticky) mientras tanto */
#scroller{height:var(--scroll-length,400vh);position:relative}
#sticky{position:sticky;top:0;height:100vh;display:grid;place-items:center}
#zoom{width:100%;height:100%;display:block;opacity:0;pointer-events:none;transition:opacity .25s}
#glows,#fx{transition:opacity .25s}
#figs>div{position:absolute;inset:0;transform-origin:0 0;will-change:transform}
#hint{position:absolute;inset:auto 0 3cqh 0;text-align:center;font-size:clamp(12px,1.4cqw,16px);color:#efe4ff;text-shadow:0 1px 6px #000;pointer-events:none;transition:opacity .3s}
#hint b{display:block;font-size:1.4em;animation:bob 1.4s ease-in-out infinite}
@keyframes bob{50%{transform:translateY(.4em)}}
@media (prefers-reduced-motion:reduce){#hint b{animation:none}}
#wrap{display:grid;gap:10px;width:min(100vw,calc((100vh - 56px) * 16 / 9));padding:0 8px}
#stage{position:relative;width:100%;aspect-ratio:16/9;overflow:hidden;border-radius:10px;container-type:size;background:#000 url(${BASE}poster.webp) center/cover;user-select:none;-webkit-user-select:none;touch-action:manipulation}
#stage>*{position:absolute;inset:0}
#vid,#freeze{width:100%;height:100%;object-fit:cover;display:block}
#freeze{opacity:0;pointer-events:none}
#figs img,#glows>div,#hot>button{position:absolute}
#figs img{display:block;will-change:transform;transition:filter .2s}
#figs img.hover{filter:drop-shadow(0 0 .7cqw #ffd27acc) brightness(1.12)}
#glows,#fx,#figs{pointer-events:none}
#glows>div{border-radius:50%;mix-blend-mode:screen;transition:opacity .35s}
#hot>button{background:none;border:0;padding:0;cursor:pointer;border-radius:12px;outline-offset:-3px}
#hot>button:focus-visible{outline:2px solid var(--acc)}
#stage.debug #hot>button{outline:2px dashed #0ff;background:#00ffff18}
#stage.debug #hot>button::after{content:attr(aria-label);position:absolute;left:2px;top:2px;font-size:11px;background:#000c;color:#0ff;padding:0 4px;border-radius:3px}
#tip{position:absolute;inset:auto;left:0;top:0;padding:4px 10px;border-radius:8px;background:#140a24e6;border:1px solid #b26bff66;font-size:13px;pointer-events:none;opacity:0;transition:opacity .15s;white-space:nowrap;z-index:5}
.coin{position:absolute;width:3cqw;height:3cqw;margin-left:-1.5cqw;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff6b0,#ffd21f 45%,#c98a00 75%);box-shadow:0 0 1.5cqw #ffd21f}
.spark{position:absolute;width:2.2cqw;height:2.2cqw;margin:-1.1cqw 0 0 -1.1cqw;background:#fff6c8;clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%);filter:drop-shadow(0 0 .6cqw #ffe27a)}
.puff{position:absolute;width:2.4cqw;height:4cqw;margin-left:-1.2cqw;border-radius:50%;background:radial-gradient(#ffffffaa,transparent 70%);filter:blur(.4cqw)}
.leaf{position:absolute;width:1.1cqw;height:.7cqw;border-radius:0 100% 0 100%;background:#5fae3a}
.note{position:absolute;font-size:3cqw;color:#e0c3ff;text-shadow:0 0 1cqw #b26bff;font-weight:800}
.toast{position:absolute;font-size:1.6cqw;font-weight:600;color:#9dffb0;background:#04140bcc;border:1px solid #4dff8a88;padding:.3cqw .9cqw;border-radius:.6cqw;white-space:nowrap}
.star{position:absolute;width:.35cqw;height:.35cqw;border-radius:50%;background:#ffe9b0;box-shadow:0 0 .6cqw #ffd47a}
#hud{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;font-size:14px}
#hud h1{font-size:18px;margin:0 auto 0 0;font-weight:800}
#status{color:#d9c2ff}
#hud button{font:inherit;font-size:14px;color:var(--ink);background:#21123a;border:1px solid #b26bff55;border-radius:999px;padding:8px 14px;min-height:40px;cursor:pointer}
#hud button:hover{background:#2d1850}
#hud button:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
#gate{position:absolute;inset:0;display:grid;place-items:center;background:#0b0714b3;backdrop-filter:blur(3px);z-index:9;text-align:center}
#gate button{font:800 clamp(16px,2.2cqw,26px) Outfit,sans-serif;color:#1a0b2e;background:linear-gradient(#ffd27a,#ffb347);border:0;border-radius:999px;padding:.8em 1.6em;cursor:pointer;box-shadow:0 0 40px #ffb34766}
#gate p{margin:.8em 0 0;font-size:clamp(13px,1.5cqw,18px);color:#e7dbff}
</style>
<div id="scroller"><div id="sticky">
<div id="wrap">
  <div id="stage">
    <video id="vid" src="${BASE}escena.mp4" poster="${BASE}poster.webp" autoplay muted loop playsinline aria-label="Persona programando en su escritorio de noche"></video>
    <canvas id="freeze"></canvas>
    <canvas id="zoom" width="1280" height="720"></canvas>
    <div id="glows"></div>
    <div id="figs"></div>
    <div id="fx"></div>
    <div id="hot"></div>
    <div id="hint">Desliza hacia abajo<b>⌄</b></div>
    <div id="tip"></div>
    <div id="gate"><div><button id="enter">Entrar al escritorio</button><p>Activa el sonido y haz clic en los objetos</p></div></div>
  </div>
  <div id="hud">
    <h1>${esc(host.getAttribute("heading") ?? "Escritorio interactivo")}</h1>
    <span id="status">Haz clic en las figuras</span>
    <button id="mute" aria-pressed="false">Sonido: sí</button>
    <button id="dbg">Ver zonas</button>
  </div>
</div>
</div></div>`;
    init(root, host, BASE);
  }
}

function init(root, host, BASE) {
// Todo se mide en píxeles del PNG de figuras (2688 × 1512), que coincide con el encuadre del video.
const IW = 2688, IH = 1512;
const VIDEO_VOL = 0.5;   // volumen del sonido del video (0 a 1)
const SIP_AT = 9.6;  // segundo del video donde la persona empieza a tomar café (clic en la taza)
const $ = s => root.querySelector(s);
const stage = $('#stage'), vid = $('#vid'), figsEl = $('#figs'), glowsEl = $('#glows'), fx = $('#fx'), hot = $('#hot'), tip = $('#tip'), statusEl = $('#status');
const P = v => v + '%';
const box = (el, [x, y, w, h]) => Object.assign(el.style, { left: P(x / IW * 100), top: P(y / IH * 100), width: P(w / IW * 100), height: P(h / IH * 100) });
const scale = () => stage.clientWidth / IW;
const rnd = (a, b) => a + Math.random() * (b - a);
// Grupos de figuras: cada uno sigue su propio movimiento de cámara en el zoom (pared, escritorio izq./der.)
const groups = {};
const group = name => groups[name] ??= figsEl.appendChild(document.createElement('div'));

// ===== Audio sintetizado (Web Audio) =====
let ac, master, muted = false;
function audio() {
  if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = .55; master.connect(ac.destination); }
  if (ac.state === 'suspended') ac.resume();
}
function tone(f, dur, { type = 'square', vol = .15, to, at = 0, vib = 0 } = {}) {
  if (muted || !ac) return;
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  if (vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = vib; lg.gain.value = f * .06; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + dur); }
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(master); o.start(t); o.stop(t + dur + .02);
}
let noiseBuf;
function noise(dur, { f = 1000, q = 1, kind = 'bandpass', vol = .2, at = 0, to } = {}) {
  if (muted || !ac) return;
  if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = ac.currentTime + at, s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noiseBuf; fl.type = kind; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
  if (to) fl.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(fl).connect(g).connect(master); s.start(t, Math.random()); s.stop(t + dur + .02);
}
const S = {
  jump: () => tone(260, .22, { to: 820, vol: .12 }),
  coin: () => { tone(1175, .08, { vol: .1 }); tone(1760, .35, { vol: .1, at: .08 }); },
  chime: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .5, { type: 'triangle', vol: .12, at: i * .09 })),
  chord: () => [440, 554, 659, 880].forEach((f, i) => tone(f, 1.4, { type: 'sine', vol: .09, at: i * .04 })),
  roar: (k = 1) => { noise(1.1 * k, { f: 900, to: 180, kind: 'lowpass', vol: .35 }); tone(110, 1.1 * k, { type: 'sawtooth', to: 50, vol: .14, vib: 18 }); },
  click: () => noise(.03, { f: 3000, kind: 'highpass', vol: .25 }),
  key: () => noise(.025, { f: rnd(2500, 4500), q: 2, vol: .06 }),
  slurp: () => { noise(.5, { f: 700, to: 1600, q: 4, vol: .18 }); noise(.25, { f: 900, q: 6, vol: .1, at: .5 }); },
  rustle: () => { for (let i = 0; i < 6; i++) noise(.09, { f: rnd(3000, 6000), kind: 'highpass', vol: .07, at: i * .06 }); },
  power: () => tone(180, .5, { type: 'triangle', to: 900, vol: .12 }),
  pop: () => tone(600, .08, { type: 'sine', to: 1200, vol: .12 }),
  thud: () => { tone(90, .25, { type: 'sine', to: 45, vol: .3 }); noise(.08, { f: 400, kind: 'lowpass', vol: .2 }); },
  kick: () => tone(130, .18, { type: 'sine', to: 40, vol: .35 }),
  hat: () => noise(.04, { f: 8000, kind: 'highpass', vol: .06 }),
};

// ===== Efectos =====
function fxAt(cls, x, y, frames, opts) {
  const d = document.createElement('div'); d.className = cls;
  d.style.left = P(x / IW * 100); d.style.top = P(y / IH * 100);
  fx.append(d); const a = d.animate(frames, opts); a.onfinish = () => d.remove(); return d;
}
const sparkles = (cx, cy, n = 6, r = 110) => { for (let i = 0; i < n; i++) { const ang = Math.random() * 6.28, dist = rnd(r * .5, r) * scale(); fxAt('spark', cx, cy, [{ transform: 'scale(0)', opacity: 1 }, { transform: `translate(${Math.cos(ang) * dist}px,${Math.sin(ang) * dist}px) scale(1) rotate(90deg)`, opacity: 1, offset: .6 }, { transform: `translate(${Math.cos(ang) * dist * 1.2}px,${Math.sin(ang) * dist * 1.2}px) scale(0)`, opacity: 0 }], { duration: rnd(600, 900), easing: 'ease-out' }); } };
const coin = (cx, cy) => fxAt('coin', cx, cy, [{ transform: 'translateY(0) rotateY(0)', opacity: 1 }, { transform: `translateY(${-180 * scale()}px) rotateY(720deg)`, opacity: 1, offset: .6 }, { transform: `translateY(${-130 * scale()}px) rotateY(1080deg)`, opacity: 0 }], { duration: 700, easing: 'cubic-bezier(.2,.8,.3,1)' });
const shake = (amt = 6) => stage.animate([0, 1, 2, 3, 4, 5, 6].map(i => ({ transform: i === 6 ? 'none' : `translate(${rnd(-amt, amt)}px,${rnd(-amt, amt)}px)` })), { duration: 380 });
const steam = (n = 3) => { for (let i = 0; i < n; i++) fxAt('puff', rnd(600, 680), 975, [{ transform: 'translateY(0) scale(.6)', opacity: 0 }, { opacity: .7, offset: .3 }, { transform: `translate(${rnd(-20, 20) * scale()}px,${-150 * scale()}px) scale(1.6)`, opacity: 0 }], { duration: rnd(1600, 2400), delay: i * 220 }); };
const leaves = (cx, cy, n = 5) => { for (let i = 0; i < n; i++) fxAt('leaf', cx + rnd(-60, 60), cy + rnd(-40, 40), [{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${rnd(-80, 80) * scale()}px,${rnd(150, 260) * scale()}px) rotate(${rnd(-300, 300)}deg)`, opacity: 0 }], { duration: rnd(1200, 1900), easing: 'ease-in' }); };
const glow = ([x, y, w, h], color, op = 0) => { const d = document.createElement('div'); box(d, [x, y, w, h]); d.style.background = `radial-gradient(closest-side,${color},transparent)`; d.style.opacity = op; glowsEl.append(d); return d; };
const flash = (g, peak = 1, ms = 900) => g.animate([{ opacity: 0 }, { opacity: peak }, { opacity: 0 }], { duration: ms });

// ===== Brillos de ambiente =====
const lampGlow = glow([145, 611, 483, 483], '#ffb24a', .4);
const lampDark = document.createElement('div'); box(lampDark, [0, 483, 772, 676]);
Object.assign(lampDark.style, { background: 'radial-gradient(closest-side,#000,transparent)', mixBlendMode: 'multiply', borderRadius: '50%', opacity: 0 });
glowsEl.append(lampDark);
const posterGlow = glow([420, 340, 440, 500], '#ff4a1c');
const joyL = glow([2140, 560, 120, 190], '#2fb8ff'), joyR = glow([2360, 560, 120, 190], '#ff3a3a');
const triGlow = glow([2200, 740, 340, 360], '#ffe066'), qGlow = glow([2440, 850, 260, 290], '#ffd21f');
const stars = Array.from({ length: 26 }, () => { const s = document.createElement('div'); s.className = 'star'; s.style.left = P(rnd(0, 7)); s.style.top = P(rnd(2, 60)); s.style.opacity = rnd(.1, .5); glowsEl.append(s); return s; });

// ===== Objetos =====
// fig: nombre del recorte en assets/ (sacado del PNG de figuras). b: [x, y, ancho, alto] en píxeles del PNG.
let lampOn = true, music = false, beatTimer;
const OBJ = [
  { id: 'skull', fig: 'skull', name: 'Cráneo de T-rex', b: [432, 0, 400, 296], origin: '25% 75%',
    act: o => { S.roar(); shake(5); o.el.animate([{ transform: 'none' }, { transform: 'rotate(-6deg) translateY(-4%)' }, { transform: 'rotate(3deg)' }, { transform: 'rotate(-3deg)' }, { transform: 'none' }], { duration: 900, easing: 'ease-in-out' }); } },
  { id: 'dino', fig: 'dino', cam: 'deskL', name: 'Figura de dinosaurio', b: [288, 788, 328, 280], origin: '50% 100%',
    act: o => { S.roar(.7); o.el.animate([{ transform: 'none' }, { transform: 'translateY(-20%) rotate(-7deg)', offset: .3 }, { transform: 'none', offset: .55 }, { transform: 'rotate(3deg)', offset: .7 }, { transform: 'rotate(-2deg)', offset: .85 }, { transform: 'none' }], { duration: 900 }); setTimeout(() => shake(3), 280); } },
  { id: 'hero', fig: 'hero', name: 'Figura del fontanero', b: [1960, 220, 168, 216], origin: '50% 100%',
    act: o => { S.jump(); o.el.animate([{ transform: 'none' }, { transform: 'translateY(-40%)', offset: .4, easing: 'ease-in' }, { transform: 'none', offset: .75 }, { transform: 'scale(1.08,.92)', offset: .85 }, { transform: 'none' }], { duration: 650, easing: 'ease-out' }); } },
  { id: 'qblock', fig: 'qblock', name: 'Bloque de pregunta', b: [2132, 296, 152, 140], origin: '50% 100%',
    act: o => { S.coin(); coin(2208, 296); o.el.animate([{ transform: 'none' }, { transform: 'translateY(-16%)' }, { transform: 'none' }], { duration: 220 }); } },
  { id: 'elf', fig: 'elf', name: 'Figura del héroe con escudo', b: [2316, 216, 140, 220], origin: '50% 100%',
    act: o => { S.chime(); sparkles(2386, 320, 7); o.el.animate([{ transform: 'perspective(600px) rotateY(0)' }, { transform: 'perspective(600px) rotateY(720deg)' }], { duration: 1000, easing: 'cubic-bezier(.3,.1,.2,1)' }); } },
  { id: 'ball', fig: 'ball', name: 'Pokéball', b: [2448, 340, 100, 96], origin: '50% 100%',
    act: o => { const w = [0, -24, 18, -10, 0]; [0, 650, 1300].forEach((t, i) => setTimeout(() => { S.click(); o.el.animate(w.map(r => ({ transform: `rotate(${r}deg)` })), { duration: 500, easing: 'ease-in-out' }); if (i === 2) setTimeout(() => { S.pop(); sparkles(2498, 380, 6, 90); }, 550); }, t)); } },
  { id: 'console', fig: 'console', name: 'Consola', b: [2172, 580, 272, 148], origin: '50% 100%',
    act: o => { S.click(); setTimeout(S.click, 90); setTimeout(S.power, 200); o.el.animate([{ transform: 'none' }, { transform: 'translateY(-6%)' }, { transform: 'none' }], { duration: 260 }); [joyL, joyR].forEach(g => g.animate([{ opacity: 0 }, { opacity: .95 }, { opacity: .3 }, { opacity: .9 }, { opacity: 0 }], { duration: 1200 })); } },
  { id: 'tri', fig: 'tri', cam: 'deskR', name: 'Lámpara triangular', b: [2256, 792, 232, 264], origin: '50% 100%',
    act: o => { S.chord(); sparkles(2372, 900, 10, 170); flash(triGlow, 1, 1500); o.el.animate([{ transform: 'none' }, { transform: 'scale(1.05)' }, { transform: 'none' }], { duration: 600 }); } },
  { id: 'qlamp', fig: 'qlamp', cam: 'deskR', name: 'Lámpara de bloque', b: [2492, 892, 160, 188], origin: '50% 100%',
    act: o => { S.coin(); coin(2572, 892); setTimeout(() => { S.coin(); coin(2572, 892); }, 260); o.el.animate([{ transform: 'none' }, { transform: 'translateY(-12%)' }, { transform: 'none' }], { duration: 220 }); flash(qGlow, .9, 700); } },
  // Estos están dentro del video: no se mueven, pero reaccionan con luz, partículas y sonido
  { id: 'poster', name: 'Póster', b: [463, 373, 354, 430], act: () => { S.roar(.6); flash(posterGlow, .8, 1100); } },
  { id: 'lamp', name: 'Lámpara (encender/apagar)', b: [241, 539, 209, 217],
    act: () => { S.click(); lampOn = !lampOn; lampGlow.style.opacity = lampOn ? .4 : 0; lampDark.style.opacity = lampOn ? 0 : .75; } },
  { id: 'mug', name: 'Taza de café', b: [547, 959, 196, 167], act: () => { jumpTo(SIP_AT); steam(6); } },
  { id: 'plantTop', name: 'Planta', b: [820, 80, 300, 430], act: () => { S.rustle(); leaves(970, 300); } },
  { id: 'plantDesk', name: 'Planta', b: [2000, 545, 215, 505], act: () => { S.rustle(); leaves(2100, 700); } },
  { id: 'screenL', name: 'Monitor', b: [994, 537, 180, 351], act: () => compile() },
  { id: 'screenR', name: 'Monitor', b: [1536, 537, 177, 351], act: () => compile() },
  { id: 'head', name: 'La persona (música on/off)', b: [1161, 394, 394, 346], act: () => toggleMusic() },
  { id: 'window', name: 'Ventana', b: [0, 0, 217, 965], act: () => { S.chime(); stars.forEach(s => s.animate([{ opacity: .2 }, { opacity: 1 }, { opacity: .2 }], { duration: rnd(300, 900), iterations: 3 })); } },
];

for (const o of OBJ) {
  if (o.fig) {
    o.el = new Image(); o.el.src = `${BASE}${o.fig}.webp`; o.el.alt = ''; box(o.el, o.b);
    o.el.style.transformOrigin = o.origin || '50% 50%'; group(o.cam || 'wall').append(o.el);
  }
  const btn = document.createElement('button'); box(btn, o.b); btn.setAttribute('aria-label', o.name);
  btn.addEventListener('click', () => { audio(); o.act(o); });
  btn.addEventListener('pointerenter', () => { tip.textContent = o.name; tip.style.opacity = 1; o.el?.classList.add('hover'); });
  btn.addEventListener('pointerleave', () => { tip.style.opacity = 0; o.el?.classList.remove('hover'); });
  hot.append(btn);
}
stage.addEventListener('pointermove', e => { const r = stage.getBoundingClientRect(); tip.style.transform = `translate(${e.clientX - r.left + 14}px,${e.clientY - r.top + 14}px)`; });

function toggleMusic() {
  music = !music; statusEl.textContent = music ? 'Música en los audífonos' : 'Haz clic en las figuras';
  clearInterval(beatTimer);
  if (!music) return;
  let n = 0;
  const step = () => { S.kick(); S.hat(); setTimeout(S.hat, 250); if (n++ % 2) fxAt('note', rnd(1230, 1490), 400, [{ transform: 'translateY(0)', opacity: 0 }, { opacity: 1, offset: .2 }, { transform: `translate(${rnd(-50, 50) * scale()}px,${-150 * scale()}px)`, opacity: 0 }], { duration: 1400 }).textContent = n % 4 ? '♪' : '♫'; };
  step(); beatTimer = setInterval(step, 500);
}
function compile() {
  for (let i = 0; i < 10; i++) setTimeout(S.key, i * 55);
  setTimeout(() => { S.chime(); const t = fxAt('toast', 1030, 760, [{ transform: 'translateY(0)', opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .8 }, { transform: `translateY(${-50 * scale()}px)`, opacity: 0 }], { duration: 2200 }); t.textContent = 'build OK'; }, 600);
}

// ===== Salto suave dentro del video =====
// Congela el fotograma actual en un canvas, salta, y hace un fundido cruzado de imagen y sonido.
const freeze = $('#freeze'), FADE = 450;
let jumping = false;
function rampVolume(to, ms) {
  const from = vid.volume, t0 = performance.now();
  clearInterval(rampVolume.id);
  return new Promise(res => { rampVolume.id = setInterval(() => { const k = Math.min(1, Math.max(0, (performance.now() - t0) / ms)); vid.volume = Math.min(1, Math.max(0, from + (to - from) * k)); if (k >= 1) { clearInterval(rampVolume.id); res(); } }, 16); });
}
async function jumpTo(t) {
  if (jumping) return; jumping = true;
  try {
    freeze.width = vid.videoWidth; freeze.height = vid.videoHeight;
    freeze.getContext('2d').drawImage(vid, 0, 0);
    freeze.getAnimations().forEach(a => a.cancel()); freeze.style.opacity = 1;
  } catch (e) {}
  rampVolume(0, 80);
  vid.currentTime = t;
  await new Promise(r => vid.addEventListener('seeked', r, { once: true }));
  await vid.play().catch(() => {});
  // espera a que el fotograma nuevo esté pintado antes del fundido
  if (vid.requestVideoFrameCallback) await new Promise(r => vid.requestVideoFrameCallback(r));
  freeze.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADE, easing: 'ease-out' }).onfinish = () => freeze.style.opacity = 0;
  await rampVolume(VIDEO_VOL, FADE);
  jumping = false;
}

// ===== Controles =====
// El video trae su propio sonido: arranca silenciado (los navegadores lo exigen para el autoplay) y se activa al entrar.
$('#enter').onclick = () => { audio(); vid.volume = VIDEO_VOL; vid.muted = muted; vid.play().catch(() => {}); $('#gate').remove(); S.power(); };
$('#mute').onclick = e => { muted = !muted; if (!$('#gate')) vid.muted = muted; e.target.textContent = 'Sonido: ' + (muted ? 'no' : 'sí'); e.target.setAttribute('aria-pressed', muted); };
if ($('#dbg')) $('#dbg').onclick = () => stage.classList.toggle('debug');
if (!host.hasAttribute('debug')) $('#dbg').remove();
if (matchMedia('(prefers-reduced-motion: reduce)').matches) vid.pause();

// ===== Transición con el scroll =====
// Los 96 fotogramas del video de zoom se dibujan en un canvas según cuánto se haya bajado:
// bajar = avanza el zoom hacia el monitor; subir = retrocede. Se suaviza para que no dé saltos.
// Los fotogramas salen de un MP4 ligero (assets/zoom.mp4, ~0,8 MB) que el navegador decodifica con WebCodecs.
// Si el navegador no tiene WebCodecs, se usan las imágenes sueltas de assets/zoom/ (~3,9 MB) como respaldo.
const ZOOM_FRAMES = 96;
const zoomCv = $('#zoom'), zctx = zoomCv.getContext('2d'), scroller = $('#scroller'), hint = $('#hint');
const frames = new Array(ZOOM_FRAMES);   // ImageBitmap (WebCodecs) o Image (respaldo)
const ok = im => !!im && (im instanceof HTMLImageElement ? im.complete && im.naturalWidth > 0 : im.width > 0);
const MP4BOX_URL = 'https://cdn.jsdelivr.net/npm/mp4box@0.5.2/dist/mp4box.all.min.js';
const loadScript = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.append(s); });
async function decodeZoom() {
  if (!('VideoDecoder' in window)) throw new Error('sin WebCodecs');
  if (!window.MP4Box) await loadScript(MP4BOX_URL);
  // En pantallas pequeñas se guardan a 640×360: se ven igual y ocupan 4 veces menos memoria
  const [rw, rh] = matchMedia('(max-width: 900px)').matches ? [640, 360] : [1280, 720];
  const buf = await (await fetch(BASE + 'zoom.mp4')).arrayBuffer();
  const pending = []; let n = 0;
  const decoder = new VideoDecoder({
    output: vf => { const i = n++; pending.push(createImageBitmap(vf, { resizeWidth: rw, resizeHeight: rh, resizeQuality: 'high' }).then(b => { if (i < ZOOM_FRAMES) frames[i] = b; else b.close(); }).finally(() => vf.close())); },
    error: () => {},
  });
  await new Promise((res, rej) => {
    const file = MP4Box.createFile();
    file.onError = rej;
    file.onReady = info => {
      const tr = info.videoTracks[0]; let description;
      for (const e of file.getTrackById(tr.id).mdia.minf.stbl.stsd.entries) {
        const box = e.avcC || e.hvcC;
        if (box) { const s = new DataStream(undefined, 0, DataStream.BIG_ENDIAN); box.write(s); description = new Uint8Array(s.buffer, 8); }
      }
      decoder.configure({ codec: tr.codec, codedWidth: tr.video.width, codedHeight: tr.video.height, description });
      file.setExtractionOptions(tr.id, null, { nbSamples: Infinity }); file.start();
    };
    file.onSamples = (id, user, samples) => {
      for (const s of samples) decoder.decode(new EncodedVideoChunk({ type: s.is_sync ? 'key' : 'delta', timestamp: 1e6 * s.cts / s.timescale, duration: 1e6 * s.duration / s.timescale, data: s.data }));
      res();
    };
    buf.fileStart = 0; file.appendBuffer(buf); file.flush();
  });
  await decoder.flush(); await Promise.all(pending); decoder.close();
  if (frames.filter(Boolean).length < ZOOM_FRAMES) throw new Error(`solo ${frames.filter(Boolean).length} fotogramas`);
}
function loadFallback() {
  for (let i = 0; i < ZOOM_FRAMES; i++) if (!frames[i]) { const im = new Image(); im.src = `${BASE}zoom/${String(i).padStart(3, '0')}.webp`; frames[i] = im; }
}
// El zoom se carga después de que la escena ya se ve (o en cuanto la persona empieza a bajar), para no frenar la primera carga
let zoomLoading = false;
function loadZoom() {
  if (zoomLoading) return; zoomLoading = true;
  Promise.race([decodeZoom(), new Promise((_, rej) => setTimeout(() => rej(new Error('tardó demasiado')), 20000))]).catch(e => { console.warn('Zoom: uso las imágenes de respaldo.', e); loadFallback(); });
}
if (document.readyState === 'complete') setTimeout(loadZoom, 1200); else addEventListener('load', () => setTimeout(loadZoom, 1200));
// Movimiento de cámara medido en el video de zoom, por fotograma: [escala, desplazamiento x, desplazamiento y]
// (en fracción del ancho/alto). Un punto p del fotograma 0 está en s·p + t en ese fotograma.
// Cada grupo se mide por separado porque lo que está más cerca de la cámara se acerca más rápido (paralaje).
// Pared: fotogramas 0–40 medidos; escritorio: 0–45 medidos. El resto se extrapola con el mismo zoom.
const CAM = {
  wall: [[1,0,0],[1.001,-0.0006,-0.0005],[1.0023,-0.0012,-0.0011],[1.0039,-0.0019,-0.0018],[1.0057,-0.0028,-0.0027],[1.0079,-0.004,-0.0037],[1.0105,-0.0053,-0.0048],[1.0133,-0.0068,-0.006],[1.0167,-0.0085,-0.0076],[1.0205,-0.0106,-0.0093],[1.0247,-0.0128,-0.0112],[1.0294,-0.0152,-0.0133],[1.0345,-0.0179,-0.0156],[1.0399,-0.0207,-0.018],[1.0459,-0.0239,-0.0207],[1.0522,-0.0272,-0.0235],[1.0591,-0.0308,-0.0266],[1.0665,-0.0347,-0.0298],[1.0745,-0.0389,-0.0334],[1.083,-0.0434,-0.0371],[1.0922,-0.0482,-0.0412],[1.1019,-0.0532,-0.0455],[1.1122,-0.0586,-0.05],[1.123,-0.0643,-0.0549],[1.1347,-0.0704,-0.0601],[1.147,-0.0768,-0.0656],[1.1603,-0.0837,-0.0715],[1.1744,-0.091,-0.0777],[1.1896,-0.0987,-0.0845],[1.2054,-0.1067,-0.0915],[1.2222,-0.1152,-0.0991],[1.2397,-0.124,-0.1071],[1.2586,-0.1336,-0.1158],[1.2789,-0.1437,-0.1251],[1.3003,-0.1543,-0.1352],[1.3232,-0.1656,-0.146],[1.348,-0.1777,-0.158],[1.3739,-0.1901,-0.1706],[1.4021,-0.2037,-0.1843],[1.4305,-0.2176,-0.1982],[1.4577,-0.2314,-0.2115],[1.4868,-0.2461,-0.2249],[1.5166,-0.2611,-0.2387],[1.5469,-0.2765,-0.2527],[1.5778,-0.2921,-0.267],[1.6094,-0.3081,-0.2816],[1.6416,-0.3243,-0.2964],[1.6744,-0.3409,-0.3116],[1.7079,-0.3579,-0.3271],[1.7421,-0.3751,-0.3429],[1.7769,-0.3927,-0.359],[1.8124,-0.4107,-0.3754],[1.8487,-0.429,-0.3921]],   // pared y repisas
  deskL: [[1,0,0],[1.0006,-0.0004,-0.0002],[1.0015,-0.001,-0.0006],[1.0027,-0.0017,-0.0011],[1.0043,-0.0026,-0.0019],[1.0062,-0.0037,-0.0028],[1.0089,-0.0051,-0.0041],[1.0118,-0.0066,-0.0055],[1.0149,-0.0085,-0.007],[1.0193,-0.0107,-0.0091],[1.0241,-0.0131,-0.0115],[1.0291,-0.0157,-0.0139],[1.035,-0.0185,-0.0166],[1.0411,-0.0217,-0.0195],[1.0477,-0.0252,-0.0226],[1.0564,-0.0292,-0.0266],[1.0662,-0.0337,-0.0313],[1.0774,-0.0386,-0.0367],[1.0889,-0.0437,-0.0422],[1.1014,-0.0494,-0.0483],[1.114,-0.0552,-0.0544],[1.1269,-0.0612,-0.0605],[1.1403,-0.0678,-0.0666],[1.1532,-0.0746,-0.0723],[1.1662,-0.0816,-0.0779],[1.1796,-0.089,-0.0835],[1.1936,-0.0968,-0.0893],[1.2092,-0.1052,-0.0963],[1.2256,-0.1141,-0.1034],[1.2428,-0.1235,-0.111],[1.2622,-0.1339,-0.1197],[1.2832,-0.1451,-0.1293],[1.3067,-0.1575,-0.14],[1.3335,-0.1714,-0.1527],[1.3637,-0.1869,-0.1672],[1.397,-0.2039,-0.1836],[1.4362,-0.2237,-0.2035],[1.478,-0.2451,-0.2247],[1.5223,-0.2682,-0.247],[1.5703,-0.2932,-0.2711],[1.6213,-0.3207,-0.297],[1.6752,-0.3496,-0.324],[1.7309,-0.3803,-0.3519],[1.784,-0.4288,-0.3729],[1.8467,-0.488,-0.3935],[1.8761,-0.5336,-0.4044],[1.9272,-0.5647,-0.428],[1.9796,-0.5966,-0.4522],[2.0335,-0.6295,-0.477],[2.0888,-0.6632,-0.5026],[2.1457,-0.6978,-0.5288],[2.2041,-0.7334,-0.5558],[2.264,-0.7699,-0.5835]],   // escritorio izquierdo (más cerca de la cámara)
  deskR: [[1,0,0],[1.0003,0,-0.0001],[1.0008,0,-0.0002],[1.0014,0.0001,-0.0004],[1.0025,-0.0002,-0.0009],[1.0039,-0.0006,-0.0014],[1.0058,-0.0014,-0.0024],[1.0079,-0.0023,-0.0034],[1.0102,-0.0031,-0.0045],[1.0127,-0.0038,-0.0055],[1.0159,-0.0051,-0.007],[1.0192,-0.0063,-0.0085],[1.0227,-0.0075,-0.01],[1.0266,-0.009,-0.0117],[1.031,-0.0109,-0.0137],[1.0362,-0.0132,-0.016],[1.0416,-0.0155,-0.0185],[1.0474,-0.0181,-0.021],[1.0542,-0.0213,-0.0241],[1.0617,-0.0249,-0.0275],[1.0703,-0.0293,-0.0313],[1.0789,-0.0335,-0.0353],[1.0882,-0.0382,-0.0394],[1.0976,-0.0428,-0.0437],[1.109,-0.0487,-0.049],[1.1205,-0.0545,-0.0542],[1.1328,-0.0605,-0.0599],[1.1457,-0.0669,-0.0657],[1.1593,-0.0734,-0.072],[1.1734,-0.0802,-0.0784],[1.1887,-0.0876,-0.0855],[1.205,-0.0957,-0.0931],[1.2231,-0.1046,-0.1017],[1.2418,-0.1135,-0.1106],[1.2612,-0.1227,-0.1198],[1.2817,-0.1323,-0.1296],[1.3047,-0.1431,-0.1406],[1.3283,-0.1542,-0.1521],[1.3535,-0.166,-0.1643],[1.3801,-0.1785,-0.1771],[1.4079,-0.1914,-0.1908],[1.4366,-0.2045,-0.2048],[1.4667,-0.2184,-0.2194],[1.4978,-0.2327,-0.2341],[1.5315,-0.2488,-0.2503],[1.567,-0.2663,-0.2674],[1.6033,-0.2847,-0.2851],[1.6401,-0.3021,-0.3025],[1.6777,-0.3198,-0.3203],[1.7162,-0.338,-0.3385],[1.7556,-0.3566,-0.3571],[1.7959,-0.3756,-0.3761],[1.8371,-0.395,-0.3956]]    // escritorio derecho
};
const FIG_FADE = [42, 50];   // entre estos fotogramas el video funde a la escena del monitor: las figuras se desvanecen
function placeFigs(f) {
  for (const [name, g] of Object.entries(groups)) {
    const cam = CAM[name], i = Math.min(cam.length - 2, Math.floor(f)), k = Math.min(1, f - i), a = cam[i], b = cam[i + 1];
    const [s, tx, ty] = a.map((v, j) => v + (b[j] - v) * k);
    g.style.transform = f > 0 ? `translate(${tx * 100}%,${ty * 100}%) scale(${s})` : '';
  }
  figsEl.style.opacity = Math.max(0, Math.min(1, (FIG_FADE[1] - f) / (FIG_FADE[1] - FIG_FADE[0])));
}
let target = 0, shown = 0, drawn = -1, zoomActive = false;
const progress = () => Math.min(1, Math.max(0, -scroller.getBoundingClientRect().top / (scroller.offsetHeight - innerHeight)));
function draw(i) {
  if (!ok(frames[i])) for (let d = 1; d < ZOOM_FRAMES; d++) { if (ok(frames[i - d])) { i -= d; break; } if (ok(frames[i + d])) { i += d; break; } }
  if (i === drawn || !ok(frames[i])) return;
  zctx.drawImage(frames[i], 0, 0, zoomCv.width, zoomCv.height); drawn = i;
}
const onScroll = () => { target = progress() * (ZOOM_FRAMES - 1); if (target > 0) loadZoom(); };
addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);
let lastT = performance.now();
function zoomLoop(now) {
  const dt = Math.min(100, now - lastT); lastT = now;
  shown += (target - shown) * (1 - Math.pow(.82, dt / 16.7));   // suavizado igual a 60 fps o a 20 fps
  if (Math.abs(target - shown) < .05) shown = target;
  const active = shown > .05;
  if (active) draw(Math.round(shown));
  placeFigs(active ? Math.round(shown) : 0);   // mismo fotograma que el canvas, para que no "patinen"
  if (active !== zoomActive) {
    zoomActive = active;
    zoomCv.style.opacity = active ? 1 : 0;
    for (const el of [glowsEl, fx]) el.style.opacity = active ? 0 : 1;   // brillos y partículas se ocultan; las figuras siguen a la cámara
    hot.style.pointerEvents = active ? 'none' : ''; tip.style.opacity = 0;
    if (active) vid.pause(); else vid.play().catch(() => {});
  }
  hint.style.opacity = shown > .5 ? 0 : 1;
  requestAnimationFrame(zoomLoop);
}
onScroll(); requestAnimationFrame(zoomLoop);}

if (!customElements.get('escritorio-interactivo')) customElements.define('escritorio-interactivo', EscritorioInteractivo);
