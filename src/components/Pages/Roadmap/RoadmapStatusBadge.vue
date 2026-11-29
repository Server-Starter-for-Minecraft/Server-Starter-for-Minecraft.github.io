<script setup lang="ts">
import { RoadmapStatus } from '@/roadmap/roadmap';

/**
 * ロードマップの項目の進捗状況とリリースバージョンを示すバッジ
 *
 * 色付きの面の上に文字を載せると読みにくいため，枠線と文字のみに色を付ける
 *
 * @prop status 進捗状況
 * @prop version リリースバージョン（省略時は「バージョン未定」と表示）
 * @prop hideVersion バージョンのバッジを表示しない（見出しにバージョンを表示済みの場合など）
 */
interface Prop {
  status: RoadmapStatus;
  version?: string | undefined;
  hideVersion?: boolean;
}
defineProps<Prop>();
</script>

<template>
  <div class="row inline items-center q-gutter-xs">
    <span class="badge" :class="`badge--${status}`">
      {{ $t(`roadmap.status.${status}`) }}
    </span>
    <span v-if="!hideVersion" class="badge">
      {{ version ? `v${version}` : $t('roadmap.versionTBD') }}
    </span>
  </div>
</template>

<style scoped lang="scss">
.badge {
  display: inline-block;
  font-family: 'Genokaku JP';
  font-size: 0.75rem;
  font-weight: 600;
  line-height: 1.2rem;
  padding: 0 0.5rem;
  border: 1.5px solid currentColor;
  border-radius: 5px;
  color: var(--ss-muted);
}

.badge--released {
  color: var(--ss-accent);
}

.badge--developing {
  color: var(--ss-warning);
}
</style>
