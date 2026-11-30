import { SITE_ORIGIN } from './config';
import { escapeHtml } from './html';
import type { OgpPage } from './pages';

/** sitemap.xml（検索エンジンに登録しないページは除く） */
export function sitemapXml(pages: OgpPage[]): string {
  const urls = pages
    .filter((page) => !page.noindex)
    .map((page) => `  <url><loc>${escapeHtml(page.url)}</loc></url>`);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}

/** robots.txt（サイトマップの場所を伝える） */
export function robotsTxt(): string {
  return [
    'User-agent: *',
    'Allow: /',
    `Sitemap: ${SITE_ORIGIN}sitemap.xml`,
    '',
  ].join('\n');
}
