import { createContext, useContext, type ReactNode } from 'react'

export type Lang = 'es' | 'en'

/**
 * El idioma lo define la URL, no un estado interno: '/' es castellano y '/en/'
 * inglés. Cada uno es una página real con su propio SEO, así que cambiar de
 * idioma es navegar, y lo que comparte alguien lleva el idioma dentro.
 */
export function langFromPath(pathname = location.pathname): Lang {
  return pathname.replace(/\/+$/, '').endsWith('/en') || pathname === '/en' ? 'en' : 'es'
}

/** La misma vista en el otro idioma, conservando el hash (#cv, #lab, #matrix). */
export function hrefForLang(lang: Lang, hash = location.hash) {
  return (lang === 'en' ? '/en/' : '/') + hash
}

const STORAGE_KEY = 'lang-preference'

export function storedPreference(): Lang | null {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    return v === 'es' || v === 'en' ? v : null
  } catch {
    return null
  }
}

export function rememberPreference(lang: Lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang)
  } catch {
    /* modo privado: seguimos sin recordar nada */
  }
}

/** Idioma que pide el navegador. Cualquier variante de español cuenta. */
export function browserLang(): Lang {
  const tags = navigator.languages?.length ? navigator.languages : [navigator.language]
  return tags.some((t) => t?.toLowerCase().startsWith('es')) ? 'es' : 'en'
}

/**
 * Primera visita sin preferencia guardada: si el navegador no va en el idioma
 * de esta página, la cambiamos. Con `replace` para no romper el botón atrás, y
 * nunca si la persona ya eligió, para no pelearnos con su decisión.
 */
export function redirectOnFirstVisit(current: Lang) {
  // Solo desde la raíz, que es el x-default. Entrar en /en/ es una elección
  // explícita (un enlace compartido, un resultado de Google), y rebotar a
  // quien llega así rompería el enlace y confundiría al buscador.
  if (current !== 'es') return
  if (storedPreference()) return
  const wanted = browserLang()
  if (wanted === current) return
  location.replace(hrefForLang(wanted))
}

const LangContext = createContext<Lang>('es')

export function LangProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>
}

export function useLang() {
  return useContext(LangContext)
}

/** Elige la variante del idioma activo en un par { es, en }. */
export type Phrase = { es: string; en: string }

export function usePick() {
  const lang = useLang()
  return <T,>(pair: { es: T; en: T }) => pair[lang]
}

export function pick<T>(pair: { es: T; en: T }, lang: Lang): T {
  return pair[lang]
}

/**
 * Idioma fuera de React. Cambiarlo es navegar a la otra página, así que durante
 * la vida de este documento es constante: el código que prepara datos al cargar
 * el módulo (texturas de paneles, listas del túnel) puede resolverlo una vez.
 */
export function currentLang(): Lang {
  return typeof location === 'undefined' ? 'es' : langFromPath()
}
