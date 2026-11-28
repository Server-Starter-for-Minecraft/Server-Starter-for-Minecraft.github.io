<script setup lang="ts">
import { RoadmapItem } from '@/roadmap/roadmap';
import RoadmapCategoryIcon from './RoadmapCategoryIcon.vue';

/**
 * ロードマップの一覧に表示する主要な項目（`major`）のカード
 *
 * 先頭の画像とタイトルを大きく表示して主要でない項目と区別し，カード全体を詳細ページへのリンクにする
 *
 * @prop item 表示するロードマップの項目（`major` が true のもの）
 */
interface Prop {
  item: RoadmapItem;
}
defineProps<Prop>();
</script>

<template>
  <RouterLink :to="`/roadmap/${item.id}`" class="column full-height card">
    <!-- スマホ幅では縦に長くなりすぎないよう，横長に切り抜いて表示する -->
    <q-img
      v-if="item.media?.[0]"
      :src="item.media[0].src"
      :ratio="$q.screen.lt.sm ? 2.4 : 16 / 10"
      fit="cover"
      position="0 0"
      class="thumbnail"
      alt=""
    />
    <div class="col row no-wrap items-center q-pa-md">
      <RoadmapCategoryIcon :category="item.category" />
      <span class="col q-mx-md title">
        {{ $t(`roadmap.items.${item.id}.title`) }}
      </span>
      <q-icon name="navigate_next" size="1.6rem" class="arrow" />
    </div>
  </RouterLink>
</template>

<style scoped lang="scss">
// テーマ色の枠線で主要な項目であることを示す（面には塗らない）
.card {
  color: inherit;
  text-decoration: none;
  border: 2px solid var(--ss-accent);
  border-radius: 8px;
  overflow: hidden;
  transition: transform 0.2s;
}

.body--dark .card {
  background-color: $dark;
}

.body--light .card {
  background-color: white;
}

.card:hover,
.card:focus-visible {
  transform: translateY(-3px);
}

.thumbnail {
  border-bottom: 1px solid var(--ss-border);
}

.title {
  font-family: 'Genokaku JP';
  font-size: 1.1rem;
  font-weight: 600;
  line-height: 1.6rem;
  overflow-wrap: anywhere;
}

.arrow {
  color: var(--ss-accent);
}

@media (prefers-reduced-motion: reduce) {
  .card {
    transition: none;
  }

  .card:hover,
  .card:focus-visible {
    transform: none;
  }
}
</style>
