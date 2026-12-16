import { useEffect, useRef, useState, type FormEvent } from 'react'
import { AnimatePresence, motion, useInView } from 'framer-motion'
import { profile } from '../content/profile'
import { scrollToBottom } from '../lib/smoothScroll'
import { RetroPhone } from '../components/RetroPhone'
import { Typewriter, type TypedLine } from '../components/Typewriter'
import { CodeName } from '../components/CodeName'
import { useLang, usePick, type Lang } from '../i18n'
import { T } from '../i18n/strings'
import styles from './Act8Exit.module.css'

/** Pausas del ritmo de la escena, iguales en los dos idiomas. */
const CALL_PAUSES = [500, 500, 300]

function callLines(lang: Lang): TypedLine[] {
  return [T.act8.greeting, T.act8.closing1, T.act8.closing2].map((line, i) => ({
    text: line[lang],
    pause: CALL_PAUSES[i],
  }))
}

type Props = { onClassic: () => void; onRestart: () => void }

/**
 * Formulario de contacto.
 *
 * Envía a Web3Forms, que reenvía el mensaje por correo: así el visitante no
 * sale de la página y queda constancia del envío. Sin clave configurada cae al
 * `mailto:` de siempre, que funciona pero pierde a quien no tenga cliente de
 * correo asociado.
 */
const ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_KEY as string | undefined

type Status = 'idle' | 'sending' | 'sent' | 'error'

