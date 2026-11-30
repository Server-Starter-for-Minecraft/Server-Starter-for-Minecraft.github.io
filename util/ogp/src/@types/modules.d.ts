// ビルド後処理はルート定義（src/router/routes.ts）を import するが，.vue は遅延 import のみで実行しないため型は問わない
declare module '*.vue' {
  const component: unknown;
  export default component;
}

declare module 'wawoff2' {
  /** WOFF2 を展開して OpenType（OTF/TTF）のデータを返す */
  export function decompress(data: Uint8Array): Promise<Uint8Array>;
  const wawoff2: { decompress: typeof decompress };
  export default wawoff2;
}
