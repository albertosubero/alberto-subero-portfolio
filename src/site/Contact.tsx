/**
 * Contacto.
 *
 * Mismo envío que ya funcionaba —Web3Forms reenvía el mensaje al correo— pero
 * sin la escenografía: campos con una línea debajo y nada más. Sin clave
 * configurada cae al `mailto:` de siempre.
 */

import { useState, type FormEvent } from 'react'

import { profile } from '../content/profile'
import { usePick } from '../i18n'
import { Decode } from './Decode'
import styles from './Home.module.css'

const ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_KEY as string | undefined

type Status = 'idle' | 'sending' | 'sent' | 'error'

const T = {
  label: { es: '✦ Contacto', en: '✦ Contact' },
  kana: { es: 'コンタクト', en: 'コンタクト' },
  title: { es: 'Cuéntame qué necesitas', en: 'Tell me what you need' },
  available: { es: 'Disponible para proyectos', en: 'Available for work' },
  busy: { es: 'Agenda completa ahora mismo', en: 'Fully booked right now' },
  needLabel: { es: '¿Qué buscas?', en: 'What are you after?' },
  needs: [
    { es: 'Web 3D', en: '3D web' },
    { es: 'Frontend Angular', en: 'Angular frontend' },
    { es: 'Consultoría', en: 'Consulting' },
    { es: 'Otra cosa', en: 'Something else' },
  ],
  name: { es: 'Nombre', en: 'Name' },
  email: { es: 'Email', en: 'Email' },
  message: { es: 'Mensaje', en: 'Message' },
  send: { es: 'Enviar', en: 'Send' },
  sending: { es: 'Enviando…', en: 'Sending…' },
  sent: { es: 'Recibido. Te contesto en menos de 48 h.', en: 'Got it. I will reply within 48 h.' },
  error: {
    es: 'No ha salido. Escríbeme directamente a ' + profile.email,
    en: 'That did not go through. Write to me at ' + profile.email,
  },
  subject: { es: 'Nuevo mensaje de {name} · albertosubero.dev', en: 'New message from {name} · albertosubero.dev' },
  visitor: { es: 'alguien', en: 'someone' },
  cv: { es: 'CV en PDF', en: 'CV as PDF' },
}

export function Contact() {
  const tr = usePick()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [need, setNeed] = useState('')
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState<Status>('idle')

  const subject = tr(T.subject).replace('{name}', name || tr(T.visitor))

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)

    // Sin clave no hay servidor al que enviar: se abre el cliente de correo.
    if (!ACCESS_KEY) {
      const body = encodeURIComponent(`${message}\n\n— ${name}${email ? ` · ${email}` : ''}`)
      location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${body}`
      return
    }

    // El honeypot lo rellenan los bots, no las personas.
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
      setNeed('')
      setMessage('')
    } catch {
      setStatus('error')
    }
  }

  const channels = [
    { label: 'Email', value: profile.email, href: `mailto:${profile.email}` },
    { label: 'LinkedIn', value: '/in/albertosubero', href: profile.linkedin },
    { label: 'GitHub', value: '/albertosubero', href: profile.github },
    { label: 'PDF', value: tr(T.cv), href: profile.cvUrl },
  ]

  return (
    <section className={styles.section} id="contacto">
      <div className={styles.grid}>
        <p className={styles.label}>
          <Decode text={tr(T.label)} />
          <span className={styles.kana} aria-hidden>
            {tr(T.kana)}
          </span>
        </p>

        <div>
          {profile.available ? (
            <p className={styles.available}>
              <i aria-hidden /> {tr(T.available)}
            </p>
          ) : (
            <p className={styles.label}>{tr(T.busy)}</p>
          )}

          <h2 className={styles.lede} style={{ margin: '14px 0 30px', fontSize: '1.4rem' }}>
            <Decode text={tr(T.title)} />
          </h2>

          {status === 'sent' ? (
            <p className={styles.formNote}>{tr(T.sent)}</p>
          ) : (
            <form className={styles.form} onSubmit={submit}>
              <input type="hidden" name="access_key" value={ACCESS_KEY ?? ''} />
              <input type="hidden" name="subject" value={subject} />
              <input type="hidden" name="from_name" value="albertosubero.dev" />
              <input
                type="checkbox"
                name="botcheck"
                className={styles.botcheck}
                tabIndex={-1}
                autoComplete="off"
              />

              <fieldset className={styles.needs}>
                <legend>{tr(T.needLabel)}</legend>
                {T.needs.map((option) => (
                  <label key={option.en}>
                    <input
                      type="radio"
                      name="need"
                      value={option.en}
                      checked={need === option.en}
                      onChange={() => setNeed(option.en)}
                    />
                    {tr(option)}
                  </label>
                ))}
              </fieldset>

              <label className={styles.field}>
                <span>{tr(T.name)}</span>
                <input
                  name="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoComplete="name"
                />
              </label>

              <label className={styles.field}>
                <span>{tr(T.email)}</span>
                <input
                  type="email"
                  name="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </label>

              <label className={styles.field}>
                <span>{tr(T.message)}</span>
                <textarea
                  name="message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                />
              </label>

              <div>
                <button type="submit" className={`${styles.button} ${styles.buttonSolid}`}>
                  {status === 'sending' ? tr(T.sending) : tr(T.send)}
                </button>
              </div>

              {status === 'error' && <p className={`${styles.formNote} ${styles.formError}`}>{tr(T.error)}</p>}
            </form>
          )}

          <div className={styles.channels}>
            {channels.map((channel) => (
              <a
                key={channel.label}
                href={channel.href}
                target={channel.href.startsWith('mailto:') ? undefined : '_blank'}
                rel="noreferrer"
              >
                <span>{channel.label}</span>
                {channel.value}
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
