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
 *   style="--scroll-length: 300vh"   cuánto scroll dura el zoom (por defecto 250vh)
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
#scroller{height:var(--scroll-length,250vh);position:relative}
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
// Rugido del craneo de T-rex (solo suyo): dos formantes con un hueco entre ellos (eso distingue una garganta de
// un barrido de ruido) y un temblor de ~20 Hz que lo hace gruñir. Las bandas
// salen del rugido original: ~54% por debajo de 120 Hz, ~4% entre 120 y 300,
// ~28% entre 300 y 700, y un hilo de aire arriba.
function growl(k = 1, vol = .13) {
  if (muted || !ac) return;
  if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = ac.currentTime, dur = 1.7 * k;
  const out = ac.createGain();
  out.gain.setValueAtTime(.0001, t); out.gain.exponentialRampToValueAtTime(vol, t + .12);
  out.gain.setValueAtTime(vol, t + dur * .6); out.gain.exponentialRampToValueAtTime(.0001, t + dur);
  out.connect(master);
  // El temblor de la garganta: sin esto es un sintetizador, no un bicho
  const trem = ac.createGain(); trem.gain.setValueAtTime(1, t); trem.connect(out);
  const lfo = ac.createOscillator(), lg = ac.createGain();
  lfo.frequency.setValueAtTime(26, t); lfo.frequency.linearRampToValueAtTime(15, t + dur);
  lg.gain.value = .3; lfo.connect(lg).connect(trem.gain); lfo.start(t); lfo.stop(t + dur);
  // El grave, que es quien manda. Dos filtros en cascada para que los armonicos
  // no rellenen el hueco de 120-300 Hz.
  const o = ac.createOscillator(), og = ac.createGain();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(82, t); o.frequency.exponentialRampToValueAtTime(52, t + dur);
  let n = o;
  for (let i = 0; i < 2; i++) { const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 110; lp.Q.value = .7; n = n.connect(lp); }
  og.gain.value = .55; n.connect(og).connect(trem); o.start(t); o.stop(t + dur);
  // La boca: tres formantes de ruido que se mueven mientras dura
  [[430, 3, 2.6, 620, 300], [1150, 5, .6, 900, 1400], [2600, 2, .25, 2200, 3000]].forEach(([fc, q, g0, fa, fb]) => {
    const src = ac.createBufferSource(), bp = ac.createBiquadFilter(), gg = ac.createGain();
    src.buffer = noiseBuf; src.loop = true; bp.type = 'bandpass'; bp.Q.value = q;
    bp.frequency.setValueAtTime(fa, t);
    bp.frequency.linearRampToValueAtTime(fc, t + dur * .45);
    bp.frequency.linearRampToValueAtTime(fb, t + dur);
    gg.gain.value = g0; src.connect(bp).connect(gg).connect(trem); src.start(t); src.stop(t + dur);
  });
}

