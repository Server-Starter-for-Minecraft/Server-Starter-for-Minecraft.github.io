/**
 * ページ情報（ブラウザのタブのタイトル・OGP・OG 画像）の文言
 *
 * ルート定義（`src/router/routes.ts`）の `meta.page` から i18n キーとして参照する。
 * 既存の文言（`layout.header.pages`・`roadmap.title` など）で足りるページはそちらを参照し，
 * ここには専用の文言が必要なものだけを置く
 *
 * - siteName    … サイト名（タブのタイトルの末尾・og:site_name）
 * - description … ページ固有の説明文が無い場合の説明文（meta description・og:description）
 * - titles      … ページのタイトル
 * - ogTitles    … OG 画像の見出しの上書き。`\n` の位置で改行する（指定しないページは titles から自動で改行する）
 */
export const jaPages = {
  siteName: 'Server Starter for Minecraft',
  description:
    'Minecraft のマルチプレイサーバーをワンクリックで起動できる無料ソフト「ServerStarter2」の公式サイトです．ポート開放不要・多数のサーバーの種類に対応しています．',
  titles: {
    home: 'ホーム',
    design: 'デザイン一覧',
    notFound: 'ページが見つかりません',
    intro: {
      install: 'ServerStarter2をインストール',
      runServer: 'ワールドを起動する',
      joinServer: 'サーバーに参加する',
    },
    features: {
      servers: '対応しているサーバーの種類',
      createWorld: 'ワールドを作成する',
      worldSettings: 'ワールドの詳細設定',
      autoPortMapping: 'ポート開放不要化機能',
    },
    qa: {
      failedJoinServer: '前回は参加できたワールドに参加できない',
    },
  },
  ogTitles: {
    home: 'マイクラサーバーを\n1クリックで起動しよう！',
    intro: 'インストールから\nマルチプレイまで',
    features: 'マルチプレイを\nもっと手軽に',
    roadmap: '開発の歩みと\nこれからの予定',
    qa: 'よくある質問と\n困ったときの対処法',
    terms: '規約とライセンス',
  },
};
