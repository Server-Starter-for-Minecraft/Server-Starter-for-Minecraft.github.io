import { RoadmapItem } from './types';

/** 詳細ページの画像の保存先 */
const IMG = '/assets/Roadmap';

/**
 * ロードマップに掲載する項目の一覧
 *
 * 項目を追加する際は，ここに1件追加したうえで i18n（`ja` と `en-US` の両方）の
 * `roadmap.items.{id}` に文言を追加する。表示順はバージョンとリリース日から自動で決まるため，
 * 配列内の順序は同じバージョン・同じ種別の中での並び順（強調したい順）としてのみ扱われる
 */
export const roadmapItems: RoadmapItem[] = [
  // ---------- 今後の予定（リリース時期未定） ----------
  {
    id: 'share-world',
    status: 'planned',
    category: 'world',
    issues: [37, 38],
  },
  {
    id: 'auto-backup',
    status: 'planned',
    category: 'world',
    issues: [50],
  },
  {
    id: 'custom-version',
    status: 'planned',
    category: 'server',
    issues: [218],
  },
  {
    id: 'bedrock',
    status: 'planned',
    category: 'server',
    issues: [55],
  },

  // ---------- v2.3.0 ----------
  {
    id: 'neoforge',
    status: 'released',
    category: 'server',
    version: '2.3.0',
    releasedAt: '2026-11-29',
    major: true,
    media: [
      {
        src: `${IMG}/neoforge/serverTypes.png`,
        caption: 'serverTypes',
      },
      { src: `${IMG}/neoforge/version.png`, caption: 'version' },
    ],
    links: [
      { to: '/features/servers', label: 'servers' },
      { to: 'https://neoforged.net', label: 'neoforge' },
    ],
    issues: [256],
  },
  {
    id: 'player-list',
    status: 'released',
    category: 'player',
    version: '2.3.0',
    releasedAt: '2026-11-29',
    major: true,
    media: [
      { src: `${IMG}/player-list/list.png`, caption: 'list' },
      { src: `${IMG}/player-list/group.png`, caption: 'group' },
    ],
    links: [{ to: '/intro/join-server', label: 'joinServer' }],
    issues: [191, 246, 88],
  },
  {
    id: 'console',
    status: 'released',
    category: 'server',
    version: '2.3.0',
    releasedAt: '2026-11-29',
    major: true,
    media: [
      { src: `${IMG}/console/console.png`, caption: 'console' },
      { src: `${IMG}/console/search.png`, caption: 'search' },
    ],
    links: [{ to: '/intro/run-server', label: 'runServer' }],
    issues: [242, 269, 45, 83],
  },
  {
    id: 'contents-list',
    status: 'released',
    category: 'world',
    version: '2.3.0',
    releasedAt: '2026-11-29',
    major: true,
    media: [
      { src: `${IMG}/contents-list/list.png`, caption: 'list' },
      { src: `${IMG}/contents-list/search.png`, caption: 'search' },
    ],
    links: [{ to: '/features/servers', label: 'servers' }],
    issues: [275, 96],
  },
  {
    id: 'online-players',
    status: 'released',
    category: 'player',
    version: '2.3.0',
    releasedAt: '2026-11-29',
    issues: [270],
  },
  {
    id: 'world-folder-select',
    status: 'released',
    category: 'world',
    version: '2.3.0',
    releasedAt: '2026-11-29',
    issues: [192, 200],
  },
  {
    id: 'update-safety',
    status: 'released',
    category: 'app',
    version: '2.3.0',
    releasedAt: '2026-11-29',
    issues: [272, 144],
  },
  {
    id: 'single-world-folder',
    status: 'released',
    category: 'world',
    version: '2.3.0',
    releasedAt: '2026-11-29',
    issues: [278],
  },
  {
    id: 'mac-arch',
    status: 'released',
    category: 'app',
    version: '2.3.0',
    releasedAt: '2026-11-29',
    issues: [283, 175],
  },
  {
    id: 'server-properties-definition',
    status: 'released',
    category: 'world',
    version: '2.3.0',
    releasedAt: '2026-11-29',
    issues: [301, 71],
  },
  {
    id: 'new-datapack-format',
    status: 'released',
    category: 'bugfix',
    version: '2.3.0',
    releasedAt: '2026-11-29',
    issues: [323],
  },
  {
    id: 'donation',
    status: 'released',
    category: 'app',
    version: '2.3.0',
    releasedAt: '2026-11-29',
    issues: [260],
  },

  // ---------- v2.2.0 ----------
  {
    id: 'danger-warning',
    status: 'released',
    category: 'world',
    version: '2.2.0',
    releasedAt: '2024-05-05',
    major: true,
    media: [
      { src: `${IMG}/danger-warning/serverType.png`, caption: 'serverType' },
    ],
    links: [{ to: '/features/servers', label: 'servers' }],
    issues: [133],
  },
  {
    id: 'world-search',
    status: 'released',
    category: 'world',
    version: '2.2.0',
    releasedAt: '2024-05-05',
    issues: [156],
  },
  {
    id: 'open-world-folder',
    status: 'released',
    category: 'world',
    version: '2.2.0',
    releasedAt: '2024-05-05',
    issues: [154],
  },

  // ---------- v2.1.5 ----------
  {
    id: 'linux',
    status: 'released',
    category: 'app',
    version: '2.1.5',
    releasedAt: '2024-02-25',
    issues: [114],
  },

  // ---------- v2.1.4 ----------
  {
    id: 'ngrok-windows',
    status: 'released',
    category: 'network',
    version: '2.1.4',
    releasedAt: '2024-02-18',
    issues: [110],
  },
  {
    id: 'fix-world-duplicate-layout',
    status: 'released',
    category: 'bugfix',
    version: '2.1.4',
    releasedAt: '2024-02-18',
    issues: [139, 120],
  },

  // ---------- v2.1.2 ----------
  {
    id: 'open-app-log',
    status: 'released',
    category: 'app',
    version: '2.1.2',
    releasedAt: '2024-01-14',
  },
  {
    id: 'fix-port-forge',
    status: 'released',
    category: 'bugfix',
    version: '2.1.2',
    releasedAt: '2024-01-14',
  },

  // ---------- v2.1.1 ----------
  {
    id: 'fix-world-folder',
    status: 'released',
    category: 'bugfix',
    version: '2.1.1',
    releasedAt: '2024-01-07',
  },

  // ---------- v2.1.0 ----------
  {
    id: 'port-mapping-free',
    status: 'released',
    category: 'network',
    version: '2.1.0',
    releasedAt: '2024-01-07',
    major: true,
    media: [{ src: `${IMG}/port-mapping-free/dialog.png`, caption: 'dialog' }],
    links: [
      { to: '/features/auto-port-mapping', label: 'autoPortMapping' },
      { to: '/q-a/failed-join-server', label: 'failedJoinServer' },
    ],
  },
  {
    id: 'color-vision',
    status: 'released',
    category: 'app',
    version: '2.1.0',
    releasedAt: '2024-01-07',
  },
  {
    id: 'recent-log',
    status: 'released',
    category: 'server',
    version: '2.1.0',
    releasedAt: '2024-01-07',
  },

  // ---------- v2.0.0 ----------
  {
    id: 'release-v2',
    status: 'released',
    category: 'app',
    version: '2.0.0',
    releasedAt: '2023-09-02',
    major: true,
    media: [{ src: `${IMG}/release-v2/home.png`, caption: 'home' }],
    links: [
      { to: '/intro', label: 'intro' },
      { to: '/features', label: 'features' },
    ],
  },
  {
    id: 'import-world',
    status: 'released',
    category: 'world',
    version: '2.0.0',
    releasedAt: '2023-09-02',
  },
  {
    id: 'player-permission',
    status: 'released',
    category: 'player',
    version: '2.0.0',
    releasedAt: '2023-09-02',
  },
  {
    id: 'server-icon',
    status: 'released',
    category: 'world',
    version: '2.0.0',
    releasedAt: '2023-09-02',
  },
];
