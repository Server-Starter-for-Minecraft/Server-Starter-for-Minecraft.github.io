/**
 * ページ情報（タブのタイトル・OGP・OG 画像）の型と，ルート定義から全ページを列挙する処理
 *
 * ビルド後処理（`util/ogp`）が Bun から直接 import するため，ブラウザ・Quasar・Vue に依存しないこと（型の import のみ可）
 */
import type { RouteRecordRaw } from 'vue-router';
import type { ja } from '@/i18n/ja';

/** 文言オブジェクトから，文字列の値を指すドット区切りのキーの一覧を作る */
type MessagePath<T> = {
  [K in keyof T & string]: T[K] extends string
    ? K
    : T[K] extends readonly unknown[]
      ? never
      : `${K}.${MessagePath<T[K]>}`;
}[keyof T & string];

/** i18n の文言のキー（例：`pages.titles.home`） */
export type I18nKey = MessagePath<typeof ja>;

/** 動的ルートのパラメーター（例：`/roadmap/:id` の `{ id: 'neoforge' }`） */
export type PageParams = Record<string, string>;

/**
 * 文言のキー，またはパラメーターから文言のキーを求める関数
 *
 * 関数が返すキーは型で検査できない（例：`roadmap.items.${id}.title`）ため，ビルド時に存在を検証する
 */
export type MessageRef = I18nKey | ((params: PageParams) => string);

/** OG 画像のチップに表示するセクション（ヘッダーのメニューの文言 `layout.header.pages.{section}` を表示する） */
export type SectionId = keyof (typeof ja)['layout']['header']['pages'];

/** ルート定義の `meta.page` に指定するページ情報 */
export interface PageMeta {
  /** ページのタイトル（タブのタイトル・og:title・OG 画像の見出しの既定値） */
  title: MessageRef;
  /**
   * OG 画像の見出しの上書き。文言中の `\n` の位置で改行し，自動の改行は行わない
   *
   * 関数で指定したキーが存在しない場合は未指定として扱う（ロードマップの項目ごとに任意で指定するため）
   */
  ogTitle?: MessageRef;
  /** OG 画像のチップに表示するセクション。トップページなどでは指定しない */
  section?: SectionId;
  /** ページの説明文（meta description・og:description）。指定しない場合はサイト共通の説明文 */
  description?: MessageRef;
  /** 動的ルート（`:id` など）で，静的な HTML を出力するパラメーターの一覧を返す。動的ルートでは必須 */
  params?: () => PageParams[];
  /** 検索エンジンに登録しない（サイトマップからも除外する） */
  noindex?: boolean;
}

declare module 'vue-router' {
  interface RouteMeta {
    /** ページ情報。catchAll 以外のすべてのページで必須（ビルド時に検証する） */
    page?: PageMeta;
  }
}

/** 列挙したページ */
export interface CollectedPage {
  /** パラメーターを埋め込んだパス（例：`/roadmap/neoforge`） */
  path: string;
  /** パラメーター（静的なページでは空） */
  params: PageParams;
  /** ルート定義に指定したページ情報 */
  meta: PageMeta;
}

/** 未知の URL を受け止める catchAll のパスか（静的な HTML を出力せず，404.html から表示する） */
const isCatchAll = (path: string) => path.includes('(.*)');

/**
 * 静的な HTML を出力できないパスの書き方（catchAll 以外の正規表現・省略可能・繰り返しのパラメーター）
 *
 * パラメーターの値から一意にパスを決められないため，使う場合は列挙の方法を設計し直す必要がある
 */
const UNSUPPORTED_PATTERN = /[()?*+]/;

/** 親子のパスを結合する（`/intro` + `install` → `/intro/install`，`/intro` + `` → `/intro`） */
function joinPath(parent: string, child: string): string {
  if (child.startsWith('/')) return child;
  const joined = [parent.replace(/\/$/, ''), child].filter((s) => s).join('/');
  return joined === '' ? '/' : joined;
}

/** パス中の `:name` をパラメーターの値で置き換える */
function fillParams(path: string, params: PageParams): string {
  return path.replace(/:(\w+)/g, (_, name: string) => {
    const value = params[name];
    if (value === undefined) {
      throw new Error(`${path}: パラメーター "${name}" の値がありません`);
    }
    return encodeURIComponent(value);
  });
}

/**
 * ルート定義から，静的な HTML を出力するすべてのページを列挙する
 *
 * - 子ルートを持つルートはレイアウトとして扱い，子ルートを列挙する
 * - catchAll（パスに正規表現を含むルート）は対象外
 * - 動的ルートは `meta.page.params` の結果ごとに 1 ページとして展開する
 *
 * @throws `meta.page` が無いページ・`params` が無い動的ルート・パスの重複がある場合
 */
export function collectPages(
  routes: readonly RouteRecordRaw[],
  parentPath = ''
): CollectedPage[] {
  const pages: CollectedPage[] = [];

  for (const route of routes) {
    const path = joinPath(parentPath, route.path);
    if (isCatchAll(path)) continue;
    if (UNSUPPORTED_PATTERN.test(path)) {
      throw new Error(
        `${path}: 正規表現・省略可能・繰り返しのパラメーターを含むパスには対応していません`
      );
    }

    if (route.children && route.children.length > 0) {
      pages.push(...collectPages(route.children, path));
      continue;
    }

    const meta = route.meta?.page;
    if (!meta) {
      throw new Error(
        `${path}: ルート定義に meta.page がありません（src/router/routes.ts）`
      );
    }

    if (path.includes(':')) {
      if (!meta.params) {
        throw new Error(`${path}: 動的ルートには meta.page.params が必要です`);
      }
      for (const params of meta.params()) {
        pages.push({ path: fillParams(path, params), params, meta });
      }
    } else {
      pages.push({ path, params: {}, meta });
    }
  }

  // 異なるルートが同じパスになると HTML を上書きしてしまうため検出する（トップレベルの呼び出しでのみ検査）
  if (parentPath === '') {
    const seen = new Set<string>();
    for (const { path } of pages) {
      if (seen.has(path)) throw new Error(`${path}: パスが重複しています`);
      seen.add(path);
    }
  }

  return pages;
}

/** `MessageRef` を文言のキーに解決する */
export function resolveMessageKey(ref: MessageRef, params: PageParams): string {
  return typeof ref === 'function' ? ref(params) : ref;
}

/** vue-router のパラメーター（値が配列の場合がある）を `PageParams` に変換する */
export function routeParams(
  params: Record<string, string | string[]>
): PageParams {
  return Object.fromEntries(
    Object.entries(params).map(([k, v]) => [
      k,
      Array.isArray(v) ? v.join('/') : v,
    ])
  );
}

/**
 * タブのタイトル（`<title>`）を作る。ビルド時の HTML とブラウザでの表示で共通に用いる
 *
 * @param path ページのパス（トップページはサイト名のみにする）
 * @param title ページのタイトル（無ければサイト名のみ）
 * @param siteName サイト名
 */
export function formatDocumentTitle(
  path: string,
  title: string | undefined,
  siteName: string
): string {
  return path === '/' || !title ? siteName : `${title} | ${siteName}`;
}
