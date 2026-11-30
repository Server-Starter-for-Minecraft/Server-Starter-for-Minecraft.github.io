/**
 * ルーティング定義
 *
 * - catchAll 以外のすべてのページに `meta.page`（ページ情報）を指定する。
 *   ビルド時（`bun run build`）にこの情報から各ページの HTML（OGP 付き）と OG 画像を生成し，指定が無いとビルドが失敗する
 * - ビルド後処理（`util/ogp`）が Bun から直接 import するため，このファイルが import するモジュールは
 *   ブラウザ・Quasar・Vue に依存しない純粋なものに限る（`.vue` は遅延 import のみ）
 */
import { RouteRecordRaw } from 'vue-router';
import {
  findDetailPageItem,
  hasDetailPage,
  roadmapItems,
} from '@/roadmap/roadmap';
// RouteMeta の型拡張（meta.page）を確実に取り込む
import type {} from './pageMeta';

type KeyA2U<T extends object[], K extends keyof T[number]> = {
  [L in keyof T]: T[L][K];
}[number];
export type Page = KeyA2U<typeof routes, 'path'>;

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('@/pages/HomePage.vue'),
    meta: {
      page: { title: 'pages.titles.home', ogTitle: 'pages.ogTitles.home' },
    },
  },
  {
    path: '/design',
    component: () => import('@/pages/DesignPage.vue'),
    meta: { page: { title: 'pages.titles.design', noindex: true } },
  },
  {
    path: '/intro',
    component: () => import('@/pages/IntroPage.vue'),
    children: [
      {
        path: '',
        component: () => import('@/pages/Intro/IntroPage.vue'),
        meta: {
          page: {
            title: 'layout.header.pages.intro',
            ogTitle: 'pages.ogTitles.intro',
            section: 'intro',
          },
        },
      },
      {
        path: 'install',
        component: () => import('@/pages/Intro/InstallPage.vue'),
        meta: {
          page: { title: 'pages.titles.intro.install', section: 'intro' },
        },
      },
      {
        path: 'run-server',
        component: () => import('@/pages/Intro/RunServer.vue'),
        meta: {
          page: { title: 'pages.titles.intro.runServer', section: 'intro' },
        },
      },
      {
        path: 'join-server',
        component: () => import('@/pages/Intro/JoinServer.vue'),
        meta: {
          page: { title: 'pages.titles.intro.joinServer', section: 'intro' },
        },
      },
    ],
  },
  {
    path: '/features',
    component: () => import('@/pages/FeaturesPage.vue'),
    children: [
      {
        path: '',
        component: () => import('@/pages/features/FeaturesPage.vue'),
        meta: {
          page: {
            title: 'layout.header.pages.features',
            ogTitle: 'pages.ogTitles.features',
            section: 'features',
          },
        },
      },
      {
        path: 'servers',
        component: () => import('@/pages/features/ServersPage.vue'),
        meta: {
          page: { title: 'pages.titles.features.servers', section: 'features' },
        },
      },
      {
        path: 'create-world',
        component: () => import('@/pages/features/CreateWorldPage.vue'),
        meta: {
          page: {
            title: 'pages.titles.features.createWorld',
            section: 'features',
          },
        },
      },
      {
        path: 'world-settings',
        component: () => import('@/pages/features/WorldSettingsPage.vue'),
        meta: {
          page: {
            title: 'pages.titles.features.worldSettings',
            section: 'features',
          },
        },
      },
      {
        path: 'auto-port-mapping',
        component: () => import('@/pages/features/AutoPortMappingPage.vue'),
        meta: {
          page: {
            title: 'pages.titles.features.autoPortMapping',
            section: 'features',
          },
        },
      },
    ],
  },
  {
    path: '/roadmap',
    component: () => import('@/pages/RoadmapPage.vue'),
    children: [
      {
        path: '',
        component: () => import('@/pages/roadmap/RoadmapPage.vue'),
        meta: {
          page: {
            title: 'roadmap.title',
            ogTitle: 'pages.ogTitles.roadmap',
            section: 'roadmap',
          },
        },
      },
      {
        // 項目の識別子は src/roadmap/items.ts の id
        path: ':id',
        component: () => import('@/pages/roadmap/RoadmapDetailPage.vue'),
        meta: {
          page: {
            // 詳細ページを持たない識別子では，タブのタイトルを「ページが見つかりません」にする
            title: ({ id = '' }) =>
              findDetailPageItem(id)
                ? `roadmap.items.${id}.title`
                : 'pages.titles.notFound',
            // i18n の項目に ogTitle を書いた場合のみ，OG 画像の見出しをその改行位置で表示する
            ogTitle: ({ id }) => `roadmap.items.${id}.ogTitle`,
            description: ({ id }) => `roadmap.items.${id}.summary`,
            section: 'roadmap',
            // 詳細ページを持つ項目のみ（RoadmapDetailPage.vue と同じ条件）
            params: () =>
              roadmapItems.filter(hasDetailPage).map(({ id }) => ({ id })),
          },
        },
      },
    ],
  },
  {
    path: '/support',
    component: () => import('@/pages/SupportPage.vue'),
    meta: {
      page: {
        title: 'support.title',
        description: 'support.desc',
        section: 'support',
      },
    },
  },
  {
    path: '/q-a',
    component: () => import('@/pages/QAPage.vue'),
    children: [
      {
        path: '',
        component: () => import('@/pages/q-a/QAPage.vue'),
        meta: {
          page: {
            title: 'layout.header.pages.q-a',
            ogTitle: 'pages.ogTitles.qa',
            section: 'q-a',
            // 工事中のため検索エンジンに登録しない（サブページは登録する）
            noindex: true,
          },
        },
      },
      {
        path: 'failed-join-server',
        component: () => import('@/pages/q-a/FailedJoinServerPage.vue'),
        meta: {
          page: { title: 'pages.titles.qa.failedJoinServer', section: 'q-a' },
        },
      },
    ],
  },
  {
    path: '/terms',
    component: () => import('@/pages/TermsPage.vue'),
    children: [
      {
        path: '',
        component: () => import('@/pages/terms/TermsPage.vue'),
        meta: {
          page: {
            title: 'layout.header.pages.terms',
            ogTitle: 'pages.ogTitles.terms',
            section: 'terms',
          },
        },
      },
      {
        path: 'use',
        component: () => import('@/pages/terms/TermsOfUse.vue'),
        meta: {
          page: {
            title: 'terms.top.use.title',
            description: 'terms.top.use.desc',
            section: 'terms',
          },
        },
      },
      {
        path: 'privacy',
        component: () => import('@/pages/terms/PrivacyPolicy.vue'),
        meta: {
          page: {
            title: 'terms.top.privacy.title',
            description: 'terms.top.privacy.desc',
            section: 'terms',
          },
        },
      },
      {
        path: 'broadcast',
        component: () => import('@/pages/terms/TermsOfBroadcast.vue'),
        meta: {
          page: {
            title: 'terms.top.broadcast.title',
            description: 'terms.top.broadcast.desc',
            section: 'terms',
          },
        },
      },
    ],
  },

  // Always leave this as last one,
  // but you can also remove it
  // （静的な HTML は出力せず，GitHub Pages が返す 404.html から表示する）
  {
    path: '/:catchAll(.*)*',
    component: () => import('@/pages/ErrorNotFound.vue'),
    meta: { page: { title: 'pages.titles.notFound', noindex: true } },
  },
];

export default routes;
