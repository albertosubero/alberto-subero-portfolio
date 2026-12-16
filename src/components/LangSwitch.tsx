import { hrefForLang, rememberPreference, useLang, type Lang } from '../i18n'
import { T } from '../i18n/strings'
import styles from './LangSwitch.module.css'

const OPTIONS: Lang[] = ['es', 'en']

/**
 * Cambiar de idioma es navegar a la otra página, no mutar un estado: cada
 * idioma tiene su URL y su SEO. Son enlaces de verdad, así que el buscador los
 * sigue y se pueden abrir en otra pestaña.
 */
export function LangSwitch({ className }: { className?: string }) {
  const lang = useLang()

  return (
    <div className={`${styles.root} ${className ?? ''}`} role="group" aria-label={T.hud.langLabel[lang]}>
      {OPTIONS.map((option) => (
        <a
          key={option}
          className={styles.option}
          href={hrefForLang(option)}
          hrefLang={option}
          data-active={option === lang}
          aria-current={option === lang ? 'true' : undefined}
          onClick={() => rememberPreference(option)}
        >
          {option.toUpperCase()}
        </a>
      ))}
    </div>
  )
}
