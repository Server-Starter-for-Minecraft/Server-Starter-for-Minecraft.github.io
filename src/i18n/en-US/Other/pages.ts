import { MessageSchema } from '@/boot/i18n';

/**
 * ページ情報の文言（英語）。構成は `src/i18n/ja/Other/pages.ts` を参照
 *
 * タブのタイトル（titles）は英語表示でも使う。
 * OGP・OG 画像は現状日本語のみ生成するため，description・ogTitles は表示には使われない（将来の英語版の OGP 用）
 */
export const enUSPages: MessageSchema['pages'] = {
  siteName: 'Server Starter for Minecraft',
  description:
    'Launch a Minecraft multiplayer server in just ONE click!\nServerStarter2 gets you ready for multiplayer in no time!',
  titles: {
    home: 'Home',
    design: 'Design components',
    notFound: 'Page not found',
    intro: {
      install: 'Install ServerStarter2',
      runServer: 'Start your world',
      joinServer: 'Join the server',
    },
    features: {
      servers: 'Supported server types',
      createWorld: 'Create a world',
      worldSettings: 'World settings',
      autoPortMapping: 'Play without port forwarding',
    },
    qa: {
      failedJoinServer: 'Cannot join a world you joined before',
    },
  },
  ogTitles: {
    home: 'Launch a Minecraft server\nin just ONE click!',
    intro: 'From installing\nto playing together',
    features: 'Multiplayer\nmade easy',
    roadmap: 'What we built and\nwhat comes next',
    qa: 'FAQ and\ntroubleshooting',
    terms: 'Terms and licenses',
  },
};
