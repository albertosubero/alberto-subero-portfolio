import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import {
  CatmullRomCurve3,
  type Group,
  type Mesh,
  MeshStandardMaterial,
  TubeGeometry,
  Vector3,
} from 'three'

/**
 * El ordenador se construye con primitivas, sin modelo externo: pesa cero en
 * descargas y encaja con el resto del sitio, que tampoco carga assets 3D.
 */

const BEIGE = '#ddd7c4'
const BEIGE_DARK = '#c7c0aa'
const KEY = '#e6e1d2'

/** Disposición del teclado. Cada fila: [etiqueta, anchura en unidades]. */
const ROWS: Array<Array<[string, number]>> = [
  [['`', 1], ['1', 1], ['2', 1], ['3', 1], ['4', 1], ['5', 1], ['6', 1], ['7', 1], ['8', 1], ['9', 1], ['0', 1], ['-', 1], ['=', 1], ['⌫', 1.8]],
  [['⇥', 1.5], ['q', 1], ['w', 1], ['e', 1], ['r', 1], ['t', 1], ['y', 1], ['u', 1], ['i', 1], ['o', 1], ['p', 1], ['[', 1], [']', 1], ['\\', 1.3]],
  [['⇪', 1.8], ['a', 1], ['s', 1], ['d', 1], ['f', 1], ['g', 1], ['h', 1], ['j', 1], ['k', 1], ['l', 1], [';', 1], ["'", 1], ['⏎', 2]],
  [['⇧', 2.3], ['z', 1], ['x', 1], ['c', 1], ['v', 1], ['b', 1], ['n', 1], ['m', 1], [',', 1], ['.', 1], ['/', 1], ['⇧', 2.5]],
  [['⌥', 1.3], ['⌘', 1.3], [' ', 7.5], ['⌘', 1.3], ['◂', 1], ['▸', 1]],
]

const UNIT = 0.205
const GAP = 0.022

type Key = { id: string; char: string; x: number; z: number; w: number }

function buildKeys(): Key[] {
  const keys: Key[] = []
  const rowDepth = UNIT + GAP

  ROWS.forEach((row, r) => {
    const width = row.reduce((sum, [, w]) => sum + w * UNIT + GAP, -GAP)
    let x = -width / 2

    row.forEach(([char, w], i) => {
      const kw = w * UNIT
      keys.push({ id: `${r}-${i}`, char, x: x + kw / 2, z: r * rowDepth, w: kw })
      x += kw + GAP
    })
  })

  // Centrar el bloque en Z
  const depth = (ROWS.length - 1) * rowDepth
  return keys.map((k) => ({ ...k, z: k.z - depth / 2 }))
}

/** Altura de la tecla: perfil alto, de teclado mecánico, no de portátil. */
const KEY_H = 0.13
const KEY_TRAVEL = 0.055

/** Teclado: cada tecla baja al pulsar esa letra de verdad o al pasar por encima. */
function Keyboard({ pressed }: { pressed: React.RefObject<Set<string>> }) {
  const keys = useMemo(buildKeys, [])
  const refs = useRef<Record<string, Mesh | null>>({})
  const hovered = useRef<string | null>(null)

  useFrame((_, delta) => {
    const k = 1 - Math.pow(0.0001, delta)
    for (const key of keys) {
      const mesh = refs.current[key.id]
      if (!mesh) continue
      const down = pressed.current?.has(key.char) || hovered.current === key.id
      const target = down ? -KEY_TRAVEL : 0
      mesh.position.y += (target - mesh.position.y) * k
    }
  })

  return (
    <group position={[0, KEY_H / 2 + 0.035, 0]}>
      {keys.map((key) => (
        <RoundedBox
          key={key.id}
          ref={(m: Mesh | null) => { refs.current[key.id] = m }}
          args={[key.w, KEY_H, UNIT]}
          radius={0.018}
          smoothness={3}
          position={[key.x, 0, key.z]}
          onPointerOver={(e) => { e.stopPropagation(); hovered.current = key.id }}
          onPointerOut={() => { if (hovered.current === key.id) hovered.current = null }}
        >
          <meshStandardMaterial color={KEY} roughness={0.72} />
        </RoundedBox>
      ))}
    </group>
  )
}

/** Medidas del ratón: cuerpo rectangular con un único botón, estilo 1984. */
const MOUSE = { w: 0.34, h: 0.15, d: 0.44 }

