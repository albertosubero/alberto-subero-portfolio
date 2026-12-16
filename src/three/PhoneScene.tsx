import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { type Group, type Mesh, MeshBasicMaterial } from 'three'

/**
 * Móvil construido con primitivas: chasis, pantalla, isla de cámaras y botones.
 * Sin modelo externo, igual que el resto de la escena 3D del sitio.
 */

const CASE = '#1b2b22'
const EDGE = '#8fd6a8'
const GREEN = '#00ff41'

const W = 1.5
const H = 3.0
const D = 0.17

/** Pantalla: la llamada entrante y, al contestar, el contador. */
function Screen({ answered }: { answered: boolean }) {
  const bar = useRef<Mesh>(null)
  const material = useMemo(
    () => new MeshBasicMaterial({ color: '#06220f', toneMapped: false }),
    [],
  )

  // Barra de nivel que late mientras suena y se queda fija al contestar
  useFrame((state) => {
    if (!bar.current) return
    const t = state.clock.elapsedTime
    bar.current.scale.x = answered ? 1 : 0.35 + Math.abs(Math.sin(t * 2.4)) * 0.6
  })

  return (
    <group position={[0, 0, D / 2 + 0.005]}>
      <mesh material={material}>
        <planeGeometry args={[W - 0.16, H - 0.22]} />
      </mesh>

      {/* Avatar: un círculo, como en cualquier pantalla de llamada */}
      <mesh position={[0, 0.72, 0.004]}>
        <ringGeometry args={[0.26, 0.3, 36]} />
        <meshBasicMaterial color={GREEN} toneMapped={false} />
      </mesh>

      {/* Líneas de texto: nombre y estado */}
      <mesh position={[0, 0.26, 0.004]}>
        <planeGeometry args={[0.78, 0.07]} />
        <meshBasicMaterial color={GREEN} toneMapped={false} />
      </mesh>
      <mesh ref={bar} position={[0, 0.1, 0.004]}>
        <planeGeometry args={[0.46, 0.04]} />
        <meshBasicMaterial color="#59ff92" toneMapped={false} />
      </mesh>

      {/* Botones de colgar y descolgar */}
      {[-0.32, 0.32].map((x) => (
        <mesh key={x} position={[x, -0.78, 0.004]}>
          <circleGeometry args={[0.17, 28]} />
          <meshBasicMaterial color={x > 0 ? GREEN : '#2a4535'} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

export function PhoneScene({ ringing, answered, reduced }: { ringing: boolean; answered: boolean; reduced: boolean }) {
  const phone = useRef<Group>(null)

  useFrame((state, delta) => {
    const g = phone.current
    if (!g) return
    const t = state.clock.elapsedTime

    // Vibración del timbre: ráfagas cortas, como un móvil sobre una mesa
    const burst = ringing && !answered && !reduced ? Math.max(0, Math.sin(t * 5.4)) ** 5 : 0
    g.position.x = Math.sin(t * 58) * 0.035 * burst
    g.rotation.z = Math.sin(t * 47) * 0.055 * burst

    // Al contestar se endereza y se acerca; mientras suena flota en escorzo
    const k = 1 - Math.pow(0.0025, delta)
    const wantY = answered ? -0.22 : Math.sin(t * 0.8) * 0.05
    const wantRotY = reduced ? -0.4 : answered ? -0.18 : -0.52 + Math.sin(t * 0.45) * 0.14
    const wantRotX = answered ? 0.04 : 0.16
    g.position.y += (wantY - g.position.y) * k
    g.rotation.y += (wantRotY - g.rotation.y) * k
    g.rotation.x += (wantRotX - g.rotation.x) * k
  })

  return (
    <group ref={phone} rotation={[0.16, -0.52, 0]}>
      {/* Chasis */}
      <RoundedBox args={[W, H, D]} radius={0.17} smoothness={5}>
        <meshStandardMaterial color={CASE} roughness={0.32} metalness={0.72} />
      </RoundedBox>

      {/* Marco: un borde claro recorta la silueta sobre el fondo negro */}
      <RoundedBox args={[W + 0.03, H + 0.03, D - 0.02]} radius={0.18} smoothness={5}>
        <meshStandardMaterial color={EDGE} roughness={0.22} metalness={0.95} />
      </RoundedBox>

      <Screen answered={answered} />

      {/* Isla de cámaras en la trasera */}
      <group position={[-0.42, 1.0, -D / 2 - 0.03]}>
        <RoundedBox args={[0.52, 0.52, 0.06]} radius={0.14} smoothness={4}>
          <meshStandardMaterial color="#16241c" roughness={0.3} metalness={0.8} />
        </RoundedBox>
        {[
          [-0.11, 0.11],
          [0.11, -0.11],
        ].map(([x, y]) => (
          <mesh key={`${x}`} position={[x, y, -0.04]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.11, 0.11, 0.05, 20]} />
            <meshStandardMaterial color="#04100a" emissive={GREEN} emissiveIntensity={0.7} toneMapped={false} />
          </mesh>
        ))}
      </group>

      {/* Botones laterales */}
      {[0.75, 0.42, 0.14].map((y, i) => (
        <mesh key={y} position={[W / 2 + 0.01, y, 0]}>
          <boxGeometry args={[0.035, i === 0 ? 0.34 : 0.2, 0.1]} />
          <meshStandardMaterial color={EDGE} roughness={0.25} metalness={0.9} />
        </mesh>
      ))}
    </group>
  )
}
