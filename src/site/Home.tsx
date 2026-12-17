/**
 * El sitio que hay detrás de la píldora roja.
 *
 * Sustituye a los siete actos. La intro del CRT sigue siendo el golpe de
 * efecto y aquí dentro el único 3D es el retrato binario de la portada: el
 * resto es tipografía, líneas de un píxel y aire. El verde Matrix solo aparece
 * en la terminal, en los enlaces y en el estado "disponible".
 */

import { LangSwitch } from '../components/LangSwitch'
import { usePick } from '../i18n'
import { Terminal } from '../terminal/Terminal'
import { Contact } from './Contact'
import { Experience } from './Experience'
import { Hero } from './Hero'
import { Monitor } from './Monitor'
import { Decode } from './Decode'
import { Stack } from './Stack'
import styles from './Home.module.css'

const T = {
  brand: { es: 'Alberto Subero', en: 'Alberto Subero' },
  navExperience: { es: 'Experiencia', en: 'Experience' },
  navStack: { es: 'Stack', en: 'Stack' },
  navAi: { es: 'Terminal', en: 'Terminal' },
  navContact: { es: 'Contacto', en: 'Contact' },
  aiLabel: { es: '✦ Pregunta', en: '✦ Ask' },
  aiKana: { es: 'ターミナル', en: 'ターミナル' },
  aiIntro: {
    es: 'Lo que no esté arriba, pregúntalo aquí. Responde con lo que hay en el CV y, cuando no lo sabe, lo dice.',
    en: 'Anything not covered above, ask it here. It answers from the CV, and says so when it does not know.',
  },
  classic: { es: 'CV clásico', en: 'Classic CV' },
  intro: { es: 'Volver a la intro', en: 'Back to the intro' },
  rights: { es: 'Hecho en Angular… no, en React.', en: 'Built in Angular… no, in React.' },
}

export function Home({ onClassic, onRestart }: { onClassic: () => void; onRestart: () => void }) {
  const tr = usePick()

  return (
    <Monitor>
      <div className={styles.page}>
        <nav className={styles.nav}>
          <a className={styles.brand} href="#top">
            {tr(T.brand)}
          </a>
          <div className={styles.navLinks}>
            <a href="#experiencia">{tr(T.navExperience)}</a>
            <a href="#stack">{tr(T.navStack)}</a>
            <a href="#ia">{tr(T.navAi)}</a>
            <a href="#contacto">{tr(T.navContact)}</a>
          </div>
          <LangSwitch />
        </nav>

        <main id="top">
          <Hero />
          <Experience />
          <Stack />

          <section className={styles.section} id="ia">
            <div className={styles.grid}>
              <p className={styles.label}>
                <Decode text={tr(T.aiLabel)} />
                <span className={styles.kana} aria-hidden>
                  {tr(T.aiKana)}
                </span>
              </p>
              <div>
                <p className={styles.sub} style={{ margin: '0 0 24px' }}>
                  {tr(T.aiIntro)}
                </p>
                <Terminal />
              </div>
            </div>
          </section>

          <Contact />
        </main>

        <footer className={styles.footer}>
          <span>© {new Date().getFullYear()} Alberto Subero</span>
          <span>{tr(T.rights)}</span>
          <div className={styles.footerRight}>
            <button type="button" className={styles.ghost} onClick={onRestart}>
              {tr(T.intro)}
            </button>
            <button type="button" className={styles.ghost} onClick={onClassic}>
              {tr(T.classic)}
            </button>
          </div>
        </footer>
      </div>
    </Monitor>
  )
}
