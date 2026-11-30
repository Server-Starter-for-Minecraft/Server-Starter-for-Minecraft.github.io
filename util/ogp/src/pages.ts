import {
  type CollectedPage,
  formatDocumentTitle,
  resolveMessageKey,
} from '../../../src/router/pageMeta';
import { OGP_DIR, SITE_ORIGIN } from './config';
import { findMessage, getMessage } from './messages';

/** HTML と OG 画像の出力に必要な，文言を解決済みのページ情報 */
export interface OgpPage {
  /** ページのパス（例：`/features/servers`） */
  path: string;
  /** 正規 URL（GitHub Pages のディレクトリ形式に合わせて末尾スラッシュ付き） */
  url: string;
  /** OG 画像のパス（出力先ディレクトリからの相対パス。例：`ogp/features__servers.png`） */
  image: string;
  /** ページのタイトル（og:title） */
  title: string;
  /** タブのタイトル（`<title>`） */
  documentTitle: string;
  /** OG 画像の見出し。`manual` は改行位置を指定済み（自動で改行しない） */
  heading: { text: string; manual: boolean };
  /** OG 画像のチップに表示するセクション名 */
  section?: string;
  /** 説明文（meta description・og:description） */
  description: string;
  /** 検索エンジンに登録しない（robots の noindex を出力し，サイトマップから除く） */
  noindex: boolean;
}

/** パスからファイル名に使える識別子を作る（`/` → `index`，`/features/servers` → `features__servers`） */
export function pageSlug(path: string): string {
  return path === '/' ? 'index' : path.replace(/^\//, '').replace(/\//g, '__');
}

/** パスから正規 URL を作る */
export function pageUrl(path: string): string {
  return path === '/'
    ? SITE_ORIGIN
    : `${SITE_ORIGIN}${path.replace(/^\//, '')}/`;
}

/**
 * 文言中の改行とインデントを除いて 1 行の説明文にする
 *
 * OGP は日本語のみのため，改行の前後は空白を入れずに連結する（英語に対応する場合は空白で連結する）
 */
function toSingleLine(text: string): string {
  return text
    .replace(/\s*\n\s*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** 列挙したページの文言を解決する */
export function resolvePage({ path, params, meta }: CollectedPage): OgpPage {
  const title = getMessage(resolveMessageKey(meta.title, params), path);

  // 見出しの上書きは，関数で指定した場合のみ文言が無くてもよい（ロードマップの項目ごとに任意で書くため）
  let manualHeading: string | undefined;
  if (meta.ogTitle) {
    const key = resolveMessageKey(meta.ogTitle, params);
    manualHeading =
      typeof meta.ogTitle === 'function'
        ? findMessage(key)
        : getMessage(key, path);
  }

  const description = meta.description
    ? getMessage(resolveMessageKey(meta.description, params), path)
    : getMessage('pages.description', path);

  // `{n}` などの差し込みはビルド時に値を決められないため，ページ情報の文言には使えない
  for (const text of [title, manualHeading, description]) {
    if (text && /[{}]/.test(text)) {
      throw new Error(
        `${path}: 文言「${text}」に差し込み（{...}）が含まれています。ページ情報には差し込みの無い文言を指定してください`
      );
    }
  }

  return {
    path,
    url: pageUrl(path),
    image: `${OGP_DIR}/${pageSlug(path)}.png`,
    title,
    documentTitle: formatDocumentTitle(
      path,
      title,
      getMessage('pages.siteName', path)
    ),
    heading: manualHeading
      ? { text: manualHeading, manual: true }
      : { text: title, manual: false },
    section: meta.section
      ? getMessage(`layout.header.pages.${meta.section}`, path)
      : undefined,
    description: toSingleLine(description),
    noindex: meta.noindex ?? false,
  };
}
