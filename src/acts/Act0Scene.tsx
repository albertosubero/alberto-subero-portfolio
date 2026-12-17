import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import type { Group, Matrix4, PerspectiveCamera } from 'three'
import { Act0Choice, type Choice } from './Act0Choice'
import { RetroComputer } from '../three/RetroComputer'
import { CASE, fitDistance, zoomDistance } from '../three/crt'
import { LangSwitch } from '../components/LangSwitch'
import styles from './Act0Scene.module.css'

/** Sin WebGL no hay escena: se sirve la intro plana de siempre. */
function hasWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
}

type Framing = { position: [number, number, number]; target: [number, number, number]; fov: number }

/**
 * En un móvil la máquina entera deja el texto ilegible, así que la cámara se
 * pega al CRT. En escritorio se ve el conjunto: monitor, teclado y ratón.
 */
function framingFor(width: number, height: number): Framing {
  const aspect = width / height

  // En móvil mandan el CRT y el aspecto real: un valor fijo deja el texto
  // cortado en vertical, donde el ancho visible es la mitad que en apaisado.
  if (width < 768) {
    const fov = 40
    const z = 0.99 + fitDistance(1.78, 1.38, fov, aspect, 1.16)
    return { position: [0, 1.72, z], target: [0, 1.72, 0], fov }
  }

  // En escritorio entra la máquina entera (≈4.3 de ancho por 2.9 de alto)
  const fov = width < 1100 ? 40 : 38
  const z = 0.4 + fitDistance(4.3, 2.9, fov, aspect)
  return { position: [0, 2.95, z], target: [0, 1.0, 0.5], fov }
}

// ---- Proyección CSS3D -------------------------------------------------------
// drei <Html> monta su propia raíz de React y revienta con React 19 ("synchronously
// unmount a root while React was already rendering"). Proyectamos el DOM a mano con
// la misma matemática que CSS3DRenderer: una sola raíz y control total.

const near0 = (v: number) => (Math.abs(v) < 1e-10 ? 0 : v)

function cameraMatrix3d(m: Matrix4) {
  const e = m.elements
  return `matrix3d(${[
    near0(e[0]), near0(-e[1]), near0(e[2]), near0(e[3]),
    near0(e[4]), near0(-e[5]), near0(e[6]), near0(e[7]),
    near0(e[8]), near0(-e[9]), near0(e[10]), near0(e[11]),
    near0(e[12]), near0(-e[13]), near0(e[14]), near0(e[15]),
  ].join(',')})`
}

function objectMatrix3d(m: Matrix4) {
  const e = m.elements
  return `translate(-50%,-50%) matrix3d(${[
    near0(e[0]), near0(e[1]), near0(e[2]), near0(e[3]),
    near0(-e[4]), near0(-e[5]), near0(-e[6]), near0(-e[7]),
    near0(e[8]), near0(e[9]), near0(e[10]), near0(e[11]),
    near0(e[12]), near0(e[13]), near0(e[14]), near0(e[15]),
  ].join(',')})`
}

function ScreenProjector({
  anchor,
  stageEl,
  cameraEl,
  screenEl,
}: {
  anchor: React.RefObject<Group | null>
  stageEl: React.RefObject<HTMLDivElement | null>
  cameraEl: React.RefObject<HTMLDivElement | null>
  screenEl: React.RefObject<HTMLDivElement | null>
}) {
  const camera = useThree((s) => s.camera) as PerspectiveCamera
  const size = useThree((s) => s.size)

  useFrame(() => {
    const group = anchor.current
    if (!group || !stageEl.current || !cameraEl.current || !screenEl.current) return

    const perspective = (0.5 * size.height) / Math.tan(((camera.fov * Math.PI) / 180) / 2)
    stageEl.current.style.perspective = `${perspective}px`
    cameraEl.current.style.transform =
      `translateZ(${perspective}px)` +
      cameraMatrix3d(camera.matrixWorldInverse) +
      `translate(${size.width / 2}px,${size.height / 2}px)`
    screenEl.current.style.transform = objectMatrix3d(group.matrixWorld)
  })

  return null
}

// -----------------------------------------------------------------------------

/** Deriva suave con el puntero, encuadre reactivo y zoom al CRT al elegir. */
function CameraRig({
  framing,
  reduced,
  zoom,
}: {
  framing: Framing
  reduced: boolean
  zoom: React.RefObject<{ t: number }>
}) {
  const camera = useThree((s) => s.camera) as PerspectiveCamera
  const pointer = useThree((s) => s.pointer)
  const size = useThree((s) => s.size)

  useEffect(() => {
    camera.fov = framing.fov
    camera.updateProjectionMatrix()
  }, [camera, framing.fov])

  useFrame((_, delta) => {
    const [px, py, pz] = framing.position
    const [, ty, tz] = framing.target
    const t = zoom.current?.t ?? 0

    const driftX = reduced ? 0 : pointer.x * 0.4 * (1 - t)
    const driftY = reduced ? 0 : pointer.y * 0.2 * (1 - t)

    // El zoom para en el bisel, no dentro del cristal: la cámara se planta de
    // frente a la carcasa, justo a la distancia en la que sus bordes tocan los
    // de la ventana. Desde ahí el marco CSS recoge el testigo sin salto.
    const endZ = zoomDistance(framing.fov, size.width / size.height)

    const wantX = (px + driftX) * (1 - t)
    const wantY = py + driftY + (CASE.y - (py + driftY)) * t
    const wantZ = pz + (endZ - pz) * t

    const k = t > 0 ? 1 : 1 - Math.pow(0.0025, delta)
    camera.position.x += (wantX - camera.position.x) * k
    camera.position.y += (wantY - camera.position.y) * k
    camera.position.z += (wantZ - camera.position.z) * k

    camera.lookAt(0, ty + (CASE.y - ty) * t, tz * (1 - t))
  })

  return null
}

