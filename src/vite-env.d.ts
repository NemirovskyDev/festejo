/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL do worker do PiAgent (ex.: http://localhost:8787). Vazia = só ideias prontas. */
  readonly VITE_AGENTE_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
