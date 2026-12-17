/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_BUY_ME_COFFEE_URL?: string;
  readonly VITE_ANALYTICS_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module '*.json' {
  const value: unknown;
  export default value;
}
