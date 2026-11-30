/**
 * ビルド後処理（`bun run ogp`。`bun run build` の最後に実行される）
 *
 * ルート定義（src/router/routes.ts）から全ページを列挙し，`dist/spa` に以下を出力する
 * - 各ページの HTML（`<path>/index.html`。タイトル・説明文・OGP 付き）
 * - 各ページの OG 画像（`ogp/<slug>.png`）と一覧（`ogp/manifest.json`）
 * - 404.html・sitemap.xml・robots.txt
 *
 * 出力が欠けている場合はエラーで終了し，不完全なサイトがデプロイされないようにする
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import routes from '../../../src/router/routes';
import {
  collectPages,
  formatDocumentTitle,
} from '../../../src/router/pageMeta';
import { DIST_DIR, MANIFEST_PATH, OGP_DIR } from './config';
import { loadFonts } from './fonts';
import { imageUrl, injectHead, notFoundHead, pageHead } from './html';
import { OgpImageRenderer } from './image';
import type { OgpManifest } from './manifest';
import { getMessage } from './messages';
import { resolvePage, type OgpPage } from './pages';
import { robotsTxt, sitemapXml } from './sitemap';

/** ページの HTML の出力先 */
function htmlPath(path: string): string {
  return join(DIST_DIR, path, 'index.html');
}

/** 出力先のディレクトリを作成してファイルを書き出す */
function write(path: string, data: string | Buffer) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, data);
}

/** 全ページの HTML と画像が出力されたことを確かめる */
function verify(pages: OgpPage[]) {
  const errors: string[] = [];
  for (const page of pages) {
    if (!existsSync(join(DIST_DIR, page.image))) {
      errors.push(`${page.path}: OG 画像がありません（${page.image}）`);
    }
    const file = htmlPath(page.path);
    if (!existsSync(file)) {
      errors.push(`${page.path}: HTML がありません`);
      continue;
    }
    const html = readFileSync(file, 'utf8');
    for (const required of ['og:image', 'og:url', '<title>']) {
      if (!html.includes(required))
        errors.push(`${page.path}: ${required} がありません`);
    }
  }
  for (const file of ['404.html', 'sitemap.xml', 'robots.txt', MANIFEST_PATH]) {
    if (!existsSync(join(DIST_DIR, file))) errors.push(`${file} がありません`);
  }
  if (errors.length > 0) {
    throw new Error(`出力が不完全です\n${errors.join('\n')}`);
  }
}

async function main() {
  const started = Date.now();
  const templatePath = join(DIST_DIR, 'index.html');
  if (!existsSync(templatePath)) {
    throw new Error(
      `${templatePath} がありません。先に quasar build を実行してください`
    );
  }
  // 雛形は最初に読み込む（トップページの出力で index.html を上書きするため）
  const template = readFileSync(templatePath, 'utf8');
  if (template.includes('og:image')) {
    throw new Error(
      'dist/spa は処理済みです。bun run build（quasar build から）をやり直してください'
    );
  }
  const siteName = getMessage('pages.siteName', 'サイト名');

  const pages = collectPages(routes).map(resolvePage);

  const fonts = await loadFonts();
  const manifest: OgpManifest = { pages: [] };
  try {
    const renderer = new OgpImageRenderer(fonts);
    for (const page of pages) {
      let png: Buffer;
      try {
        png = renderer.render(page.heading, page.section);
      } catch (e) {
        throw new Error(`${page.path}: ${(e as Error).message}`);
      }
      const hash = createHash('sha256').update(png).digest('hex');
      write(join(DIST_DIR, page.image), png);
      write(
        htmlPath(page.path),
        injectHead(
          template,
          pageHead(page, siteName, imageUrl(page.image, hash))
        )
      );
      manifest.pages.push({
        path: page.path,
        title: page.title,
        image: page.image,
        hash,
      });
    }
  } finally {
    fonts.dispose();
  }

  // 未知の URL では GitHub Pages が 404.html を返し，SPA がページが見つからない旨を表示する
  const notFoundTitle = formatDocumentTitle(
    '/404',
    getMessage('pages.titles.notFound', '404'),
    siteName
  );
  write(
    join(DIST_DIR, '404.html'),
    injectHead(template, notFoundHead(notFoundTitle))
  );
  write(
    join(DIST_DIR, MANIFEST_PATH),
    `${JSON.stringify(manifest, null, 2)}\n`
  );
  write(join(DIST_DIR, 'sitemap.xml'), sitemapXml(pages));
  write(join(DIST_DIR, 'robots.txt'), robotsTxt());

  verify(pages);
  console.log(
    `OGP: ${pages.length} ページの HTML と OG 画像（${OGP_DIR}/）を出力しました（${Date.now() - started} ms）`
  );
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
