/**
 * Pantalla que aloja la terminal mientras la probamos.
 *
 * Vive en #ai y no toca nada del recorrido actual: la píldora roja sigue
 * llevando a los siete actos. Cuando la terminal esté aprobada, esta pantalla
 * pasa a ser el destino de la píldora y los actos se invocan desde aquí.
 */

import { LangSwitch } from '../components/LangSwitch'
import { usePick } from '../i18n'
import { Terminal } from './Terminal'
import styles from './TerminalPage.module.css'

const T = {
  kicker: { es: '// pregunta lo que quieras', en: '// ask me anything' },
  title: { es: 'Alberto Subero', en: 'Alberto Subero' },
  sub: {
    es: 'Senior Frontend Developer · Angular · 10+ años',
    en: 'Senior Frontend Developer · Angular · 10+ years',
  },
  story: { es: 'Ver el recorrido', en: 'See the journey' },
  cv: { es: 'CV clásico', en: 'Classic CV' },
}

export function TerminalPage({ onStory, onClassic }: { onStory: () => void; onClassic: () => void }) {
  const tr = usePick()

  return (
    <main className={styles.root}>
      <header className={styles.head}>
        <div>
          <p className={styles.kicker}>{tr(T.kicker)}</p>
          <h1 className={styles.title}>{tr(T.title)}</h1>
          <p className={styles.sub}>{tr(T.sub)}</p>
        </div>
        <LangSwitch />
      </header>

      <Terminal />

      <nav className={styles.exits}>
        <button type="button" onClick={onStory}>
          {tr(T.story)}
        </button>
        <button type="button" onClick={onClassic}>
          {tr(T.cv)}
        </button>
      </nav>
    </main>
  )
}
