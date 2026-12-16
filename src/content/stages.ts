import type { Phrase } from '../i18n'

/**
 * Las siete etapas del CV agrupadas en tres tramos.
 *
 * Recorrerlos de uno en uno costaba diez pantallas de scroll. Agrupados son
 * cuatro, y el detalle de cada puesto sigue ahí: se despliega en lugar de
 * obligar a atravesarlo.
 */
export type Stage = {
  name: Phrase
  range: Phrase
  /** Índices dentro de profile.experience, del más reciente al más antiguo. */
  jobs: number[]
}

export const stages: Stage[] = [
  {
    name: { es: 'Senior & Lead', en: 'Senior & Lead' },
    range: { es: '2023 — hoy', en: '2023 — now' },
    jobs: [0, 1, 2],
  },
  {
    name: { es: 'Consolidación', en: 'Consolidation' },
    range: { es: '2018 — 2023', en: '2018 — 2023' },
    jobs: [3, 4],
  },
  {
    name: { es: 'Primeros años', en: 'Early years' },
    range: { es: '2015 — 2018', en: '2015 — 2018' },
    jobs: [5, 6],
  },
]

/**
 * A qué puesto pertenece cada proyecto.
 *
 * El túnel de proyectos repetía las mismas empresas que la experiencia, así
 * que se retiró; sus enlaces (lo único verificable del portfolio) viven ahora
 * dentro del puesto que les corresponde. El CV clásico sigue listándolos.
 */
export const projectCompany: Record<string, string> = {
  Taclia: 'Taclia',
  Dondoctor: 'Dondoctor',
  Playfan: 'Oppous LLC',
  Oppous: 'Oppous LLC',
}