/** Ratón que persigue al puntero. El cable sale siempre de su cara trasera. */
function Mouse({ reduced }: { reduced: boolean }) {
  const body = useRef<Group>(null)
  const cable = useRef<Mesh>(null)
  const pointer = useThree((s) => s.pointer)
  const home = useMemo(() => new Vector3(2.5, 0, 0.8), [])
  const cableMaterial = useMemo(() => new MeshStandardMaterial({ color: BEIGE_DARK, roughness: 0.8 }), [])

  useFrame((_, delta) => {
    if (!body.current) return
    const k = 1 - Math.pow(0.004, delta)
    const targetX = reduced ? home.x : home.x + pointer.x * 0.38
    const targetZ = reduced ? home.z : home.z - pointer.y * 0.3
    body.current.position.x += (targetX - body.current.position.x) * k
    body.current.position.z += (targetZ - body.current.position.z) * k

    // El cable termina SIEMPRE en el mismo punto del cuerpo: borde superior
    // trasero. Antes se anclaba a un desplazamiento fijo y se despegaba al
    // mover el ratón.
    if (cable.current) {
      const m = body.current.position
      const plug = new Vector3(m.x, MOUSE.h * 0.78, m.z - MOUSE.d / 2)
      const start = new Vector3(1.2, 0.07, 0.15)
      const curve = new CatmullRomCurve3([
        start,
        new Vector3((start.x + plug.x) / 2, 0.05, start.z + (plug.z - start.z) * 0.25),
        new Vector3(plug.x - 0.02, 0.06, plug.z - 0.22),
        plug,
      ])
      cable.current.geometry.dispose()
      cable.current.geometry = new TubeGeometry(curve, 32, 0.015, 8, false)
    }
  })

  return (
    <>
      <mesh ref={cable} material={cableMaterial} />
      <group ref={body} position={home.toArray()}>
        {/* Cuerpo: caja casi recta, apenas redondeada */}
        <RoundedBox args={[MOUSE.w, MOUSE.h, MOUSE.d]} radius={0.022} smoothness={3} position={[0, MOUSE.h / 2, 0]}>
          <meshStandardMaterial color={KEY} roughness={0.62} />
        </RoundedBox>
        {/* Botón único cuadrado en el frontal, el de los Mac de los 80 */}
        <RoundedBox
          args={[MOUSE.w * 0.78, 0.035, MOUSE.d * 0.42]}
          radius={0.012}
          smoothness={3}
          position={[0, MOUSE.h - 0.008, MOUSE.d * 0.24]}
        >
          <meshStandardMaterial color="#efeadd" roughness={0.55} />
        </RoundedBox>
        {/* Junta trasera por donde entra el cable */}
        <mesh position={[0, MOUSE.h * 0.78, -MOUSE.d / 2]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.026, 0.026, 0.05, 12]} />
          <meshStandardMaterial color={BEIGE_DARK} roughness={0.8} />
        </mesh>
      </group>
    </>
  )
}

/** Medidas del cristal, en unidades de mundo. El DOM se proyecta justo aquí. */
export const SCREEN = { width: 1.78, height: 1.38, y: 1.72, z: 0.99 }

export function RetroComputer({
  pressed,
  reduced,
  screenAnchor,
}: {
  pressed: React.RefObject<Set<string>>
  reduced: boolean
  /** Objeto vacío sobre el cristal: su matriz posiciona la interfaz en DOM. */
  screenAnchor?: React.Ref<Group>
}) {
  return (
    <group>
      {/* ---- Monitor ---- */}
      <group position={[0, 1.62, 0]}>
        <RoundedBox args={[2.5, 2.15, 1.9]} radius={0.12} smoothness={4}>
          <meshStandardMaterial color={BEIGE} roughness={0.72} />
        </RoundedBox>

        {/* Hueco oscuro del bisel */}
        <RoundedBox args={[1.92, 1.52, 0.1]} radius={0.05} smoothness={3} position={[0, 0.1, 0.93]}>
          <meshStandardMaterial color="#1a1a18" roughness={0.5} />
        </RoundedBox>

        {/* Superficie del CRT: aquí se incrusta la interfaz */}
        <mesh position={[0, 0.1, 0.985]}>
          <planeGeometry args={[1.78, 1.38]} />
          <meshStandardMaterial color="#05070a" roughness={0.28} metalness={0.05} />
        </mesh>

        {/* Ancla de la interfaz: escala para que 560 px de DOM midan 1.78 de mundo */}
        <group ref={screenAnchor} position={[0, 0.1, 0.99]} scale={SCREEN.width / 560} />

        {/*
          Piloto de encendido. Va despegado de la carcasa (z 0.95 -> 0.975): a ras
          era coplanar con la cara frontal y las dos superficies parpadeaban
          peleándose por el mismo píxel. Sin aro oscuro, que leía como un borde
          negro pegado; el relieve lo da una lente abombada.
        */}
        <group position={[0.95, -0.9, 0.975]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <sphereGeometry args={[0.03, 20, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial
              color="#c9ffd9"
              emissive="#49ff87"
              emissiveIntensity={3.4}
              roughness={0.25}
              toneMapped={false}
            />
          </mesh>
          <pointLight color="#49ff87" intensity={0.3} distance={0.8} />
        </group>
      </group>

      {/* ---- Base con disquetera ---- */}
      <group position={[0, 0.33, 0.1]}>
        <RoundedBox args={[2.45, 0.62, 1.78]} radius={0.08} smoothness={3}>
          <meshStandardMaterial color={BEIGE} roughness={0.72} />
        </RoundedBox>
        {/* Ranura del disquete */}
        <mesh position={[0.12, 0.04, 0.9]}>
          <planeGeometry args={[0.78, 0.045]} />
          <meshStandardMaterial color="#2a2a26" roughness={0.6} />
        </mesh>
        {/* Rejilla de ventilación */}
        {Array.from({ length: 9 }, (_, i) => (
          <mesh key={i} position={[-0.72 + i * 0.055, -0.16, 0.9]}>
            <planeGeometry args={[0.018, 0.14]} />
            <meshStandardMaterial color={BEIGE_DARK} roughness={0.9} />
          </mesh>
        ))}
      </group>

      {/* ---- Teclado ---- */}
      <group position={[0, 0.06, 1.75]} rotation={[-0.045, 0, 0]}>
        <RoundedBox args={[3.4, 0.17, 1.34]} radius={0.05} smoothness={3}>
          <meshStandardMaterial color={BEIGE} roughness={0.78} />
        </RoundedBox>
        <Keyboard pressed={pressed} />
      </group>

      {/* ---- Ratón ---- */}
      <Mouse reduced={reduced} />

      {/* ---- Mesa ---- */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0.6]} receiveShadow>
        <planeGeometry args={[26, 18]} />
        <meshStandardMaterial color="#1b1712" roughness={0.95} />
      </mesh>
    </group>
  )
}
