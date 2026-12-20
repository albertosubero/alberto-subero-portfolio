/**
 * contacto.tsx — el formulario, escrito como el objeto que en realidad es.
 *
 * Los campos se editan donde estarían los valores: cada uno es un input con
 * pinta de cadena. El envío sigue siendo el de siempre, Web3Forms al correo,
 * y sin clave configurada cae al `mailto:`.
 */

import { useState, type FormEvent } from 'react'

import { profile } from '../content/profile'
import { usePick } from '../i18n'
import { blank, CodeFile, type Line } from './CodeFile'
import styles from './Ide.module.css'

const ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_KEY as string | undefined

type Status = 'idle' | 'sending' | 'sent' | 'error'

const T = {
  intro: {
    es: 'Rellena los valores y envía. Llega directo a mi correo.',
    en: 'Fill in the values and send. It lands straight in my inbox.',
  },
  reply: { es: 'Contesto en menos de 48 h.', en: 'I reply within 48 h.' },
  name: { es: 'nombre', en: 'name' },
  email: { es: 'email', en: 'email' },
  need: { es: 'busco', en: 'looking_for' },
  message: { es: 'mensaje', en: 'message' },
  needs: [
    { es: 'web-3d', en: 'web-3d' },
    { es: 'frontend-angular', en: 'angular-frontend' },
    { es: 'consultoria', en: 'consulting' },
    { es: 'otra-cosa', en: 'something-else' },
  ],
  placeholderName: { es: 'cómo te llamas', en: 'your name' },
  placeholderEmail: { es: 'dónde te contesto', en: 'where I reply' },
  placeholderMessage: { es: 'cuéntame qué necesitas', en: 'tell me what you need' },
  send: { es: 'enviar()', en: 'send()' },
  sending: { es: 'enviando…', en: 'sending…' },
  sent: { es: '✓ Recibido. Te contesto en menos de 48 h.', en: '✓ Got it. I will reply within 48 h.' },
  error: { es: 'Error de red. Escríbeme a', en: 'Network error. Write to me at' },
  subject: {
    es: 'Nuevo mensaje de {name} · albertosubero.dev',
    en: 'New message from {name} · albertosubero.dev',
  },
  visitor: { es: 'alguien', en: 'someone' },
}

export function Contacto() {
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

  const field = (
    key: { es: string; en: string },
    value: string,
    onChange: (v: string) => void,
    name_: string,
    placeholder: { es: string; en: string },
    type = 'text',
  ): Line => ({
    node: (
      <>
        {'  '}
        <span className={styles.prop}>{tr(key)}</span>
        <span className={styles.punct}>: </span>
        <span className={styles.str}>"</span>
        <input
          className={styles.input}
          type={type}
          name={name_}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={tr(placeholder)}
          size={Math.max(tr(placeholder).length, value.length + 1)}
          required
          autoComplete={name_ === 'email' ? 'email' : name_ === 'name' ? 'name' : 'off'}
        />
        <span className={styles.str}>"</span>
        <span className={styles.punct}>,</span>
      </>
    ),
  })

  const lines: Line[] = [
    { node: <span className={styles.com}>// {tr(T.intro)} {tr(T.reply)}</span> },
    blank,
    {
      node: (
        <>
          <span className={styles.kw}>const </span>
          <span className={styles.prop}>mensaje</span>
          <span className={styles.punct}> = {'{'}</span>
        </>
      ),
    },
    field(T.name, name, setName, 'name', T.placeholderName),
    field(T.email, email, setEmail, 'email', T.placeholderEmail, 'email'),
    {
      node: (
        <>
          {'  '}
          <span className={styles.prop}>{tr(T.need)}</span>
          <span className={styles.punct}>: </span>
          {T.needs.map((option, i) => (
            <span key={option.en}>
              <button
                type="button"
                className={styles.choice}
                data-on={need === option.en || undefined}
                onClick={() => setNeed(need === option.en ? '' : option.en)}
              >
                '{tr(option)}'
              </button>
              {i < T.needs.length - 1 && <span className={styles.punct}> | </span>}
            </span>
          ))}
          <span className={styles.punct}>,</span>
        </>
      ),
    },
    {
      node: (
        <>
          {'  '}
          <span className={styles.prop}>{tr(T.message)}</span>
          <span className={styles.punct}>: </span>
          <span className={styles.str}>`</span>
          <textarea
            className={`${styles.input} ${styles.area}`}
            name="message"
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={tr(T.placeholderMessage)}
            required
          />
          <span className={styles.str}>`</span>
          <span className={styles.punct}>,</span>
        </>
      ),
    },
    { node: <span className={styles.punct}>{'}'}</span> },
    blank,
    {
      node:
        status === 'sent' ? (
          <span className={styles.ok}>{tr(T.sent)}</span>
        ) : (
          <>
            <span className={styles.kw}>await </span>
            <button type="submit" className={styles.run} disabled={status === 'sending'}>
              {status === 'sending' ? tr(T.sending) : tr(T.send)}
            </button>
            {status === 'error' && (
              <span className={styles.bad}>
                {'  '}// {tr(T.error)} {profile.email}
              </span>
            )}
          </>
        ),
    },
  ]

  return (
    <form onSubmit={submit}>
      <input type="hidden" name="access_key" value={ACCESS_KEY ?? ''} />
      <input type="hidden" name="subject" value={subject} />
      <input type="hidden" name="from_name" value="albertosubero.dev" />
      <input type="hidden" name="need" value={need} />
      <input type="checkbox" name="botcheck" className={styles.botcheck} tabIndex={-1} autoComplete="off" />
      <CodeFile lines={lines} />
    </form>
  )
}
