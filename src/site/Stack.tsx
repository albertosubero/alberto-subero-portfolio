/**
 * Stack.
 *
 * Las mismas agrupaciones que tenía el pasillo 3D, ahora en texto plano: se
 * lee de una ojeada y cabe en media pantalla.
 */

import { racks } from '../content/stack'
import { profile } from '../content/profile'
import { usePick } from '../i18n'
import { Decode } from './Decode'
import styles from './Home.module.css'

const T = {
  label: { es: '✦ Stack', en: '✦ Stack' },
  kana: { es: 'スタック', en: 'スタック' },
  intro: {
    es: 'Angular es la casa; el resto son herramientas que uso cuando el problema las pide.',
    en: 'Angular is home; the rest are tools I reach for when the problem asks for them.',
  },
  education: { es: 'Formación', en: 'Education' },
}

export function Stack() {
  const tr = usePick()

  return (
    <section className={styles.section} id="stack">
      <div className={styles.grid}>
        <p className={styles.label}>
          <Decode text={tr(T.label)} />
          <span className={styles.kana} aria-hidden>
            {tr(T.kana)}
          </span>
        </p>

        <div>
          <p className={styles.sub} style={{ margin: '0 0 30px' }}>
            {tr(T.intro)}
          </p>

          <div className={styles.groups}>
            {racks.map((rack) => (
              <div className={styles.group} key={rack.name.en}>
                <h3>{tr(rack.name)}</h3>
                <p>{rack.items.join(' · ')}</p>
              </div>
            ))}

            <div className={styles.group}>
              <h3>{tr(T.education)}</h3>
              <p>{profile.education.map((item) => `${tr(item.title)}, ${item.school}`).join(' · ')}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
