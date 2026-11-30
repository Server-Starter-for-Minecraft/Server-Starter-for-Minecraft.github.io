import { escapeHtml } from './html';
import type { ChangeKind, ManifestChange, OgpManifestEntry } from './manifest';

/** PR のコメントを見分けるための目印（同じコメントを更新し続けるため） */
export const COMMENT_MARKER = '<!-- ogp-preview -->';

/**
 * 変更の種類ごとの絵文字と名前
 *
 * 絵文字には異体字セレクタ（U+FE0F）を付け，カラーの絵文字として表示させる
 * （付けないと，日本語フォントが持つ白黒の記号で表示される環境がある）
 */
const LABEL: Record<ChangeKind, { emoji: string; name: string }> = {
  changed: { emoji: '\u{1F504}\uFE0F', name: '変更' },
  added: { emoji: '\u2728\uFE0F', name: '追加' },
  removed: { emoji: '\u{1F5D1}\uFE0F', name: '削除' },
};

export interface CommentOptions {
  /** 変更前（本番）の画像の URL */
  baseImageUrl: (entry: OgpManifestEntry) => string;
  /** 変更後（PR）の画像の URL */
  headImageUrl: (entry: OgpManifestEntry) => string;
}

/** 原寸画像へのリンクを付けた，幅 400px の画像 */
function imageCell(url: string, alt: string): string {
  const src = escapeHtml(url);
  return `<a href="${src}"><img src="${src}" width="400" alt="${escapeHtml(alt)}"></a>`;
}

/** 1 ページ分の折り畳み要素（変更前と変更後を横に並べる） */
function changeBlock(
  change: ManifestChange,
  open: boolean,
  o: CommentOptions
): string {
  const entry = (change.head ?? change.base)!;
  const label = LABEL[change.kind];
  const before = change.base
    ? imageCell(o.baseImageUrl(change.base), `${entry.title}（変更前）`)
    : '（新規ページ）';
  const after = change.head
    ? imageCell(o.headImageUrl(change.head), `${entry.title}（変更後）`)
    : '（ページ削除）';
  return [
    `<details${open ? ' open' : ''}>`,
    `<summary>${label.emoji} ${escapeHtml(entry.title)} — <code>${escapeHtml(entry.path)}</code></summary>`,
    '',
    '<table>',
    '<tr><th>変更前（本番）</th><th>変更後（この PR）</th></tr>',
    `<tr><td>${before}</td><td>${after}</td></tr>`,
    '</table>',
    '</details>',
  ].join('\n');
}

/**
 * PR に投稿する OG 画像の差分コメント（Markdown）
 *
 * @param changes `diffManifests` の結果（並び順はそのまま使う）
 */
export function renderComment(
  changes: ManifestChange[],
  o: CommentOptions
): string {
  const header = `${COMMENT_MARKER}\n### OG 画像のプレビュー\n`;
  if (changes.length === 0) {
    return `${header}\nこの PR による OG 画像の変更はありません。\n`;
  }

  const count = (kind: ChangeKind) =>
    changes.filter((c) => c.kind === kind).length;
  const summary = (['changed', 'added', 'removed'] as const)
    .map((kind) => `${LABEL[kind].name} ${count(kind)} 件`)
    .join('・');

  // 1 件だけのときは開いた状態で表示する
  const open = changes.length === 1;
  return [
    header,
    `OG 画像の変更：${summary}`,
    '',
    ...changes.map((change) => changeBlock(change, open, o)),
    '',
  ].join('\n');
}
