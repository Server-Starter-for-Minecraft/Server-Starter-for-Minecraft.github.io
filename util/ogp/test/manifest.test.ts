import { describe, expect, test } from 'bun:test';
import { COMMENT_MARKER, renderComment } from '../src/comment';
import { diffManifests, type OgpManifestEntry } from '../src/manifest';

const entry = (path: string, hash: string): OgpManifestEntry => ({
  path,
  title: `${path} のタイトル`,
  image: `ogp${path.replace(/\//g, '_')}.png`,
  hash,
});

const urls = {
  baseImageUrl: (e: OgpManifestEntry) => `https://base/${e.image}`,
  headImageUrl: (e: OgpManifestEntry) => `https://head/${e.image}`,
};

describe('diffManifests', () => {
  test('画像が変わったページだけを，変更 → 追加 → 削除の順に返す', () => {
    const changes = diffManifests(
      {
        pages: [
          entry('/same', '1'),
          entry('/z-changed', '1'),
          entry('/a-removed', '1'),
        ],
      },
      {
        pages: [
          entry('/same', '1'),
          entry('/z-changed', '2'),
          entry('/b-added', '1'),
        ],
      }
    );

    expect(changes.map((c) => [c.kind, (c.head ?? c.base)!.path])).toEqual([
      ['changed', '/z-changed'],
      ['added', '/b-added'],
      ['removed', '/a-removed'],
    ]);
  });

  test('本番の一覧が無い場合は全ページを追加として扱う', () => {
    const changes = diffManifests(undefined, {
      pages: [entry('/', '1'), entry('/a', '1')],
    });
    expect(changes.every((c) => c.kind === 'added')).toBe(true);
    expect(changes).toHaveLength(2);
  });
});

describe('renderComment', () => {
  test('同じコメントを更新できるよう目印を含み，件数の要約と各ページの画像を表示する', () => {
    const body = renderComment(
      diffManifests(
        { pages: [entry('/a', '1'), entry('/old', '1')] },
        { pages: [entry('/a', '2'), entry('/new', '1')] }
      ),
      urls
    );

    expect(body).toContain(COMMENT_MARKER);
    expect(body).toContain('変更 1 件・追加 1 件・削除 1 件');
    expect(body).toContain('https://base/ogp_a.png');
    expect(body).toContain('https://head/ogp_a.png');
    expect(body).toContain('（新規ページ）');
    expect(body).toContain('（ページ削除）');
    expect(body).not.toContain('<details open>');
  });

  test('変更が 1 件のときは開いた状態で表示する', () => {
    const body = renderComment(
      diffManifests(
        { pages: [entry('/a', '1')] },
        { pages: [entry('/a', '2')] }
      ),
      urls
    );
    expect(body).toContain('<details open>');
  });

  test('変更の種類の絵文字は，カラーで表示されるよう異体字セレクタ（U+FE0F）付きにする', () => {
    const body = renderComment(
      diffManifests(
        { pages: [entry('/a', '1'), entry('/old', '1')] },
        { pages: [entry('/a', '2'), entry('/new', '1')] }
      ),
      urls
    );
    // 折り畳みのタイトルの先頭（絵文字）を取り出す
    const summaries = [...body.matchAll(/<summary>(\S+) /gu)].map((m) => m[1]);
    expect(summaries).toHaveLength(3);
    for (const emoji of summaries) {
      expect(emoji.endsWith('\uFE0F')).toBe(true);
    }
  });

  test('変更が無い場合はその旨を表示する', () => {
    const body = renderComment([], urls);
    expect(body).toContain(COMMENT_MARKER);
    expect(body).toContain('変更はありません');
  });
});
