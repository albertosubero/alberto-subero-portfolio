/**
 * La escena del escritorio, como puerta de entrada a la web.
 *
 * Es el prototipo que hiciste, adaptado a la web: sin el HUD de pruebas, con
 * los textos en los dos idiomas y, sobre todo, con la descarga aplazada. El
 * póster pesa 57 kB y pinta al instante; el vídeo y los 96 fotogramas del
 * zoom no se piden hasta que alguien pulsa "entrar", así que quien tiene
 * prisa se va al editor sin pagar nada.
 *
 * Al llegar el zoom al final se abre el editor. Solo aparece en la primera
 * visita: de eso se encarga App.
 */

import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

import { usePick } from '../i18n'
import { CAM, FIG_FADE, IH, IW, ZOOM_FRAMES } from './camera'
import { OBJECTS } from './objects'
import { Sound } from './sound'
import styles from './Desk.module.css'

const BASE = '/escritorio'
const VIDEO_VOL = 0.5
/** Segundo del vídeo en el que la persona toma café (clic en la taza). */
const SIP_AT = 9.6
/** Cuántos fotogramas se piden a la vez: en bloque saturan la conexión. */
const LANES = 6

const T = {
  enter: { es: 'Entrar al escritorio', en: 'Enter the desk' },
  enterHint: {
    es: 'Con sonido. Haz clic en los objetos.',
    en: 'With sound. Click the objects.',
  },
  skip: { es: 'Ir al editor', en: 'Go to the editor' },
  scroll: { es: 'Desliza hacia abajo', en: 'Scroll down' },
  loading: { es: 'Cargando la escena…', en: 'Loading the scene…' },
  sound: { es: 'Sonido', en: 'Sound' },
  label: { es: 'Escena interactiva de un escritorio', en: 'Interactive desk scene' },
  video: {
    es: 'Persona programando en su escritorio de noche',
    en: 'Someone coding at their desk at night',
  },
}