function BriefForm() {
  const tr = usePick()
  const lang = useLang()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [need, setNeed] = useState('')
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState<Status>('idle')

  const needs = [T.act8.needWeb3d, T.act8.needFrontend, T.act8.needConsulting, T.act8.needOther]

  const openMailClient = () => {
    const subject = encodeURIComponent(tr(T.act8.mailSubject).replace('{name}', name || tr(T.act8.visitor)))
    const body = encodeURIComponent(`${message}

— ${name}${email ? ` · ${email}` : ''}`)
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`
  }

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!ACCESS_KEY) return openMailClient()

    // El honeypot lo rellenan los bots, no las personas: si viene lleno, se descarta
    const form = new FormData(e.currentTarget)
    if (form.get('botcheck')) return

    setStatus('sending')
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: form,
      })
      if (!res.ok) throw new Error(String(res.status))
      setStatus('sent')
      setName('')
      setEmail('')
      setPhone('')
      setMessage('')
      setNeed('')
    } catch {
      setStatus('error')
    }
  }

  if (status === 'sent') {
    return (
      <div className={styles.form}>
        <p className={styles.formDone}>{tr(T.act8.sent)}</p>
      </div>
    )
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <input type="hidden" name="access_key" value={ACCESS_KEY ?? ''} />
      <input
        type="hidden"
        name="subject"
        value={tr(T.act8.mailSubject).replace('{name}', name || tr(T.act8.visitor))}
      />
      <input type="hidden" name="from_name" value="albertosubero.dev" />
      <input type="checkbox" name="botcheck" className={styles.botcheck} tabIndex={-1} autoComplete="off" />

      <h3 className={styles.formTitle}>{tr(T.act8.taskLabel)}</h3>

      <fieldset className={styles.needs}>
        <legend>{tr(T.act8.needLabel)}</legend>
        {needs.map((option) => (
          <label key={option.en}>
            <input
              type="radio"
              name="need"
              value={option.en}
              checked={need === option.en}
              onChange={() => setNeed(option.en)}
            />
            <span>{option[lang]}</span>
          </label>
        ))}
      </fieldset>

      <label>
        <span>{tr(T.act8.nameLabel)}</span>
        <input name="name" value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" />
      </label>
      <label>
        <span>{tr(T.act8.emailLabel)}</span>
        <input
          type="email"
          name="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
        />
      </label>
      <label>
        <span>{tr(T.act8.phoneLabel)}</span>
        <input type="tel" name="phone" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
      </label>
      <label>
        <span>{tr(T.act8.taskPlaceholder)}</span>
        <textarea name="message" value={message} onChange={(e) => setMessage(e.target.value)} required rows={4} />
      </label>

      <button type="submit" disabled={status === 'sending'}>
        {status === 'sending' ? tr(T.act8.sending) : tr(T.act8.send)}
      </button>

      {status === 'error' && (
        <p className={styles.formError} role="alert">
          {tr(T.act8.failed).replace('{email}', profile.email)}
        </p>
      )}

      <small>
        {ACCESS_KEY ? tr(T.act8.mailNote) : tr(T.act8.mailNoteFallback)} {tr(T.act8.orWrite)}{' '}
        <a href={`mailto:${profile.email}`}>{profile.email}</a>
      </small>
    </form>
  )
}

export function Act8Exit({ onClassic, onRestart }: Props) {
  const lang = useLang()
  const tr = usePick()
  const CALL = callLines(lang)
  const callRef = useRef<HTMLDivElement>(null)
  const ringing = useInView(callRef, { amount: 0.5 })
  const [answered, setAnswered] = useState(false)
  const [callDone, setCallDone] = useState(false)

  // Al terminar la llamada aparece el contacto: bajamos hasta el final de la página
  useEffect(() => {
    if (!callDone) return
    const id = window.setTimeout(() => scrollToBottom(), 600)
    return () => window.clearTimeout(id)
  }, [callDone])

  const links = [
    { label: 'Email', value: profile.email, href: `mailto:${profile.email}` },
    { label: 'LinkedIn', value: 'in/albertosubero', href: profile.linkedin, external: true },
    { label: 'GitHub', value: '@albertosubero', href: profile.github, external: true },
    { label: tr(T.cv.downloadCv), value: 'PDF', href: profile.cvUrl, external: true },
  ]

  return (
    <section className={styles.root} data-act="08" aria-labelledby="act8-title">
      <div ref={callRef} className={styles.call}>
        <div className={styles.phone}>
          <RetroPhone ringing={ringing} answered={answered} />
        </div>

        <div className={styles.side}>
          <p className={styles.kicker}>{tr(T.act8.kicker)}</p>
          <AnimatePresence mode="wait">
            {!answered ? (
              <motion.div key="ring" exit={{ opacity: 0, y: -10 }}>
                <h2 id="act8-title" className={styles.title}>
                  {tr(T.act8.thereIsCall)}
                  <br />
                  <span>{tr(T.act8.forYou)}</span>
                </h2>
                <button type="button" className={styles.answer} onClick={() => setAnswered(true)}>
                  {tr(T.act8.answer)}
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="call"
                className={styles.transcript}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Typewriter lines={CALL} speed={38} onDone={() => setCallDone(true)} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {callDone && (
          <motion.div
            className={styles.contact}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            <ul className={styles.links}>
              {links.map((link, i) => (
                <li key={link.label}>
                  <a href={link.href} {...(link.external ? { target: '_blank', rel: 'noreferrer' } : {})}>
                    <span className={styles.index}>{String(i + 1).padStart(2, '0')}</span>
                    <span className={styles.linkLabel}>{link.label}</span>
                    <span className={styles.linkValue}>{link.value}</span>
                    <span aria-hidden>↗</span>
                  </a>
                </li>
              ))}
              <li>
                <button type="button" onClick={onClassic}>
                  <span className={styles.index}>{String(links.length + 1).padStart(2, '0')}</span>
                  <span className={styles.linkLabel}>{tr(T.act8.classicCv)}</span>
                  <span className={styles.linkValue}>{tr(T.act8.bluePill)}</span>
                  <span aria-hidden>↗</span>
                </button>
              </li>
            </ul>
            <BriefForm />
          </motion.div>
        )}
      </AnimatePresence>

      <footer className={styles.footer}>
        <div className={styles.footerRow}>
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <button type="button" onClick={onRestart}>
            {tr(T.act8.replay)}
          </button>
          <span>{tr(T.act8.builtWith)}</span>
        </div>
        <CodeName text={profile.name} />
      </footer>
    </section>
  )
}
