import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { useReducedMotion } from 'framer-motion'
import { currentLang } from '../i18n'
import { T } from '../i18n/strings'
import { PhoneScene } from '../three/PhoneScene'
import styles from './RetroPhone.module.css'

/** Teléfono de sobremesa en 3D. Tiembla mientras suena y levanta el auricular al contestar. */
export function RetroPhone({ ringing, answered }: { ringing: boolean; answered: boolean }) {
  const reduceMotion = useReducedMotion() ?? false
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  // El acto 8 está al final: fuera de pantalla el lienzo deja de renderizar
  useEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '150px' })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      className={styles.root}
      ref={ref}
      data-ringing={ringing && !answered}
      role="img"
      aria-label={answered ? T.misc.phoneOff[currentLang()] : T.misc.phoneRinging[currentLang()]}
    >
      {/* Ondas del timbre, en CSS: más baratas que repetirlas en la escena */}
      {ringing && !answered && (
        <span className={styles.waves} aria-hidden>
          <i />
          <i />
          <i />
        </span>
      )}

      <Canvas
        className={styles.canvas}
        camera={{ position: [1.0, 0.85, 5.05], fov: 42 }}
        dpr={[1, 1.75]}
        frameloop={visible ? 'always' : 'never'}
        gl={{ antialias: true, alpha: true }}
        // La cámara en tres cuartos necesita apuntarse a mano: r3f solo fija la posición
        onCreated={({ camera }) => camera.lookAt(0, 0, 0)}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[2.5, 4, 3]} intensity={1.6} />
        <directionalLight position={[-3, 1.5, -2.5]} intensity={1.6} color="#49ff87" />
        <pointLight position={[0, 1.2, 1.8]} intensity={2.2} distance={6} color="#00ff41" />
        <directionalLight position={[-1.5, 2.2, -3.5]} intensity={2.2} color="#aaffc6" />
        <Suspense fallback={null}>
          <PhoneScene ringing={ringing} answered={answered} reduced={reduceMotion} />
        </Suspense>
      </Canvas>
    </div>
  )
}
