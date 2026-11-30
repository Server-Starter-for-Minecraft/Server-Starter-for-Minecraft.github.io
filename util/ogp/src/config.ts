import { join } from 'node:path';
import { SITE_URL } from '../../../src/scripts/support';

/** リポジトリのルート（`bun run ogp` はリポジトリのルートで実行される） */
export const ROOT_DIR = process.cwd();

/** Quasar のビルド結果の出力先 */
export const DIST_DIR = join(ROOT_DIR, 'dist', 'spa');

/** OG 画像の出力先（`DIST_DIR` からの相対パス。URL のパスにもなる） */
export const OGP_DIR = 'ogp';

/** OG 画像の一覧（`DIST_DIR` からの相対パス）。PR の差分コメントで本番との比較に使う */
export const MANIFEST_PATH = `${OGP_DIR}/manifest.json`;

/** サイトの URL（末尾スラッシュ付き） */
export const SITE_ORIGIN = SITE_URL.endsWith('/') ? SITE_URL : `${SITE_URL}/`;

/** OG 画像の大きさ（px） */
export const IMAGE_SIZE = { width: 1200, height: 630 } as const;

/** OG 画像のテンプレート（固定部分）とフォントの置き場所 */
export const TEMPLATE_PATH = join(
  ROOT_DIR,
  'util',
  'ogp',
  'template',
  'base.svg'
);
export const FONT_DIR = join(ROOT_DIR, 'util', 'ogp', 'fonts');
/** サイトで使っている Web フォント（再配布できないフォントはここから展開して使う） */
export const WEB_FONT_DIR = join(ROOT_DIR, 'src', 'css', 'fonts');
