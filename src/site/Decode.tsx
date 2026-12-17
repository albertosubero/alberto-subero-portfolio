/**
 * Texto que se descifra solo al entrar en pantalla.
 *
 * `DecodeText` hace el revoltijo; esto decide cuándo. Una sola vez por
 * elemento, y nunca si el visitante ha pedido reducir el movimiento: entonces
 * el texto aparece ya resuelto.
 */

import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

import { DecodeText } from '../components/DecodeText'
import styles from './Home.module.css'

type Props = {
  text: string
  className?: string
  duration?: number
}

export function Decode({ text, className, duration = 900 }: Props) {
  const ref = useRef<HTMLSpanElement>(null)
  const reduceMotion = useReducedMotion()
  const [active, setActive] = useState(false)

  useEffect(() => {
    if (reduceMotion) return
    const node = ref.current
    if (!node) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        setActive(true)
        observer.disconnect()
      },
      { threshold: 0.4 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [reduceMotion])

  return (
    <span ref={ref} className={className}>
      <DecodeText text={text} active={active} duration={duration} noiseClassName={styles.noise} />
    </span>
  )
}
