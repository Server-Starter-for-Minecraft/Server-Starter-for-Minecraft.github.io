import { describe, expect, test } from 'bun:test';
import type { RouteRecordRaw } from 'vue-router';
import routes from '../../../src/router/routes';
import { type CollectedPage, collectPages } from '../../../src/router/pageMeta';
import { resolvePage } from '../src/pages';

const component = () => Promise.resolve({});

describe('collectPages', () => {
  test('子ルートを含むすべてのページを列挙し，catchAll は含めない', () => {
    const pages = collectPages([
      { path: '/', component, meta: { page: { title: 'pages.titles.home' } } },
      {
        path: '/intro',
        component,
        children: [
          {
            path: '',
            component,
            meta: { page: { title: 'pages.titles.home' } },
          },
          {
            path: 'install',
            component,
            meta: { page: { title: 'pages.titles.home' } },
          },
        ],
      },
      { path: '/:catchAll(.*)*', component },
    ] satisfies RouteRecordRaw[]);

    expect(pages.map((p) => p.path)).toEqual(['/', '/intro', '/intro/install']);
  });

  test('動的ルートはパラメーターごとに 1 ページとして展開する', () => {
    const pages = collectPages([
      {
        path: '/roadmap/:id',
        component,
        meta: {
          page: {
            title: ({ id }) => `roadmap.items.${id}.title`,
            params: () => [{ id: 'a' }, { id: 'b' }],
          },
        },
      },
    ]);

    expect(pages.map((p) => [p.path, p.params])).toEqual([
      ['/roadmap/a', { id: 'a' }],
      ['/roadmap/b', { id: 'b' }],
    ]);
  });

  test('ページ情報が無いページがあるとエラー', () => {
    expect(() => collectPages([{ path: '/new-page', component }])).toThrow(
      '/new-page'
    );
  });

  test('パラメーターの一覧が無い動的ルートはエラー', () => {
    expect(() =>
      collectPages([
        {
          path: '/items/:id',
          component,
          meta: { page: { title: 'pages.titles.home' } },
        },
      ])
    ).toThrow('/items/:id');
  });

  test('catchAll 以外の正規表現を含むパスはエラー', () => {
    expect(() =>
      collectPages([
        {
          path: '/items/:id(\d+)',
          component,
          meta: { page: { title: 'pages.titles.home', params: () => [] } },
        },
      ])
    ).toThrow('/items');
  });

  test('同じパスのページが複数あるとエラー', () => {
    const meta = { page: { title: 'pages.titles.home' as const } };
    expect(() =>
      collectPages([
        { path: '/a', component, meta },
        { path: '/a', component, meta },
      ])
    ).toThrow('/a');
  });
});

describe('サイトのルート定義', () => {
  const pages = collectPages(routes).map(resolvePage);

  test('すべてのページのタイトル・説明文が解決できる', () => {
    for (const page of pages) {
      expect(page.title).not.toBe('');
      expect(page.description).not.toBe('');
    }
  });

  test('ページの正規 URL と OG 画像のパスは重複しない', () => {
    expect(new Set(pages.map((p) => p.url)).size).toBe(pages.length);
    expect(new Set(pages.map((p) => p.image)).size).toBe(pages.length);
  });

  test('トップページと各セクションのトップページが含まれる', () => {
    const paths = pages.map((p) => p.path);
    for (const path of [
      '/',
      '/intro',
      '/features',
      '/roadmap',
      '/support',
      '/terms',
    ]) {
      expect(paths).toContain(path);
    }
  });
});

describe('resolvePage', () => {
  const page = (meta: CollectedPage['meta']): CollectedPage => ({
    path: '/test',
    params: { id: 'missing-item' },
    meta,
  });

  test('見出しの上書きが無い場合は，タイトルを自動で改行する見出しにする', () => {
    const resolved = resolvePage(page({ title: 'pages.titles.home' }));
    expect(resolved.heading).toEqual({
      text: resolved.title,
      manual: false,
    });
  });

  test('見出しの上書きがある場合は，その文言を改行位置ごと使う', () => {
    const resolved = resolvePage(
      page({ title: 'pages.titles.home', ogTitle: 'pages.ogTitles.home' })
    );
    expect(resolved.heading.manual).toBe(true);
    expect(resolved.heading.text).toContain('\n');
  });

  test('関数で指定した見出しの上書きの文言が無い場合は，未指定として扱う', () => {
    const resolved = resolvePage(
      page({
        title: 'pages.titles.home',
        ogTitle: ({ id }) => `roadmap.items.${id}.ogTitle`,
      })
    );
    expect(resolved.heading.manual).toBe(false);
  });

  test('存在しない文言のキーを指定するとエラー', () => {
    expect(() =>
      resolvePage(page({ title: 'pages.titles.unknown' as never }))
    ).toThrow('pages.titles.unknown');
  });

  test('検索エンジンに登録しないページは，その指定を引き継ぐ', () => {
    expect(
      resolvePage(page({ title: 'pages.titles.home', noindex: true })).noindex
    ).toBe(true);
  });
});
