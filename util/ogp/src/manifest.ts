/**
 * OG 画像の一覧（`dist/spa/ogp/manifest.json`）
 *
 * 本番サイトに公開され，PR の差分コメント（`.github/workflows/ogp-preview.yml`）で本番の画像との比較に使う
 */
export interface OgpManifest {
  pages: OgpManifestEntry[];
}

export interface OgpManifestEntry {
  /** ページのパス */
  path: string;
  /** ページのタイトル */
  title: string;
  /** OG 画像のパス（サイトのルートからの相対パス） */
  image: string;
  /** 画像の内容の SHA-256（16 進数） */
  hash: string;
}

/** 変更の種類 */
export type ChangeKind = 'changed' | 'added' | 'removed';

export interface ManifestChange {
  kind: ChangeKind;
  /** 本番の情報（追加の場合は無い） */
  base?: OgpManifestEntry;
  /** PR の情報（削除の場合は無い） */
  head?: OgpManifestEntry;
}

/** 表示順（変更 → 追加 → 削除） */
const KIND_ORDER: ChangeKind[] = ['changed', 'added', 'removed'];

/**
 * 本番と PR の一覧を比べて，画像が変わったページを返す（変更 → 追加 → 削除，各グループ内はパス順）
 */
export function diffManifests(
  base: OgpManifest | undefined,
  head: OgpManifest
): ManifestChange[] {
  const baseMap = new Map((base?.pages ?? []).map((p) => [p.path, p]));
  const headMap = new Map(head.pages.map((p) => [p.path, p]));
  const changes: ManifestChange[] = [];

  for (const [path, h] of headMap) {
    const b = baseMap.get(path);
    if (!b) changes.push({ kind: 'added', head: h });
    else if (b.hash !== h.hash)
      changes.push({ kind: 'changed', base: b, head: h });
  }
  for (const [path, b] of baseMap) {
    if (!headMap.has(path)) changes.push({ kind: 'removed', base: b });
  }

  const pathOf = (c: ManifestChange) => (c.head ?? c.base)!.path;
  return changes.sort(
    (a, b) =>
      KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind) ||
      pathOf(a).localeCompare(pathOf(b))
  );
}
