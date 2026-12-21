/**
 * Dibuja las páginas en el build, fuera del navegador.
 *
 * El HTML se publicaba vacío y todo el texto lo ponía JavaScript al cargar.
 * Google lo ejecuta, pero es una dependencia frágil y otros buscadores y los
 * previsualizadores de enlaces lo hacen peor. Esto mete el contenido ya
 * montado dentro del HTML; al abrirlo, React vuelve a dibujar encima y la web
 * funciona igual que siempre.
 */

import { renderToString } from 'react-dom/server'

import { ClassicCV } from './acts/ClassicCV'
import { Ide } from './ide/Ide'
import { LangProvider, isCvPath, langFromPath, setPath } from './i18n'

export function render(pathname: string): string {
  // Las ayudas de i18n leen de `location`, que aquí no existe: se les dice
  // en qué página estamos antes de dibujar.
  setPath(pathname)

  const lang = langFromPath(pathname)
  const tree = isCvPath(pathname) ? <ClassicCV onEditor={() => {}} /> : <Ide />

  return renderToString(<LangProvider lang={lang}>{tree}</LangProvider>)
}
