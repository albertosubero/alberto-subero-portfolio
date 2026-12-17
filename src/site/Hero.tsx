/**
 * Portada.
 *
 * El rol va en grande porque es lo que busca quien llega de LinkedIn; el
 * nombre vive en la navegación y en el texto. El único 3D de la página es el
 * retrato binario, que aquí se pinta en claro sobre el fondo oscuro.
 */

import { BinaryPortrait } from '../components/BinaryPortrait'
import { profile } from '../content/profile'
import { usePick } from '../i18n'
import { Decode } from './Decode'
import styles from './Home.module.css'

const T = {
  kicker: { es: 'Alberto Subero · Disponible', en: 'Alberto Subero · Available' },
  kickerBusy: { es: 'Alberto Subero', en: 'Alberto Subero' },
  line1: { es: 'Senior Frontend', en: 'Senior Frontend' },
  line2: { es: 'Developer', en: 'Developer' },
  aria: {
    es: 'Alberto Subero, Senior Frontend Developer',
    en: 'Alberto Subero, Senior Frontend Developer',
  },
  lede: {
    es: 'Diez años construyendo interfaces en Angular: arquitecturas que aguantan, equipos a los que guío y productos legacy que vuelven a ser modernos.',
    en: 'Ten years building interfaces in Angular: architectures that hold up, teams I lead, and legacy products brought back to the present.',
  },
  sub: {
    es: 'Trabajo en remoto para equipos de Europa y Latinoamérica, y la IA forma parte de cómo construyo, no de cómo lo cuento.',
    en: 'I work remotely with teams across Europe and Latin America, and AI is part of how I build, not just how I talk about it.',
  },
  talk: { es: 'Hablemos', en: "Let's talk" },
  ask: { es: 'Pregúntale a la terminal', en: 'Ask the terminal' },
  portraitAlt: {
    es: 'Retrato de Alberto Subero dibujado con ceros y unos',
    en: 'Portrait of Alberto Subero drawn with zeros and ones',
  },
}

export function Hero() {
  const tr = usePick()

  return (
    <header className={styles.hero}>
      <div>
        <p className={styles.kicker}>{tr(profile.available ? T.kicker : T.kickerBusy)}</p>

        <h1 className={styles.title} aria-label={tr(T.aria)}>
          <span className={styles.serif} aria-hidden>
            <Decode text={tr(T.line1)} duration={800} />
          </span>
          <span className={styles.display} aria-hidden>
            <Decode text={tr(T.line2)} duration={1100} />
          </span>
        </h1>

        <p className={styles.lede}>{tr(T.lede)}</p>
        <p className={styles.sub}>{tr(T.sub)}</p>

        <div className={styles.heroActions}>
          <a className={`${styles.button} ${styles.buttonSolid}`} href="#contacto">
            {tr(T.talk)}
          </a>
          <a className={styles.button} href="#ia">
            {tr(T.ask)}
          </a>
        </div>
      </div>

      <div className={styles.portraitBox}>
        {/* Nunca se convierte en foto: la cara solo asoma bajo el cursor. */}
        <BinaryPortrait
          portrait={profile.portrait}
          alt={tr(T.portraitAlt)}
          ink="#f2f1ec"
          paper="#181716"
          columns={72}
          reveal={false}
          invert
          cropped
        />
      </div>
    </header>
  )
}
