# `<escritorio-interactivo>`

Escena de escritorio en video con figuras clicables (animación + sonido) y zoom al monitor controlado por el scroll.
Es un **Web Component**: funciona igual en HTML plano, React, Next.js, Vue, Astro, WordPress, etc.
Su CSS va aislado (Shadow DOM), así que no choca con los estilos de tu proyecto.

## Contenido

```
escritorio-interactivo/
├─ escritorio-interactivo.js   ← el componente (no necesita build ni dependencias)
├─ assets/                     ← video en bucle, zoom (MP4), figuras y fotogramas de respaldo
├─ ejemplo.html                ← página de ejemplo
└─ README.md
```

Copia **la carpeta completa**: el componente busca `assets/` junto a su propio archivo.

## Uso en HTML plano

```html
<script type="module" src="/escritorio/escritorio-interactivo.js"></script>

<escritorio-interactivo></escritorio-interactivo>
```

## Uso en React / Vite

1. Copia la carpeta a `public/escritorio/` (así se sirve tal cual, sin pasar por el bundler).
2. Carga el componente una vez y úsalo como etiqueta:

```jsx
import { useEffect } from 'react';

export default function Escritorio() {
  useEffect(() => { import(/* @vite-ignore */ '/escritorio/escritorio-interactivo.js'); }, []);
  return <escritorio-interactivo heading="Alberto programando" />;
}
```

## Uso en Next.js

Igual que React: carpeta en `public/escritorio/`, y el `import()` dentro de `useEffect`
(el componente necesita el navegador, no corre en el servidor). Marca el archivo con `'use client'`.

```jsx
'use client';
import { useEffect } from 'react';

export default function Escritorio() {
  useEffect(() => { import(/* webpackIgnore: true */ '/escritorio/escritorio-interactivo.js'); }, []);
  return <escritorio-interactivo />;
}
```

> Con TypeScript, declara la etiqueta para que JSX no se queje:
> ```ts
> declare namespace JSX { interface IntrinsicElements { 'escritorio-interactivo': any } }
> ```

## Uso en Vue

```vue
<script setup>
import { onMounted } from 'vue';
onMounted(() => import(/* @vite-ignore */ '/escritorio/escritorio-interactivo.js'));
</script>

<template><escritorio-interactivo /></template>
```

En `vite.config` añade `vue({ template: { compilerOptions: { isCustomElement: t => t === 'escritorio-interactivo' } } })`.

## Opciones (atributos)

| Atributo | Qué hace | Por defecto |
|---|---|---|
| `heading="…"` | Título bajo la escena | `Escritorio interactivo` |
| `hud="off"` | Oculta la barra con título y botones | visible |
| `debug` | Muestra el botón "Ver zonas" (las zonas clicables) | oculto |
| `assets="/ruta/assets/"` | Carpeta de assets si no está junto al `.js` (p. ej. en un CDN) | `./assets/` |
| `style="--scroll-length: 300vh"` | Cuánto scroll dura el zoom (más = más lento) | `400vh` |

## Ajustes en el código (`escritorio-interactivo.js`)

- `VIDEO_VOL` — volumen del sonido del video (0 a 1).
- `SIP_AT` — segundo del video al que salta al hacer clic en la taza.
- `OBJ` — lista de objetos clicables: posición, animación y sonido de cada uno.
- `CAM` — movimiento de cámara medido del video de zoom (para que las figuras lo sigan). Si cambias el video de zoom, hay que volver a medirlo.

## Cómo carga (peso)

- Al abrir: video en bucle (~2,7 MB) + figuras (~0,1 MB).
- 1,2 s después, o al empezar a bajar: `zoom.mp4` (~0,8 MB), que el navegador decodifica con **WebCodecs**.
  La librería para leer el MP4 (`mp4box.js`, ~150 KB) se carga desde `cdn.jsdelivr.net` en ese momento.
- Si el navegador no tiene WebCodecs, usa las imágenes de `assets/zoom/` (~3,9 MB) como respaldo.
  Si tu proyecto no necesita navegadores antiguos puedes borrar esa carpeta.

## Requisitos

- Servirlo por **http(s)** (no abriendo el archivo con doble clic): el video necesita un servidor que admita peticiones *Range* (cualquier hosting o `npx serve` lo hace).
- Navegadores modernos: Chrome/Edge, Safari 16.4+, Firefox 130+.
