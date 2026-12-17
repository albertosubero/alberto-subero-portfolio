/**
 * Medidas del CRT compartidas entre la escena 3D y el marco CSS.
 *
 * El traspaso entre los dos tiene que ser invisible: el zoom de la píldora
 * termina encuadrando la carcasa, y el marco de CSS nace exactamente del
 * tamaño en que la dejó la cámara. Para eso ambos leen de aquí.
 */

/** La carcasa del monitor en unidades de mundo (el RoundedBox de 2.5 × 2.15). */
export const CASE = { width: 2.5, height: 2.15, y: 1.62, z: 0.95 }

/** Aire que queda alrededor de la carcasa al acabar el zoom. 1 = sin aire. */
export const ZOOM_MARGIN = 1.02

/** Distancia mínima para que algo de w×h quepa en el encuadre. */
export function fitDistance(w: number, h: number, fovDeg: number, aspect: number, margin = 1.32) {
  const half = Math.tan((fovDeg * Math.PI) / 180 / 2)
  return Math.max((h * margin) / 2 / half, (w * margin) / 2 / (half * aspect))
}

/** Dónde se planta la cámara al final del zoom: de frente y pegada al bisel. */
export function zoomDistance(fovDeg: number, aspect: number) {
  return CASE.z + fitDistance(CASE.width, CASE.height, fovDeg, aspect, ZOOM_MARGIN)
}

/**
 * Cuántos píxeles mide el monitor en pantalla al acabar el zoom.
 *
 * El campo de visión se cancela en la cuenta: lo que fija la proporción es el
 * margen, no la lente. Sirve para que el marco CSS arranque de ese mismo
 * rectángulo y crezca desde ahí hasta llenar la ventana.
 */
export function monitorRectPx(vw: number, vh: number) {
  const aspect = vw / vh
  const visibleHeight = Math.max(CASE.height * ZOOM_MARGIN, (CASE.width * ZOOM_MARGIN) / aspect)
  return {
    width: (CASE.width / (visibleHeight * aspect)) * vw,
    height: (CASE.height / visibleHeight) * vh,
  }
}
