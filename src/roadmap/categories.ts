/** 種別のアイコンと配色 */
export type RoadmapCategoryStyle = {
  /** Material Icons の名前 */
  icon: string;
  /**
   * アイコン・文字・枠線に用いる色
   *
   * 背景の明るさによって読みやすい色が異なるため，ダークモード用とライトモード用を指定する
   */
  color: { dark: string; light: string };
};

/**
 * ロードマップの項目の種別
 *
 * 種別を追加する場合は，ここに1件追加したうえで i18n（`ja` と `en-US` の両方）の
 * `roadmap.categories.{種別}` に表示名を追加する。
 * 色だけで種別を見分けなくて済むよう，アイコンは種別ごとに異なるものを指定する
 */
export const roadmapCategories = {
  /** サーバーの種類・起動・コンソールなど */
  server: { icon: 'dns', color: { dark: '#4fc3f7', light: '#0277bd' } },
  /** ワールドの作成・設定・追加コンテンツなど */
  world: { icon: 'public', color: { dark: '#ffb74d', light: '#b34700' } },
  /** プレイヤーの権限・一覧など */
  player: { icon: 'group', color: { dark: '#ce93d8', light: '#7b1fa2' } },
  /** ポート開放不要化などの通信 */
  network: { icon: 'lan', color: { dark: '#4db6ac', light: '#00796b' } },
  /** 対応 OS・アップデートなどのアプリ全般 */
  app: { icon: 'devices', color: { dark: '#b0bec5', light: '#546e7a' } },
  /** 不具合の修正 */
  bugfix: { icon: 'bug_report', color: { dark: '#ef9a9a', light: '#c62828' } },
} as const satisfies Record<string, RoadmapCategoryStyle>;

/** ロードマップの項目の種別（`roadmapCategories` のキー） */
export type RoadmapCategory = keyof typeof roadmapCategories;
