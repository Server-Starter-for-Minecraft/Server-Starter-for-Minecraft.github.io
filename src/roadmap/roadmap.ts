import { roadmapItems } from './items';
import { roadmapCategories } from './categories';
import { RoadmapItem, RoadmapStatus } from './types';

export * from './types';
export { roadmapCategories } from './categories';
export { roadmapItems };

/** 本体リポジトリの URL（Issue / Pull Request へのリンクに用いる） */
export const APP_REPO_URL =
  'https://github.com/Server-Starter-for-Minecraft/ServerStarter2';

/** ロードマップ上でまとめて表示する項目のグループ（1つのバージョン，または今後の予定） */
export type RoadmapGroup = {
  /** リリースバージョン。今後の予定（バージョン未定）のグループでは undefined */
  version: string | undefined;
  /** グループ内の項目に共通する進捗状況 */
  status: RoadmapStatus;
  /** グループ内の項目のリリース日（未リリースの場合は undefined） */
  releasedAt: string | undefined;
  /** 画像付きのカードで強調する主要な項目（種別順，同じ種別内は登録順） */
  majorItems: RoadmapItem[];
  /** タイトルのみで表示するそれ以外の項目（種別順，同じ種別内は登録順） */
  otherItems: RoadmapItem[];
};

/**
 * `2.3.0` 形式のバージョン文字列を比較する
 *
 * @returns a が新しければ正，古ければ負，同じなら 0
 */
export function compareVersion(a: string, b: string): number {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

/**
 * ロードマップの項目をバージョンごとにまとめ，新しい順に並べる
 *
 * 先頭に今後の予定（バージョン未定）のグループを置き，以降はバージョンの降順とする。
 * グループ内の項目は主要な項目とそれ以外に分け，それぞれを種別（`categories.ts` の定義順）でまとめる。
 * 同じ種別の中では登録順（強調したい順）を保つ
 */
export function groupRoadmapItems(items: RoadmapItem[]): RoadmapGroup[] {
  const groups = new Map<string, RoadmapGroup>();
  for (const item of items) {
    // バージョン未定の項目は1つのグループにまとめる
    const key = item.version ?? '';
    const group: RoadmapGroup = groups.get(key) ?? {
      version: item.version,
      status: item.status,
      releasedAt: item.releasedAt,
      majorItems: [],
      otherItems: [],
    };
    (item.major ? group.majorItems : group.otherItems).push(item);
    groups.set(key, group);
  }

  // 種別の定義順。Array.prototype.sort は安定ソートのため，同じ種別の項目は登録順が保たれる
  const categoryOrder = Object.keys(roadmapCategories);
  const byCategory = (a: RoadmapItem, b: RoadmapItem) =>
    categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category);
  for (const group of groups.values()) {
    group.majorItems.sort(byCategory);
    group.otherItems.sort(byCategory);
  }

  return [...groups.values()].sort((a, b) => {
    if (a.version === undefined) return -1;
    if (b.version === undefined) return 1;
    return compareVersion(b.version, a.version);
  });
}

/** 識別子からロードマップの項目を取得する（存在しない場合は undefined） */
export function findRoadmapItem(id: string): RoadmapItem | undefined {
  return roadmapItems.find((item) => item.id === id);
}

/** 詳細ページ（`/roadmap/:id`）を持つ項目か（主要な項目のみ） */
export function hasDetailPage(item: RoadmapItem): boolean {
  return item.major === true;
}

/**
 * 詳細ページを持つ項目を識別子から取得する（存在しない・詳細ページを持たない場合は undefined）
 *
 * 詳細ページの表示と，ビルド時に静的な HTML を出力するページの列挙で共通に用いる
 */
export function findDetailPageItem(id: string): RoadmapItem | undefined {
  const item = findRoadmapItem(id);
  return item && hasDetailPage(item) ? item : undefined;
}

/**
 * リリース日（`YYYY-MM-DD`）を表示言語に合わせた形式に整形する
 *
 * @param date `YYYY-MM-DD` 形式の日付
 * @param locale 表示言語（例：`ja`・`en-US`）
 */
export function formatReleaseDate(date: string, locale: string): string {
  // 日付のみの文字列は UTC として解釈されるため，表示も UTC で行い日付のずれを防ぐ
  return new Date(date).toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

/**
 * 本体リポジトリの Issue / Pull Request の URL
 *
 * @param no Issue / Pull Request の番号（`/issues/{番号}` は PR 番号でも PR のページへ転送される）
 */
export function appIssueUrl(no: number): string {
  return `${APP_REPO_URL}/issues/${no}`;
}

/** リンク先が外部サイトかどうか */
export function isExternalLink(to: string): boolean {
  return /^https?:\/\//.test(to);
}
