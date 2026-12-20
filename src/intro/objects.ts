/**
 * Los objetos de la escena.
 *
 * Esto es lo único que hay que tocar para cambiar una figura: el nombre del
 * recorte en `fig` y el texto que sale al pasar por encima. Las cajas están en
 * píxeles del encuadre original (2688 × 1512) y la reacción de cada objeto
 * vive en `Desk.tsx`, enganchada por `id`, así que no se pierde al sustituir
 * el dibujo.
 */

import type { Phrase } from '../i18n'

export type DeskObject = {
  id: string
  /** Nombre del recorte en /escritorio. Sin él, el objeto vive dentro del vídeo. */
  fig?: string
  /** Qué grupo de cámara lo arrastra durante el zoom. Por defecto, la pared. */
  cam?: 'wall' | 'deskL' | 'deskR'
  name: Phrase
  /** [x, y, ancho, alto] en píxeles del encuadre. */
  b: [number, number, number, number]
  origin?: string
}

export const OBJECTS: DeskObject[] = [
  // ---- Figuras recortadas, por encima del vídeo ----
  {
    id: 'skull', fig: 'skull', b: [432, 0, 400, 296], origin: '25% 75%',
    name: { es: 'Cráneo de T-rex', en: 'T-rex skull' },
  },
  {
    id: 'dino', fig: 'dino', cam: 'deskL', b: [288, 788, 328, 280], origin: '50% 100%',
    name: { es: 'Figura de dinosaurio', en: 'Dinosaur figure' },
  },
  {
    id: 'hero', fig: 'hero', b: [1960, 220, 168, 216], origin: '50% 100%',
    name: { es: 'Figura del fontanero', en: 'Plumber figure' },
  },
  {
    id: 'qblock', fig: 'qblock', b: [2132, 296, 152, 140], origin: '50% 100%',
    name: { es: 'Bloque de pregunta', en: 'Question block' },
  },
  {
    id: 'elf', fig: 'elf', b: [2316, 216, 140, 220], origin: '50% 100%',
    name: { es: 'Figura del héroe con escudo', en: 'Hero with a shield' },
  },
  {
    id: 'ball', fig: 'ball', b: [2448, 340, 100, 96], origin: '50% 100%',
    name: { es: 'Bola de captura', en: 'Catching ball' },
  },
  {
    id: 'console', fig: 'console', b: [2172, 580, 272, 148], origin: '50% 100%',
    name: { es: 'Consola', en: 'Console' },
  },
  {
    id: 'tri', fig: 'tri', cam: 'deskR', b: [2256, 792, 232, 264], origin: '50% 100%',
    name: { es: 'Lámpara triangular', en: 'Triangle lamp' },
  },
  {
    id: 'qlamp', fig: 'qlamp', cam: 'deskR', b: [2492, 892, 160, 188], origin: '50% 100%',
    name: { es: 'Lámpara de bloque', en: 'Block lamp' },
  },

  // ---- Dentro del vídeo: no se mueven, reaccionan con luz, partículas y sonido ----
  { id: 'poster', b: [463, 373, 354, 430], name: { es: 'Póster', en: 'Poster' } },
  {
    id: 'lamp', b: [241, 539, 209, 217],
    name: { es: 'Lámpara (encender y apagar)', en: 'Lamp (on and off)' },
  },
  { id: 'mug', b: [547, 959, 196, 167], name: { es: 'Taza de café', en: 'Coffee mug' } },
  { id: 'plantTop', b: [820, 80, 300, 430], name: { es: 'Planta', en: 'Plant' } },
  { id: 'plantDesk', b: [2000, 545, 215, 505], name: { es: 'Planta', en: 'Plant' } },
  { id: 'screenL', b: [994, 537, 180, 351], name: { es: 'Monitor', en: 'Monitor' } },
  { id: 'screenR', b: [1536, 537, 177, 351], name: { es: 'Monitor', en: 'Monitor' } },
  {
    id: 'head', b: [1161, 394, 394, 346],
    name: { es: 'La persona (música)', en: 'The person (music)' },
  },
  { id: 'window', b: [0, 0, 217, 965], name: { es: 'Ventana', en: 'Window' } },
]
