/**
 * PR の OG 画像の差分コメントを作る（`.github/workflows/ogp-preview.yml` から 2 段階で実行する）
 *
 * 1. `bun util/ogp/src/preview.ts prepare`
 *    本番サイトの `ogp/manifest.json` と PR でビルドした `dist/spa/ogp/manifest.json` を比べ，
 *    画像が変わったページの「変更前（本番）」と「変更後（PR）」の画像を `PREVIEW_DIR` の `before/`・`after/` に置く。
 *    ワークフローはこれをプレビュー用のブランチに push する
 * 2. `bun util/ogp/src/preview.ts comment`
 *    push したコミットを指す URL（`PREVIEW_URL`）で画像を参照するコメントの本文を `COMMENT_PATH` に書き出す
 *
 * 画像はコミットの ID を含む URL で参照するため，PR を閉じてブランチから画像を削除した後や，
 * マージ後に本番の画像が変わった後も，コメントには投稿時点の画像が表示され続ける
 *
 * 環境変数
 * - PREVIEW_DIR   … （prepare）画像の置き場所
 * - STATE_PATH    … 2 つの段階の間で変更の一覧を受け渡すファイル
 * - COMMENT_PATH  … （comment）コメントの本文の出力先
 * - PREVIEW_URL   … （comment）`PREVIEW_DIR` の中身を push した場所の URL（末尾スラッシュ付き。
 *                    例：`https://raw.githubusercontent.com/<owner>/<repo>/<コミットの ID>/pr-<番号>/`）
 */
import {
  appendFileSync,
  copyFileSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { basename, join } from 'node:path';
import { DIST_DIR, MANIFEST_PATH, SITE_ORIGIN } from './config';
import { cacheBustQuery } from './html';
import { renderComment } from './comment';
import {
  diffManifests,
  type ManifestChange,
  type OgpManifest,
} from './manifest';

/** `PREVIEW_DIR` 内の，変更前（本番）と変更後（PR）の画像の置き場所 */
const BEFORE_DIR = 'before';
const AFTER_DIR = 'after';

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`環境変数 ${name} がありません`);
  return value;
}

/** 本番サイトからの取得を試みる回数（GitHub Pages が一時的に 503 などを返すことがあるため） */
const FETCH_ATTEMPTS = 4;

/**
 * 本番サイトのファイルを取得する
 *
 * サーバーの一時的なエラー（5xx）や通信エラーは，間隔を空けてやり直す
 *
 * @returns 応答。ファイルが存在しない（404）場合は undefined
 * @throws やり直しても取得できない場合
 */
async function fetchFromSite(path: string): Promise<Response | undefined> {
  const url = `${SITE_ORIGIN}${path}`;
  let lastError = '';
  for (let attempt = 1; attempt <= FETCH_ATTEMPTS; attempt++) {
    try {
      const res = await fetch(url);
      if (res.status === 404) return undefined;
      if (res.ok) return res;
      lastError = `HTTP ${res.status}`;
      // 5xx 以外（403 など）はやり直しても変わらないため，すぐに失敗させる
      if (res.status < 500) break;
    } catch (e) {
      lastError = e instanceof Error ? e.message : String(e);
    }
    if (attempt < FETCH_ATTEMPTS) {
      await new Promise((r) => setTimeout(r, 2000 * attempt));
    }
  }
  throw new Error(`本番の ${path} を取得できません（${lastError}）`);
}

/** 変更前（本番）と変更後（PR）の画像を用意し，変更の一覧を保存する */
async function prepare() {
  const previewDir = requireEnv('PREVIEW_DIR');
  const statePath = requireEnv('STATE_PATH');

  // 本番にまだ一覧が無い場合は，全ページを追加として扱う
  const baseRes = await fetchFromSite(MANIFEST_PATH);
  const base = baseRes ? ((await baseRes.json()) as OgpManifest) : undefined;
  const head = JSON.parse(
    readFileSync(join(DIST_DIR, MANIFEST_PATH), 'utf8')
  ) as OgpManifest;
  const changes = diffManifests(base, head);

  mkdirSync(join(previewDir, BEFORE_DIR), { recursive: true });
  mkdirSync(join(previewDir, AFTER_DIR), { recursive: true });
  for (const change of changes) {
    if (change.head) {
      copyFileSync(
        join(DIST_DIR, change.head.image),
        join(previewDir, AFTER_DIR, basename(change.head.image))
      );
    }
    if (change.base) {
      // マージ後は本番の画像が置き換わるため，変更前の画像も投稿時点のものを保存しておく
      const res = await fetchFromSite(change.base.image);
      if (!res) throw new Error(`本番の ${change.base.image} がありません`);
      writeFileSync(
        join(previewDir, BEFORE_DIR, basename(change.base.image)),
        Buffer.from(await res.arrayBuffer())
      );
    }
  }

  writeFileSync(statePath, JSON.stringify(changes));
  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(
      process.env.GITHUB_OUTPUT,
      `has_changes=${changes.length > 0}\n`
    );
  }
  console.log(`OG 画像の変更：${changes.length} 件`);
}

/** push した画像を参照するコメントの本文を書き出す */
function comment() {
  const statePath = requireEnv('STATE_PATH');
  const commentPath = requireEnv('COMMENT_PATH');
  const changes = JSON.parse(
    readFileSync(statePath, 'utf8')
  ) as ManifestChange[];

  // 変更が無い場合は画像を push しないため，URL は不要
  const previewUrl = changes.length > 0 ? requireEnv('PREVIEW_URL') : '';
  const url = (dir: string) => (e: { image: string; hash: string }) =>
    `${previewUrl}${dir}/${basename(e.image)}${cacheBustQuery(e.hash)}`;

  writeFileSync(
    commentPath,
    renderComment(changes, {
      baseImageUrl: url(BEFORE_DIR),
      headImageUrl: url(AFTER_DIR),
    })
  );
}

const command = process.argv[2];
const run =
  command === 'prepare'
    ? prepare
    : command === 'comment'
      ? comment
      : () => {
          throw new Error(
            '使い方: bun util/ogp/src/preview.ts <prepare|comment>'
          );
        };

Promise.resolve()
  .then(run)
  .catch((e: unknown) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  });