export function Desk({ onDone }: { onDone: () => void }) {
  const tr = usePick()
  const reduceMotion = useReducedMotion()
  const [entered, setEntered] = useState(false)
  const [muted, setMuted] = useState(false)
  const [ready, setReady] = useState(0)
  /** Hasta que no están los 96 fotogramas, deslizar no mueve la cámara. */
  const [zoomReady, setZoomReady] = useState(false)
  const zoomRef2 = useRef(false)
  useEffect(() => { zoomRef2.current = zoomReady }, [zoomReady])

  const scrollerRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const vidRef = useRef<HTMLVideoElement>(null)
  const freezeRef = useRef<HTMLCanvasElement>(null)
  const zoomRef = useRef<HTMLCanvasElement>(null)
  const figsRef = useRef<HTMLDivElement>(null)
  const glowsRef = useRef<HTMLDivElement>(null)
  const fxRef = useRef<HTMLDivElement>(null)
  const hotRef = useRef<HTMLDivElement>(null)
  const tipRef = useRef<HTMLDivElement>(null)
  const hintRef = useRef<HTMLDivElement>(null)

  const soundRef = useRef<Sound>(null as unknown as Sound)
  soundRef.current ??= new Sound()
  const doneRef = useRef(false)
  const enteredRef = useRef(false)
  /** Lo rellena el efecto de la escena; lo dispara el botón de la puerta. */
  const enter = useRef<() => void>(() => {})

  useEffect(() => {
    soundRef.current.muted = muted
    const vid = vidRef.current
    if (vid && enteredRef.current) vid.muted = muted
  }, [muted])

  // ---------------------------------------------------------------- escena
  useEffect(() => {
    const stage = stageRef.current
    const figsEl = figsRef.current
    const glowsEl = glowsRef.current
    const fx = fxRef.current
    const hot = hotRef.current
    const tip = tipRef.current
    const zoomCv = zoomRef.current
    const scroller = scrollerRef.current
    const hint = hintRef.current
    const vid = vidRef.current
    const freeze = freezeRef.current
    if (!stage || !figsEl || !glowsEl || !fx || !hot || !tip || !zoomCv || !scroller || !hint || !vid || !freeze) return

    const S = soundRef.current
    const zctx = zoomCv.getContext('2d')
    const P = (v: number) => `${v}%`
    const box = (el: HTMLElement, [x, y, w, h]: number[]) =>
      Object.assign(el.style, {
        left: P((x! / IW) * 100),
        top: P((y! / IH) * 100),
        width: P((w! / IW) * 100),
        height: P((h! / IH) * 100),
      })
    const scale = () => stage.clientWidth / IW
    const rnd = (a: number, b: number) => a + Math.random() * (b - a)

    const groups: Record<string, HTMLDivElement> = {}
    const group = (name: string) => (groups[name] ??= figsEl.appendChild(document.createElement('div')))

    // ---- efectos ----
    const fxAt = (cls: string, x: number, y: number, frames: Keyframe[], opts: KeyframeAnimationOptions) => {
      const d = document.createElement('div')
      d.className = styles[cls] ?? cls
      d.style.left = P((x / IW) * 100)
      d.style.top = P((y / IH) * 100)
      fx.append(d)
      d.animate(frames, opts).onfinish = () => d.remove()
      return d
    }
    const sparkles = (cx: number, cy: number, n = 6, r = 110) => {
      for (let i = 0; i < n; i++) {
        const ang = Math.random() * 6.28
        const dist = rnd(r * 0.5, r) * scale()
        fxAt('spark', cx, cy, [
          { transform: 'scale(0)', opacity: 1 },
          { transform: `translate(${Math.cos(ang) * dist}px,${Math.sin(ang) * dist}px) scale(1) rotate(90deg)`, opacity: 1, offset: 0.6 },
          { transform: `translate(${Math.cos(ang) * dist * 1.2}px,${Math.sin(ang) * dist * 1.2}px) scale(0)`, opacity: 0 },
        ], { duration: rnd(600, 900), easing: 'ease-out' })
      }
    }
    const coin = (cx: number, cy: number) =>
      fxAt('coin', cx, cy, [
        { transform: 'translateY(0) rotateY(0)', opacity: 1 },
        { transform: `translateY(${-180 * scale()}px) rotateY(720deg)`, opacity: 1, offset: 0.6 },
        { transform: `translateY(${-130 * scale()}px) rotateY(1080deg)`, opacity: 0 },
      ], { duration: 700, easing: 'cubic-bezier(.2,.8,.3,1)' })
    const shake = (amt = 6) =>
      stage.animate([0, 1, 2, 3, 4, 5, 6].map((i) => ({
        transform: i === 6 ? 'none' : `translate(${rnd(-amt, amt)}px,${rnd(-amt, amt)}px)`,
      })), { duration: 380 })
    const steam = (n = 3) => {
      for (let i = 0; i < n; i++)
        fxAt('puff', rnd(600, 680), 975, [
          { transform: 'translateY(0) scale(.6)', opacity: 0 },
          { opacity: 0.7, offset: 0.3 },
          { transform: `translate(${rnd(-20, 20) * scale()}px,${-150 * scale()}px) scale(1.6)`, opacity: 0 },
        ], { duration: rnd(1600, 2400), delay: i * 220 })
    }
    const leaves = (cx: number, cy: number, n = 5) => {
      for (let i = 0; i < n; i++)
        fxAt('leaf', cx + rnd(-60, 60), cy + rnd(-40, 40), [
          { transform: 'translate(0,0) rotate(0)', opacity: 1 },
          { transform: `translate(${rnd(-80, 80) * scale()}px,${rnd(150, 260) * scale()}px) rotate(${rnd(-300, 300)}deg)`, opacity: 0 },
        ], { duration: rnd(1200, 1900), easing: 'ease-in' })
    }
    const glow = (b: number[], color: string, op = 0) => {
      const d = document.createElement('div')
      box(d, b)
      d.style.background = `radial-gradient(closest-side,${color},transparent)`
      d.style.opacity = String(op)
      glowsEl.append(d)
      return d
    }
    const flash = (g: HTMLElement, peak = 1, ms = 900) =>
      g.animate([{ opacity: 0 }, { opacity: peak }, { opacity: 0 }], { duration: ms })

    // ---- brillos de ambiente ----
    const lampGlow = glow([145, 611, 483, 483], '#ffb24a', 0.4)
    const lampDark = document.createElement('div')
    box(lampDark, [0, 483, 772, 676])
    Object.assign(lampDark.style, {
      background: 'radial-gradient(closest-side,#000,transparent)',
      mixBlendMode: 'multiply',
      borderRadius: '50%',
      opacity: '0',
    })
    glowsEl.append(lampDark)
    const posterGlow = glow([420, 340, 440, 500], '#ff4a1c')
    const joyL = glow([2140, 560, 120, 190], '#2fb8ff')
    const joyR = glow([2360, 560, 120, 190], '#ff3a3a')
    const triGlow = glow([2200, 740, 340, 360], '#ffe066')
    const qGlow = glow([2440, 850, 260, 290], '#ffd21f')
    const stars = Array.from({ length: 26 }, () => {
      const s = document.createElement('div')
      s.className = styles.star!
      s.style.left = P(rnd(0, 7))
      s.style.top = P(rnd(2, 60))
      s.style.opacity = String(rnd(0.1, 0.5))
      glowsEl.append(s)
      return s
    })

    // ---- salto suave dentro del vídeo ----
    let jumping = false
    let rampId = 0
    const rampVolume = (to: number, ms: number) => {
      const from = vid.volume
      const t0 = performance.now()
      clearInterval(rampId)
      return new Promise<void>((res) => {
        rampId = window.setInterval(() => {
          const k = Math.min(1, Math.max(0, (performance.now() - t0) / ms))
          vid.volume = Math.min(1, Math.max(0, from + (to - from) * k))
          if (k >= 1) { clearInterval(rampId); res() }
        }, 16)
      })
    }
    const jumpTo = async (t: number) => {
      if (jumping || !vid.src) return
      jumping = true
      try {
        freeze.width = vid.videoWidth
        freeze.height = vid.videoHeight
        freeze.getContext('2d')!.drawImage(vid, 0, 0)
        freeze.getAnimations().forEach((a) => a.cancel())
        freeze.style.opacity = '1'
      } catch { /* el vídeo aún no tiene fotograma que copiar */ }
      void rampVolume(0, 80)
      vid.currentTime = t
      await new Promise((r) => vid.addEventListener('seeked', r, { once: true }))
      await vid.play().catch(() => {})
      if (vid.requestVideoFrameCallback) await new Promise((r) => vid.requestVideoFrameCallback(() => r(null)))
      freeze.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, easing: 'ease-out' }).onfinish = () => {
        freeze.style.opacity = '0'
      }
      await rampVolume(VIDEO_VOL, 450)
      jumping = false
    }

    // ---- reacciones, por id ----
    let lampOn = true
    let music = false
    let beatTimer = 0
    const toggleMusic = () => {
      music = !music
      clearInterval(beatTimer)
      if (!music) return
      let n = 0
      const step = () => {
        S.kick(); S.hat(); setTimeout(S.hat, 250)
        if (n++ % 2) {
          fxAt('note', rnd(1230, 1490), 400, [
            { transform: 'translateY(0)', opacity: 0 },
            { opacity: 1, offset: 0.2 },
            { transform: `translate(${rnd(-50, 50) * scale()}px,${-150 * scale()}px)`, opacity: 0 },
          ], { duration: 1400 }).textContent = n % 4 ? '♪' : '♫'
        }
      }
      step()
      beatTimer = window.setInterval(step, 500)
    }
    const compile = () => {
      for (let i = 0; i < 10; i++) setTimeout(S.key, i * 55)
      setTimeout(() => {
        S.chime()
        fxAt('toast', 1030, 760, [
          { transform: 'translateY(0)', opacity: 0 },
          { opacity: 1, offset: 0.15 },
          { opacity: 1, offset: 0.8 },
          { transform: `translateY(${-50 * scale()}px)`, opacity: 0 },
        ], { duration: 2200 }).textContent = 'build OK'
      }, 600)
    }

    const ACT: Record<string, (el?: HTMLImageElement) => void> = {
      skull: (el) => { S.roar(); shake(5); el?.animate([{ transform: 'none' }, { transform: 'rotate(-6deg) translateY(-4%)' }, { transform: 'rotate(3deg)' }, { transform: 'rotate(-3deg)' }, { transform: 'none' }], { duration: 900, easing: 'ease-in-out' }) },
      dino: (el) => { S.roar(0.7); el?.animate([{ transform: 'none' }, { transform: 'translateY(-20%) rotate(-7deg)', offset: 0.3 }, { transform: 'none', offset: 0.55 }, { transform: 'rotate(3deg)', offset: 0.7 }, { transform: 'rotate(-2deg)', offset: 0.85 }, { transform: 'none' }], { duration: 900 }); setTimeout(() => shake(3), 280) },
      hero: (el) => { S.jump(); el?.animate([{ transform: 'none' }, { transform: 'translateY(-40%)', offset: 0.4, easing: 'ease-in' }, { transform: 'none', offset: 0.75 }, { transform: 'scale(1.08,.92)', offset: 0.85 }, { transform: 'none' }], { duration: 650, easing: 'ease-out' }) },
      qblock: (el) => { S.coin(); coin(2208, 296); el?.animate([{ transform: 'none' }, { transform: 'translateY(-16%)' }, { transform: 'none' }], { duration: 220 }) },
      elf: (el) => { S.chime(); sparkles(2386, 320, 7); el?.animate([{ transform: 'perspective(600px) rotateY(0)' }, { transform: 'perspective(600px) rotateY(720deg)' }], { duration: 1000, easing: 'cubic-bezier(.3,.1,.2,1)' }) },
      ball: (el) => {
        const w = [0, -24, 18, -10, 0]
        ;[0, 650, 1300].forEach((t, i) => setTimeout(() => {
          S.click()
          el?.animate(w.map((r) => ({ transform: `rotate(${r}deg)` })), { duration: 500, easing: 'ease-in-out' })
          if (i === 2) setTimeout(() => { S.pop(); sparkles(2498, 380, 6, 90) }, 550)
        }, t))
      },
      console: (el) => {
        S.click(); setTimeout(S.click, 90); setTimeout(S.power, 200)
        el?.animate([{ transform: 'none' }, { transform: 'translateY(-6%)' }, { transform: 'none' }], { duration: 260 })
        ;[joyL, joyR].forEach((g) => g.animate([{ opacity: 0 }, { opacity: 0.95 }, { opacity: 0.3 }, { opacity: 0.9 }, { opacity: 0 }], { duration: 1200 }))
      },
      tri: (el) => { S.chord(); sparkles(2372, 900, 10, 170); flash(triGlow, 1, 1500); el?.animate([{ transform: 'none' }, { transform: 'scale(1.05)' }, { transform: 'none' }], { duration: 600 }) },
      qlamp: (el) => { S.coin(); coin(2572, 892); setTimeout(() => { S.coin(); coin(2572, 892) }, 260); el?.animate([{ transform: 'none' }, { transform: 'translateY(-12%)' }, { transform: 'none' }], { duration: 220 }); flash(qGlow, 0.9, 700) },
      poster: () => { S.roar(0.6); flash(posterGlow, 0.8, 1100) },
      lamp: () => { S.click(); lampOn = !lampOn; lampGlow.style.opacity = lampOn ? '0.4' : '0'; lampDark.style.opacity = lampOn ? '0' : '0.75' },
      mug: () => { S.slurp(); void jumpTo(SIP_AT); steam(6) },
      plantTop: () => { S.rustle(); leaves(970, 300) },
      plantDesk: () => { S.rustle(); leaves(2100, 700) },
      screenL: () => compile(),
      screenR: () => compile(),
      head: () => toggleMusic(),
      window: () => { S.chime(); stars.forEach((s) => s.animate([{ opacity: 0.2 }, { opacity: 1 }, { opacity: 0.2 }], { duration: rnd(300, 900), iterations: 3 })) },
    }

    // ---- figuras y zonas pulsables ----
    const figEls: Record<string, HTMLImageElement> = {}
    for (const o of OBJECTS) {
      if (o.fig) {
        const img = new Image()
        img.src = `${BASE}/${o.fig}.webp`
        img.alt = ''
        img.className = styles.fig!
        box(img, o.b)
        img.style.transformOrigin = o.origin ?? '50% 50%'
        group(o.cam ?? 'wall').append(img)
        figEls[o.id] = img
      }
      const btn = document.createElement('button')
      btn.type = 'button'
      box(btn, o.b)
      btn.setAttribute('aria-label', tr(o.name))
      btn.addEventListener('click', () => { S.resume(); ACT[o.id]?.(figEls[o.id]) })
      btn.addEventListener('pointerenter', () => {
        tip.textContent = tr(o.name)
        tip.style.opacity = '1'
        figEls[o.id]?.classList.add(styles.hover!)
      })
      btn.addEventListener('pointerleave', () => {
        tip.style.opacity = '0'
        figEls[o.id]?.classList.remove(styles.hover!)
      })
      hot.append(btn)
    }
    const onMove = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect()
      tip.style.transform = `translate(${e.clientX - r.left + 14}px,${e.clientY - r.top + 14}px)`
    }
    stage.addEventListener('pointermove', onMove)

    // ---- zoom con el scroll ----
    const frames: HTMLImageElement[] = []
    const ok = (im?: HTMLImageElement) => !!im && im.complete && !!im.naturalWidth
    let target = 0
    let shown = 0
    let drawn = -1
    let zoomActive = false
    const progress = () =>
      Math.min(1, Math.max(0, -scroller.getBoundingClientRect().top / (scroller.offsetHeight - innerHeight)))
    const draw = (i: number) => {
      if (!ok(frames[i])) {
        for (let d = 1; d < ZOOM_FRAMES; d++) {
          if (ok(frames[i - d])) { i -= d; break }
          if (ok(frames[i + d])) { i += d; break }
        }
      }
      if (i === drawn || !ok(frames[i]) || !zctx) return
      zctx.drawImage(frames[i]!, 0, 0, zoomCv.width, zoomCv.height)
      drawn = i
    }
    const placeFigs = (f: number) => {
      for (const [name, g] of Object.entries(groups)) {
        const cam = CAM[name]!
        const i = Math.min(cam.length - 2, Math.floor(f))
        const k = Math.min(1, f - i)
        const a = cam[i]!
        const b = cam[i + 1]!
        const [s, tx, ty] = a.map((v, j) => v + (b[j]! - v) * k)
        g.style.transform = f > 0 ? `translate(${tx! * 100}%,${ty! * 100}%) scale(${s})` : ''
      }
      figsEl.style.opacity = String(Math.max(0, Math.min(1, (FIG_FADE[1] - f) / (FIG_FADE[1] - FIG_FADE[0]))))
    }
    const onScroll = () => { target = zoomRef2.current ? progress() * (ZOOM_FRAMES - 1) : 0 }
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onScroll)

    let raf = 0
    let lastT = performance.now()
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      const dt = Math.min(100, now - lastT)
      lastT = now
      shown += (target - shown) * (1 - Math.pow(0.82, dt / 16.7))
      if (Math.abs(target - shown) < 0.05) shown = target
      const active = shown > 0.05
      if (active) draw(Math.round(shown))
      placeFigs(active ? Math.round(shown) : 0)
      if (active !== zoomActive) {
        zoomActive = active
        zoomCv.style.opacity = active ? '1' : '0'
        for (const el of [glowsEl, fx]) el.style.opacity = active ? '0' : '1'
        hot.style.pointerEvents = active ? 'none' : ''
        tip.style.opacity = '0'
        if (active) vid.pause()
        else if (vid.src) void vid.play().catch(() => {})
      }
      hint.style.opacity = shown > 0.5 ? '0' : '1'
      // Al final del recorrido se entra en el monitor: ahí empieza el editor.
      if (!doneRef.current && shown > ZOOM_FRAMES - 2.5) {
        doneRef.current = true
        onDone()
      }
    }
    onScroll()
    raf = requestAnimationFrame(loop)

    // ---- descarga aplazada: solo al entrar ----
    const loadFrames = () => {
      let next = 0
      let good = 0
      const pull = () => {
        const i = next++
        if (i >= ZOOM_FRAMES) return
        const im = new Image()
        im.src = `${BASE}/zoom/${String(i).padStart(3, '0')}.webp`
        frames[i] = im
        const settle = (okFrame: boolean) => {
          if (okFrame) {
            good++
            setReady(Math.round((good / ZOOM_FRAMES) * 100))
            // El zoom no se activa hasta tenerlos todos: con la secuencia a
            // medias la imagen se congela mientras las figuras siguen
            // volando, y parece que la escena se ha roto.
            if (good === ZOOM_FRAMES) setZoomReady(true)
          }
          pull()
        }
        im.addEventListener('load', () => settle(true), { once: true })
        im.addEventListener('error', () => settle(false), { once: true })
      }
      // En fila de LANES para no abrir 96 conexiones de golpe.
      for (let i = 0; i < LANES; i++) pull()
    }

    // Si el vídeo no está, no hay escena que enseñar: mejor pasar al editor
    // que dejar a la vista un póster con figuras que no hacen nada.
    const onVideoError = () => { if (!doneRef.current) { doneRef.current = true; onDone() } }
    vid.addEventListener('error', onVideoError)

    const onVisibility = () => {
      if (!vid.src) return
      if (document.hidden) vid.pause()
      else if (!zoomActive) void vid.play().catch(() => {})
    }
    document.addEventListener('visibilitychange', onVisibility)

    enter.current = () => {
      if (enteredRef.current) return
      enteredRef.current = true
      S.resume()
      vid.src = `${BASE}/escena.mp4`
      vid.volume = VIDEO_VOL
      vid.muted = soundRef.current.muted
      void vid.play().catch(() => {})
      S.power()
      loadFrames()
    }

    return () => {
      cancelAnimationFrame(raf)
      clearInterval(beatTimer)
      clearInterval(rampId)
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', onScroll)
      document.removeEventListener('visibilitychange', onVisibility)
      vid.removeEventListener('error', onVideoError)
      stage.removeEventListener('pointermove', onMove)
      S.close()
      // El efecto crea nodos a mano, así que tiene que recogerlos: en
      // desarrollo StrictMode monta dos veces y salían las figuras duplicadas.
      for (const el of [figsEl, glowsEl, fx, hot]) el.replaceChildren()
    }
    // Se monta una sola vez: el idioma no cambia sin recargar la página.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Quien pide menos movimiento no debería tragarse un zoom de cuatro pantallas.
  useEffect(() => {
    if (reduceMotion) onDone()
  }, [reduceMotion, onDone])

  return (
    <div className={styles.scroller} ref={scrollerRef} data-ready={zoomReady || undefined}>
      <div className={styles.sticky}>
        <div className={styles.stage} ref={stageRef} aria-label={tr(T.label)}>
          <video
            className={styles.video}
            ref={vidRef}
            poster={`${BASE}/poster.webp`}
            preload="none"
            muted
            loop
            playsInline
            aria-label={tr(T.video)}
          />
          <canvas className={styles.freeze} ref={freezeRef} />
          <canvas className={styles.zoom} ref={zoomRef} width={1280} height={720} />
          <div className={styles.glows} ref={glowsRef} />
          <div className={styles.figs} ref={figsRef} />
          <div className={styles.fx} ref={fxRef} />
          <div className={styles.hot} ref={hotRef} />
          <div className={styles.hint} ref={hintRef}>
            {entered && !zoomReady ? (
              `${tr(T.loading)} ${ready}%`
            ) : (
              <>
                {tr(T.scroll)}
                <b>⌄</b>
              </>
            )}
          </div>
          <div className={styles.tip} ref={tipRef} />

          {!entered && (
            <div className={styles.gate}>
              <div>
                <button
                  type="button"
                  className={styles.enter}
                  onClick={() => { enter.current(); setEntered(true) }}
                >
                  {tr(T.enter)}
                </button>
                <p>{tr(T.enterHint)}</p>
              </div>
            </div>
          )}
        </div>

        <div className={styles.bar}>
          {entered && ready < 100 && <span className={styles.loading}>{tr(T.loading)} {ready}%</span>}
          {entered && (
            <button type="button" className={styles.ghost} onClick={() => setMuted((m) => !m)} aria-pressed={muted}>
              {tr(T.sound)}: {muted ? 'no' : 'sí'}
            </button>
          )}
          <button type="button" className={styles.ghost} onClick={onDone}>
            {tr(T.skip)} →
          </button>
        </div>
      </div>
    </div>
  )
}
