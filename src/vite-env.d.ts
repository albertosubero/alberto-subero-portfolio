/// <reference types="vite/client" />

interface ImportMetaEnv {
  /**
   * Clave pública de Web3Forms, que recibe el formulario de contacto y lo
   * reenvía por correo. Sin ella el formulario cae al `mailto:`.
   * Se obtiene gratis en https://web3forms.com indicando el correo de destino.
   */
  readonly VITE_WEB3FORMS_KEY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
