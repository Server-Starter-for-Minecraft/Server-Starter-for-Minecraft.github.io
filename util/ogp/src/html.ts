import { IMAGE_SIZE, SITE_ORIGIN } from './config';
import type { OgpPage } from './pages';

/** HTML・XML（SVG を含む）の属性値・テキストに埋め込む文字列をエスケープする（属性値は二重引用符で囲む前提） */
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** 置き換え先の目印（index.html の `<meta name="ogp-head">`。ビルド時の圧縮で引用符が外れる場合も含む） */
const MARKER = /<meta\s+name="?ogp-head"?[^>]*>/g;

const meta = (attr: 'name' | 'property', key: string, content: string) =>
  `<meta ${attr}="${key}" content="${escapeHtml(content)}">`;

/**
 * ページの `<head>` に差し込むタグ（タイトル・説明文・正規 URL・OGP）
 *
 * @param imageUrl OG 画像の絶対 URL（キャッシュ対策のクエリ付き）
 */
export function pageHead(
  page: OgpPage,
  siteName: string,
  imageUrl: string
): string {
  // トップページはページ名（ホーム）ではなくサイト名を見出しにする
  const title = page.path === '/' ? siteName : page.title;
  return [
    `<title>${escapeHtml(page.documentTitle)}</title>`,
    meta('name', 'description', page.description),
    `<link rel="canonical" href="${escapeHtml(page.url)}">`,
    ...(page.noindex ? [meta('name', 'robots', 'noindex')] : []),
    meta('property', 'og:type', page.path === '/' ? 'website' : 'article'),
    meta('property', 'og:site_name', siteName),
    meta('property', 'og:title', title),
    meta('property', 'og:description', page.description),
    meta('property', 'og:url', page.url),
    meta('property', 'og:image', imageUrl),
    meta('property', 'og:image:width', String(IMAGE_SIZE.width)),
    meta('property', 'og:image:height', String(IMAGE_SIZE.height)),
    meta('property', 'og:image:alt', title),
    meta('property', 'og:locale', 'ja_JP'),
    meta('name', 'twitter:card', 'summary_large_image'),
  ].join('');
}

/** 404 ページ（未知の URL で GitHub Pages が返す）の `<head>` に差し込むタグ */
export function notFoundHead(documentTitle: string): string {
  return [
    `<title>${escapeHtml(documentTitle)}</title>`,
    meta('name', 'robots', 'noindex'),
  ].join('');
}

/**
 * index.html の目印を `<head>` のタグに置き換える
 *
 * @throws 目印が 1 つでない場合（index.html の編集で消えた場合など）
 */
export function injectHead(template: string, head: string): string {
  const count = template.match(MARKER)?.length ?? 0;
  if (count !== 1) {
    throw new Error(
      `dist/spa/index.html に <meta name="ogp-head"> が ${count} 個あります（1 個である必要があります）`
    );
  }
  return template.replace(MARKER, () => head);
}

/**
 * 画像の URL に付けるキャッシュ対策のクエリ（画像が変わったら URL も変わり，SNS や GitHub の古いキャッシュを使わせない）
 *
 * @param hash 画像の内容のハッシュ
 */
export function cacheBustQuery(hash: string): string {
  return `?v=${hash.slice(0, 8)}`;
}

/** 本番サイトでの OG 画像の絶対 URL（キャッシュ対策のクエリ付き） */
export function imageUrl(image: string, hash: string): string {
  return `${SITE_ORIGIN}${image}${cacheBustQuery(hash)}`;
}
