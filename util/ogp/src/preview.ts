/**
 * PR の OG 画像の差分コメントを作る（`.github/workflows/ogp-preview.yml` から実行する）
 *
 * 本番サイトの `ogp/manifest.json` と，PR でビルドした `dist/spa/ogp/manifest.json` を比べ，
 * - 変更・追加された画像を `PREVIEW_DIR` にコピーする（ワークフローがプレビュー用のブランチに push する）
 * - コメントの本文を `COMMENT_PATH` に書き出す
 * - 変更の有無を GitHub Actions の出力 `has_changes` に書き出す
 *
 * 環境変数
 * - PREVIEW_DIR   … 画像のコピー先
 * - COMMENT_PATH  … コメントの本文の出力先
 * - PREVIEW_URL   … コピーした画像を参照する URL（末尾スラッシュ付き。例：raw.githubusercontent.com の pr-<番号>/）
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
import { cacheBustQuery, imageUrl } from './html';
import { renderComment } from './comment';
import { diffManifests, type OgpManifest } from './manifest';

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`環境変数 ${name} がありません`);
  return value;
}

/** 本番の一覧の取得を試みる回数（GitHub Pages が一時的に 503 などを返すことがあるため） */
const FETCH_ATTEMPTS = 4;

/**
 * 本番サイトの一覧を取得する。まだ公開されていない場合は undefined（全ページを追加として扱う）
 *
 * サーバーの一時的なエラー（5xx）や通信エラーは，間隔を空けてやり直す
 *
 * @throws やり直しても取得できない場合
 */
async function fetchBaseManifest(): Promise<OgpManifest | undefined> {
  const url = `${SITE_ORIGIN}${MANIFEST_PATH}`;
  let lastError = '';
  for (let attempt = 1; attempt <= FETCH_ATTEMPTS; attempt++) {
    try {
      const res = await fetch(url);
      if (res.status === 404) return undefined;
      if (res.ok) return (await res.json()) as OgpManifest;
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
  throw new Error(`本番の ${MANIFEST_PATH} を取得できません（${lastError}）`);
}

async function main() {
  const previewDir = requireEnv('PREVIEW_DIR');
  const commentPath = requireEnv('COMMENT_PATH');
  const previewUrl = requireEnv('PREVIEW_URL');

  const head = JSON.parse(
    readFileSync(join(DIST_DIR, MANIFEST_PATH), 'utf8')
  ) as OgpManifest;
  const changes = diffManifests(await fetchBaseManifest(), head);

  mkdirSync(previewDir, { recursive: true });
  for (const { head: entry } of changes) {
    if (entry)
      copyFileSync(
        join(DIST_DIR, entry.image),
        join(previewDir, basename(entry.image))
      );
  }

  writeFileSync(
    commentPath,
    renderComment(changes, {
      baseImageUrl: (e) => imageUrl(e.image, e.hash),
      headImageUrl: (e) =>
        `${previewUrl}${basename(e.image)}${cacheBustQuery(e.hash)}`,
    })
  );
  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(
      process.env.GITHUB_OUTPUT,
      `has_changes=${changes.length > 0}\n`
    );
  }
  console.log(`OG 画像の変更：${changes.length} 件`);
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