const S = {
  jump: () => tone(260, .22, { to: 820, vol: .12 }),
  coin: () => { tone(1175, .08, { vol: .1 }); tone(1760, .35, { vol: .1, at: .08 }); },
  chime: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .5, { type: 'triangle', vol: .12, at: i * .09 })),
  chord: () => [440, 554, 659, 880].forEach((f, i) => tone(f, 1.4, { type: 'sine', vol: .09, at: i * .04 })),
  roar: (k = 1) => { noise(1.1 * k, { f: 900, to: 180, kind: 'lowpass', vol: .35 }); tone(110, 1.1 * k, { type: 'sawtooth', to: 50, vol: .14, vib: 18 }); },
  trex: () => growl(),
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
  { id: 'skull', fig: 'skull', cam: 'wallL', name: 'Cráneo de T-rex', b: [432, 0, 400, 296], origin: '25% 75%',
    act: o => { S.trex(); shake(5); o.el.animate([{ transform: 'none' }, { transform: 'rotate(-6deg) translateY(-4%)' }, { transform: 'rotate(3deg)' }, { transform: 'rotate(-3deg)' }, { transform: 'none' }], { duration: 900, easing: 'ease-in-out' }); } },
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
// Cuando una zona sale del encuadre se sigue con el movimiento de otra que aún se ve, y al final se extrapola el zoom.
const CAM = {
  wall: [[1,0,0],[1.0017,0.0005,-0.001],[1.0057,-0.0006,-0.003],[1.012,-0.003,-0.0058],[1.0197,-0.0058,-0.0093],[1.0294,-0.0098,-0.0134],[1.0411,-0.0148,-0.0184],[1.0539,-0.0204,-0.0239],[1.0687,-0.0268,-0.0303],[1.0851,-0.0339,-0.0374],[1.1029,-0.0418,-0.0453],[1.1229,-0.0508,-0.0542],[1.1444,-0.0607,-0.0636],[1.1675,-0.0715,-0.0737],[1.191,-0.0826,-0.0841],[1.2148,-0.0935,-0.0948],[1.239,-0.1048,-0.1057],[1.2637,-0.1161,-0.1172],[1.289,-0.1278,-0.129],[1.3144,-0.1396,-0.141],[1.34,-0.1515,-0.1533],[1.3661,-0.1637,-0.1655],[1.3926,-0.1765,-0.1779],[1.4184,-0.1889,-0.19],[1.444,-0.2012,-0.2016],[1.4699,-0.2139,-0.2135],[1.4962,-0.2271,-0.2254],[1.5219,-0.2402,-0.237],[1.548,-0.2535,-0.2488],[1.5733,-0.2663,-0.2602],[1.6831,-0.2831,-0.2996],[1.7056,-0.2937,-0.31],[1.7274,-0.304,-0.32],[1.7492,-0.3142,-0.33],[1.7693,-0.3238,-0.3393],[1.7894,-0.3334,-0.3484],[1.8097,-0.343,-0.3577],[1.8288,-0.3522,-0.3666],[1.8476,-0.3612,-0.3753],[1.8663,-0.37,-0.384],[1.8842,-0.3788,-0.3925],[1.9015,-0.3872,-0.4008],[1.9196,-0.396,-0.4097],[1.9385,-0.4052,-0.4189],[1.9573,-0.4144,-0.4282],[1.9766,-0.4238,-0.4378],[1.9965,-0.4335,-0.4477],[2.0169,-0.4434,-0.4577],[2.0374,-0.4536,-0.4678],[2.0591,-0.4642,-0.4785],[2.0825,-0.4755,-0.4899],[2.1082,-0.4875,-0.5022],[2.1344,-0.5,-0.5149],[2.1618,-0.5128,-0.528],[2.1889,-0.5259,-0.5411],[2.2172,-0.5393,-0.5546],[2.2465,-0.5532,-0.5685],[2.2756,-0.5672,-0.5825],[2.3048,-0.5812,-0.5964],[2.3324,-0.595,-0.6098],[2.3577,-0.6081,-0.6221],[2.3836,-0.6213,-0.6346],[2.4063,-0.6339,-0.6459],[2.4244,-0.6452,-0.6554],[2.4396,-0.6556,-0.6631],[2.4606,-0.6655,-0.6729],[2.4817,-0.6755,-0.6827],[2.503,-0.6856,-0.6926],[2.5244,-0.6958,-0.7027],[2.5461,-0.7061,-0.7127],[2.5679,-0.7164,-0.7229],[2.59,-0.7269,-0.7332],[2.6122,-0.7374,-0.7435],[2.6346,-0.748,-0.754],[2.6572,-0.7587,-0.7645],[2.68,-0.7695,-0.7751],[2.703,-0.7804,-0.7858],[2.7262,-0.7914,-0.7966],[2.7496,-0.8025,-0.8075],[2.7732,-0.8137,-0.8185],[2.7969,-0.8249,-0.8296],[2.8209,-0.8363,-0.8408],[2.8451,-0.8478,-0.8521],[2.8696,-0.8593,-0.8634],[2.8942,-0.871,-0.8749],[2.919,-0.8828,-0.8865],[2.944,-0.8946,-0.8981],[2.9693,-0.9066,-0.9099],[2.9948,-0.9187,-0.9218],[3.0205,-0.9308,-0.9337],[3.0464,-0.9431,-0.9458],[3.0725,-0.9555,-0.958],[3.0989,-0.968,-0.9703],[3.1255,-0.9806,-0.9827],[3.1523,-0.9933,-0.9951],[3.1793,-1.0061,-1.0077]],   // repisas (medido 0–30)
  wallL: [[1,0,0],[1.0048,-0.0023,-0.002],[1.0112,-0.0051,-0.0048],[1.0181,-0.0084,-0.0078],[1.0275,-0.0126,-0.012],[1.0384,-0.0175,-0.0167],[1.0507,-0.0232,-0.0221],[1.0646,-0.0296,-0.0282],[1.0812,-0.0373,-0.0355],[1.0994,-0.0456,-0.0434],[1.1192,-0.0548,-0.052],[1.1404,-0.0647,-0.0613],[1.1633,-0.0755,-0.0713],[1.1871,-0.0866,-0.0818],[1.2126,-0.0985,-0.093],[1.2385,-0.1107,-0.1047],[1.2657,-0.1235,-0.1169],[1.2932,-0.1365,-0.1295],[1.3205,-0.1496,-0.1421],[1.3476,-0.1627,-0.1548],[1.3748,-0.1759,-0.1676],[1.4006,-0.1886,-0.1798],[1.4272,-0.2015,-0.1923],[1.4533,-0.2143,-0.2046],[1.4789,-0.2269,-0.2167],[1.5039,-0.2393,-0.2284],[1.5289,-0.2515,-0.24],[1.5534,-0.2636,-0.2515],[1.5775,-0.2754,-0.2628],[1.602,-0.2872,-0.2741],[1.6245,-0.2984,-0.2846],[1.6462,-0.3092,-0.2948],[1.6673,-0.3197,-0.3046],[1.6883,-0.3301,-0.3144],[1.7077,-0.3399,-0.3235],[1.7271,-0.3497,-0.3325],[1.7467,-0.3595,-0.3416],[1.7651,-0.3688,-0.3503],[1.7833,-0.378,-0.3588],[1.8013,-0.387,-0.3674],[1.8186,-0.3959,-0.3757],[1.8353,-0.4045,-0.3839],[1.8528,-0.4135,-0.3926],[1.871,-0.4228,-0.4016],[1.8892,-0.4322,-0.4108],[1.9078,-0.4418,-0.4202],[1.927,-0.4516,-0.4299],[1.9467,-0.4617,-0.4397],[1.9665,-0.4721,-0.4496],[1.9874,-0.4829,-0.4601],[2.01,-0.4944,-0.4713],[2.0348,-0.5067,-0.4834],[2.0601,-0.5194,-0.4959],[2.0865,-0.5325,-0.5087],[2.1127,-0.5458,-0.5216],[2.14,-0.5595,-0.5348],[2.1683,-0.5736,-0.5485],[2.1964,-0.5879,-0.5622],[2.2246,-0.6022,-0.5759],[2.2512,-0.6162,-0.589],[2.2756,-0.6295,-0.6011],[2.3006,-0.643,-0.6134],[2.3225,-0.6558,-0.6245],[2.34,-0.6672,-0.6338],[2.3547,-0.6778,-0.6414],[2.3749,-0.6879,-0.651],[2.3953,-0.6981,-0.6606],[2.4158,-0.7084,-0.6703],[2.4365,-0.7188,-0.6802],[2.4575,-0.7292,-0.69],[2.4785,-0.7398,-0.7],[2.4998,-0.7504,-0.7101],[2.5212,-0.7611,-0.7203],[2.5429,-0.7719,-0.7305],[2.5647,-0.7829,-0.7408],[2.5867,-0.7939,-0.7512],[2.6089,-0.805,-0.7617],[2.6313,-0.8162,-0.7723],[2.6538,-0.8275,-0.783],[2.6766,-0.8389,-0.7938],[2.6996,-0.8503,-0.8047],[2.7227,-0.8619,-0.8156],[2.7461,-0.8736,-0.8267],[2.7696,-0.8854,-0.8379],[2.7934,-0.8973,-0.8491],[2.8174,-0.9093,-0.8605],[2.8415,-0.9214,-0.8719],[2.8659,-0.9336,-0.8834],[2.8905,-0.9459,-0.8951],[2.9153,-0.9583,-0.9068],[2.9403,-0.9708,-0.9187],[2.9655,-0.9834,-0.9306],[2.991,-0.9962,-0.9427],[3.0166,-1.009,-0.9548],[3.0425,-1.0219,-0.9671],[3.0686,-1.035,-0.9794]],   // pared izquierda: póster y cráneo (medido 0–64)
  deskL: [[1,0,0],[1.0062,-0.0026,-0.0027],[1.0149,-0.006,-0.0067],[1.0257,-0.0103,-0.0115],[1.0372,-0.0154,-0.0164],[1.0494,-0.0211,-0.0214],[1.0625,-0.0276,-0.0265],[1.0783,-0.0352,-0.033],[1.0993,-0.0447,-0.0424],[1.1225,-0.055,-0.0523],[1.1468,-0.0663,-0.0625],[1.1722,-0.0784,-0.0731],[1.1993,-0.0916,-0.0839],[1.2281,-0.1057,-0.0957],[1.2587,-0.1207,-0.108],[1.2896,-0.1361,-0.1206],[1.3221,-0.1529,-0.1341],[1.3577,-0.1706,-0.1491],[1.3997,-0.1902,-0.1686],[1.4464,-0.2113,-0.191],[1.499,-0.2343,-0.2174],[1.5539,-0.2582,-0.2454],[1.6103,-0.2825,-0.2744],[1.6686,-0.3073,-0.3049],[1.7253,-0.3323,-0.3344],[1.7833,-0.3574,-0.3648],[1.8424,-0.3828,-0.3961],[1.9041,-0.409,-0.4294],[1.967,-0.4357,-0.4636],[2.028,-0.4616,-0.4971],[2.0909,-0.4879,-0.5317],[2.1478,-0.5123,-0.5633],[2.2049,-0.5369,-0.5952],[2.2524,-0.5584,-0.6207],[2.296,-0.5788,-0.6442],[2.3341,-0.5976,-0.6641],[2.3638,-0.614,-0.679],[2.3928,-0.6273,-0.6938],[2.4217,-0.6406,-0.7083],[2.4494,-0.6531,-0.7223],[2.4752,-0.6657,-0.7352],[2.5012,-0.6779,-0.7483],[2.5282,-0.6905,-0.7621],[2.5574,-0.7041,-0.7771],[2.5872,-0.7163,-0.7925],[2.618,-0.7301,-0.8084],[2.6496,-0.7446,-0.8247],[2.6823,-0.7592,-0.8415],[2.7182,-0.7772,-0.8602],[2.7563,-0.7942,-0.8799],[2.7951,-0.8112,-0.8998],[2.8345,-0.8279,-0.92],[2.8787,-0.8463,-0.9428],[2.9205,-0.864,-0.9639],[2.9631,-0.8831,-0.9853],[3.0062,-0.9026,-1.0069],[3.05,-0.9223,-1.0289],[3.0945,-0.9423,-1.0512],[3.1396,-0.9626,-1.0739],[3.1853,-0.9831,-1.0968],[3.2317,-1.004,-1.1201],[3.2788,-1.0252,-1.1437],[3.3266,-1.0467,-1.1677],[3.3751,-1.0685,-1.1921],[3.4243,-1.0906,-1.2167],[3.4742,-1.1131,-1.2418],[3.5248,-1.1359,-1.2672],[3.5761,-1.159,-1.293],[3.6283,-1.1824,-1.3191],[3.6811,-1.2062,-1.3457],[3.7348,-1.2303,-1.3726],[3.7892,-1.2548,-1.3999],[3.8444,-1.2796,-1.4276],[3.9004,-1.3048,-1.4557],[3.9573,-1.3304,-1.4842],[4.0149,-1.3564,-1.5132],[4.0734,-1.3827,-1.5425],[4.1328,-1.4094,-1.5723],[4.193,-1.4365,-1.6026],[4.2541,-1.464,-1.6332],[4.3161,-1.4918,-1.6643],[4.379,-1.5201,-1.6959],[4.4428,-1.5488,-1.7279],[4.5075,-1.578,-1.7604],[4.5732,-1.6075,-1.7934],[4.6398,-1.6375,-1.8268],[4.7074,-1.6679,-1.8608],[4.776,-1.6988,-1.8952],[4.8456,-1.7301,-1.9301],[4.9162,-1.7619,-1.9656],[4.9879,-1.7941,-2.0015],[5.0606,-1.8268,-2.038],[5.1343,-1.86,-2.075],[5.2091,-1.8936,-2.1126],[5.285,-1.9278,-2.1507],[5.362,-1.9624,-2.1893]],   // escritorio izquierdo, más cerca de la cámara (medido 0–53)
  deskR: [[1,0,0],[1.0007,0.0015,0.0004],[1.0048,0.0005,-0.0009],[1.011,-0.0018,-0.0033],[1.0185,-0.0044,-0.006],[1.0276,-0.0077,-0.0092],[1.0386,-0.0122,-0.0135],[1.0504,-0.0168,-0.0178],[1.0625,-0.021,-0.0222],[1.0765,-0.0261,-0.0271],[1.0914,-0.0315,-0.0326],[1.1083,-0.0381,-0.039],[1.1264,-0.0451,-0.0457],[1.1463,-0.0533,-0.0536],[1.1678,-0.0623,-0.0626],[1.1905,-0.0721,-0.072],[1.2137,-0.0821,-0.0824],[1.2385,-0.0931,-0.0935],[1.2647,-0.1051,-0.1053],[1.2921,-0.1183,-0.1183],[1.3202,-0.1317,-0.1317],[1.3489,-0.1458,-0.1454],[1.3782,-0.1604,-0.1596],[1.4081,-0.1757,-0.1738],[1.4387,-0.1916,-0.1886],[1.4645,-0.2041,-0.2003],[1.4907,-0.2172,-0.2119],[1.5163,-0.2301,-0.2233],[1.5423,-0.2432,-0.2349],[1.5675,-0.2558,-0.246],[1.6769,-0.2719,-0.2844],[1.6993,-0.2824,-0.2946],[1.7211,-0.2925,-0.3044],[1.7428,-0.3026,-0.3142],[1.7628,-0.3121,-0.3233],[1.7828,-0.3215,-0.3323],[1.8031,-0.331,-0.3414],[1.8221,-0.34,-0.3501],[1.8408,-0.3489,-0.3586],[1.8594,-0.3576,-0.3672],[1.8773,-0.3662,-0.3755],[1.8945,-0.3746,-0.3837],[1.9126,-0.3833,-0.3924],[1.9314,-0.3923,-0.4014],[1.9502,-0.4014,-0.4106],[1.9694,-0.4107,-0.42],[1.9892,-0.4202,-0.4297],[2.0095,-0.43,-0.4395],[2.03,-0.44,-0.4494],[2.0515,-0.4505,-0.4599],[2.0749,-0.4616,-0.4711],[2.1005,-0.4735,-0.4832],[2.1266,-0.4858,-0.4957],[2.1538,-0.4985,-0.5085],[2.1809,-0.5113,-0.5214],[2.2091,-0.5246,-0.5346],[2.2383,-0.5382,-0.5483],[2.2673,-0.5521,-0.562],[2.2964,-0.5659,-0.5757],[2.3238,-0.5795,-0.5888],[2.349,-0.5924,-0.6009],[2.3748,-0.6055,-0.6132],[2.3974,-0.6179,-0.6243],[2.4155,-0.629,-0.6336],[2.4307,-0.6394,-0.6412],[2.4515,-0.6492,-0.6507],[2.4726,-0.659,-0.6604],[2.4938,-0.669,-0.6701],[2.5152,-0.679,-0.6799],[2.5368,-0.6891,-0.6898],[2.5585,-0.6993,-0.6998],[2.5805,-0.7096,-0.7099],[2.6026,-0.72,-0.72],[2.6249,-0.7305,-0.7303],[2.6475,-0.741,-0.7406],[2.6702,-0.7517,-0.751],[2.6931,-0.7624,-0.7615],[2.7162,-0.7733,-0.7721],[2.7395,-0.7842,-0.7828],[2.763,-0.7952,-0.7936],[2.7867,-0.8063,-0.8044],[2.8106,-0.8175,-0.8154],[2.8347,-0.8288,-0.8264],[2.859,-0.8402,-0.8376],[2.8835,-0.8517,-0.8488],[2.9083,-0.8633,-0.8602],[2.9332,-0.875,-0.8716],[2.9584,-0.8868,-0.8832],[2.9838,-0.8987,-0.8948],[3.0094,-0.9107,-0.9066],[3.0352,-0.9229,-0.9184],[3.0612,-0.9351,-0.9303],[3.0875,-0.9474,-0.9424],[3.114,-0.9598,-0.9545],[3.1407,-0.9723,-0.9668],[3.1676,-0.985,-0.9791]]    // escritorio derecho (medido 0–24)
};
const FIG_FADE = [70, 80];   // por seguridad: para entonces todas las figuras ya salieron del encuadre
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