export function Act0Scene({ onChoose, onReady }: { onChoose: (c: Choice) => void; onReady?: () => void }) {
  const [webgl] = useState(hasWebGL)
  const reduced = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  )
  const [vp, setVp] = useState(() =>
    typeof window === 'undefined' ? { w: 1280, h: 800 } : { w: window.innerWidth, h: window.innerHeight },
  )
  const framing = useMemo(() => framingFor(vp.w, vp.h), [vp])

  const pressed = useRef<Set<string>>(new Set())
  const zoom = useRef({ t: 0 })
  const anchor = useRef<Group>(null)
  const stageEl = useRef<HTMLDivElement>(null)
  const cameraEl = useRef<HTMLDivElement>(null)
  const screenEl = useRef<HTMLDivElement>(null)
  const cursorEl = useRef<HTMLDivElement>(null)

  /** El Typewriter avisa de cada carácter y la tecla se hunde un instante. */
  const onType = useCallback((char: string) => {
    const key = char.toLowerCase()
    pressed.current.add(key)
    window.setTimeout(() => pressed.current.delete(key), 110)
  }, [])

  /*
    El cursor retro sustituye al del sistema en toda la escena, no solo sobre el
    cristal: vive fuera de la pantalla proyectada (que lo recortaría) y se mueve
    en coordenadas de viewport, así que lo que ves y donde haces clic coinciden.
  */
  useEffect(() => {
    const cursor = cursorEl.current
    if (!cursor) return

    const onMove = (e: PointerEvent) => {
      cursor.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`
      cursor.style.opacity = '1'
    }
    const onLeave = () => { cursor.style.opacity = '0' }

    window.addEventListener('pointermove', onMove)
    document.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  useEffect(() => {
    const onResize = () => setVp({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Teclas pulsadas de verdad: el teclado 3D las hunde
  useEffect(() => {
    const glyph = (e: KeyboardEvent) => (e.key.length === 1 ? e.key.toLowerCase() : keyGlyph(e.key))
    const down = (e: KeyboardEvent) => pressed.current.add(glyph(e))
    const up = (e: KeyboardEvent) => pressed.current.delete(glyph(e))
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [])

  const choose = useCallback(
    (choice: Choice) => {
      if (reduced) return onChoose(choice)
      // La cámara entra en el cristal y de ahí arranca la historia
      gsap.to(zoom.current, { t: 1, duration: 1.15, ease: 'power3.inOut', onComplete: () => onChoose(choice) })
      if (screenEl.current) {
        gsap.to(screenEl.current, { opacity: 0, duration: 0.5, delay: 0.6, ease: 'power2.in' })
      }
    },
    [onChoose, reduced],
  )

  if (!webgl) return <Act0Choice onChoose={onChoose} onReady={onReady} />

  return (
    <div className={styles.stage} ref={stageEl}>
      <Canvas camera={{ position: framing.position, fov: framing.fov }} dpr={[1, 1.75]} gl={{ antialias: true }}>
        <color attach="background" args={['#07060a']} />
        <ambientLight intensity={0.6} />
        <directionalLight position={[3.5, 6, 5]} intensity={1.4} />
        <directionalLight position={[-4, 2, 2]} intensity={0.45} color="#8fd7ff" />
        {/* Luz tenue que simula el rebote verde del fósforo sobre el bisel */}
        <pointLight position={[0, 1.72, 1.4]} intensity={0.9} distance={3.2} color="#49ff87" />

        <Suspense fallback={null}>
          <RetroComputer pressed={pressed} reduced={reduced} screenAnchor={anchor} />
          <CameraRig framing={framing} reduced={reduced} zoom={zoom} />
          <ScreenProjector anchor={anchor} stageEl={stageEl} cameraEl={cameraEl} screenEl={screenEl} />
        </Suspense>
      </Canvas>

      {/* La interfaz es DOM de verdad, proyectado sobre el cristal: texto nítido
          a cualquier zoom, y el teclado y el foco siguen funcionando. */}
      <div className={styles.cameraLayer} ref={cameraEl}>
        <div className={styles.screen} ref={screenEl}>
          <Act0Choice embedded onChoose={choose} onReady={onReady} onType={onType} />
          <div className={styles.scanlines} aria-hidden />
        </div>
      </div>

      <div className={styles.langSwitch}>
        <LangSwitch />
      </div>

      {/* Flecha de 1 bit: sustituye al puntero del sistema en toda la escena */}
      <div className={styles.cursor} ref={cursorEl} aria-hidden>
        <svg viewBox="0 0 12 18" width="20" height="30">
          <path
            d="M0 0 L0 14 L3.6 10.8 L6 17 L8.4 16 L6.1 10 L11 10 Z"
            fill="#aaffc4"
            stroke="#04120a"
            strokeWidth="1"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  )
}

/** Traduce teclas especiales a los glifos que lleva impresos el teclado 3D. */
function keyGlyph(key: string) {
  switch (key) {
    case 'Backspace': return '⌫'
    case 'Tab': return '⇥'
    case 'CapsLock': return '⇪'
    case 'Enter': return '⏎'
    case 'Shift': return '⇧'
    case 'Alt': return '⌥'
    case 'Meta': return '⌘'
    case ' ': return ' '
    case 'ArrowLeft': return '◂'
    case 'ArrowRight': return '▸'
    default: return key.toLowerCase()
  }
}
